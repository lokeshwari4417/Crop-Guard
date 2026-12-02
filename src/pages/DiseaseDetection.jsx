import React, { useState } from 'react';
import {
  ScanSearch,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Eye,
  Palette,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';
import { loadImageElement } from '../services/imageService';
import { ImageDropzone } from '../components/common/ImageDropzone';

const SUPPORTED_CATEGORIES = [
  'Healthy-looking Leaf',
  'Possible Leaf Spot',
  'Possible Leaf Blight',
  'Possible Yellowing',
  'Possible Rust-like Symptoms',
  'Uncertain / Unable to Estimate',
];

export default function DiseaseDetection() {
  const { addDiseaseRecord, notify } = useApp();
  const [selectedImage, setSelectedImage] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!selectedImage?.dataUrl) {
      setError('Please upload a leaf image first.');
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
        crop: 'Leaf Sample',
        diseaseName: analysis.category,
        isHealthy: analysis.isHealthy,
        greenPercent: analysis.metrics.greenPercent,
        discolorationPercent: analysis.metrics.discolorationPercent,
        analyzedAt: analysis.analyzedAt,
      });

      notify('Local leaf image analysis completed.', 'success');
    } catch (err) {
      setError(err?.message || 'Unable to analyze the selected image.');
      notify(err?.message || 'Image analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const colorBars = result
    ? [
        { label: 'Green Colour', value: result.metrics.greenPercent, color: '#24845B' },
        { label: 'Yellow Colour', value: result.metrics.yellowPercent, color: '#D4A85F' },
        { label: 'Brown Colour', value: result.metrics.brownPercent, color: '#8D5B34' },
        { label: 'Rust-Toned Areas', value: result.metrics.rustPercent, color: '#B45309' },
        { label: 'Dark Spots', value: result.metrics.darkSpotPercent, color: '#2E3A32' },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cg-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4EFE3] text-[#204C35] text-[13px] font-semibold">
            Local Image Analysis • Rule-Based Prediction
          </span>
          <h1 className="cg-section-title">Leaf Condition Estimation</h1>
          <p className="text-[15px] sm:text-base text-[#68756B]">
            Analyze leaf color distribution and visible discoloration locally in your browser using HTML5 Canvas—no
            external servers or cloud models required.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="cg-card p-6 space-y-5">
            <h3 className="cg-card-title">1. Upload Leaf Image</h3>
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
              onClick={handleAnalyze}
              disabled={!selectedImage || analyzing}
              className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Leaf Pixels Locally...
                </>
              ) : (
                <>
                  <ScanSearch className="w-5 h-5" />
                  Run Local Image Analysis
                </>
              )}
            </button>
          </div>

          <div className="cg-card p-6">
            <h4 className="text-base font-bold text-[#204C35] mb-2">Estimated Categories</h4>
            <p className="text-sm text-[#68756B] mb-3.5">
              Deterministic rules classify visual color patterns into these illustrative categories:
            </p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_CATEGORIES.map((cat) => (
                <span
                  key={cat}
                  className={`px-3 py-1 rounded-xl text-[13px] font-medium border ${
                    cat.startsWith('Healthy')
                      ? 'bg-[#E4EFE3] text-[#204C35] border-[#A7C4A0]/60'
                      : 'bg-[#F3F5EA] text-[#1E2C23] border-[#E6EBE3]'
                  }`}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="cg-card p-10 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="w-16 h-16 rounded-2xl bg-[#E4EFE3] text-[#24845B] flex items-center justify-center mb-4">
                <ScanSearch className="w-8 h-8" />
              </div>
              <h3 className="cg-card-title mb-2">Ready for Local Image Analysis</h3>
              <p className="text-[15px] text-[#68756B] max-w-md leading-relaxed">
                Upload a clear, well-lit leaf photo and click{' '}
                <strong className="text-[#1E2C23]">Run Local Image Analysis</strong> to inspect color distribution and
                rule-based estimates.
              </p>
            </div>
          ) : (
            <div className="cg-card p-6 sm:p-7 space-y-6">
              {/* Estimated Result Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6EBE3]">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-semibold mb-2.5 ${
                      result.isHealthy
                        ? 'bg-[#E4EFE3] text-[#204C35]'
                        : 'bg-[#F3F5EA] text-[#204C35] border border-[#D4A85F]'
                    }`}
                  >
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-4 h-4 text-[#24845B]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#D4A85F]" />
                    )}
                    Estimated Result • Rule-Based Prediction
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#204C35]">{result.category}</h3>
                  <p className="text-sm text-[#68756B] mt-1">
                    Approximate Leaf Coverage: <strong className="text-[#1E2C23]">{result.metrics.leafCoveragePercent}%</strong> •
                    Visible Discoloration: <strong className="text-[#1E2C23]">{result.metrics.discolorationPercent}%</strong>
                  </p>
                </div>
              </div>

              {!result.isReliable && (
                <div className="p-4 rounded-xl bg-[#F3F5EA] border border-[#D4A85F]/70 text-[#204C35] text-sm font-medium flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#D4A85F] shrink-0 mt-0.5" />
                  <span>Unable to provide a reliable estimate. Please upload a clearer leaf image.</span>
                </div>
              )}

              {/* Visual Observations */}
              <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] space-y-2">
                <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#24845B]" /> Visual Observations
                </h4>
                <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                  {result.visualObservations.map((obs) => (
                    <li key={obs}>{obs}</li>
                  ))}
                </ul>
              </div>

              {/* Detected Colour Distribution */}
              <div className="space-y-3">
                <h4 className="text-base font-bold text-[#204C35] flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[#24845B]" /> Detected Colour Distribution (Leaf Area)
                </h4>
                <div className="space-y-3">
                  {colorBars.map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex justify-between text-sm font-semibold text-[#1E2C23]">
                        <span>{bar.label}</span>
                        <span>{bar.value}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#E4EFE3] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, bar.value)}%`, backgroundColor: bar.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Possible Symptoms & Basic Care */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <h4 className="text-base font-bold text-[#204C35] mb-2">Possible Symptoms</h4>
                  <ul className="space-y-1.5 text-sm text-[#68756B] list-disc pl-4">
                    {result.possibleSymptoms.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                  <h4 className="text-base font-bold text-[#204C35] mb-2">Basic Care Recommendations</h4>
                  <ul className="space-y-1.5 text-sm text-[#1E2C23] list-disc pl-4">
                    {result.careRecommendations.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Important Limitations */}
          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <ShieldAlert className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1E2C23]">Important Limitations:</strong> This tool performs local pixel-color
              analysis to produce an estimated, rule-based result. It is not a scientific disease diagnosis and cannot
              confirm specific pathogens. Consult an agricultural specialist for confirmed diagnosis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
