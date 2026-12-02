import { CROP_SOIL_REQUIREMENTS } from '../data/soilRequirements.js';

const STAGE_PRIORITY = {
  initial: 'Root establishment & phosphorus availability are key at early growth.',
  vegetative: 'Nitrogen supports leafy canopy development during vegetative growth.',
  flowering: 'Balanced phosphorus and potassium support flowering and pollination.',
  fruiting: 'Potassium is especially important for fruit/grain filling and quality.',
  maturity: 'Avoid excess nitrogen during maturity to prevent delayed ripening.',
};

function evaluateStatus(value, min, max) {
  if (value < min) return { label: 'Deficient (Low)', level: 'low' };
  if (value > max) return { label: 'Sufficient / High', level: 'high' };
  return { label: 'Adequate (Optimal)', level: 'optimal' };
}

export function generateFertilizerGuidance({
  crop,
  nitrogen,
  phosphorus,
  potassium,
  growthStage,
  soilType,
}) {
  const req = CROP_SOIL_REQUIREMENTS[crop] || CROP_SOIL_REQUIREMENTS.Tomato;
  const nVal = Number(nitrogen);
  const pVal = Number(phosphorus);
  const kVal = Number(potassium);

  const nStatus = evaluateStatus(nVal, req.nitrogen.min, req.nitrogen.max);
  const pStatus = evaluateStatus(pVal, req.phosphorus.min, req.phosphorus.max);
  const kStatus = evaluateStatus(kVal, req.potassium.min, req.potassium.max);

  const deficiencies = [];
  const organicOptions = [
    {
      name: 'Well-Decomposed Compost / FYM',
      benefit: 'Improves soil structure, microbial life, and supplies slow-release macro & micronutrients.',
    },
    {
      name: 'Vermicompost',
      benefit: 'Rich in humus, beneficial microbes, and plant-available nitrogen and phosphorus.',
    },
  ];
  const generalGuidance = [];
  const nextSteps = [];

  if (nStatus.level === 'low') {
    deficiencies.push(`Nitrogen (${nVal} kg/ha) is below the reference minimum (${req.nitrogen.min} kg/ha).`);
    organicOptions.push({
      name: 'Green Manure / Legume Cover Crop / Neem Cake',
      benefit: 'Supports gradual nitrogen enrichment and reduces leaching in light soils.',
    });
    generalGuidance.push('Split nitrogen applications across active vegetative stages rather than applying all at once.');
  } else if (nStatus.level === 'high') {
    generalGuidance.push('Nitrogen is already high; avoid extra nitrogen inputs to prevent excessive vegetative growth and lodging.');
  } else {
    generalGuidance.push('Nitrogen is within the adequate range; maintain with periodic organic matter.');
  }

  if (pStatus.level === 'low') {
    deficiencies.push(`Phosphorus (${pVal} kg/ha) is below the reference minimum (${req.phosphorus.min} kg/ha).`);
    organicOptions.push({
      name: 'Rock Phosphate + Phosphate-Solubilizing Bacteria (PSB)',
      benefit: 'Helps release bound phosphorus naturally, especially when mixed with compost.',
    });
    generalGuidance.push('Phosphorus is best incorporated near the root zone during early establishment.');
  } else {
    generalGuidance.push('Phosphorus levels are adequate for current crop needs.');
  }

  if (kStatus.level === 'low') {
    deficiencies.push(`Potassium (${kVal} kg/ha) is below the reference minimum (${req.potassium.min} kg/ha).`);
    organicOptions.push({
      name: 'Wood Ash / Composted Banana Peel / Potash-Mobilizing Biofertilizer',
      benefit: 'Provides natural potassium support for flowering, fruit quality, and stress tolerance.',
    });
    generalGuidance.push('Potassium supports water regulation, disease resilience, and fruit/grain quality.');
  } else {
    generalGuidance.push('Potassium levels are adequate to high.');
  }

  if (soilType === 'Sandy' || soilType === 'Sandy Loam') {
    generalGuidance.push('In sandy soils, nutrients leach quickly; prefer smaller, split applications alongside organic mulch.');
  }

  nextSteps.push(STAGE_PRIORITY[growthStage] || STAGE_PRIORITY.vegetative);
  nextSteps.push('Confirm exact fertilizer rates using a certified soil testing laboratory report.');
  nextSteps.push('Consult local agricultural extension recommendations before applying synthetic fertilizers.');

  return {
    crop,
    soilType,
    growthStage,
    nutrients: {
      nitrogen: { value: nVal, range: `${req.nitrogen.min}–${req.nitrogen.max} kg/ha`, ...nStatus },
      phosphorus: { value: pVal, range: `${req.phosphorus.min}–${req.phosphorus.max} kg/ha`, ...pStatus },
      potassium: { value: kVal, range: `${req.potassium.min}–${req.potassium.max} kg/ha`, ...kStatus },
    },
    deficiencies,
    organicOptions,
    generalGuidance,
    nextSteps,
    generatedAt: new Date().toISOString(),
  };
}
