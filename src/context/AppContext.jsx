import React, { createContext, useCallback, useContext, useState } from 'react';
import { storageService } from '../services/storageService';
import { aiService } from '../services/aiService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => storageService.getSettings());
  const [diseaseHistory, setDiseaseHistory] = useState(() => storageService.getDiseaseHistory());
  const [soilHistory, setSoilHistory] = useState(() => storageService.getSoilHistory());
  const [irrigationHistory, setIrrigationHistory] = useState(() => storageService.getIrrigationHistory());
  const [fertilizerHistory, setFertilizerHistory] = useState(() => storageService.getFertilizerHistory());
  const [observations, setObservations] = useState(() => storageService.getObservations());
  const [toasts, setToasts] = useState([]);
  const [aiStatus] = useState(() => aiService.getStatus());

  const notify = useCallback(
    (message, type = 'success') => {
      if (!settings.notificationsEnabled && type === 'info') return;
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [settings.notificationsEnabled]
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addDiseaseRecord = useCallback((record) => {
    const updated = storageService.addDiseaseRecord(record);
    setDiseaseHistory(updated);
  }, []);

  const addSoilRecord = useCallback((record) => {
    const updated = storageService.addSoilRecord(record);
    setSoilHistory(updated);
  }, []);

  const addIrrigationRecord = useCallback((record) => {
    const updated = storageService.addIrrigationRecord(record);
    setIrrigationHistory(updated);
  }, []);

  const addFertilizerRecord = useCallback((record) => {
    const updated = storageService.addFertilizerRecord(record);
    setFertilizerHistory(updated);
  }, []);

  const saveObservations = useCallback(
    (nextObs) => {
      const ok = storageService.saveObservations(nextObs);
      setObservations(nextObs);
      if (!ok && storageService.isAvailable()) {
        notify('Browser storage quota reached. Observation kept for this session only.', 'error');
      }
      return ok;
    },
    [notify]
  );

  const updateSettings = useCallback(
    (partial) => {
      const merged = storageService.saveSettings({ ...settings, ...partial });
      setSettings(merged);
      notify('Preferences updated.', 'success');
    },
    [settings, notify]
  );

  const resetSettings = useCallback(() => {
    const reset = storageService.resetSettings();
    setSettings(reset);
    notify('Application preferences reset to defaults.', 'info');
  }, [notify]);

  const clearObservations = useCallback(() => {
    storageService.clearObservations();
    setObservations([]);
    notify('All locally stored crop observations cleared.', 'info');
  }, [notify]);

  const clearActivityHistory = useCallback(() => {
    storageService.clearActivityHistory();
    setDiseaseHistory([]);
    setSoilHistory([]);
    setIrrigationHistory([]);
    setFertilizerHistory([]);
    notify('All local analysis activity cleared.', 'info');
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        settings,
        diseaseHistory,
        soilHistory,
        irrigationHistory,
        fertilizerHistory,
        observations,
        toasts,
        aiStatus,
        notify,
        dismissToast,
        addDiseaseRecord,
        addSoilRecord,
        addIrrigationRecord,
        addFertilizerRecord,
        saveObservations,
        updateSettings,
        resetSettings,
        clearObservations,
        clearActivityHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
