/**
 * Pure Calculus Mathematics Module (/src/math/calculus.js)
 * --------------------------------------------------------
 * Implements definite integration, quadratic run-out solving, and logarithmic
 * utility optimization using first and second derivative tests from scratch.
 */

import { formatMathNum, toSafeNumber } from './matrix.js';

/**
 * Evaluates the daily spending rate (burn rate) S'(t) = a + b·t in ₹/day.
 *
 * @param {number} t - day (0 <= t <= 30)
 * @param {number} a - base daily spending rate (₹/day)
 * @param {number} b - daily rate growth (₹/day^2)
 * @returns {number}
 */
export function spendingRate(t, a, b) {
  return toSafeNumber(a) + toSafeNumber(b) * toSafeNumber(t);
}

/**
 * Evaluates cumulative spending S(t) = ∫[0..t] (a + b·u) du = a·t + (b/2)·t^2.
 *
 * @param {number} t - day
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function cumulativeSpending(t, a, b) {
  const safeT = toSafeNumber(t);
  const safeA = toSafeNumber(a);
  const safeB = toSafeNumber(b);
  return safeA * safeT + 0.5 * safeB * safeT * safeT;
}

/**
 * Computes the definite integral of S'(t) = a + b·t from tStart to tEnd
 * and records every algebraic step for display.
 *
 * @param {number} a
 * @param {number} b
 * @param {number} tStart
 * @param {number} tEnd
 */
export function definiteIntegralSteps(a, b, tStart = 0, tEnd = 30) {
  const safeA = toSafeNumber(a);
  const safeB = toSafeNumber(b);
  const halfB = safeB / 2;

  const upperLinear = safeA * tEnd;
  const upperQuad = halfB * tEnd * tEnd;
  const upperTotal = upperLinear + upperQuad;

  const lowerLinear = safeA * tStart;
  const lowerQuad = halfB * tStart * tStart;
  const lowerTotal = lowerLinear + lowerQuad;

  const linearTerm = upperLinear - lowerLinear;
  const quadraticTerm = upperQuad - lowerQuad;
  const totalSpent = upperTotal - lowerTotal;

  const steps = [
    `Integral: S(${tEnd}) − S(${tStart}) = ∫[${tStart} to ${tEnd}] (${formatMathNum(safeA)} + ${formatMathNum(safeB)}·t) dt`,
    `Antiderivative: [ ${formatMathNum(safeA)}·t + (${formatMathNum(safeB)}/2)·t² ] from ${tStart} to ${tEnd} = [ ${formatMathNum(safeA)}·t + ${formatMathNum(halfB)}·t² ]₀^${tEnd}`,
    `Evaluate at upper limit t = ${tEnd}: (${formatMathNum(safeA)}·${tEnd}) + (${formatMathNum(halfB)}·${tEnd}²) = ${formatMathNum(upperLinear)} + ${formatMathNum(upperQuad)}`,
    `Subtract lower limit t = ${tStart} (= ${formatMathNum(lowerTotal)}): Total Spent = ${formatMathNum(linearTerm)} + ${formatMathNum(quadraticTerm)} = ${formatMathNum(totalSpent)}`,
  ];

  return {
    a: safeA,
    b: safeB,
    halfB,
    tStart,
    tEnd,
    linearTerm,
    quadraticTerm,
    totalSpent,
    steps,
  };
}

/**
 * Solves for the run-out day t >= 0 where cumulative spending equals Budget:
 *   (b/2)·t^2 + a·t = Budget   <=>   (b/2)·t^2 + a·t - Budget = 0
 * Uses the quadratic formula when b != 0, or linear division when b = 0.
 *
 * @param {number} a
 * @param {number} b
 * @param {number} budget
 * @param {number} monthDays
 */
