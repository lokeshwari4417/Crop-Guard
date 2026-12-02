export const CATEGORY_DETAILS = {
  'Healthy-looking Leaf': {
    isHealthy: true,
    possibleSymptoms: [
      'Predominantly uniform green foliage coloration',
      'Minimal yellowing, browning, or dark spotting detected',
    ],
    careRecommendations: [
      'Maintain consistent watering at the plant base rather than wetting leaves',
      'Continue periodic visual checks of upper and lower leaf surfaces',
      'Keep balanced soil nutrition and good spacing for airflow',
    ],
  },
  'Possible Leaf Spot': {
    isHealthy: false,
    possibleSymptoms: [
      'Localized dark or necrotic spot regions detected on the leaf surface',
      'Possible surrounding brown or yellowed margins',
    ],
    careRecommendations: [
      'Inspect neighboring leaves for similar dark circular spots',
      'Avoid overhead watering that can splash spores across foliage',
      'Remove heavily spotted lower leaves with clean tools and consult a local agronomy advisor',
    ],
  },
  'Possible Leaf Blight': {
    isHealthy: false,
    possibleSymptoms: [
      'Noticeable brown or dry-looking tissue patches across the leaf',
      'Combined browning and darkened areas suggesting possible blight-like stress',
    ],
    careRecommendations: [
      'Improve air circulation around plants and avoid late-evening foliage watering',
      'Check stem and lower canopy for spreading brown patches',
      'Seek local agricultural extension guidance before applying any crop protection products',
    ],
  },
  'Possible Yellowing': {
    isHealthy: false,
    possibleSymptoms: [
      'Elevated yellow coloration (chlorosis-like appearance) across the leaf blade',
      'Could relate to nutrient stress, moisture imbalance, or early leaf aging',
    ],
    careRecommendations: [
      'Check soil moisture to rule out overwatering or underwatering',
      'Review soil nitrogen, iron, and pH status using the Soil Suitability Analyzer',
      'Monitor whether yellowing starts on older lower leaves or newer upper leaves',
    ],
  },
  'Possible Rust-like Symptoms': {
    isHealthy: false,
    possibleSymptoms: [
      'Warm orange-brown or rust-toned areas detected on the leaf surface',
      'Check leaf undersides for powdery or raised rust-like pustules',
    ],
    careRecommendations: [
      'Avoid crowding and overhead irrigation to reduce prolonged leaf wetness',
      'Isolate or prune severely affected leaves carefully',
      'Verify symptoms with a local agricultural specialist',
    ],
  },
  'Uncertain / Unable to Estimate': {
    isHealthy: false,
    possibleSymptoms: [
      'Leaf subject was unclear, too small in frame, blurry, or visually ambiguous',
    ],
    careRecommendations: [
      'Capture a well-lit, sharp close-up photo of a single leaf against a plain background',
      'Ensure the leaf fills most of the frame without heavy shadows or glare',
    ],
  },
};

export function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

export function analyzeLeafPixelData(rgbaData, width, height) {
  const totalPixels = Math.max(1, width * height);
  let opaquePixels = 0;
  let leafCandidatePixels = 0;

  let greenCount = 0;
  let yellowCount = 0;
  let brownCount = 0;
  let darkSpotCount = 0;
  let rustCount = 0;

  // Compute simple edge/clarity metric using horizontal luminance differences
  let gradientSum = 0;
  let gradientSamples = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = rgbaData[idx];
      const g = rgbaData[idx + 1];
      const b = rgbaData[idx + 2];
      const a = rgbaData[idx + 3];

      if (a < 128) continue;
      opaquePixels++;

      if (x + 1 < width) {
        const nIdx = idx + 4;
        const lum1 = 0.299 * r + 0.587 * g + 0.114 * b;
        const lum2 = 0.299 * rgbaData[nIdx] + 0.587 * rgbaData[nIdx + 1] + 0.114 * rgbaData[nIdx + 2];
        gradientSum += Math.abs(lum1 - lum2);
        gradientSamples++;
      }

      const { h, s, v } = rgbToHsv(r, g, b);

      // Exclude bright white/overexposed background and neutral gray/slate background
      const isWhiteBg = v > 0.9 && s < 0.14;
      const isNeutralGrayBg = s < 0.12 && v >= 0.22 && v <= 0.9;
      if (isWhiteBg || isNeutralGrayBg) continue;

      // Classify organic/leaf color regions
      if (v < 0.22 && s < 0.45 && r < 70 && g < 70 && b < 70) {
        // Very dark pixel: count as dark spot only if surrounding/overall image has leaf color,
        // tracked here and filtered by leaf coverage later
        leafCandidatePixels++;
        darkSpotCount++;
      } else if (h >= 66 && h <= 168 && s >= 0.14 && v >= 0.18) {
        leafCandidatePixels++;
        greenCount++;
      } else if (h >= 38 && h < 66 && s >= 0.18 && v >= 0.26) {
        leafCandidatePixels++;
        yellowCount++;
      } else if (h >= 5 && h < 26 && s >= 0.36 && v >= 0.22) {
        leafCandidatePixels++;
        rustCount++;
      } else if (h >= 10 && h < 38 && s >= 0.14 && v >= 0.16) {
        leafCandidatePixels++;
        brownCount++;
      }
    }
  }

  const denom = Math.max(1, leafCandidatePixels);
  const nonDarkLeafPixels = greenCount + yellowCount + brownCount + rustCount;
  const leafCoveragePercent = Number(
    Math.min(100, (leafCandidatePixels / Math.max(1, opaquePixels || totalPixels)) * 100).toFixed(1)
  );
  const clarityScore = gradientSamples > 0 ? Number((gradientSum / gradientSamples).toFixed(2)) : 0;

  const greenPercent = Number(((greenCount / denom) * 100).toFixed(1));
  const yellowPercent = Number(((yellowCount / denom) * 100).toFixed(1));
  const brownPercent = Number(((brownCount / denom) * 100).toFixed(1));
  const rustPercent = Number(((rustCount / denom) * 100).toFixed(1));
  const darkSpotPercent = Number(((darkSpotCount / denom) * 100).toFixed(1));
  const discolorationPercent = Number(
    Math.min(100, yellowPercent + brownPercent + rustPercent + darkSpotPercent).toFixed(1)
  );

  return {
    totalPixels,
    opaquePixels,
    leafCandidatePixels,
    nonDarkLeafPixels,
    leafCoveragePercent,
    clarityScore,
    greenPercent,
    yellowPercent,
    brownPercent,
    rustPercent,
    darkSpotPercent,
    discolorationPercent,
  };
}

