import {
  AREA_UNITS,
  CROP_WATER_BASE_MM,
  GROWTH_STAGES,
  IRRIGATION_METHODS,
  SOIL_WATER_FACTORS,
} from '../data/irrigationData.js';

export function calculateIrrigationRequirements({
  crop,
  area,
  areaUnit,
  soilType,
  growthStage,
  irrigationMethod,
  temperature,
}) {
  const unitObj = AREA_UNITS.find((u) => u.id === areaUnit) || AREA_UNITS[0];
  const stageObj = GROWTH_STAGES.find((s) => s.id === growthStage) || GROWTH_STAGES[1];
  const methodObj = IRRIGATION_METHODS.find((m) => m.id === irrigationMethod) || IRRIGATION_METHODS[0];
  const soilObj = SOIL_WATER_FACTORS[soilType] || SOIL_WATER_FACTORS.Loamy;

  const areaNumeric = Number(area);
  const areaSqMeters = areaNumeric * unitObj.toSqMeters;
  const areaAcres = areaSqMeters / 4046.8564;
  const areaHectares = areaSqMeters / 10000;

  const baseMmPerDay = CROP_WATER_BASE_MM[crop] ?? 4.8;

  // Transparent temperature assumption: default 25°C reference if omitted
  const hasCustomTemp = temperature !== '' && temperature !== undefined && temperature !== null;
  const effectiveTemp = hasCustomTemp ? Number(temperature) : 25;
  // ~2.5% ET adjustment per °C deviation from 25°C baseline, clamped for safety
  const tempFactor = Math.max(0.7, Math.min(1.45, 1 + (effectiveTemp - 25) * 0.025));

  // Net crop water requirement (mm/day)
  const netDailyMm = baseMmPerDay * stageObj.factor * soilObj.retentionFactor * tempFactor;

  // Gross water requirement accounting for irrigation method efficiency
  const grossDailyMm = netDailyMm / methodObj.efficiency;

  // 1 mm of water over 1 m² equals 1 liter
  const dailyLiters = Math.round(grossDailyMm * areaSqMeters);
  const weeklyLiters = dailyLiters * 7;
  const dailyCubicMeters = Number((dailyLiters / 1000).toFixed(2));
  const weeklyCubicMeters = Number((weeklyLiters / 1000).toFixed(2));

  const recommendedIntervalDays = Math.max(
    1,
    Math.round(methodObj.frequencyDays * soilObj.frequencyMultiplier)
  );
  const perIrrigationLiters = dailyLiters * recommendedIntervalDays;

  const waterSavingTips = [
    methodObj.id !== 'drip'
      ? 'Switching to drip irrigation can raise application efficiency up to ~90% and reduce evaporation.'
      : 'Maintain drip emitters and pressure regulators to preserve ~90% distribution efficiency.',
    'Irrigate early in the morning or late afternoon to minimize evaporative losses.',
    'Apply organic mulch (5–7 cm) around crop rows to conserve topsoil moisture.',
    soilObj.note,
  ];

  return {
    crop,
    area: areaNumeric,
    areaUnit: unitObj.label,
    conversions: {
      sqMeters: Math.round(areaSqMeters),
      acres: Number(areaAcres.toFixed(3)),
      hectares: Number(areaHectares.toFixed(3)),
    },
    soilType,
    growthStage: stageObj.label,
    irrigationMethod: methodObj.label,
    efficiencyPercent: Math.round(methodObj.efficiency * 100),
    effectiveTemp,
    usedDefaultTemp: !hasCustomTemp,
    netDailyMm: Number(netDailyMm.toFixed(2)),
    grossDailyMm: Number(grossDailyMm.toFixed(2)),
    dailyLiters,
    weeklyLiters,
    dailyCubicMeters,
    weeklyCubicMeters,
    recommendedIntervalDays,
    perIrrigationLiters,
    waterSavingTips,
    formulaBreakdown: {
      baseMmPerDay,
      stageFactor: stageObj.factor,
      soilFactor: soilObj.retentionFactor,
      tempFactor: Number(tempFactor.toFixed(3)),
      efficiency: methodObj.efficiency,
    },
    calculatedAt: new Date().toISOString(),
  };
}