export function solveRunOutDay(a, b, budget, monthDays = 30) {
  const safeA = toSafeNumber(a);
  const safeB = toSafeNumber(b);
  const safeBudget = toSafeNumber(budget);

  if (safeBudget <= 0) {
    return {
      mode: 'immediate',
      Aq: safeB / 2,
      Bq: safeA,
      Cq: -safeBudget,
      discriminant: null,
      sqrtDiscriminant: null,
      runOutDay: 0,
      runsOutBeforeMonthEnds: true,
      steps: ['Budget is ₹0 or less, so the budget is exhausted at t = 0 days.'],
    };
  }

  // Linear case: b = 0 => a·t = Budget
  if (Math.abs(safeB) < 1e-9) {
    if (safeA <= 0) {
      return {
        mode: 'never',
        Aq: 0,
        Bq: safeA,
        Cq: -safeBudget,
        discriminant: null,
        sqrtDiscriminant: null,
        runOutDay: null,
        runsOutBeforeMonthEnds: false,
        steps: [
          `Since b = 0 and a = ${formatMathNum(safeA)} ≤ 0, daily spending does not grow toward the budget.`,
        ],
      };
    }

    const t = safeBudget / safeA;
    return {
      mode: 'linear',
      Aq: 0,
      Bq: safeA,
      Cq: -safeBudget,
      discriminant: null,
      sqrtDiscriminant: null,
      runOutDay: t,
      runsOutBeforeMonthEnds: t < monthDays,
      steps: [
        `Since b = 0, the quadratic term vanishes: ${formatMathNum(safeA)}·t = ${formatMathNum(safeBudget)}`,
        `t = ${formatMathNum(safeBudget)} / ${formatMathNum(safeA)} = ${formatMathNum(t, 2)} days`,
      ],
    };
  }

  // Quadratic case: (b/2)·t^2 + a·t - Budget = 0
  const Aq = safeB / 2;
  const Bq = safeA;
  const Cq = -safeBudget;
  const discriminant = Bq * Bq - 4 * Aq * Cq;

  if (discriminant < 0) {
    return {
      mode: 'never',
      Aq,
      Bq,
      Cq,
      discriminant,
      sqrtDiscriminant: null,
      runOutDay: null,
      runsOutBeforeMonthEnds: false,
      steps: [
        `Equation: ${formatMathNum(Aq)}·t² + ${formatMathNum(Bq)}·t − ${formatMathNum(safeBudget)} = 0`,
        `Discriminant Δ = (${formatMathNum(Bq)})² − 4·(${formatMathNum(Aq)})·(${formatMathNum(Cq)}) = ${formatMathNum(discriminant)} < 0`,
        'No real root exists — cumulative spending never reaches the budget.',
      ],
    };
  }

  const sqrtDiscriminant = Math.sqrt(discriminant);
  const tPlus = (-Bq + sqrtDiscriminant) / (2 * Aq);
  const tMinus = (-Bq - sqrtDiscriminant) / (2 * Aq);

  // Pick the smallest non-negative root
  const candidates = [tPlus, tMinus].filter((t) => Number.isFinite(t) && t >= -1e-9);
  candidates.sort((x, y) => x - y);
  const runOutDay = candidates.length > 0 ? Math.max(0, candidates[0]) : null;
  const runsOutBeforeMonthEnds = runOutDay !== null && runOutDay < monthDays;

  const steps = [
    `Set cumulative spending equal to Budget: (${formatMathNum(safeB)}/2)·t² + ${formatMathNum(safeA)}·t = ${formatMathNum(safeBudget)}`,
    `Standard quadratic form A·t² + B·t + C = 0: ${formatMathNum(Aq)}·t² + ${formatMathNum(Bq)}·t − ${formatMathNum(safeBudget)} = 0`,
    `Discriminant Δ = B² − 4AC = (${formatMathNum(Bq)})² − 4·(${formatMathNum(Aq)})·(${formatMathNum(Cq)}) = ${formatMathNum(Bq * Bq)} + ${formatMathNum(-4 * Aq * Cq)} = ${formatMathNum(discriminant)}`,
    `√Δ = √${formatMathNum(discriminant)} ≈ ${formatMathNum(sqrtDiscriminant, 4)}`,
    `t = (−${formatMathNum(Bq)} + ${formatMathNum(sqrtDiscriminant, 4)}) / (2 · ${formatMathNum(Aq)}) = ${formatMathNum(-Bq + sqrtDiscriminant, 4)} / ${formatMathNum(2 * Aq)} ≈ ${runOutDay !== null ? formatMathNum(runOutDay, 2) : 'N/A'} days`,
  ];

  return {
    mode: 'quadratic',
    Aq,
    Bq,
    Cq,
    discriminant,
    sqrtDiscriminant,
    roots: [tPlus, tMinus],
    runOutDay,
    runsOutBeforeMonthEnds,
    steps,
  };
}

