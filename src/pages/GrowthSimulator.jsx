import React, { useMemo, useState } from 'react';
import { TrendingUp, Info, CheckCircle2, GitCompare } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { CROPS_DATA } from '../data/crops';
import {
  NUTRIENT_LEVELS,
  SIMULATION_STAGES,
  WATERING_LEVELS,
  runGrowthSimulation,
} from '../utils/growthSimulation';

export default function GrowthSimulator() {
  const [crop, setCrop] = useState('Tomato');
  const [startStageIndex, setStartStageIndex] = useState(0);
  const [watering, setWatering] = useState('moderate');
  const [nutrients, setNutrients] = useState('balanced');
  const [durationDays, setDurationDays] = useState(90);

  const simulation = useMemo(
    () =>
      runGrowthSimulation({
        crop,
        startStageIndex: Number(startStageIndex),
        watering,
        nutrients,
        durationDays: Number(durationDays),
      }),
    [crop, startStageIndex, watering, nutrients, durationDays]
  );

  const optimalComparison = useMemo(
    () =>
      runGrowthSimulation({
        crop,
        startStageIndex: Number(startStageIndex),
        watering: 'moderate',
        nutrients: 'balanced',
        durationDays: Number(durationDays),
      }),
    [crop, startStageIndex, durationDays]
  );

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Crop Growth Simulator</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Explore how watering and nutrient conditions influence simulated crop stage progression in an educational
          rule-based model.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 cg-card p-6 space-y-4 self-start">
          <h3 className="cg-card-title">Simulation Parameters</h3>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Crop</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {CROPS_DATA.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Starting Growth Stage</label>
            <select
              value={startStageIndex}
              onChange={(e) => setStartStageIndex(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {SIMULATION_STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id + 1}. {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Watering Condition</label>
            <select
              value={watering}
              onChange={(e) => setWatering(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {Object.entries(WATERING_LEVELS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Nutrient Condition</label>
            <select
              value={nutrients}
              onChange={(e) => setNutrients(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {Object.entries(NUTRIENT_LEVELS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-1">
            <div className="flex justify-between text-sm font-semibold text-[#1E2C23] mb-2">
              <span>Simulation Duration</span>
              <span className="text-[#24845B] font-bold">{durationDays} days</span>
            </div>
            <input
              type="range"
              min="20"
              max="150"
              step="5"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full accent-[#24845B] cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="cg-card p-6 sm:p-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                <p className="text-sm font-semibold text-[#204C35]">Simulated Vigor Index</p>
                <p className="text-3xl font-extrabold text-[#1E2C23] mt-1">{simulation.vigorScore} / 100</p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                <p className="text-sm font-semibold text-[#68756B]">Stage Reached</p>
                <p className="text-xl font-extrabold text-[#204C35] mt-1">{simulation.maxStageReached}</p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3]">
                <p className="text-sm font-semibold text-[#68756B]">Cycle Progress</p>
                <p className="text-3xl font-extrabold text-[#24845B] mt-1">{simulation.totalProgressPercent}%</p>
              </div>
            </div>

            <div>
              <h4 className="text-base font-bold text-[#204C35] mb-3">Simulated Growth Timeline</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {SIMULATION_STAGES.map((stage) => {
                  const activeItem = simulation.timeline.find((t) => t.stageId === stage.id);
                  const isBeforeStart = stage.id < startStageIndex;
                  return (
                    <div
                      key={stage.id}
                      className={`p-3.5 rounded-2xl border text-center transition-all ${
                        activeItem
                          ? 'bg-[#E4EFE3] border-[#24845B] text-[#204C35]'
                          : isBeforeStart
                            ? 'bg-[#F6F8F2] border-[#E6EBE3] text-[#68756B] opacity-70'
                            : 'bg-white border-[#E6EBE3] text-[#68756B]'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 mb-1">
                        {activeItem && <CheckCircle2 className="w-4 h-4 text-[#24845B]" />}
                        <span className="text-sm font-bold">{stage.short}</span>
                      </div>
                      <p className="text-[13px]">
                        {activeItem
                          ? `Day ${activeItem.startDay}–${activeItem.endDay}`
                          : isBeforeStart
                            ? 'Prior stage'
                            : 'Not reached'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="text-base font-bold text-[#204C35] mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#24845B]" /> Simulated Progression &amp; Canopy Vigor
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={simulation.chartPoints} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                    <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#68756B' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#68756B' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 13 }} />
                    <Area
                      type="monotone"
                      dataKey="growthProgress"
                      name="Stage Progress (%)"
                      stroke="#24845B"
                      fill="#E4EFE3"
                      strokeWidth={2.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="canopyVigor"
                      name="Simulated Vigor (%)"
                      stroke="#204C35"
                      fill="#A7C4A0"
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] space-y-3">
              <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-[#24845B]" /> Scenario Comparison (Current vs. Balanced Baseline)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div className="p-4 rounded-xl bg-white border border-[#E6EBE3]">
                  <p className="font-bold text-[#1E2C23]">Current Scenario</p>
                  <p className="text-[#68756B] mt-0.5">
                    {simulation.watering} • {simulation.nutrients}
                  </p>
                  <p className="font-bold text-[#24845B] mt-1.5">
                    Vigor: {simulation.vigorScore}/100 • Progress: {simulation.totalProgressPercent}%
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E6EBE3]">
                  <p className="font-bold text-[#204C35]">Balanced Reference Scenario</p>
                  <p className="text-[#68756B] mt-0.5">Moderate Watering • Balanced Nutrients</p>
                  <p className="font-bold text-[#204C35] mt-1.5">
                    Vigor: {optimalComparison.vigorScore}/100 • Progress: {optimalComparison.totalProgressPercent}%
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#68756B] leading-relaxed">{simulation.summaryNote}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Educational Simulation Disclaimer:</strong> This is a simplified
              rule-based educational model. It does not predict actual real-world crop yield or biological growth.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
