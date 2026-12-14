import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Flame, CalendarClock } from 'lucide-react';
import {
  definiteIntegralSteps,
  generateSpendingCurve,
  solveRunOutDay,
  spendingRate,
} from '../math/calculus.js';
import MathPanel from '../components/MathPanel.jsx';
import { formatINR, safeParseNumber } from '../utils/format.js';

const MONTH_DAYS = 30;

export default function SpendingAnalysisTab({ spendingAnalysis, onUpdateSpending }) {
  const { a, b, selectedDay, budget } = spendingAnalysis;

  const rateOnDay = spendingRate(selectedDay, a, b);
  const integral = definiteIntegralSteps(a, b, 0, MONTH_DAYS);
  const runOut = solveRunOutDay(a, b, budget, MONTH_DAYS);
  const curveData = generateSpendingCurve(a, b, budget, MONTH_DAYS);

  const runOutDayDisplay =
    runOut.runOutDay !== null ? runOut.runOutDay.toFixed(1) : 'Never (within model)';
  const nearestRunOutDay =
    runOut.runOutDay !== null ? Math.floor(runOut.runOutDay) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Controls, KPI Cards & Line Chart */}
      <div className="lg:col-span-7 space-y-6">
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#121B2E]">
              Spending Analysis (Integral Calculus)
            </h2>
            <p className="text-sm text-[#4A5568]">
              Model daily spending rate <span className="font-mono text-[#0E7C6B]">S&apos;(t) = a + b·t</span>{' '}
              over a {MONTH_DAYS}-day month.
            </p>
          </div>

          {/* Warning Banner if budget runs out early */}
          {runOut.runsOutBeforeMonthEnds ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <p className="text-sm font-bold">
                  Budget Warning: Funds run out near Day {nearestRunOutDay} (t ≈ {runOutDayDisplay})
                </p>
                <p className="text-xs mt-1">
                  Your projected 30-day spend ({formatINR(integral.totalSpent)}) exceeds your{' '}
                  {formatINR(budget)} budget before Day {MONTH_DAYS}.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-[#CBE0DB] bg-[#EEF7F5] p-3.5 text-[#121B2E]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0E7C6B] mt-0.5" />
              <p className="text-xs sm:text-sm">
                Your {formatINR(budget)} budget lasts the full {MONTH_DAYS}-day month (projected
                spend: {formatINR(integral.totalSpent)}).
              </p>
            </div>
          )}

          {/* Sliders & Budget Input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="slider-a" className="text-sm font-semibold text-[#121B2E]">
                  Base Rate <span className="font-mono">a</span> (₹/day)
                </label>
                <span className="font-mono text-sm font-bold text-[#0E7C6B]">₹{a}</span>
              </div>
              <input
                id="slider-a"
                type="range"
                min="0"
                max="500"
                step="10"
                value={a}
                onChange={(e) =>
                  onUpdateSpending({ ...spendingAnalysis, a: Number(e.target.value) })
                }
                className="teal-slider w-full"
              />
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="slider-b" className="text-sm font-semibold text-[#121B2E]">
                  Daily Growth <span className="font-mono">b</span> (₹/day²)
                </label>
                <span className="font-mono text-sm font-bold text-[#0E7C6B]">{b}</span>
              </div>
              <input
                id="slider-b"
                type="range"
                min="0"
                max="20"
                step="0.5"
                value={b}
                onChange={(e) =>
                  onUpdateSpending({ ...spendingAnalysis, b: Number(e.target.value) })
                }
                className="teal-slider w-full"
              />
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="slider-day" className="text-sm font-semibold text-[#121B2E]">
                  Inspect Day <span className="font-mono">t</span>
                </label>
                <span className="font-mono text-sm font-bold text-[#0E7C6B]">Day {selectedDay}</span>
              </div>
              <input
                id="slider-day"
                type="range"
                min="0"
                max={MONTH_DAYS}
                step="1"
                value={selectedDay}
                onChange={(e) =>
                  onUpdateSpending({ ...spendingAnalysis, selectedDay: Number(e.target.value) })
                }
                className="teal-slider w-full"
              />
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-4 border border-[#E2ECE9]">
              <label
                htmlFor="spending-budget"
                className="block text-sm font-semibold text-[#121B2E] mb-1.5"
              >
                Monthly Spending Budget (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4A5568]">
                  ₹
                </span>
                <input
                  id="spending-budget"
                  type="number"
                  min="0"
                  step="100"
                  value={budget === 0 ? '' : budget}
                  placeholder="0"
                  onChange={(e) =>
                    onUpdateSpending({
                      ...spendingAnalysis,
                      budget:
                        e.target.value === ''
                          ? 0
                          : Math.max(0, safeParseNumber(e.target.value, 0)),
                    })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-7 pr-3 py-1.5 font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3 Result KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F4F7F6] border border-[#DCE5E2] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A5568]">
                <Flame className="h-3.5 w-3.5 text-[#0E7C6B]" />
                <span>Burn Rate S&apos;({selectedDay})</span>
              </div>
              <p className="text-xl font-bold text-[#121B2E] mt-1">
                {formatINR(rateOnDay, { decimals: 1 })}
                <span className="text-xs font-normal text-[#4A5568]">/day</span>
              </p>
            </div>

            <div className="rounded-xl bg-[#EEF7F5] border border-[#CBE0DB] p-4">
              <p className="text-xs font-semibold text-[#0E7C6B]">30-Day Total ∫₀³⁰ S&apos;(t) dt</p>
              <p className="text-xl font-bold text-[#121B2E] mt-1">
                {formatINR(integral.totalSpent)}
              </p>
            </div>

            <div className="rounded-xl bg-[#121B2E] text-white p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8CE0D1]">
                <CalendarClock className="h-3.5 w-3.5" />
                <span>Run-Out Day</span>
              </div>
              <p className="text-xl font-bold mt-1">
                {runOut.runOutDay !== null ? `Day ${runOutDayDisplay}` : 'Safe'}
              </p>
              {runOut.runOutDay !== null && (
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Near day {nearestRunOutDay}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Cumulative Spending vs Budget Line Chart */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#121B2E]">
              Cumulative Spending <span className="font-mono">S(t)</span> vs Budget Line
            </h3>
            <p className="text-xs text-[#4A5568]">
              Intersection of the curve <span className="font-mono">S(t) = a·t + (b/2)·t²</span>{' '}
              with the horizontal budget line marks the run-out day.
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curveData} margin={{ top: 14, right: 20, left: 6, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE9" />
                <XAxis
                  dataKey="day"
                  type="number"
                  domain={[0, MONTH_DAYS]}
                  tick={{ fill: '#121B2E', fontSize: 12 }}
                  label={{ value: 'Day (t)', position: 'insideBottom', offset: -4, fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: '#4A5568', fontSize: 12 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value, name) => [formatINR(value), name]}
                  labelFormatter={(day) => `Day ${day}`}
                  contentStyle={{ borderRadius: '12px', borderColor: '#CBE0DB' }}
                />
                <Legend verticalAlign="top" height={32} />
                <ReferenceLine
                  y={budget}
                  stroke="#DC2626"
                  strokeDasharray="6 4"
                  label={{
                    value: `Budget ${formatINR(budget)}`,
                    position: 'insideTopLeft',
                    fill: '#DC2626',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                {runOut.runOutDay !== null && runOut.runOutDay <= MONTH_DAYS && (
                  <ReferenceLine
                    x={Number(runOut.runOutDay.toFixed(2))}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="cumulative"
                  name="Cumulative S(t)"
                  stroke="#0E7C6B"
                  strokeWidth={3}
                  dot={false}
                />
                {runOut.runOutDay !== null && runOut.runOutDay <= MONTH_DAYS && (
                  <ReferenceDot
                    x={Number(runOut.runOutDay.toFixed(2))}
                    y={budget}
                    r={6}
                    fill="#DC2626"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Right: Show the math panel */}
      <div className="lg:col-span-5">
        <MathPanel
          title="Show the math: Integration & Quadratic"
          subtitle="Definite integral for total spend and quadratic root for run-out day"
        >
          {/* 1. Burn rate */}
          <div className="rounded-xl bg-[#F4F7F6] p-3.5 border border-[#E2ECE9] space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
              1. Instantaneous Burn Rate
            </p>
            <p className="font-mono text-xs text-[#121B2E]">
              S&apos;(t) = {a} + {b}·t
            </p>
            <p className="font-mono text-xs font-bold text-[#0E7C6B]">
              S&apos;({selectedDay}) = {a} + {b}·({selectedDay}) = ₹{rateOnDay.toFixed(1)}/day
            </p>
          </div>

          {/* 2. Definite integral */}
          <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#DCE5E2] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
              2. Definite Integral (Total Spent in {MONTH_DAYS} Days)
            </p>
            <div className="space-y-1.5 font-mono text-xs text-[#121B2E]">
              {integral.steps.map((line, idx) => (
                <p
                  key={idx}
                  className={
                    idx === integral.steps.length - 1
                      ? 'font-bold text-[#0E7C6B] bg-[#EEF7F5] p-2 rounded-lg'
                      : 'text-[#121B2E]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* 3. Quadratic formula for run-out day */}
          <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#DCE5E2] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
              3. Run-Out Day via Quadratic Formula
            </p>
            <div className="space-y-1.5 font-mono text-xs text-[#121B2E]">
              {runOut.steps.map((line, idx) => (
                <p
                  key={idx}
                  className={
                    idx === runOut.steps.length - 1
                      ? 'font-bold text-[#0E7C6B] bg-[#EEF7F5] p-2 rounded-lg'
                      : 'text-[#121B2E]'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </MathPanel>
      </div>
    </div>
  );
}