/**
 * Generates daily chart data for t = 0..monthDays comparing S(t) against Budget.
 *
 * @param {number} a
 * @param {number} b
 * @param {number} budget
 * @param {number} monthDays
 * @returns {Array<{ day: number, rate: number, cumulative: number, budget: number }>}
 */
export function generateSpendingCurve(a, b, budget, monthDays = 30) {
  const safeBudget = toSafeNumber(budget);
  const data = [];

  for (let day = 0; day <= monthDays; day += 1) {
    data.push({
      day,
      rate: Number(spendingRate(day, a, b).toFixed(2)),
      cumulative: Number(cumulativeSpending(day, a, b).toFixed(2)),
      budget: safeBudget,
    });
  }

  return data;
}

/**
 * Evaluates logarithmic utility U(F) = a·ln(F) + b·ln(B − F) for 0 < F < B.
 *
 * @param {number} F - Food budget
 * @param {number} B - Total budget
 * @param {number} a - Food preference weight
 * @param {number} b - Fun preference weight
 * @returns {number | null}
 */
export function utilityValue(F, B, a, b) {
  const safeF = toSafeNumber(F);
  const safeB = toSafeNumber(B);
  const safeA = toSafeNumber(a);
  const safeBWeight = toSafeNumber(b);

  if (safeF <= 0 || safeF >= safeB || safeB <= 0) return null;
  return safeA * Math.log(safeF) + safeBWeight * Math.log(safeB - safeF);
}

/**
 * Evaluates first derivative U'(F) = a/F − b/(B − F).
 *
 * @param {number} F
 * @param {number} B
 * @param {number} a
 * @param {number} b
 * @returns {number | null}
 */
export function utilityFirstDerivative(F, B, a, b) {
  const safeF = toSafeNumber(F);
  const safeB = toSafeNumber(B);
  const safeA = toSafeNumber(a);
  const safeBWeight = toSafeNumber(b);

  if (safeF <= 0 || safeF >= safeB || safeB <= 0) return null;
  return safeA / safeF - safeBWeight / (safeB - safeF);
}

/**
 * Evaluates second derivative U''(F) = −a/F² − b/(B − F)².
 *
 * @param {number} F
 * @param {number} B
 * @param {number} a
 * @param {number} b
 * @returns {number | null}
 */
export function utilitySecondDerivative(F, B, a, b) {
  const safeF = toSafeNumber(F);
  const safeB = toSafeNumber(B);
  const safeA = toSafeNumber(a);
  const safeBWeight = toSafeNumber(b);

  if (safeF <= 0 || safeF >= safeB || safeB <= 0) return null;
  return -safeA / (safeF * safeF) - safeBWeight / ((safeB - safeF) * (safeB - safeF));
}

/**
 * Solves the constrained optimization problem:
 *   Maximize U(F) = a·ln(F) + b·ln(B − F)  subject to 0 < F < B
 *
 * Sets U'(F) = a/F − b/(B − F) = 0  =>  F* = a·B / (a + b), Fun* = B − F*.
 * Verifies concavity via U''(F*) = −a/F*² − b/(B − F*)² < 0.
 *
 * @param {number} B - Total Food + Fun budget
 * @param {number} a - Food weight (> 0)
 * @param {number} b - Fun weight (> 0)
 */
