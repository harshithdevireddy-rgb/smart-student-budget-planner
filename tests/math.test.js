import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeExpenseMatrixTotals,
  buildBudgetSystem,
  determinant3x3,
  solveGaussianElimination,
} from '../src/math/matrix.js';
import {
  spendingRate,
  definiteIntegralSteps,
  solveRunOutDay,
  solveOptimalSplit,
} from '../src/math/calculus.js';

test('Tab 2: Expense Matrix E·1, 1^T·E, and grand total match sample values', () => {
  const sampleE = [
    [900, 300, 200, 100, 150],
    [800, 250, 0, 0, 200],
    [850, 300, 350, 199, 100],
    [700, 200, 0, 0, 250],
  ];

  const res = computeExpenseMatrixTotals(sampleE);
  assert.deepEqual(res.rowSums, [1650, 1250, 1799, 1150]);
  assert.deepEqual(res.colSums, [3250, 1050, 550, 299, 700]);
  assert.equal(res.grandTotal, 5849);
});

test('Tab 3: Gaussian elimination solves Food ≈ 5333, Travel ≈ 2667, Savings = 2000', () => {
  const { A, b } = buildBudgetSystem(10000, 2, 20);
  const det = determinant3x3(A);
  assert.equal(det.determinant, -3);

  const solved = solveGaussianElimination(A, b, ['F', 'T', 'S']);
  assert.equal(solved.unique, true);
  assert.equal(Math.round(solved.solution[0]), 5333);
  assert.equal(Math.round(solved.solution[1]), 2667);
  assert.equal(Math.round(solved.solution[2]), 2000);
  assert.ok(solved.steps.length >= 2);
  assert.equal(solved.backSubstitutionSteps.length, 3);
});

test('Tab 3: Detects singular matrix when ratio = -1 (det(A) = 0)', () => {
  const { A, b } = buildBudgetSystem(10000, -1, 20);
  const solved = solveGaussianElimination(A, b, ['F', 'T', 'S']);
  assert.equal(solved.determinant, 0);
  assert.equal(solved.unique, false);
});

test('Tab 4: Definite integral and run-out day match sample values (7800 and ~27.5)', () => {
  assert.equal(spendingRate(15, 200, 4), 260);
  const integral = definiteIntegralSteps(200, 4, 0, 30);
  assert.equal(integral.linearTerm, 6000);
  assert.equal(integral.quadraticTerm, 1800);
  assert.equal(integral.totalSpent, 7800);

  const runOut = solveRunOutDay(200, 4, 7000, 30);
  assert.equal(runOut.runsOutBeforeMonthEnds, true);
  assert.ok(Math.abs(runOut.runOutDay - 27.4596669) < 1e-4);
  assert.equal(Number(runOut.runOutDay.toFixed(1)), 27.5);
});

test('Tab 5: Utility maximization gives Food = 3000, Fun = 1000, and U\'\' < 0', () => {
  const opt = solveOptimalSplit(4000, 3, 1);
  assert.equal(opt.valid, true);
  assert.equal(opt.optimalFood, 3000);
  assert.equal(opt.optimalFun, 1000);
  assert.ok(Math.abs(opt.firstDerivAtOptimum) < 1e-12);
  assert.ok(opt.secondDerivAtOptimum < 0);
});
