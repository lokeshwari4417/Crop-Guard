const STORAGE_KEYS = {
  DISEASE_HISTORY: 'cropguard_disease_history_v1',
  SOIL_HISTORY: 'cropguard_soil_history_v1',
  IRRIGATION_HISTORY: 'cropguard_irrigation_history_v1',
  FERTILIZER_HISTORY: 'cropguard_fertilizer_history_v1',
  OBSERVATIONS: 'cropguard_observations_v1',
  SETTINGS: 'cropguard_settings_v1',
};

const DEFAULT_SETTINGS = {
  theme: 'light',
  notificationsEnabled: true,
  showDemoAnalytics: true,
  farmName: 'My Agricultural Plot',
  preferredAreaUnit: 'acres',
};

function isStorageAvailable() {
  try {
    const testKey = '__cropguard_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function readJson(key, fallback) {
  if (!isStorageAvailable()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storageService = {
  isAvailable: isStorageAvailable,

  getSettings() {
    return { ...DEFAULT_SETTINGS, ...readJson(STORAGE_KEYS.SETTINGS, {}) };
  },

  saveSettings(settings) {
    const merged = { ...DEFAULT_SETTINGS, ...settings };
    writeJson(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  resetSettings() {
    writeJson(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  },

  getDiseaseHistory() {
    return readJson(STORAGE_KEYS.DISEASE_HISTORY, []);
  },

  addDiseaseRecord(record) {
    const list = this.getDiseaseHistory();
    const updated = [{ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...record }, ...list].slice(0, 50);
    writeJson(STORAGE_KEYS.DISEASE_HISTORY, updated);
    return updated;
  },

  getSoilHistory() {
    return readJson(STORAGE_KEYS.SOIL_HISTORY, []);
  },

  addSoilRecord(record) {
    const list = this.getSoilHistory();
    const updated = [{ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...record }, ...list].slice(0, 50);
    writeJson(STORAGE_KEYS.SOIL_HISTORY, updated);
    return updated;
  },

  getIrrigationHistory() {
    return readJson(STORAGE_KEYS.IRRIGATION_HISTORY, []);
  },

  addIrrigationRecord(record) {
    const list = this.getIrrigationHistory();
    const updated = [{ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...record }, ...list].slice(0, 50);
    writeJson(STORAGE_KEYS.IRRIGATION_HISTORY, updated);
    return updated;
  },

  getFertilizerHistory() {
    return readJson(STORAGE_KEYS.FERTILIZER_HISTORY, []);
  },

  addFertilizerRecord(record) {
    const list = this.getFertilizerHistory();
    const updated = [{ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...record }, ...list].slice(0, 50);
    writeJson(STORAGE_KEYS.FERTILIZER_HISTORY, updated);
    return updated;
  },

  getObservations() {
    return readJson(STORAGE_KEYS.OBSERVATIONS, []);
  },

  saveObservations(observations) {
    return writeJson(STORAGE_KEYS.OBSERVATIONS, observations);
  },

  clearObservations() {
    if (isStorageAvailable()) {
      window.localStorage.removeItem(STORAGE_KEYS.OBSERVATIONS);
    }
  },

  clearActivityHistory() {
    if (isStorageAvailable()) {
      window.localStorage.removeItem(STORAGE_KEYS.DISEASE_HISTORY);
      window.localStorage.removeItem(STORAGE_KEYS.SOIL_HISTORY);
      window.localStorage.removeItem(STORAGE_KEYS.IRRIGATION_HISTORY);
      window.localStorage.removeItem(STORAGE_KEYS.FERTILIZER_HISTORY);
    }
  },
};