export function solveOptimalSplit(B, a, b) {
  const safeB = toSafeNumber(B);
  const safeA = toSafeNumber(a);
  const safeBWeight = toSafeNumber(b);

  if (safeB <= 0 || safeA <= 0 || safeBWeight <= 0) {
    return {
      valid: false,
      B: safeB,
      a: safeA,
      b: safeBWeight,
      optimalFood: 0,
      optimalFun: 0,
      maxUtility: null,
      firstDerivAtOptimum: null,
      secondDerivAtOptimum: null,
      steps: ['Budget B and both preference weights a, b must be strictly positive (> 0).'],
    };
  }

  const weightSum = safeA + safeBWeight;
  const optimalFood = (safeA * safeB) / weightSum;
  const optimalFun = safeB - optimalFood;
  const maxUtility = utilityValue(optimalFood, safeB, safeA, safeBWeight);
  const firstDerivAtOptimum = utilityFirstDerivative(optimalFood, safeB, safeA, safeBWeight);
  const secondDerivAtOptimum = utilitySecondDerivative(optimalFood, safeB, safeA, safeBWeight);

  const steps = [
    `Objective function: U(F) = ${formatMathNum(safeA)}·ln(F) + ${formatMathNum(safeBWeight)}·ln(${formatMathNum(safeB)} − F), for 0 < F < ${formatMathNum(safeB)}`,
    `First derivative: U'(F) = ${formatMathNum(safeA)}/F − ${formatMathNum(safeBWeight)}/(${formatMathNum(safeB)} − F)`,
    `Set U'(F) = 0: ${formatMathNum(safeA)}/F = ${formatMathNum(safeBWeight)}/(${formatMathNum(safeB)} − F)  ⇒  ${formatMathNum(safeA)}·(${formatMathNum(safeB)} − F) = ${formatMathNum(safeBWeight)}·F`,
    `Solve for F: (${formatMathNum(safeA)} + ${formatMathNum(safeBWeight)})·F = ${formatMathNum(safeA)}·${formatMathNum(safeB)}  ⇒  F* = ${formatMathNum(safeA * safeB)} / ${formatMathNum(weightSum)} = ${formatMathNum(optimalFood)}`,
    `Optimal Fun allocation: Fun* = B − F* = ${formatMathNum(safeB)} − ${formatMathNum(optimalFood)} = ${formatMathNum(optimalFun)}`,
    `Second derivative test: U''(F) = −${formatMathNum(safeA)}/F² − ${formatMathNum(safeBWeight)}/(${formatMathNum(safeB)} − F)²`,
    `At F* = ${formatMathNum(optimalFood)}: U''(${formatMathNum(optimalFood)}) = ${secondDerivAtOptimum !== null ? secondDerivAtOptimum.toExponential(3) : 'N/A'} < 0  ⇒  Confirmed global maximum!`,
  ];

  return {
    valid: true,
    B: safeB,
    a: safeA,
    b: safeBWeight,
    optimalFood,
    optimalFun,
    maxUtility,
    firstDerivAtOptimum,
    secondDerivAtOptimum,
    steps,
  };
}

/**
 * Generates sample points along the utility curve U(F) for 0 < F < B,
 * explicitly including the optimal F* so the peak aligns on the chart.
 *
 * @param {number} B
 * @param {number} a
 * @param {number} b
 * @param {number} numSamples
 * @returns {Array<{ F: number, Fun: number, utility: number, derivative: number }>}
 */
export function generateUtilityCurve(B, a, b, numSamples = 50) {
  const safeB = toSafeNumber(B);
  const safeA = toSafeNumber(a);
  const safeBWeight = toSafeNumber(b);
  if (safeB <= 0 || safeA <= 0 || safeBWeight <= 0) return [];

  const minF = safeB * 0.04;
  const maxF = safeB * 0.96;
  const fValues = new Set();

  for (let i = 0; i <= numSamples; i += 1) {
    const f = minF + ((maxF - minF) * i) / numSamples;
    fValues.add(Number(f.toFixed(2)));
  }

  const optimalF = (safeA * safeB) / (safeA + safeBWeight);
  if (optimalF > 0 && optimalF < safeB) {
    fValues.add(Number(optimalF.toFixed(2)));
  }

  return Array.from(fValues)
    .sort((x, y) => x - y)
    .map((F) => ({
      F,
      Fun: Number((safeB - F).toFixed(2)),
      utility: Number((utilityValue(F, safeB, safeA, safeBWeight) ?? 0).toFixed(4)),
      derivative: Number((utilityFirstDerivative(F, safeB, safeA, safeBWeight) ?? 0).toFixed(6)),
    }));
}
