import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { buildBudgetSystem, formatMathNum, solveGaussianElimination } from '../math/matrix.js';
import MathPanel from '../components/MathPanel.jsx';
import MatrixDisplay from '../components/MatrixDisplay.jsx';
import { formatINR, safeParseNumber } from '../utils/format.js';

const PIE_COLORS = ['#0E7C6B', '#2A9D8F', '#121B2E'];

export default function BudgetSplitTab({ income, budgetSplit, onUpdateBudgetSplit }) {
  const { ratio, savingsPercent } = budgetSplit;
  const { A, b, equations } = buildBudgetSystem(income, ratio, savingsPercent);
  const result = solveGaussianElimination(A, b, ['F', 'T', 'S']);

  const foodVal = result.unique ? result.solution[0] : 0;
  const travelVal = result.unique ? result.solution[1] : 0;
  const savingsVal = result.unique ? result.solution[2] : 0;

  const hasNegativeAllocation = result.unique && (foodVal < 0 || travelVal < 0 || savingsVal < 0);

  const pieData = result.unique
    ? [
        { name: 'Food (F)', value: Math.max(0, Number(foodVal.toFixed(2))) },
        { name: 'Travel (T)', value: Math.max(0, Number(travelVal.toFixed(2))) },
        { name: 'Savings (S)', value: Math.max(0, Number(savingsVal.toFixed(2))) },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Controls, Solution Cards & Pie Chart */}
      <div className="lg:col-span-7 space-y-6">
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#121B2E]">
                Budget Split Solver (<span className="font-mono text-[#0E7C6B]">A·x = b</span>)
              </h2>
              <p className="text-sm text-[#4A5568]">
                Solves for Food (F), Travel (T), and Savings (S) from your monthly income of{' '}
                <span className="font-semibold text-[#121B2E]">{formatINR(income)}</span>.
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F7F6] px-3.5 py-2 border border-[#E2ECE9] text-right shrink-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5568]">
                det(A)
              </p>
              <p
                className={`font-mono text-lg font-bold ${
                  Math.abs(result.determinant ?? 0) < 1e-9 ? 'text-red-600' : 'text-[#0E7C6B]'
                }`}
              >
                {formatMathNum(result.determinant ?? 0)}
              </p>
            </div>
          </div>

          {/* Rule Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="ratio-input" className="text-sm font-semibold text-[#121B2E]">
                  Food : Travel Ratio (r)
                </label>
                <input
                  id="ratio-input"
                  type="number"
                  step="0.5"
                  value={ratio}
                  onChange={(e) =>
                    onUpdateBudgetSplit({
                      ...budgetSplit,
                      ratio: e.target.value === '' ? 0 : safeParseNumber(e.target.value, 0),
                    })
                  }
                  className="w-20 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-right font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                />
              </div>
              <input
                type="range"
                min="-1"
                max="5"
                step="0.5"
                value={Math.min(5, Math.max(-1, ratio))}
                onChange={(e) =>
                  onUpdateBudgetSplit({ ...budgetSplit, ratio: Number(e.target.value) })
                }
                className="teal-slider w-full"
              />
              <p className="text-xs text-[#4A5568] mt-1.5">
                Rule: <span className="font-mono">F − {formatMathNum(ratio)}·T = 0</span> (try{' '}
                <span className="font-mono">r = -1</span> to see <span className="font-mono">det(A) = 0</span>)
              </p>
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="savings-input" className="text-sm font-semibold text-[#121B2E]">
                  Savings Target (%)
                </label>
                <input
                  id="savings-input"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={savingsPercent}
                  onChange={(e) =>
                    onUpdateBudgetSplit({
                      ...budgetSplit,
                      savingsPercent:
                        e.target.value === '' ? 0 : safeParseNumber(e.target.value, 0),
                    })
                  }
                  className="w-20 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-right font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                />
              </div>
              <input
                type="range"
                min="0"
                max="80"
                step="5"
                value={Math.min(80, Math.max(0, savingsPercent))}
                onChange={(e) =>
                  onUpdateBudgetSplit({ ...budgetSplit, savingsPercent: Number(e.target.value) })
                }
                className="teal-slider w-full"
              />
              <p className="text-xs text-[#4A5568] mt-1.5">
                Rule: <span className="font-mono">S = {(savingsPercent / 100).toFixed(2)} × Income</span>
              </p>
            </div>
          </div>

          {/* Singular / No Unique Solution Banner */}
          {!result.unique ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <p className="text-sm font-bold">No Unique Solution (Singular Matrix)</p>
                <p className="text-xs mt-1">{result.message}</p>
              </div>
            </div>
          ) : (
            <>
              {hasNegativeAllocation && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900 text-xs">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    Mathematical solution exists, but one or more values are negative because the
                    chosen ratio/savings percentage exceeds practical bounds.
                  </span>
                </div>
              )}

              {/* Solution KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#EEF7F5] border border-[#CBE0DB] p-4">
                  <p className="text-xs font-semibold text-[#0E7C6B]">Food (F)</p>
                  <p className="text-2xl font-bold text-[#121B2E] mt-1">{formatINR(foodVal)}</p>
                  <p className="text-[11px] font-mono text-[#4A5568] mt-0.5">
                    exact: {formatINR(foodVal, { decimals: 2 })}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F7F6] border border-[#DCE5E2] p-4">
                  <p className="text-xs font-semibold text-[#2A9D8F]">Travel (T)</p>
                  <p className="text-2xl font-bold text-[#121B2E] mt-1">{formatINR(travelVal)}</p>
                  <p className="text-[11px] font-mono text-[#4A5568] mt-0.5">
                    exact: {formatINR(travelVal, { decimals: 2 })}
                  </p>
                </div>
                <div className="rounded-xl bg-[#121B2E] text-white p-4">
                  <p className="text-xs font-semibold text-[#8CE0D1]">Savings (S)</p>
                  <p className="text-2xl font-bold mt-1">{formatINR(savingsVal)}</p>
                  <p className="text-[11px] font-mono text-slate-300 mt-0.5">
                    {formatMathNum(savingsPercent)}% of income
                  </p>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Pie Chart */}
        {result.unique && (
          <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-[#121B2E]">Optimal Split Breakdown</h3>
                <p className="text-xs text-[#4A5568]">
                  Distribution of {formatINR(income)} across Food, Travel, and Savings
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0E7C6B]">
                <CheckCircle2 className="h-4 w-4" />
                F + T + S = {formatINR(foodVal + travelVal + savingsVal)}
              </span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 18, right: 24, bottom: 10, left: 24 }}>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={76}
                    paddingAngle={3}
                    label={({ name, value }) => `${name.split(' ')[0]}: ${formatINR(value)}`}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}
      </div>

      {/* Right: Show the math panel (Gaussian Elimination + Determinant + Back-Substitution) */}
      <div className="lg:col-span-5">
        <MathPanel
          title="Show the math: Gaussian Elimination"
          subtitle="Row operations on [A | b], determinant & back-substitution"
        >
          {/* System Equations */}
          <div className="rounded-xl bg-[#F4F7F6] p-3.5 border border-[#E2ECE9] space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
              System Equations
            </p>
            {equations.map((eq, i) => (
              <p key={i} className="font-mono text-xs text-[#121B2E]">
                ({i + 1}) {eq}
              </p>
            ))}
          </div>

          {/* Determinant Check */}
          {result.detInfo && (
            <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#E2ECE9] space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Determinant Check
              </p>
              <p className="font-mono text-xs text-[#121B2E] leading-relaxed break-words">
                {result.detInfo.formulaText}
              </p>
              <p
                className={`text-xs font-semibold ${
                  Math.abs(result.determinant) < 1e-9 ? 'text-red-600' : 'text-[#0E7C6B]'
                }`}
              >
                {Math.abs(result.determinant) < 1e-9
                  ? 'det(A) = 0 ⇒ Matrix A is singular (no unique solution).'
                  : 'det(A) ≠ 0 ⇒ Matrix A is invertible (unique solution guaranteed).'}
              </p>
            </div>
          )}

          {/* Every Step as [A | b] */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
              Forward Elimination Steps [A | b]
            </p>
            {result.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-xl border border-[#DCE5E2] bg-white p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#121B2E]">Step {step.stepNumber}</span>
                  <span className="rounded-lg bg-[#EEF7F5] px-2.5 py-1 font-mono text-xs font-semibold text-[#0E7C6B]">
                    {step.operation}
                  </span>
                </div>
                <p className="text-xs text-[#4A5568]">{step.description}</p>
                <MatrixDisplay matrix={step.matrix} augmented compact />
              </div>
            ))}
          </div>

          {/* Back-Substitution */}
          {result.unique && result.backSubstitutionSteps.length > 0 && (
            <div className="rounded-xl bg-[#EEF7F5] p-3.5 border border-[#CBE0DB] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0E7C6B]">
                Back-Substitution
              </p>
              {result.backSubstitutionSteps.map((bs) => (
                <div
                  key={bs.variable}
                  className="rounded-lg bg-white/90 p-2.5 border border-[#D7EAE5] font-mono text-xs space-y-0.5"
                >
                  <p className="text-[#4A5568]">{bs.rowEquation}</p>
                  <p className="text-[#121B2E]">{bs.substitutedEquation}</p>
                  <p className="font-bold text-[#0E7C6B]">{bs.solvedLine}</p>
                </div>
              ))}
            </div>
          )}
        </MathPanel>
      </div>
    </div>
  );
}
