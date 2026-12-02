import React, { useState } from 'react';
import { Camera, Plus, Edit3, Trash2, GitCompare, CheckSquare, Square, Sparkles, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CROPS_DATA } from '../data/crops';
import { createCompressedThumbnail, loadImageElement } from '../services/imageService';
import { aiService } from '../services/aiService';
import { ImageDropzone } from '../components/common/ImageDropzone';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const HEALTH_OPTIONS = ['Healthy', 'Mild Stress', 'Suspected Disease', 'Recovering'];

export default function CropMonitoring() {
  const { observations, saveObservations, aiStatus, notify } = useApp();

  const [editingId, setEditingId] = useState(null);
  const [cropName, setCropName] = useState('Tomato');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [healthStatus, setHealthStatus] = useState('Healthy');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState('');
  const [formError, setFormError] = useState(null);

  const [compareIds, setCompareIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [aiCheckingId, setAiCheckingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setCropName('Tomato');
    setDate(new Date().toISOString().slice(0, 10));
    setHealthStatus('Healthy');
    setNotes('');
    setImagePreview(null);
    setImageName('');
    setFormError(null);
  };

  const handleImageSelected = async ({ file, fileName }) => {
    try {
      const { thumbnailUrl } = await createCompressedThumbnail(file, 520, 0.78);
      setImagePreview(thumbnailUrl);
      setImageName(fileName);
      setFormError(null);
    } catch (err) {
      setFormError(err?.message || 'Failed to process image.');
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!cropName.trim()) {
      setFormError('Please enter a crop name.');
      return;
    }
    if (!date) {
      setFormError('Please select an observation date.');
      return;
    }
    setFormError(null);

    if (editingId) {
      const updated = observations.map((obs) =>
        obs.id === editingId
          ? {
              ...obs,
              cropName: cropName.trim(),
              date,
              healthStatus,
              notes: notes.trim(),
              imageUrl: imagePreview,
              imageName,
              updatedAt: new Date().toISOString(),
            }
          : obs
      );
      saveObservations(updated);
      notify('Crop observation updated.', 'success');
    } else {
      const newObs = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        cropName: cropName.trim(),
        date,
        healthStatus,
        notes: notes.trim(),
        imageUrl: imagePreview,
        imageName,
        aiPrediction: null,
        createdAt: new Date().toISOString(),
      };
      saveObservations([newObs, ...observations]);
      notify('Crop observation saved locally.', 'success');
    }
    resetForm();
  };

  const handleEdit = (obs) => {
    setEditingId(obs.id);
    setCropName(obs.cropName);
    setDate(obs.date);
    setHealthStatus(obs.healthStatus);
    setNotes(obs.notes || '');
    setImagePreview(obs.imageUrl || null);
    setImageName(obs.imageName || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    const updated = observations.filter((o) => o.id !== deleteTarget.id);
    saveObservations(updated);
    setCompareIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    if (editingId === deleteTarget.id) resetForm();
    setDeleteTarget(null);
    notify('Observation deleted.', 'info');
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleRunAiOnObservation = async (obs) => {
    if (!obs.imageUrl) return;
    setAiCheckingId(obs.id);
    try {
      const imgEl = await loadImageElement(obs.imageUrl);
      const pred = await aiService.analyzeLeafImage(imgEl);
      const updated = observations.map((item) =>
        item.id === obs.id
          ? {
              ...item,
              aiPrediction: {
                crop: obs.cropName,
                diseaseName: pred.category,
                greenPercent: pred.metrics.greenPercent,
                isHealthy: pred.isHealthy,
              },
            }
          : item
      );
      saveObservations(updated);
      notify('Local visual estimate attached to observation.', 'success');
    } catch (err) {
      notify(err?.message || 'Local image analysis failed.', 'error');
    } finally {
      setAiCheckingId(null);
    }
  };

  const comparedItems = observations.filter((o) => compareIds.includes(o.id));

  return (
    <div className="space-y-6">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Crop Monitoring &amp; Comparison</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Log dated field observations locally, attach leaf photos, and compare two or more observations side by side.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-5 cg-card p-6 space-y-4 self-start">
          <div className="flex items-center justify-between">
            <h3 className="cg-card-title">
              {editingId ? 'Edit Observation' : 'New Crop Observation'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-sm font-semibold text-[#68756B] hover:text-[#1E2C23] cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Crop Name</label>
              <input
                list="crop-suggestions"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
              <datalist id="crop-suggestions">
                {CROPS_DATA.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Observation Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">User-Recorded Health Status</label>
            <select
              value={healthStatus}
              onChange={(e) => setHealthStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              {HEALTH_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Field Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe leaf color, spots, soil moisture, or weather notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Crop Photo (Optional)</label>
            <ImageDropzone
              compact
              previewUrl={imagePreview}
              fileName={imageName}
              label="Attach observation photo"
              onImageSelected={handleImageSelected}
              onImageCleared={() => {
                setImagePreview(null);
                setImageName('');
              }}
            />
          </div>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Plus className="w-5 h-5" />
            {editingId ? 'Update Observation' : 'Save Observation'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          {comparedItems.length >= 2 && (
            <div className="cg-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="cg-card-title flex items-center gap-2">
                  <GitCompare className="w-5 h-5 text-[#24845B]" />
                  Side-by-Side Comparison ({comparedItems.length} Selected)
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-sm font-semibold text-[#68756B] hover:text-[#1E2C23] cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {comparedItems.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-[#E6EBE3] bg-[#F6F8F2] overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.cropName} className="w-full h-48 object-cover bg-white" />
                    ) : (
                      <div className="w-full h-48 bg-[#F3F5EA] flex items-center justify-center text-sm text-[#68756B]">
                        No image attached
                      </div>
                    )}
                    <div className="p-4 space-y-1.5 text-sm">
                      <div className="flex justify-between font-bold text-[#1E2C23]">
                        <span>{item.cropName}</span>
                        <span>{item.date}</span>
                      </div>
                      <p className="text-[#204C35] font-semibold">User Status: {item.healthStatus}</p>
                      {item.aiPrediction && (
                        <p className="text-[#24845B] font-semibold">
                          AI Prediction: {item.aiPrediction.diseaseName} ({item.aiPrediction.confidencePercent}%)
                        </p>
                      )}
                      <p className="text-[#68756B]">{item.notes || 'No notes recorded.'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="cg-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="cg-card-title">Saved Observations ({observations.length})</h3>
              <span className="text-sm text-[#68756B]">Select 2+ observations to compare</span>
            </div>

            {observations.length === 0 ? (
              <div className="py-12 text-center space-y-2 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3] px-4">
                <div className="w-14 h-14 rounded-2xl bg-white text-[#24845B] flex items-center justify-center mx-auto shadow-xs">
                  <Camera className="w-7 h-7" />
                </div>
                <p className="text-base font-bold text-[#204C35]">No observations recorded yet</p>
                <p className="text-sm text-[#68756B] max-w-sm mx-auto">
                  Add your first crop observation on the left to start tracking field health locally.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {observations.map((obs) => {
                  const isCompared = compareIds.includes(obs.id);
                  return (
                    <div
                      key={obs.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row gap-4 ${
                        isCompared ? 'border-[#24845B] bg-[#E4EFE3]/55' : 'border-[#E6EBE3] bg-[#F6F8F2]'
                      }`}
                    >
                      {obs.imageUrl && (
                        <img
                          src={obs.imageUrl}
                          alt={obs.cropName}
                          className="w-full sm:w-32 h-32 rounded-xl object-cover border border-[#E6EBE3] bg-white shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-base font-bold text-[#1E2C23]">{obs.cropName}</h4>
                            <p className="text-sm text-[#68756B]">{obs.date}</p>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#204C35]">
                            User: {obs.healthStatus}
                          </span>
                        </div>
                        {obs.notes && <p className="text-sm text-[#68756B] leading-relaxed">{obs.notes}</p>}
                        {obs.aiPrediction && (
                          <p className="text-sm font-semibold text-[#24845B]">
                            Local Visual Estimate: {obs.aiPrediction.diseaseName} (
                            {obs.aiPrediction.greenPercent !== undefined
                              ? `${obs.aiPrediction.greenPercent}% green`
                              : `${obs.aiPrediction.confidencePercent}%`}
                            )
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => toggleCompare(obs.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#1E2C23] hover:bg-[#E4EFE3] cursor-pointer"
                          >
                            {isCompared ? (
                              <CheckSquare className="w-4 h-4 text-[#24845B]" />
                            ) : (
                              <Square className="w-4 h-4 text-[#68756B]" />
                            )}
                            Compare
                          </button>
                          {obs.imageUrl && aiStatus.status === 'ready' && (
                            <button
                              type="button"
                              onClick={() => handleRunAiOnObservation(obs)}
                              disabled={aiCheckingId === obs.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#24845B] hover:bg-[#E4EFE3] cursor-pointer"
                            >
                              <Sparkles className="w-4 h-4" />
                              {aiCheckingId === obs.id ? 'Checking...' : 'Run AI Check'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleEdit(obs)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#1E2C23] hover:bg-[#E4EFE3] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(obs)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-red-200 text-[13px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E6EBE3] flex items-start gap-3 text-sm text-[#68756B]">
            <Info className="w-5 h-5 text-[#24845B] shrink-0 mt-0.5" />
            <p>
              Observations are saved in browser LocalStorage. User-entered health statuses are stored separately from
              optional TensorFlow.js AI predictions.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Observation"
        description={`Are you sure you want to delete the ${deleteTarget?.cropName || ''} observation from ${deleteTarget?.date || ''}? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
