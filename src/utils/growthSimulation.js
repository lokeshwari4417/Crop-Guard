export const SIMULATION_STAGES = [
  { id: 0, name: 'Germination', short: 'Germination', baseDays: 10 },
  { id: 1, name: 'Seedling', short: 'Seedling', baseDays: 18 },
  { id: 2, name: 'Vegetative Growth', short: 'Vegetative', baseDays: 32 },
  { id: 3, name: 'Flowering', short: 'Flowering', baseDays: 20 },
  { id: 4, name: 'Fruiting / Grain Dev.', short: 'Fruiting', baseDays: 25 },
  { id: 5, name: 'Maturity', short: 'Maturity', baseDays: 15 },
];

export const WATERING_LEVELS = {
  low: { label: 'Low (Water Deficit)', multiplier: 0.55, healthImpact: -22 },
  moderate: { label: 'Moderate (Balanced)', multiplier: 1.0, healthImpact: 12 },
  high: { label: 'High (Excess / Saturated)', multiplier: 0.78, healthImpact: -10 },
};

export const NUTRIENT_LEVELS = {
  low: { label: 'Low (Deficient)', multiplier: 0.6, healthImpact: -20 },
  balanced: { label: 'Balanced (Optimal)', multiplier: 1.0, healthImpact: 15 },
  high: { label: 'High (Excess Nitrogen)', multiplier: 0.85, healthImpact: -6 },
};

export function runGrowthSimulation({
  crop,
  startStageIndex = 0,
  watering = 'moderate',
  nutrients = 'balanced',
  durationDays = 90,
}) {
  const waterCfg = WATERING_LEVELS[watering] || WATERING_LEVELS.moderate;
  const nutrientCfg = NUTRIENT_LEVELS[nutrients] || NUTRIENT_LEVELS.balanced;

  const combinedRate = Number(((waterCfg.multiplier + nutrientCfg.multiplier) / 2).toFixed(2));
  const vigorScore = Math.max(20, Math.min(98, Math.round(70 + waterCfg.healthImpact + nutrientCfg.healthImpact)));

  const timeline = [];
  let remainingDays = Number(durationDays);
  let currentStageIdx = Number(startStageIndex);
  let elapsedDay = 0;

  // Build weekly snapshots for chart visualization
  const chartPoints = [];
  const totalWeeks = Math.max(1, Math.ceil(durationDays / 7));

  for (let i = currentStageIdx; i < SIMULATION_STAGES.length; i++) {
    const stage = SIMULATION_STAGES[i];
    const adjustedDays = Math.max(4, Math.round(stage.baseDays / combinedRate));
    const daysInStage = Math.min(remainingDays, adjustedDays);

    if (daysInStage > 0) {
      const startDay = elapsedDay;
      elapsedDay += daysInStage;
      remainingDays -= daysInStage;

      timeline.push({
        stageId: stage.id,
        name: stage.name,
        short: stage.short,
        startDay,
        endDay: elapsedDay,
        durationDays: daysInStage,
        completed: remainingDays > 0 || (i === SIMULATION_STAGES.length - 1 && daysInStage >= adjustedDays),
      });
    }
    if (remainingDays <= 0) break;
  }

  const maxStageReached = timeline.length > 0 ? timeline[timeline.length - 1].name : SIMULATION_STAGES[startStageIndex].name;
  const totalProgressPercent = Math.min(
    100,
    Math.round(((startStageIndex + timeline.length * 0.95) / SIMULATION_STAGES.length) * 100)
  );

  for (let week = 0; week <= totalWeeks; week++) {
    const day = Math.min(durationDays, week * 7);
    const progress = Math.min(100, Math.round((day / Math.max(1, durationDays)) * totalProgressPercent));
    const canopyIndex = Math.round(progress * (vigorScore / 100));
    chartPoints.push({
      week: `W${week}`,
      day,
      growthProgress: progress,
      canopyVigor: canopyIndex,
    });
  }

  let summaryNote = `${crop} shows steady, balanced progression across simulated stages under ${waterCfg.label.toLowerCase()} watering and ${nutrientCfg.label.toLowerCase()} nutrition.`;
  if (watering === 'low' || nutrients === 'low') {
    summaryNote = `Simulated stress detected: ${watering === 'low' ? 'insufficient moisture' : ''}${watering === 'low' && nutrients === 'low' ? ' and ' : ''}${nutrients === 'low' ? 'nutrient deficiency' : ''} slows stage progression and reduces simulated canopy vigor.`;
  } else if (watering === 'high') {
    summaryNote = `Excess watering may increase root-zone hypoxia and fungal pressure in this educational scenario, slightly reducing simulated vigor.`;
  }

  return {
    crop,
    startStage: SIMULATION_STAGES[startStageIndex].name,
    maxStageReached,
    durationDays,
    watering: waterCfg.label,
    nutrients: nutrientCfg.label,
    combinedRate,
    vigorScore,
    totalProgressPercent,
    timeline,
    chartPoints,
    summaryNote,
  };
}
