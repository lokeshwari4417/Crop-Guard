import React, { useState } from 'react';
import { HeartPulse, CheckCircle2, AlertTriangle, Loader2, ShieldAlert, Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';
import { loadImageElement } from '../services/imageService';
import { ImageDropzone } from '../components/common/ImageDropzone';

export default function PlantHealth() {
  const { addDiseaseRecord, notify } = useApp();
  const [selectedImage, setSelectedImage] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleClassify = async () => {
    if (!selectedImage?.dataUrl) {
      setError('Please upload a plant image first.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const imgEl = await loadImageElement(selectedImage.dataUrl);
      const analysis = await aiService.analyzeLeafImage(imgEl);
      setResult(analysis);

      addDiseaseRecord({
        crop: 'Plant Foliage',
        diseaseName: analysis.healthEstimation,
        isHealthy: analysis.healthEstimation === 'Healthy-looking',
        greenPercent: analysis.metrics.greenPercent,
        discolorationPercent: analysis.metrics.discolorationPercent,
        analyzedAt: analysis.analyzedAt,
      });

      notify('Local plant health estimation completed.', 'success');
    } catch (err) {
      setError(err?.message || 'Unable to analyze the selected image.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4EFE3] text-[#204C35] text-[13px] font-semibold mb-2">
          Local Image Analysis • Visual Health Estimate
        </span>
        <h1 className="cg-section-title">Plant Health Classification</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Estimate visible foliage discoloration locally in your browser using pixel color ratios, paired with general
          plant-care guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cg-card p-6 space-y-5 self-start">
          <h3 className="cg-card-title">Upload Plant Image</h3>
          <ImageDropzone
            previewUrl={selectedImage?.dataUrl}
            fileName={selectedImage?.fileName}
            onImageSelected={(img) => {
              setSelectedImage(img);
              setResult(null);
              setError(null);
            }}
            onImageCleared={() => {
              setSelectedImage(null);
              setResult(null);
              setError(null);
            }}
          />

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleClassify}
            disabled={!selectedImage || analyzing}
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Visual Characteristics...
              </>
            ) : (
              <>
                <HeartPulse className="w-5 h-5" />
                Estimate Plant Health
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="cg-card p-10 flex flex-col items-center justify-center text-center min-h-[360px]">
              <div className="w-16 h-16 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center mb-4">
                <HeartPulse className="w-8 h-8" />
              </div>
              <h3 className="cg-card-title mb-2">Plant Health Summary</h3>
              <p className="text-[15px] text-[#68756B] max-w-md leading-relaxed">
                Upload a plant leaf photo and click <strong className="text-[#1E2C23]">Estimate Plant Health</strong> to
                evaluate visible green coverage versus discoloration.
              </p>
            </div>
          ) : (
            <div className="cg-card p-6 sm:p-7 space-y-6">
              <div className="p-5 rounded-2xl border border-[#E6EBE3] bg-[#F3F5EA] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      result.healthEstimation === 'Healthy-looking'
                        ? 'bg-[#E4EFE3] text-[#24845B]'
                        : 'bg-white border border-[#D4A85F] text-[#D4A85F]'
                    }`}
                  >
                    {result.healthEstimation === 'Healthy-looking' ? (
                      <CheckCircle2 className="w-7 h-7" />
                    ) : (
                      <AlertTriangle className="w-7 h-7" />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-bold uppercase tracking-wider text-[#68756B]">
                      Estimated Result • Visual Assessment
                    </p>
                    <h3 className="text-2xl font-extrabold text-[#204C35]">{result.healthEstimation}</h3>
                    <p className="text-sm text-[#68756B]">Rule-Based Category: {result.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[#68756B]">Green Share</p>
                  <p className="text-3xl font-extrabold text-[#24845B]">{result.metrics.greenPercent}%</p>
                </div>
              </div>

              {!result.isReliable && (
                <div className="p-4 rounded-xl bg-[#F3F5EA] border border-[#D4A85F]/70 text-[#204C35] text-sm font-medium">
                  Unable to provide a reliable estimate. Please upload a clearer leaf image.
                </div>
              )}

              <div>
                <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2 mb-3">
                  <Palette className="w-5 h-5 text-[#24845B]" /> Visual Metrics Summary
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Leaf Coverage', val: `${result.metrics.leafCoveragePercent}%` },
                    { label: 'Green Area', val: `${result.metrics.greenPercent}%` },
                    { label: 'Yellow / Brown', val: `${(result.metrics.yellowPercent + result.metrics.brownPercent).toFixed(1)}%` },
                    { label: 'Dark Spots', val: `${result.metrics.darkSpotPercent}%` },
                  ].map((m) => (
                    <div key={m.label} className="p-4 rounded-2xl border border-[#E6EBE3] bg-[#F6F8F2]">
                      <p className="text-[13px] text-[#68756B] font-medium">{m.label}</p>
                      <p className="text-xl font-extrabold text-[#204C35] mt-1">{m.val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50 space-y-2.5">
                <span className="inline-block text-[13px] font-bold uppercase tracking-wider text-[#204C35]">
                  General Plant-Care Recommendations
                </span>
                <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                  {result.careRecommendations.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <ShieldAlert className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Important Limitations:</strong> These are visual estimates derived from
              local image color characteristics, not confirmed plant-health measurements or scientific diagnoses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
