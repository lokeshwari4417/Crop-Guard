export const AREA_UNITS = [
  { id: 'acres', label: 'Acres', toSqMeters: 4046.8564 },
  { id: 'hectares', label: 'Hectares', toSqMeters: 10000 },
  { id: 'sqm', label: 'Square Meters (m²)', toSqMeters: 1 },
];

export const GROWTH_STAGES = [
  { id: 'initial', label: 'Initial / Germination', factor: 0.65 },
  { id: 'vegetative', label: 'Vegetative Growth', factor: 1.0 },
  { id: 'flowering', label: 'Flowering / Pollination', factor: 1.15 },
  { id: 'fruiting', label: 'Fruiting / Grain Filling', factor: 1.1 },
  { id: 'maturity', label: 'Late / Maturity', factor: 0.75 },
];

export const IRRIGATION_METHODS = [
  {
    id: 'drip',
    label: 'Drip Irrigation',
    efficiency: 0.9,
    frequencyDays: 2,
    note: 'Highest water-use efficiency; delivers water directly to the root zone.',
  },
  {
    id: 'sprinkler',
    label: 'Sprinkler Irrigation',
    efficiency: 0.75,
    frequencyDays: 4,
    note: 'Good uniform coverage; avoid evening runs on blight-prone crops.',
  },
  {
    id: 'furrow',
    label: 'Furrow Irrigation',
    efficiency: 0.6,
    frequencyDays: 6,
    note: 'Moderate efficiency; suitable for row crops on gentle slopes.',
  },
  {
    id: 'flood',
    label: 'Surface / Flood Irrigation',
    efficiency: 0.5,
    frequencyDays: 7,
    note: 'Lower efficiency due to evaporation and deep percolation losses.',
  },
];

// Base crop daily water need (mm/day under moderate 25°C reference assumption)
export const CROP_WATER_BASE_MM = {
  Rice: 7.5,
  Wheat: 4.2,
  Maize: 5.0,
  Tomato: 4.8,
  Potato: 4.6,
  Onion: 3.8,
  Cotton: 5.4,
  Groundnut: 4.0,
  Sugarcane: 6.8,
  Banana: 6.2,
  Chilli: 4.5,
  Brinjal: 4.7,
};

// Soil retention & infiltration adjustment factor
export const SOIL_WATER_FACTORS = {
  Sandy: { retentionFactor: 1.18, frequencyMultiplier: 0.75, note: 'Drains rapidly; requires lighter, more frequent irrigation.' },
  'Sandy Loam': { retentionFactor: 1.08, frequencyMultiplier: 0.9, note: 'Good drainage with moderate water holding capacity.' },
  Loamy: { retentionFactor: 1.0, frequencyMultiplier: 1.0, note: 'Balanced water retention and aeration.' },
  'Silt Loam': { retentionFactor: 0.96, frequencyMultiplier: 1.05, note: 'Holds moisture well; avoid surface crusting.' },
  'Clay Loam': { retentionFactor: 0.92, frequencyMultiplier: 1.15, note: 'High moisture retention; longer intervals between runs.' },
  Clayey: { retentionFactor: 0.88, frequencyMultiplier: 1.25, note: 'Slow infiltration and high retention; guard against waterlogging.' },
  'Black Cotton (Vertisol)': { retentionFactor: 0.9, frequencyMultiplier: 1.2, note: 'High water-holding capacity; prone to cracking when dry.' },
};