export function classifyLeafCharacteristics(metrics) {
  const {
    leafCandidatePixels,
    nonDarkLeafPixels,
    leafCoveragePercent,
    clarityScore,
    greenPercent,
    yellowPercent,
    brownPercent,
    rustPercent,
    darkSpotPercent,
    discolorationPercent,
  } = metrics;

  // Reject unclear, flat/blurry, or non-leaf images
  const hasInsufficientLeaf = leafCoveragePercent < 12 || leafCandidatePixels < 150 || nonDarkLeafPixels < 60;
  const isTooBlurryOrFlat = clarityScore < 1.8;

  let category = 'Uncertain / Unable to Estimate';
  let ruleReason = '';
  let isReliable = true;

  if (hasInsufficientLeaf || isTooBlurryOrFlat) {
    isReliable = false;
    category = 'Uncertain / Unable to Estimate';
    ruleReason = 'Unable to provide a reliable estimate. Please upload a clearer leaf image.';
  } else if (rustPercent >= 8 && discolorationPercent >= 12) {
    category = 'Possible Rust-like Symptoms';
    ruleReason = `Detected ${rustPercent}% orange-brown rust-like tones with ${discolorationPercent}% overall visible discoloration.`;
  } else if (darkSpotPercent >= 8 || (darkSpotPercent >= 5 && brownPercent >= 6)) {
    category = 'Possible Leaf Spot';
    ruleReason = `Detected ${darkSpotPercent}% dark spot regions alongside ${brownPercent}% brown tones.`;
  } else if (brownPercent >= 16 || brownPercent + darkSpotPercent >= 22) {
    category = 'Possible Leaf Blight';
    ruleReason = `Detected ${brownPercent}% brown coloration and ${darkSpotPercent}% dark patches across the leaf area.`;
  } else if (yellowPercent >= 15) {
    category = 'Possible Yellowing';
    ruleReason = `Detected ${yellowPercent}% yellow coloration across the analyzed leaf region.`;
  } else if (greenPercent >= 68 && discolorationPercent < 15) {
    category = 'Healthy-looking Leaf';
    ruleReason = `Leaf shows ${greenPercent}% uniform green coloration with low visible discoloration (${discolorationPercent}%).`;
  } else if (discolorationPercent >= 18) {
    // Pick highest visible discoloration signal
    const signals = [
      { cat: 'Possible Yellowing', val: yellowPercent },
      { cat: 'Possible Leaf Blight', val: brownPercent },
      { cat: 'Possible Leaf Spot', val: darkSpotPercent },
      { cat: 'Possible Rust-like Symptoms', val: rustPercent },
    ].sort((a, b) => b.val - a.val);
    category = signals[0].cat;
    ruleReason = `Mixed discoloration (${discolorationPercent}%) with ${signals[0].val}% dominant visual signal.`;
  } else {
    isReliable = false;
    category = 'Uncertain / Unable to Estimate';
    ruleReason = 'Unable to provide a reliable estimate. Please upload a clearer leaf image.';
  }

  // Plant Health Visual Estimation
  let healthEstimation = 'Insufficient image information';
  if (isReliable) {
    if (discolorationPercent < 12 && greenPercent >= 70) {
      healthEstimation = 'Healthy-looking';
    } else if (discolorationPercent < 25) {
      healthEstimation = 'Mild visible discoloration';
    } else if (discolorationPercent < 45) {
      healthEstimation = 'Moderate visible discoloration';
    } else {
      healthEstimation = 'Significant visible discoloration';
    }
  }

  const meta = CATEGORY_DETAILS[category] || CATEGORY_DETAILS['Uncertain / Unable to Estimate'];

  const visualObservations = isReliable
    ? [
        `Approximate leaf coverage in frame: ${leafCoveragePercent}%`,
        `Green foliage share: ${greenPercent}% | Visible discoloration: ${discolorationPercent}%`,
        ruleReason,
      ]
    : [
        `Approximate leaf coverage detected: ${leafCoveragePercent}% (clarity score: ${clarityScore})`,
        'Unable to provide a reliable estimate. Please upload a clearer leaf image.',
      ];

  return {
    category,
    isHealthy: meta.isHealthy,
    isReliable,
    healthEstimation,
    ruleReason,
    visualObservations,
    possibleSymptoms: meta.possibleSymptoms,
    careRecommendations: meta.careRecommendations,
    metrics,
    analyzedAt: new Date().toISOString(),
  };
}
