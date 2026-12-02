import React, { useMemo, useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AnimatedCounter } from '../components/common/AnimatedCounter';

const COLORS = ['#24845B', '#204C35', '#A7C4A0', '#D4A85F', '#68756B'];

export default function FarmAnalytics() {
  const { diseaseHistory, soilHistory, irrigationHistory, observations } = useApp();
  const [dateRange, setDateRange] = useState('all'); // 'all' | '7d' | '30d'
  const [cropFilter, setCropFilter] = useState('All');

  const allCrops = useMemo(() => {
    const set = new Set(['All']);
    diseaseHistory.forEach((d) => d.crop && set.add(d.crop));
    soilHistory.forEach((s) => s.crop && set.add(s.crop));
    irrigationHistory.forEach((i) => i.crop && set.add(i.crop));
    observations.forEach((o) => o.cropName && set.add(o.cropName));
    return Array.from(set);
  }, [diseaseHistory, soilHistory, irrigationHistory, observations]);

  const filterByDate = (isoDate) => {
    if (dateRange === 'all' || !isoDate) return true;
    const days = dateRange === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 86400000;
    return new Date(isoDate).getTime() >= cutoff;
  };

  const filteredDisease = useMemo(
    () =>
      diseaseHistory.filter(
        (d) => (cropFilter === 'All' || d.crop === cropFilter) && filterByDate(d.analyzedAt)
      ),
    [diseaseHistory, cropFilter, dateRange]
  );

  const filteredSoil = useMemo(
    () =>
      soilHistory.filter(
        (s) => (cropFilter === 'All' || s.crop === cropFilter) && filterByDate(s.analyzedAt)
      ),
    [soilHistory, cropFilter, dateRange]
  );

  const filteredIrrigation = useMemo(
    () =>
      irrigationHistory.filter(
        (i) => (cropFilter === 'All' || i.crop === cropFilter) && filterByDate(i.calculatedAt)
      ),
    [irrigationHistory, cropFilter, dateRange]
  );

  const filteredObs = useMemo(
    () =>
      observations.filter(
        (o) => (cropFilter === 'All' || o.cropName === cropFilter) && filterByDate(o.date)
      ),
    [observations, cropFilter, dateRange]
  );

  const healthyPredictions = filteredDisease.filter((d) => d.isHealthy).length;
  const diseasePredictions = filteredDisease.filter((d) => !d.isHealthy).length;

  const cropDistribution = useMemo(() => {
    const counts = {};
    filteredDisease.forEach((d) => {
      counts[d.crop] = (counts[d.crop] || 0) + 1;
    });
    filteredSoil.forEach((s) => {
      counts[s.crop] = (counts[s.crop] || 0) + 1;
    });
    filteredIrrigation.forEach((i) => {
      counts[i.crop] = (counts[i.crop] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredDisease, filteredSoil, filteredIrrigation]);

  const diseaseDistribution = useMemo(() => {
    const counts = {};
    filteredDisease
      .filter((d) => !d.isHealthy)
      .forEach((d) => {
        counts[d.diseaseName] = (counts[d.diseaseName] || 0) + 1;
      });
    return Object.entries(counts).map(([disease, count]) => ({ disease, count }));
  }, [filteredDisease]);

  const trendData = useMemo(() => {
    const map = {};
    filteredDisease.forEach((d) => {
      const day = new Date(d.analyzedAt).toLocaleDateString();
      if (!map[day]) map[day] = { label: day, analyses: 0, soilScore: 0, soilCount: 0 };
      map[day].analyses += 1;
    });
    filteredSoil.forEach((s) => {
      const day = new Date(s.analyzedAt).toLocaleDateString();
      if (!map[day]) map[day] = { label: day, analyses: 0, soilScore: 0, soilCount: 0 };
      map[day].analyses += 1;
      map[day].soilScore += s.overallScore;
      map[day].soilCount += 1;
    });
    return Object.values(map).map((item) => ({
      label: item.label,
      analyses: item.analyses,
      soilScore: item.soilCount ? Math.round(item.soilScore / item.soilCount) : 0,
    }));
  }, [filteredDisease, filteredSoil]);

  const resetFilters = () => {
    setDateRange('all');
    setCropFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="cg-section-title">Farm Analytics Dashboard</h1>
          <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
            Visual breakdown of your locally recorded AI predictions, soil scores, irrigation runs, and crop observations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Filter by date range"
            className="px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-sm font-semibold text-[#1E2C23] outline-none"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            aria-label="Filter by crop"
            className="px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-sm font-semibold text-[#1E2C23] outline-none"
          >
            {allCrops.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Crops' : c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F3F5EA] text-sm font-semibold text-[#204C35] hover:bg-[#E4EFE3] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Image Analyses', value: filteredDisease.length },
          { label: 'Healthy Predictions', value: healthyPredictions },
          { label: 'Disease Predictions', value: diseasePredictions },
          { label: 'Soil Evaluations', value: filteredSoil.length },
          { label: 'Irrigation Runs', value: filteredIrrigation.length },
          { label: 'Observations', value: filteredObs.length },
        ].map((card) => (
          <div key={card.label} className="cg-card p-5">
            <p className="text-3xl font-extrabold text-[#204C35]">
              <AnimatedCounter value={card.value} />
            </p>
            <p className="text-[13px] font-medium text-[#68756B] mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cg-card p-6">
          <h3 className="cg-card-title mb-1">Crop Distribution</h3>
          <p className="text-sm text-[#68756B] mb-4">Live recorded activity by crop</p>
          {cropDistribution.length === 0 ? (
            <div className="h-60 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] flex items-center justify-center text-sm text-[#68756B] text-center px-4">
              No crop records matching the selected filters yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cropDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88} label>
                    {cropDistribution.map((entry, idx) => (
                      <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="cg-card p-6">
          <h3 className="cg-card-title mb-1">Disease Distribution</h3>
          <p className="text-sm text-[#68756B] mb-4">Live recorded predictions</p>
          {diseaseDistribution.length === 0 ? (
            <div className="h-60 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] flex items-center justify-center text-sm text-[#68756B] text-center px-4">
              No disease detections matching the selected filters yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={diseaseDistribution} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                  <XAxis dataKey="disease" tick={{ fontSize: 12, fill: '#68756B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#68756B' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Cases" fill="#24845B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Activity & Soil Score Trend Line */}
      <div className="cg-card p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <BarChart3 className="w-5 h-5 text-[#24845B]" />
          <div>
            <h3 className="cg-card-title">Activity &amp; Soil Suitability Trend</h3>
            <p className="text-sm text-[#68756B]">Timeline of recorded analyses</p>
          </div>
        </div>
        {trendData.length === 0 ? (
          <div className="h-60 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] flex items-center justify-center text-sm text-[#68756B] text-center px-4">
            Run leaf scans or soil analyses to view historical trends here.
          </div>
        ) : (
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#68756B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#68756B' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Line type="monotone" dataKey="analyses" name="Total Analyses" stroke="#24845B" strokeWidth={2.5} />
                <Line type="monotone" dataKey="soilScore" name="Avg Soil Score" stroke="#204C35" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
