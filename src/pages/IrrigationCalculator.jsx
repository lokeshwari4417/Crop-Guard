import React, { useState } from 'react';
import { Droplets, CalendarClock, Gauge, Info, Sparkles } from 'lucide-react';
import {
  AREA_UNITS,
  CROP_WATER_BASE_MM,
  GROWTH_STAGES,
  IRRIGATION_METHODS,
} from '../data/irrigationData';
import { SOIL_TYPES } from '../data/soilRequirements';
import { validateIrrigationInputs } from '../utils/validators';
import { calculateIrrigationRequirements } from '../utils/irrigationCalculations';
import { useApp } from '../context/AppContext';

export default function IrrigationCalculator() {
  const { settings, addIrrigationRecord, notify } = useApp();
  const crops = Object.keys(CROP_WATER_BASE_MM);

  const [form, setForm] = useState({
    crop: 'Tomato',
    area: '2',
    areaUnit: settings.preferredAreaUnit || 'acres',
    soilType: 'Loamy',
    growthStage: 'vegetative',
    irrigationMethod: 'drip',
    temperature: '',
  });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    const check = validateIrrigationInputs(form);
    if (!check.valid) {
      setErrors(check.errors);
      notify('Please check your farm area or temperature assumption.', 'error');
      return;
    }
    setErrors({});
    const calc = calculateIrrigationRequirements(form);
    setResult(calc);
    addIrrigationRecord(calc);
    notify('Irrigation water requirement calculated.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Smart Irrigation Calculator</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Estimate daily and weekly crop water volumes using transparent crop, soil, stage, and irrigation-efficiency
          assumptions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCalculate} className="lg:col-span-5 cg-card p-6 space-y-4 self-start">
          <h3 className="cg-card-title">Field &amp; Irrigation Inputs</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Crop</label>
              <select
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Soil Type</label>
              <select
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Farm Area</label>
              <input
                type="number"
                step="0.01"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.area && <p className="text-[13px] text-red-600 mt-1">{errors.area}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Area Unit</label>
              <select
                value={form.areaUnit}
                onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Growth Stage</label>
            <select
              value={form.growthStage}
              onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {GROWTH_STAGES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Irrigation Method</label>
            <select
              value={form.irrigationMethod}
              onChange={(e) => setForm({ ...form, irrigationMethod: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} (~{Math.round(m.efficiency * 100)}% efficiency)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">
              Temperature Assumption in °C (Optional — defaults to 25°C)
            </label>
            <input
              type="number"
              step="0.5"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
              placeholder="Default: 25°C baseline"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            />
            {errors.temperature && <p className="text-[13px] text-red-600 mt-1">{errors.temperature}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Droplets className="w-5 h-5" />
            Calculate Irrigation Need
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="cg-card p-10 flex flex-col items-center justify-center text-center min-h-[380px]">
              <div className="w-16 h-16 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center mb-4">
                <Droplets className="w-8 h-8" />
              </div>
              <h3 className="cg-card-title mb-2">Configure Field Parameters</h3>
              <p className="text-[15px] text-[#68756B] max-w-md leading-relaxed">
                Enter your crop, plot area, soil type, and irrigation method to compute daily and weekly water volume
                estimates.
              </p>
            </div>
          ) : (
            <div className="cg-card p-6 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                  <p className="text-sm font-semibold text-[#204C35] flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-[#24845B]" /> Daily Water Volume
                  </p>
                  <p className="text-3xl font-extrabold text-[#1E2C23] mt-1.5">
                    {result.dailyLiters.toLocaleString()} L
                  </p>
                  <p className="text-sm text-[#68756B] mt-0.5">{result.dailyCubicMeters} m³/day</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <p className="text-sm font-semibold text-[#68756B] flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-[#24845B]" /> Weekly Estimate
                  </p>
                  <p className="text-3xl font-extrabold text-[#1E2C23] mt-1.5">
                    {result.weeklyLiters.toLocaleString()} L
                  </p>
                  <p className="text-sm text-[#68756B] mt-0.5">{result.weeklyCubicMeters} m³/week</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3]">
                  <p className="text-sm font-semibold text-[#68756B] flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#D4A85F]" /> Recommended Interval
                  </p>
                  <p className="text-3xl font-extrabold text-[#204C35] mt-1.5">
                    Every {result.recommendedIntervalDays} d
                  </p>
                  <p className="text-sm text-[#68756B] mt-0.5">
                    ~{result.perIrrigationLiters.toLocaleString()} L per run
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="font-bold text-[#204C35]">Equivalent Plot Area:</span>
                <div className="flex flex-wrap gap-5 text-[#68756B]">
                  <span>
                    <strong className="text-[#1E2C23]">{result.conversions.acres}</strong> acres
                  </span>
                  <span>
                    <strong className="text-[#1E2C23]">{result.conversions.hectares}</strong> hectares
                  </span>
                  <span>
                    <strong className="text-[#1E2C23]">{result.conversions.sqMeters.toLocaleString()}</strong> m²
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E6EBE3] space-y-2">
                <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#24845B]" /> How This Estimate Was Calculated
                </h4>
                <p className="text-sm text-[#68756B] leading-relaxed">
                  Net crop demand = Base ({result.formulaBreakdown.baseMmPerDay} mm/day) × Stage factor (
                  {result.formulaBreakdown.stageFactor}) × Soil retention factor ({result.formulaBreakdown.soilFactor})
                  × Temperature factor ({result.formulaBreakdown.tempFactor} at {result.effectiveTemp}°C
                  {result.usedDefaultTemp ? ' default baseline' : ''}) ={' '}
                  <strong className="text-[#1E2C23]">{result.netDailyMm} mm/day</strong>. Dividing by{' '}
                  {result.irrigationMethod} efficiency ({result.efficiencyPercent}%) gives gross application depth of{' '}
                  <strong className="text-[#1E2C23]">{result.grossDailyMm} mm/day</strong> across{' '}
                  {result.conversions.sqMeters.toLocaleString()} m².
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                <h4 className="text-base font-bold text-[#204C35] mb-2.5">Water-Saving Suggestions</h4>
                <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                  {result.waterSavingTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Assumptions Notice:</strong> CropGuard does not use live weather APIs.
              Estimates rely on configurable baseline crop water coefficients and your entered temperature assumption
              (default 25°C).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
