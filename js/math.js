// Pure calculation functions. No DOM. Imported by the UI and by tests/check-math.mjs.

const pct = (x) => x / 100;

export function sizing(p) {
  const eligible = p.accounts * pct(p.fit);
  const adopters = eligible * pct(p.adoption);
  const expansionFactor = 1 + p.workflows * pct(p.uplift) * (1 - pct(p.overlap));
  const effectiveAcv = p.acv * expansionFactor;
  const totalSpend = adopters * effectiveAcv;           // total eligible annual spend
  const customers = adopters * pct(p.share);
  const obtainableArr = customers * effectiveAcv;       // obtainable annual revenue for one startup
  const beachheadOnlyArr = customers * p.acv;
  return { eligible, adopters, expansionFactor, effectiveAcv, totalSpend, customers, obtainableArr, beachheadOnlyArr };
}

export function requiredArr(v) {
  const exitOwn = pct(v.entryOwn) * (1 - pct(v.dilution));
  const proceedsNeeded = v.fund * v.target;
  const exitValueNeeded = exitOwn > 0 ? proceedsNeeded / exitOwn : Infinity;
  const arrNeeded = v.multiple > 0 ? exitValueNeeded / v.multiple : Infinity;
  return { exitOwn, proceedsNeeded, exitValueNeeded, arrNeeded };
}

export function applyStress(preset, s) {
  return {
    ...preset,
    adoption: Math.min(100, preset.adoption * pct(s.adoptionScale)) * (1 - pct(s.bundling)),
    acv: preset.acv * pct(s.priceScale)
  };
}

export function decide({ baseArr, bullArr, required, bundling }) {
  const baseRatio = required > 0 && isFinite(required) ? baseArr / required : 0;
  const bullRatio = required > 0 && isFinite(required) ? bullArr / required : 0;
  if (bundling >= 70) return { call: "Pass", rule: "R1", baseRatio, bullRatio };
  if (bullRatio < 1) return { call: "Pass", rule: "R2", baseRatio, bullRatio };
  if (bundling >= 50 || baseRatio < 0.25) return { call: "Monitor", rule: "R3", baseRatio, bullRatio };
  return { call: "Actively source", rule: "R4", baseRatio, bullRatio };
}

export function bottleneck(b, scale = 1) {
  const volume = b.volume * scale;
  const exceptions = volume * pct(b.exceptionRate);
  const hoursRequired = exceptions * b.minutes / 60;
  const hoursOver = Math.max(0, hoursRequired - b.reviewerHours);
  const hoursAfter = hoursRequired * (1 - pct(b.softwareShare));
  const remainingCapacity = b.reviewerHours - hoursAfter;          // negative means still over capacity
  const hoursSaved = hoursRequired - hoursAfter;
  const laborSavingsYear = hoursSaved * 52 * b.loadedRate;
  // Only hours that were actually being worked can be saved as labor; hours over capacity were a queue, not a cost.
  const workedBefore = Math.min(hoursRequired, b.reviewerHours);
  const workedAfter = Math.min(hoursAfter, b.reviewerHours);
  const cashLaborSavingsYear = Math.max(0, workedBefore - workedAfter) * 52 * b.loadedRate;
  const attemptsYear = volume * 52 * pct(b.attemptRate);
  const extraCaught = attemptsYear * Math.max(0, pct(b.catchAfter) - pct(b.catchBefore));
  const avoidedLossYear = extraCaught * b.avgLoss * (1 - pct(b.recovery));
  return { volume, exceptions, hoursRequired, hoursOver, hoursAfter, remainingCapacity, hoursSaved,
    laborSavingsYear, cashLaborSavingsYear, attemptsYear, extraCaught, avoidedLossYear };
}

export function bottleneckReading(r, b) {
  if (r.hoursRequired <= b.reviewerHours * 0.8) {
    return { tone: "weak", text: "Review capacity is ample. Labor savings alone make a weak buying case; any purchase has to rest on avoided losses." };
  }
  if (r.remainingCapacity < 0 && b.softwareShare < 30) {
    return { tone: "trap", text: "The queue exceeds capacity, but software resolves few exceptions without the same human callback. Demand for verification is real; the startup's addressable value is small." };
  }
  if (r.remainingCapacity < 0) {
    return { tone: "partial", text: "Software relieves part of the queue, but reviewers stay over capacity. The customer still needs headcount or a slower workflow; the product must prove which exceptions it can close alone." };
  }
  return { tone: "strong", text: "Without software the queue exceeds or nearly exceeds capacity; with it, reviewers fit. Verification is the bottleneck and software moves it. This is the case the thesis needs to find in production." };
}

// Evaluation numerical example: why high average accuracy can be commercially unacceptable.
export function evalExample({ actions = 10000, accuracy = 99.5, stepAccuracy = 99, steps = 5,
  base = 0.5, sensitivity = 99, specificity = 98, avgPayment = 50000, unrecovered = 60,
  minutesSaved = 20, loadedRate = 65 } = {}) {
  const errors = actions * (1 - pct(accuracy));
  const errorCost = errors * avgPayment * pct(unrecovered);
  const laborValue = actions * minutesSaved / 60 * loadedRate;
  const endToEnd = Math.pow(pct(stepAccuracy), steps);
  const positives = actions * pct(base);
  const truePos = positives * pct(sensitivity);
  const falsePos = (actions - positives) * (1 - pct(specificity));
  const precision = truePos / (truePos + falsePos);
  return { errors, errorCost, laborValue, endToEnd, positives, truePos, falsePos, precision };
}
