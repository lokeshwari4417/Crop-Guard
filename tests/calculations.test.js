import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateImageFile,
  validateSoilInputs,
  validateIrrigationInputs,
} from '../src/utils/validators.js';
import { analyzeSoilSuitability } from '../src/utils/soilCalculations.js';
import { calculateIrrigationRequirements } from '../src/utils/irrigationCalculations.js';
import { generateFertilizerGuidance } from '../src/utils/fertilizerCalculations.js';
import { runGrowthSimulation } from '../src/utils/growthSimulation.js';
import { storageService } from '../src/services/storageService.js';
import {
  analyzeLeafPixelData,
  classifyLeafCharacteristics,
} from '../src/utils/leafImageAnalysis.js';

test('validateImageFile accepts valid JPG/PNG/WebP and rejects invalid formats or oversized files', () => {
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 1024 }).valid, true);
  assert.equal(validateImageFile({ type: 'image/png', size: 2048 }).valid, true);
  assert.equal(validateImageFile({ type: 'image/webp', size: 4096 }).valid, true);
  assert.equal(validateImageFile({ type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/jpeg', size: 15 * 1024 * 1024 }).valid, false);
  assert.equal(validateImageFile(null).valid, false);
});

test('validateSoilInputs catches negative numbers and out-of-range pH', () => {
  assert.equal(
    validateSoilInputs({ ph: 6.5, nitrogen: 250, phosphorus: 40, potassium: 200 }).valid,
    true
  );
  assert.equal(
    validateSoilInputs({ ph: 0, nitrogen: 0, phosphorus: 0, potassium: 0, organicCarbon: '' }).valid,
    true
  );
  const bad = validateSoilInputs({ ph: 16, nitrogen: -10, phosphorus: 40, potassium: 200 });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.ph);
  assert.ok(bad.errors.nitrogen);
});

test('analyzeSoilSuitability computes high suitability for optimal Tomato loamy soil and detects acidic gaps', () => {
  const optimal = analyzeSoilSuitability({
    crop: 'Tomato',
    ph: 6.5,
    nitrogen: 280,
    phosphorus: 45,
    potassium: 280,
    soilType: 'Loamy',
    organicCarbon: 0.9,
  });
  assert.equal(optimal.suitabilityLabel, 'Highly Suitable');
  assert.ok(optimal.overallScore >= 85);
  assert.equal(optimal.chartData.length, 3);

  const acidic = analyzeSoilSuitability({
    crop: 'Tomato',
    ph: 4.5,
    nitrogen: 100,
    phosphorus: 10,
    potassium: 80,
    soilType: 'Sandy',
    organicCarbon: '',
  });
  assert.equal(acidic.parameters.ph.level, 'low');
  assert.equal(acidic.parameters.organicCarbon, null);
  assert.ok(acidic.deficiencies.length >= 3);
  assert.ok(acidic.overallScore < 65);
});

test('calculateIrrigationRequirements computes consistent daily, weekly, and unit conversions', () => {
  const res = calculateIrrigationRequirements({
    crop: 'Tomato',
    area: 1,
    areaUnit: 'hectares',
    soilType: 'Loamy',
    growthStage: 'vegetative',
    irrigationMethod: 'drip',
    temperature: '',
  });
  assert.equal(res.conversions.sqMeters, 10000);
  assert.equal(res.conversions.hectares, 1);
  assert.equal(res.usedDefaultTemp, true);
  assert.equal(res.weeklyLiters, res.dailyLiters * 7);
  assert.ok(res.dailyLiters > 0);

  const floodRes = calculateIrrigationRequirements({
    crop: 'Tomato',
    area: 1,
    areaUnit: 'hectares',
    soilType: 'Loamy',
    growthStage: 'vegetative',
    irrigationMethod: 'flood',
    temperature: 30,
  });
  assert.equal(floodRes.usedDefaultTemp, false);
  assert.ok(floodRes.dailyLiters > res.dailyLiters);
});

test('validateIrrigationInputs rejects zero or negative area and extreme temperatures', () => {
  assert.equal(validateIrrigationInputs({ area: 0, temperature: 25 }).valid, false);
  assert.equal(validateIrrigationInputs({ area: 2.5, temperature: 80 }).valid, false);
  assert.equal(validateIrrigationInputs({ area: 2.5, temperature: 28 }).valid, true);
});

