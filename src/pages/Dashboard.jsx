import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ScanSearch,
  HeartPulse,
  FlaskConical,
  Droplets,
  Sprout,
  TrendingUp,
  Camera,
  FileText,
  BookOpen,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Leaf,
  Sun,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { BotanicalHeroGraphic } from '../components/common/BotanicalHeroGraphic';

const FARMING_TIPS = [
  'Water early in the morning to reduce evaporative loss and prevent fungal spore germination overnight.',
  'Rotate solanaceous crops (tomato, potato, pepper) every 2–3 seasons to break soil-borne blight cycles.',
  'Test soil pH before applying fertilizers—nutrient availability drops sharply outside the 6.0–7.0 window.',
  'Apply 5–7 cm of organic mulch around rows to conserve moisture and suppress soil-splash pathogens.',
];

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    settings,
    diseaseHistory,
    soilHistory,
    irrigationHistory,
    fertilizerHistory,
    observations,
  } = useApp();

  const hasUserActivity =
    diseaseHistory.length > 0 ||
    soilHistory.length > 0 ||
    irrigationHistory.length > 0 ||
    fertilizerHistory.length > 0 ||
    observations.length > 0;

  const healthyCount = useMemo(
    () => diseaseHistory.filter((d) => d.isHealthy).length,
    [diseaseHistory]
  );
  const affectedCount = useMemo(
    () => diseaseHistory.filter((d) => !d.isHealthy).length,
    [diseaseHistory]
  );

  const healthChartData = useMemo(() => {
    if (diseaseHistory.length === 0) return [];
    return [
      { name: 'Healthy', value: healthyCount, color: '#24845B' },
      { name: 'Disease Affected', value: affectedCount, color: '#D4A85F' },
    ].filter((d) => d.value > 0);
  }, [diseaseHistory.length, healthyCount, affectedCount]);

  const diseaseChartData = useMemo(() => {
    if (diseaseHistory.length === 0) return [];
    const counts = {};
    diseaseHistory
      .filter((d) => !d.isHealthy)
      .forEach((d) => {
        counts[d.diseaseName] = (counts[d.diseaseName] || 0) + 1;
      });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [diseaseHistory]);

  const cropChartData = useMemo(() => {
    if (!hasUserActivity) return [];
    const counts = {};
    [...diseaseHistory, ...soilHistory, ...irrigationHistory].forEach((item) => {
      const c = item.crop || 'Other';
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts).map(([crop, analyses]) => ({ crop, analyses }));
  }, [hasUserActivity, diseaseHistory, soilHistory, irrigationHistory]);

  const recentActivity = useMemo(() => {
    const items = [
      ...diseaseHistory.map((d) => ({
        id: d.id,
        type: 'Leaf Analysis',
        title: `${d.crop} — ${d.diseaseName}`,
        meta: d.greenPercent !== undefined ? `${d.greenPercent}% green` : `${d.confidencePercent ?? '-'}%`,
        date: d.analyzedAt,
      })),
      ...soilHistory.map((s) => ({
        id: s.id,
        type: 'Soil Analysis',
        title: `${s.crop} (${s.soilType})`,
        meta: `Score: ${s.overallScore}/100`,
        date: s.analyzedAt,
      })),
      ...irrigationHistory.map((i) => ({
        id: i.id,
        type: 'Irrigation',
        title: `${i.crop} (${i.area} ${i.areaUnit})`,
        meta: `${i.dailyLiters.toLocaleString()} L/day`,
        date: i.calculatedAt,
      })),
    ];
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  }, [diseaseHistory, soilHistory, irrigationHistory]);

  const kpis = [
    {
      label: 'Analyzed Leaf Images',
      value: diseaseHistory.length,
      icon: ScanSearch,
      bg: 'bg-[#E4EFE3]',
      iconColor: 'text-[#24845B]',
    },
    {
      label: 'Healthy Observations',
      value: healthyCount + observations.filter((o) => o.healthStatus === 'Healthy').length,
      icon: CheckCircle2,
      bg: 'bg-[#E4EFE3]',
      iconColor: 'text-[#204C35]',
    },
    {
      label: 'Disease Predictions',
      value: affectedCount,
      icon: AlertTriangle,
      bg: 'bg-[#F3F5EA]',
      iconColor: 'text-[#D4A85F]',
    },
    {
      label: 'Soil Analyses',
      value: soilHistory.length,
      icon: FlaskConical,
      bg: 'bg-[#E4EFE3]',
      iconColor: 'text-[#24845B]',
    },
    {
      label: 'Irrigation Estimates',
      value: irrigationHistory.length,
      icon: Droplets,
      bg: 'bg-[#F3F5EA]',
      iconColor: 'text-[#204C35]',
    },
  ];

  const quickModules = [
    { title: 'AI Disease Detection', desc: 'Scan crop leaves with TensorFlow.js', path: '/disease-detection', icon: ScanSearch },
    { title: 'Plant Health', desc: 'Classify healthy vs. affected foliage', path: '/plant-health', icon: HeartPulse },
    { title: 'Crop Information', desc: '12-crop agronomic reference library', path: '/crops', icon: BookOpen },
    { title: 'Soil Analyzer', desc: 'Evaluate pH & NPK suitability', path: '/soil-analyzer', icon: FlaskConical },
    { title: 'Irrigation Calculator', desc: 'Daily & weekly water estimates', path: '/irrigation', icon: Droplets },
    { title: 'Fertilizer Guidance', desc: 'Organic & nutrient recommendations', path: '/fertilizer', icon: Sprout },
    { title: 'Growth Simulator', desc: 'Interactive stage & stress scenarios', path: '/growth-simulator', icon: TrendingUp },
    { title: 'Crop Monitoring', desc: 'Log & compare field observations', path: '/monitoring', icon: Camera },
    { title: 'Farm Analytics', desc: 'Filterable farm activity trends', path: '/analytics', icon: BarChart3 },
    { title: 'PDF Reports', desc: 'Export downloadable farm summary', path: '/reports', icon: FileText },
  ];

  const tipIndex = new Date().getDate() % FARMING_TIPS.length;

  return (
    <div className="space-y-8">
      {/* Botanical Hero Section */}
      <section className="cg-card p-6 sm:p-8 lg:p-10 bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E4EFE3] text-[#204C35] text-[13px] font-semibold">
              <Leaf className="w-4 h-4 text-[#24845B]" />
              CropGuard Botanical Intelligence
            </span>

            <h1 className="cg-page-title">
              Cultivate healthier crops at {settings.farmName}
            </h1>

            <p className="text-[16px] sm:text-[17px] text-[#68756B] leading-relaxed max-w-2xl">
              Screen leaf health locally with TensorFlow.js, evaluate soil NPK suitability, plan precision irrigation,
              and generate printable agronomic reports—completely offline-ready with zero cloud dependencies.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('/disease-detection')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors shadow-sm cursor-pointer"
              >
                <ScanSearch className="w-5 h-5" />
                Detect Leaf Disease
              </button>
              <button
                type="button"
                onClick={() => navigate('/soil-analyzer')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#F3F5EA] text-[#204C35] border border-[#E6EBE3] text-[15px] font-semibold hover:bg-[#E4EFE3] transition-colors cursor-pointer"
              >
                <FlaskConical className="w-5 h-5 text-[#24845B]" />
                Analyze Soil
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <BotanicalHeroGraphic className="w-full max-w-[340px] h-auto" />
          </div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.25 }}
              className="cg-card cg-card-hover p-5 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${kpi.bg}`}>
                <Icon className={`w-6 h-6 ${kpi.iconColor}`} />
              </div>
              <div className="min-w-0">
                <p className="text-3xl font-extrabold text-[#1E2C23] leading-none">
                  <AnimatedCounter value={kpi.value} />
                </p>
                <p className="text-[13px] font-medium text-[#68756B] mt-1.5 leading-snug">{kpi.label}</p>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Analytics Section (Real Data or Attractive Empty State) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Crop Health Distribution */}
        <div className="cg-card p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="cg-card-title">Crop Health Analytics</h3>
            <p className="text-sm text-[#68756B] mt-0.5">Healthy vs. disease-affected leaf scans</p>
          </div>
          {healthChartData.length > 0 ? (
            <>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={healthChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {healthChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-2 text-sm text-[#1E2C23]">
                {healthChartData.map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-2 font-medium">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 min-h-[220px] rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] p-6 flex flex-col items-center justify-center text-center">
              <ScanSearch className="w-8 h-8 text-[#24845B] mb-2.5" />
              <p className="text-[15px] font-bold text-[#204C35]">No leaf scans yet</p>
              <p className="text-[13px] text-[#68756B] mt-1 mb-4 max-w-[220px]">
                Run a leaf classification to see real health distribution metrics here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/disease-detection')}
                className="px-4 py-2 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#24845B] hover:bg-[#E4EFE3] transition-colors cursor-pointer"
              >
                Start First Scan
              </button>
            </div>
          )}
        </div>

        {/* Disease Distribution */}
        <div className="cg-card p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="cg-card-title">Disease Distribution</h3>
            <p className="text-sm text-[#68756B] mt-0.5">Detected conditions across scans</p>
          </div>
          {diseaseChartData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={diseaseChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#68756B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#68756B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#24845B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 min-h-[220px] rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] p-6 flex flex-col items-center justify-center text-center">
              <HeartPulse className="w-8 h-8 text-[#204C35] mb-2.5" />
              <p className="text-[15px] font-bold text-[#204C35]">No disease detections</p>
              <p className="text-[13px] text-[#68756B] mt-1 max-w-[220px]">
                Detected crop conditions will be charted here automatically.
              </p>
            </div>
          )}
        </div>

        {/* Crop Analysis Breakdown */}
        <div className="cg-card p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="cg-card-title">Crop Activity Breakdown</h3>
            <p className="text-sm text-[#68756B] mt-0.5">Total analyses grouped by crop</p>
          </div>
          {cropChartData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                  <XAxis dataKey="crop" tick={{ fontSize: 12, fill: '#68756B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#68756B' }} />
                  <Tooltip />
                  <Bar dataKey="analyses" fill="#204C35" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 min-h-[220px] rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] p-6 flex flex-col items-center justify-center text-center">
              <FlaskConical className="w-8 h-8 text-[#D4A85F] mb-2.5" />
              <p className="text-[15px] font-bold text-[#204C35]">No crop activity yet</p>
              <p className="text-[13px] text-[#68756B] mt-1 mb-4 max-w-[220px]">
                Try Soil Analyzer or Irrigation Calculator to track crop insights.
              </p>
              <button
                type="button"
                onClick={() => navigate('/irrigation')}
                className="px-4 py-2 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#24845B] hover:bg-[#E4EFE3] transition-colors cursor-pointer"
              >
                Open Irrigation Tool
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recent Activity, Farming Tip & Quick Modules */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          {/* Recent Activity */}
          <div className="cg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="cg-card-title">Recent Activity</h3>
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="text-sm font-semibold text-[#24845B] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>
            {recentActivity.length === 0 ? (
              <div className="py-8 px-4 rounded-2xl bg-[#F3F5EA] text-center space-y-1.5">
                <p className="text-[15px] font-bold text-[#204C35]">Awaiting first analysis</p>
                <p className="text-[13px] text-[#68756B]">
                  Your leaf scans, soil evaluations, and irrigation calculations will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#F6F8F2] border border-[#E6EBE3] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[13px] font-bold text-[#24845B]">{item.type}</span>
                      <p className="text-[15px] font-semibold text-[#1E2C23] truncate">{item.title}</p>
                      <p className="text-[13px] text-[#68756B]">{item.meta}</p>
                    </div>
                    <span className="text-[13px] text-[#68756B] shrink-0">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Helpful Farming Information Card */}
          <div className="cg-card-cream p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-[#204C35]">
              <div className="w-9 h-9 rounded-xl bg-[#D4A85F]/20 text-[#204C35] flex items-center justify-center">
                <Sun className="w-5 h-5 text-[#D4A85F]" />
              </div>
              <h3 className="text-lg font-bold">Daily Agronomic Tip</h3>
            </div>
            <p className="text-[15px] text-[#1E2C23] leading-relaxed">{FARMING_TIPS[tipIndex]}</p>
            <button
              type="button"
              onClick={() => navigate('/crops')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#24845B] hover:underline cursor-pointer"
            >
              Explore Crop Library <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Access Module Cards */}
        <div className="lg:col-span-8 cg-card p-6">
          <div className="mb-5">
            <h3 className="cg-card-title">Agricultural Decision Modules</h3>
            <p className="text-sm text-[#68756B] mt-0.5">
              Jump directly into any AI vision, agronomy, or reporting workflow
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {quickModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.path}
                  type="button"
                  onClick={() => navigate(mod.path)}
                  className="p-4 rounded-2xl border border-[#E6EBE3] bg-[#F6F8F2] hover:bg-[#E4EFE3] hover:border-[#A7C4A0] transition-all text-left flex items-center justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E6EBE3] text-[#24845B] flex items-center justify-center shrink-0 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1E2C23] truncate">{mod.title}</p>
                      <p className="text-[13px] text-[#68756B] truncate mt-0.5">{mod.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#68756B] group-hover:text-[#24845B] group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
