import React, { useState } from 'react';
import { FileText, Download, CheckSquare, Square, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateAgriculturalReport } from '../services/reportService';

export default function Reports() {
  const {
    settings,
    diseaseHistory,
    soilHistory,
    irrigationHistory,
    fertilizerHistory,
    observations,
    notify,
  } = useApp();

  const [includeSections, setIncludeSections] = useState({
    disease: true,
    soil: true,
    irrigation: true,
    fertilizer: true,
    observations: true,
  });

  const toggle = (key) => {
    setIncludeSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sectionItems = [
    { key: 'disease', title: 'AI Disease Detection & Plant Health Results', count: diseaseHistory.length },
    { key: 'soil', title: 'Soil Suitability Analysis', count: soilHistory.length },
    { key: 'irrigation', title: 'Smart Irrigation Estimates', count: irrigationHistory.length },
    { key: 'fertilizer', title: 'Fertilizer & Nutrient Guidance', count: fertilizerHistory.length },
    { key: 'observations', title: 'Recorded Crop Observations', count: observations.length },
  ];

  const anySelected = Object.values(includeSections).some(Boolean);

  const handleDownload = () => {
    if (!anySelected) {
      notify('Please select at least one section to include in the PDF report.', 'error');
      return;
    }
    const filename = generateAgriculturalReport({
      farmName: settings.farmName,
      includeSections,
      diseaseRecords: diseaseHistory,
      soilRecords: soilHistory,
      irrigationRecords: irrigationHistory,
      fertilizerRecords: fertilizerHistory,
      observations,
    });
    notify(`Downloaded ${filename}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Smart Farm Report Generator</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Compile your genuine local analyses and field observations into a formatted, downloadable PDF report.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cg-card p-6 space-y-5">
          <h3 className="cg-card-title">Select Sections to Include</h3>
          <div className="space-y-3">
            {sectionItems.map((item) => {
              const checked = includeSections[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggle(item.key)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#E4EFE3] border-[#24845B]/60 text-[#204C35]'
                      : 'bg-[#F6F8F2] border-[#E6EBE3] text-[#68756B]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#24845B] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 shrink-0" />
                    )}
                    <span className="text-[15px] font-semibold">{item.title}</span>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-bold text-[#1E2C23] shrink-0">
                    {item.count} records
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!anySelected}
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-5 h-5" />
            Generate &amp; Download PDF Report
          </button>
        </div>

        <div className="lg:col-span-6 cg-card p-6 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="cg-card-title">PDF Report Preview Summary</h3>
              <p className="text-sm text-[#68756B]">Plot: {settings.farmName}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] space-y-2.5 text-sm text-[#68756B]">
            <p className="font-bold text-[#204C35]">Included Report Structure:</p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li>CropGuard Header &amp; Generation Timestamp</li>
              <li>Executive Summary Table of Included Modules</li>
              {includeSections.disease && <li>AI Leaf Disease &amp; Plant Health Table ({diseaseHistory.length} entries)</li>}
              {includeSections.soil && <li>Soil Suitability Scoring Table ({soilHistory.length} entries)</li>}
              {includeSections.irrigation && <li>Irrigation Water Estimate Table ({irrigationHistory.length} entries)</li>}
              {includeSections.fertilizer && <li>Fertilizer &amp; Nutrient Status Table ({fertilizerHistory.length} entries)</li>}
              {includeSections.observations && <li>Crop Monitoring Observation Log ({observations.length} entries)</li>}
              <li>Important Limitations &amp; Agricultural Disclaimer</li>
              <li>Automatic Page Numbers (Page X of Y)</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#204C35]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              CropGuard never fabricates report data. Empty modules are clearly marked with 0 records in the summary
              table.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
