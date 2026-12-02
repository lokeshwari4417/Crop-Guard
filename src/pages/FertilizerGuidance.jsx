import React, { useState } from 'react';
import { Sprout, Leaf, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { CROP_SOIL_REQUIREMENTS, SOIL_TYPES } from '../data/soilRequirements';
import { GROWTH_STAGES } from '../data/irrigationData';
import { generateFertilizerGuidance } from '../utils/fertilizerCalculations';
import { useApp } from '../context/AppContext';

export default function FertilizerGuidance() {
  const { addFertilizerRecord, notify } = useApp();
  const crops = Object.keys(CROP_SOIL_REQUIREMENTS);

  const [form, setForm] = useState({
    crop: 'Tomato',
    nitrogen: '180',
    phosphorus: '22',
    potassium: '170',
    growthStage: 'vegetative',
    soilType: 'Loamy',
  });
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const n = Number(form.nitrogen);
    const p = Number(form.phosphorus);
    const k = Number(form.potassium);
    if (
      form.nitrogen === '' ||
      form.phosphorus === '' ||
      form.potassium === '' ||
      [n, p, k].some((v) => Number.isNaN(v) || v < 0)
    ) {
      setError('Please enter valid non-negative N, P, and K values.');
      return;
    }
    setError(null);
    const guidance = generateFertilizerGuidance(form);
    setResult(guidance);
    addFertilizerRecord(guidance);
    notify(`Rule-based nutrient guidance generated for ${form.crop}.`, 'success');
  };

  const statusStyle = (level) => {
    if (level === 'optimal') return 'bg-[#E4EFE3] text-[#204C35] border-[#A7C4A0]';
    if (level === 'high') return 'bg-[#F3F5EA] text-[#204C35] border-[#D4A85F]';
    return 'bg-[#F3F5EA] text-[#92400E] border-[#D4A85F]';
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Fertilizer &amp; Nutrient Guidance</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Rule-based nutrient evaluation comparing your soil N, P, and K levels against crop reference ranges, with
          organic enrichment options.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 cg-card p-6 space-y-4 self-start">
          <h3 className="cg-card-title">Crop &amp; Soil Nutrient Inputs</h3>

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

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">N (kg/ha)</label>
              <input
                type="number"
                value={form.nitrogen}
                onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">P (kg/ha)</label>
              <input
                type="number"
                value={form.phosphorus}
                onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">K (kg/ha)</label>
              <input
                type="number"
                value={form.potassium}
                onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Sprout className="w-5 h-5" />
            Get Nutrient Guidance
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="cg-card p-10 flex flex-col items-center justify-center text-center min-h-[360px]">
              <div className="w-16 h-16 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center mb-4">
                <Sprout className="w-8 h-8" />
              </div>
              <h3 className="cg-card-title mb-2">Nutrient Evaluation Ready</h3>
              <p className="text-[15px] text-[#68756B] max-w-md leading-relaxed">
                Enter your soil test N, P, and K levels to view rule-based deficiency checks and organic soil-building
                options.
              </p>
            </div>
          ) : (
            <div className="cg-card p-6 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { name: 'Nitrogen (N)', item: result.nutrients.nitrogen },
                  { name: 'Phosphorus (P)', item: result.nutrients.phosphorus },
                  { name: 'Potassium (K)', item: result.nutrients.potassium },
                ].map((n) => (
                  <div key={n.name} className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] space-y-2">
                    <p className="text-sm font-semibold text-[#68756B]">{n.name}</p>
                    <p className="text-2xl font-extrabold text-[#1E2C23]">{n.item.value} kg/ha</p>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-lg text-[13px] font-semibold border ${statusStyle(
                        n.item.level
                      )}`}
                    >
                      {n.item.label}
                    </span>
                    <p className="text-[13px] text-[#68756B]">Ref: {n.item.range}</p>
                  </div>
                ))}
              </div>

              {result.deficiencies.length > 0 ? (
                <div className="p-5 rounded-2xl bg-[#F3F5EA] border border-[#D4A85F]/60">
                  <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-[#D4A85F]" /> Possible Nutrient Deficiencies
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                    {result.deficiencies.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/60 flex items-center gap-2.5 text-sm font-semibold text-[#204C35]">
                  <CheckCircle2 className="w-5 h-5 text-[#24845B] shrink-0" />
                  All primary macronutrients (N, P, K) meet or exceed the minimum reference thresholds for {result.crop}.
                </div>
              )}

              <div>
                <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2 mb-3">
                  <Leaf className="w-5 h-5 text-[#24845B]" /> General Organic Nutrient Options
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {result.organicOptions.map((opt) => (
                    <div key={opt.name} className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                      <p className="text-sm font-bold text-[#204C35]">{opt.name}</p>
                      <p className="text-sm text-[#68756B] mt-1 leading-relaxed">{opt.benefit}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-[#E6EBE3]">
                  <h4 className="text-base font-bold text-[#204C35] mb-2">General Guidance</h4>
                  <ul className="space-y-1.5 text-sm text-[#68756B] list-disc pl-4">
                    {result.generalGuidance.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                  <h4 className="text-base font-bold text-[#204C35] mb-2">Recommended Next Steps</h4>
                  <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                    {result.nextSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Important Notice:</strong> This module uses rule-based reference
              comparisons, not AI predictions. Actual fertilizer dosages should be determined from certified soil test
              reports and local agricultural extension recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
