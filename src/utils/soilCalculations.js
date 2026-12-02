import { CROP_SOIL_REQUIREMENTS } from '../data/soilRequirements.js';

function scoreParameter(value, min, optimal, max) {
  if (value >= min && value <= max) {
    const distFromOptimal = Math.abs(value - optimal);
    const halfSpan = Math.max(optimal - min, max - optimal, 1);
    const ratio = Math.min(1, distFromOptimal / halfSpan);
    return Math.round(100 - ratio * 20);
  }
  if (value < min) {
    const deficit = (min - value) / Math.max(min, 1);
    return Math.max(15, Math.round(75 - deficit * 60));
  }
  const excess = (value - max) / Math.max(max, 1);
  return Math.max(20, Math.round(80 - excess * 50));
}

function classifyNutrientStatus(value, min, max) {
  if (value < min) return { status: 'Low (Deficient)', level: 'low' };
  if (value > max) return { status: 'High (Excess)', level: 'high' };
  return { status: 'Optimal', level: 'optimal' };
}

export function analyzeSoilSuitability({
  crop,
  ph,
  nitrogen,
  phosphorus,
  potassium,
  soilType,
  organicCarbon,
}) {
  const req = CROP_SOIL_REQUIREMENTS[crop] || CROP_SOIL_REQUIREMENTS.Tomato;
  const phVal = Number(ph);
  const nVal = Number(nitrogen);
  const pVal = Number(phosphorus);
  const kVal = Number(potassium);
  const hasOC = organicCarbon !== '' && organicCarbon !== undefined && organicCarbon !== null;
  const ocVal = hasOC ? Number(organicCarbon) : null;

  const phScore = scoreParameter(phVal, req.ph.min, req.ph.optimal, req.ph.max);
  const nScore = scoreParameter(nVal, req.nitrogen.min, req.nitrogen.optimal, req.nitrogen.max);
  const pScore = scoreParameter(pVal, req.phosphorus.min, req.phosphorus.optimal, req.phosphorus.max);
  const kScore = scoreParameter(kVal, req.potassium.min, req.potassium.optimal, req.potassium.max);
  const soilMatch = req.preferredSoils.includes(soilType);
  const textureScore = soilMatch ? 100 : 65;

  let ocScore = null;
  if (hasOC) {
    ocScore = ocVal >= req.organicCarbon.min ? 100 : Math.max(30, Math.round((ocVal / req.organicCarbon.min) * 80));
  }

  const weights = hasOC
    ? { ph: 0.25, n: 0.2, p: 0.18, k: 0.18, texture: 0.12, oc: 0.07 }
    : { ph: 0.27, n: 0.21, p: 0.19, k: 0.19, texture: 0.14, oc: 0 };

  const overallScore = Math.round(
    phScore * weights.ph +
      nScore * weights.n +
      pScore * weights.p +
      kScore * weights.k +
      textureScore * weights.texture +
      (ocScore ?? 0) * weights.oc
  );

  let suitabilityLabel = 'Low Suitability';
  if (overallScore >= 80) suitabilityLabel = 'Highly Suitable';
  else if (overallScore >= 60) suitabilityLabel = 'Moderately Suitable';

  const phStatus =
    phVal < req.ph.min
      ? { status: 'Acidic (Below Range)', level: 'low' }
      : phVal > req.ph.max
        ? { status: 'Alkaline (Above Range)', level: 'high' }
        : { status: 'Optimal', level: 'optimal' };

  const nStatus = classifyNutrientStatus(nVal, req.nitrogen.min, req.nitrogen.max);
  const pStatus = classifyNutrientStatus(pVal, req.phosphorus.min, req.phosphorus.max);
  const kStatus = classifyNutrientStatus(kVal, req.potassium.min, req.potassium.max);

  const suitableConditions = [];
  const deficiencies = [];
  const suggestions = [];

  if (phStatus.level === 'optimal') {
    suitableConditions.push(`Soil pH (${phVal}) is within the ideal ${req.ph.min}–${req.ph.max} range for ${crop}.`);
  } else if (phStatus.level === 'low') {
    deficiencies.push(`Soil is more acidic (pH ${phVal}) than ${crop} prefers (${req.ph.min}–${req.ph.max}).`);
    suggestions.push('Consider agricultural lime or dolomite application based on a laboratory buffer-pH test.');
  } else {
    deficiencies.push(`Soil is more alkaline (pH ${phVal}) than ${crop} prefers (${req.ph.min}–${req.ph.max}).`);
    suggestions.push('Incorporate well-decomposed organic compost or gypsum/elemental sulfur per local lab advice.');
  }

  if (soilMatch) {
    suitableConditions.push(`${soilType} soil matches the preferred texture profile for ${crop}.`);
  } else {
    deficiencies.push(`${soilType} is not the primary preferred texture (${req.preferredSoils.join(', ')}).`);
    suggestions.push('Incorporate organic matter/compost to improve structure, drainage, and moisture balance.');
  }

  const nutrientChecks = [
    { name: 'Nitrogen (N)', val: nVal, req: req.nitrogen, status: nStatus },
    { name: 'Phosphorus (P)', val: pVal, req: req.phosphorus, status: pStatus },
    { name: 'Potassium (K)', val: kVal, req: req.potassium, status: kStatus },
  ];

  nutrientChecks.forEach((item) => {
    if (item.status.level === 'optimal') {
      suitableConditions.push(`${item.name} (${item.val} kg/ha) is in the adequate range.`);
    } else if (item.status.level === 'low') {
      deficiencies.push(`${item.name} is below the target minimum of ${item.req.min} kg/ha.`);
      suggestions.push(`Supplement ${item.name} using compost, green manure, or balanced fertilization.`);
    } else {
      deficiencies.push(`${item.name} (${item.val} kg/ha) is above the typical upper threshold (${item.req.max} kg/ha).`);
      suggestions.push(`Avoid additional ${item.name} application until a lab test confirms crop uptake needs.`);
    }
  });

  if (hasOC) {
    if (ocVal >= req.organicCarbon.min) {
      suitableConditions.push(`Organic carbon (${ocVal}%) supports healthy soil microbial activity.`);
    } else {
      deficiencies.push(`Organic carbon (${ocVal}%) is below the recommended ${req.organicCarbon.min}% minimum.`);
      suggestions.push('Apply farmyard manure, vermicompost, or cover-crop residue to build soil organic matter.');
    }
  }

  return {
    crop,
    soilType,
    overallScore,
    suitabilityLabel,
    parameters: {
      ph: { value: phVal, target: `${req.ph.min}–${req.ph.max}`, score: phScore, ...phStatus },
      nitrogen: { value: nVal, target: `${req.nitrogen.min}–${req.nitrogen.max} kg/ha`, optimal: req.nitrogen.optimal, score: nScore, ...nStatus },
      phosphorus: { value: pVal, target: `${req.phosphorus.min}–${req.phosphorus.max} kg/ha`, optimal: req.phosphorus.optimal, score: pScore, ...pStatus },
      potassium: { value: kVal, target: `${req.potassium.min}–${req.potassium.max} kg/ha`, optimal: req.potassium.optimal, score: kScore, ...kStatus },
      organicCarbon: hasOC ? { value: ocVal, target: `>= ${req.organicCarbon.min}%`, score: ocScore } : null,
    },
    chartData: [
      { nutrient: 'Nitrogen (N)', current: nVal, optimal: req.nitrogen.optimal },
      { nutrient: 'Phosphorus (P)', current: pVal, optimal: req.phosphorus.optimal },
      { nutrient: 'Potassium (K)', current: kVal, optimal: req.potassium.optimal },
    ],
    suitableConditions,
    deficiencies,
    suggestions,
    analyzedAt: new Date().toISOString(),
  };
}
