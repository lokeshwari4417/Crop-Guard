import React, { useState } from 'react';
import { Settings as SettingsIcon, Trash2, RotateCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export default function Settings() {
  const {
    settings,
    updateSettings,
    resetSettings,
    clearObservations,
    clearActivityHistory,
    aiStatus,
    observations,
    diseaseHistory,
    soilHistory,
    irrigationHistory,
  } = useApp();

  const [farmName, setFarmName] = useState(settings.farmName);
  const [confirmAction, setConfirmAction] = useState(null);

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    updateSettings({ farmName: farmName.trim() || 'My Agricultural Plot' });
  };

  const handleConfirm = () => {
    if (confirmAction === 'obs') clearObservations();
    if (confirmAction === 'activity') clearActivityHistory();
    if (confirmAction === 'reset') {
      resetSettings();
      setFarmName('My Agricultural Plot');
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="cg-card p-6 sm:p-8">
        <h1 className="cg-section-title">Application Settings</h1>
        <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
          Configure local preferences, farm metadata, and manage browser-stored data. No account or login is required.
        </p>
      </div>

      <form onSubmit={handleSaveGeneral} className="cg-card p-6 sm:p-7 space-y-5">
        <h3 className="cg-card-title flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-[#24845B]" /> General Preferences
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Farm / Plot Name</label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1E2C23] mb-1.5">Default Area Unit</label>
            <select
              value={settings.preferredAreaUnit}
              onChange={(e) => updateSettings({ preferredAreaUnit: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            >
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
              <option value="sqm">Square Meters (m²)</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3] cursor-pointer">
            <div>
              <p className="text-[15px] font-bold text-[#1E2C23]">Toast Notifications</p>
              <p className="text-sm text-[#68756B]">Show informational alerts when preferences or data update.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
              className="w-5 h-5 accent-[#24845B]"
            />
          </label>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/60">
            <div>
              <p className="text-[15px] font-bold text-[#204C35]">Theme Preference</p>
              <p className="text-sm text-[#68756B]">CropGuard uses a high-clarity Botanical Light theme by default.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E6EBE3] text-[13px] font-bold text-[#24845B]">
              <CheckCircle2 className="w-4 h-4" /> Light Botanical
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors cursor-pointer shadow-sm"
        >
          Save Preferences
        </button>
      </form>

      <div className="cg-card p-6 sm:p-7 space-y-4">
        <h3 className="cg-card-title">Local Data Management</h3>
        <p className="text-sm text-[#68756B]">
          LocalStorage Available: <strong className="text-[#1E2C23]">{storageService.isAvailable() ? 'Yes' : 'No'}</strong> •
          Saved Observations: <strong className="text-[#1E2C23]">{observations.length}</strong> • Analysis Records:{' '}
          <strong className="text-[#1E2C23]">{diseaseHistory.length + soilHistory.length + irrigationHistory.length}</strong>
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('obs')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Crop Observations
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('activity')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Analysis Activity
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E6EBE3] bg-[#F3F5EA] text-[#204C35] text-sm font-semibold hover:bg-[#E4EFE3] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Preferences
          </button>
        </div>
      </div>

      <div className="cg-card p-6 flex items-start gap-3.5">
        <ShieldCheck className="w-6 h-6 text-[#24845B] shrink-0 mt-0.5" />
        <div className="text-sm text-[#68756B] space-y-1">
          <p className="text-base font-bold text-[#204C35]">CropGuard v1.0.0</p>
          <p>
            100% Client-Side Agricultural Decision Support System • Image Engine:{' '}
            <strong className="text-[#1E2C23]">{aiStatus.mode}</strong> • No external databases or user tracking.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction === 'obs'
            ? 'Clear All Crop Observations?'
            : confirmAction === 'activity'
              ? 'Clear All Analysis Activity?'
              : 'Reset Application Preferences?'
        }
        description={
          confirmAction === 'obs'
            ? 'This will permanently remove all locally saved crop monitoring observations and photos.'
            : confirmAction === 'activity'
              ? 'This will remove all locally stored disease predictions, soil analyses, irrigation estimates, and fertilizer records.'
              : 'This will restore farm name, area unit, and notification preferences to their default values.'
        }
        confirmLabel={confirmAction === 'reset' ? 'Reset' : 'Clear Data'}
        destructive={confirmAction !== 'reset'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
