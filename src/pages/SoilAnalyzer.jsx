import React, { useState } from 'react';
import { FlaskConical, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { CROP_SOIL_REQUIREMENTS, SOIL_TYPES } from '../data/soilRequirements';
import { validateSoilInputs } from '../utils/validators';
import { analyzeSoilSuitability } from '../utils/soilCalculations';
import { useApp } from '../context/AppContext';

export default function SoilAnalyzer() {
  const { addSoilRecord, notify } = useApp();
  const cropNames = Object.keys(CROP_SOIL_REQUIREMENTS);

  const [form, setForm] = useState({
    crop: 'Tomato',
    ph: '6.4',
    nitrogen: '240',
    phosphorus: '38',
    potassium: '220',
    soilType: 'Loamy',
    organicCarbon: '0.75',
  });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validateSoilInputs(form);
    if (!check.valid) {
      setErrors(check.errors);
      notify('Please correct the highlighted soil input values.', 'error');
      return;
    }
    setErrors({});
    const analysis = analyzeSoilSuitability(form);
    setResult(analysis);
    addSoilRecord(analysis);
    notify(`Soil suitability analyzed for ${form.crop}.`, 'success');
  };

  const statusBadge = (level) => {
    if (level === 'optimal') return 'bg-[#E4EFE3] text-[#204C35] border-[#A7C4A0]';
    if (level === 'high') return 'bg-[#F3F5EA] text-[#204C35] border-[#D4A85F]';
    return 'bg-[#F3F5EA] text-[#92400E] border-[#D4A85F]';
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Soil Suitability Analyzer</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Compare your soil parameters against crop-specific agronomic reference ranges using a transparent
          rule-based scoring algorithm.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 cg-card p-6 space-y-4 self-start">
          <h3 className="cg-card-title">Soil Parameters</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Target Crop</label>
              <select
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              >
                {cropNames.map((c) => (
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Soil pH (0–14)</label>
              <input
                type="number"
                step="0.1"
                value={form.ph}
                onChange={(e) => setForm({ ...form, ph: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.ph && <p className="text-[13px] text-red-600 mt-1">{errors.ph}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">
                Organic Carbon % (Optional)
              </label>
              <input
                type="number"
                step="0.05"
                value={form.organicCarbon}
                onChange={(e) => setForm({ ...form, organicCarbon: e.target.value })}
                placeholder="e.g. 0.75"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.organicCarbon && <p className="text-[13px] text-red-600 mt-1">{errors.organicCarbon}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">N (kg/ha)</label>
              <input
                type="number"
                value={form.nitrogen}
                onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.nitrogen && <p className="text-[13px] text-red-600 mt-1">{errors.nitrogen}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">P (kg/ha)</label>
              <input
                type="number"
                value={form.phosphorus}
                onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.phosphorus && <p className="text-[13px] text-red-600 mt-1">{errors.phosphorus}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">K (kg/ha)</label>
              <input
                type="number"
                value={form.potassium}
                onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              {errors.potassium && <p className="text-[13px] text-red-600 mt-1">{errors.potassium}</p>}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <FlaskConical className="w-5 h-5" />
            Analyze Soil Suitability
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="cg-card p-10 flex flex-col items-center justify-center text-center min-h-[380px]">
              <div className="w-16 h-16 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center mb-4">
                <FlaskConical className="w-8 h-8" />
              </div>
              <h3 className="cg-card-title mb-2">Enter Soil Values to Analyze</h3>
              <p className="text-[15px] text-[#68756B] max-w-md leading-relaxed">
                Provide your soil pH, NPK values, and soil texture to compute a rule-based crop suitability score.
              </p>
            </div>
          ) : (
            <div className="cg-card p-6 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6EBE3]">
                <div>
                  <span className="text-[13px] font-bold uppercase tracking-wider text-[#24845B]">
                    Rule-Based Suitability Score
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#204C35] mt-0.5">
                    {result.crop} — {result.suitabilityLabel}
                  </h3>
                  <p className="text-sm text-[#68756B]">Soil Texture: {result.soilType}</p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-extrabold text-[#24845B]">{result.overallScore}/100</p>
                  <p className="text-[13px] text-[#68756B]">Overall Index</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: 'Soil pH', data: result.parameters.ph, unit: '' },
                  { label: 'Nitrogen', data: result.parameters.nitrogen, unit: ' kg/ha' },
                  { label: 'Phosphorus', data: result.parameters.phosphorus, unit: ' kg/ha' },
                  { label: 'Potassium', data: result.parameters.potassium, unit: ' kg/ha' },
                ].map((param) => (
                  <div key={param.label} className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] space-y-2">
                    <p className="text-[13px] font-semibold text-[#68756B]">{param.label}</p>
                    <p className="text-xl font-extrabold text-[#1E2C23]">
                      {param.data.value}
                      <span className="text-[13px] font-normal text-[#68756B]">{param.unit}</span>
                    </p>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-lg text-[13px] font-semibold border ${statusBadge(
                        param.data.level
                      )}`}
                    >
                      {param.data.status}
                    </span>
                    <p className="text-[13px] text-[#68756B]">Target: {param.data.target}</p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-base font-bold text-[#1E2C23] mb-3">
                  Nutrient Comparison (Current vs. Optimal kg/ha)
                </h4>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE3" />
                      <XAxis dataKey="nutrient" tick={{ fontSize: 12, fill: '#68756B' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#68756B' }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 13 }} />
                      <Bar dataKey="current" name="Entered Value" fill="#24845B" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="optimal" name="Crop Optimal" fill="#204C35" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                  <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2 mb-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#24845B]" /> Suitable Conditions
                  </h4>
                  {result.suitableConditions.length === 0 ? (
                    <p className="text-sm text-[#68756B]">No parameters are currently in the optimal range.</p>
                  ) : (
                    <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                      {result.suitableConditions.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-5 rounded-2xl bg-[#F3F5EA] border border-[#D4A85F]/60">
                  <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2 mb-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#D4A85F]" /> Potential Deficiencies / Gaps
                  </h4>
                  {result.deficiencies.length === 0 ? (
                    <p className="text-sm text-[#68756B]">No major deficiencies detected against reference ranges.</p>
                  ) : (
                    <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                      {result.deficiencies.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {result.suggestions.length > 0 && (
                <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <h4 className="text-base font-bold text-[#204C35] mb-2">Improvement Suggestions</h4>
                  <ul className="space-y-1.5 text-sm text-[#68756B] list-disc pl-4">
                    {result.suggestions.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Note:</strong> Results are preliminary rule-based estimates. Certified
              laboratory soil testing is recommended before making major soil amendment decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