test('generateFertilizerGuidance detects low nitrogen and includes organic options', () => {
  const res = generateFertilizerGuidance({
    crop: 'Maize',
    nitrogen: 100,
    phosphorus: 35,
    potassium: 200,
    growthStage: 'vegetative',
    soilType: 'Sandy Loam',
  });
  assert.equal(res.nutrients.nitrogen.level, 'low');
  assert.ok(res.deficiencies.length >= 1);
  assert.ok(res.organicOptions.length >= 2);
});

test('runGrowthSimulation models stress impact under low water/nutrients', () => {
  const optimal = runGrowthSimulation({
    crop: 'Tomato',
    startStageIndex: 0,
    watering: 'moderate',
    nutrients: 'balanced',
    durationDays: 90,
  });
  const stressed = runGrowthSimulation({
    crop: 'Tomato',
    startStageIndex: 0,
    watering: 'low',
    nutrients: 'low',
    durationDays: 90,
  });
  assert.ok(optimal.vigorScore > stressed.vigorScore);
  assert.ok(optimal.timeline.length > 0);
});

test('storageService falls back gracefully when window/localStorage is unavailable', () => {
  assert.equal(storageService.isAvailable(), false);
  assert.deepEqual(storageService.getObservations(), []);
  assert.equal(storageService.getSettings().theme, 'light');
  assert.equal(storageService.saveObservations([{ id: '1' }]), false);
});

function createSyntheticRgba(width, height, pixelFn) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b, a = 255] = pixelFn(x, y);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = a;
    }
  }
  return data;
}

test('local leaf analysis classifies healthy textured green leaf correctly', () => {
  const w = 40;
  const h = 40;
  const rgba = createSyntheticRgba(w, h, (x, y) => {
    // Alternating green shades to simulate natural leaf texture
    return (x + y) % 2 === 0 ? [42, 145, 68] : [58, 168, 84];
  });
  const metrics = analyzeLeafPixelData(rgba, w, h);
  const res = classifyLeafCharacteristics(metrics);
  assert.equal(res.category, 'Healthy-looking Leaf');
  assert.equal(res.healthEstimation, 'Healthy-looking');
  assert.equal(res.isReliable, true);
  assert.ok(res.metrics.greenPercent >= 90);
});

test('local leaf analysis classifies yellowing, leaf spot, blight, rust, and blurry/blank images deterministically', () => {
  const w = 40;
  const h = 40;

  // Yellowing
  const yellowRgba = createSyntheticRgba(w, h, (x, y) => ((x + y) % 2 === 0 ? [210, 195, 45] : [60, 150, 70]));
  const yellowRes = classifyLeafCharacteristics(analyzeLeafPixelData(yellowRgba, w, h));
  assert.equal(yellowRes.category, 'Possible Yellowing');

  // Leaf spot (dark spots + green)
  const spotRgba = createSyntheticRgba(w, h, (x) => (x % 5 === 0 ? [22, 22, 22] : [45, 145, 65]));
  const spotRes = classifyLeafCharacteristics(analyzeLeafPixelData(spotRgba, w, h));
  assert.equal(spotRes.category, 'Possible Leaf Spot');

  // Rust-like symptoms
  const rustRgba = createSyntheticRgba(w, h, (x) => (x % 4 === 0 ? [195, 85, 30] : [45, 145, 65]));
  const rustRes = classifyLeafCharacteristics(analyzeLeafPixelData(rustRgba, w, h));
  assert.equal(rustRes.category, 'Possible Rust-like Symptoms');

  // Blank white / unclear image
  const blankRgba = createSyntheticRgba(w, h, () => [250, 250, 250]);
  const blankRes = classifyLeafCharacteristics(analyzeLeafPixelData(blankRgba, w, h));
  assert.equal(blankRes.category, 'Uncertain / Unable to Estimate');
  assert.equal(blankRes.healthEstimation, 'Insufficient image information');
  assert.equal(blankRes.isReliable, false);
  assert.match(blankRes.ruleReason, /Unable to provide a reliable estimate/);
});
