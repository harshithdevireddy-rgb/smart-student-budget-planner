import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { CheckCircle2, Sparkles, Target } from 'lucide-react';
import {
  generateUtilityCurve,
  solveOptimalSplit,
  utilityFirstDerivative,
  utilitySecondDerivative,
  utilityValue,
} from '../math/calculus.js';
import MathPanel from '../components/MathPanel.jsx';
import { formatINR, safeParseNumber } from '../utils/format.js';

export default function BestSplitTab({ bestSplit, onUpdateBestSplit }) {
  const { B, a, b, selectedFood } = bestSplit;
  const opt = solveOptimalSplit(B, a, b);
  const curveData = generateUtilityCurve(B, a, b, 55);

  const clampedSelectedF =
    B > 2 ? Math.min(B - 1, Math.max(1, selectedFood)) : 1;
  const selectedFun = Math.max(0, B - clampedSelectedF);
  const currentUtility = utilityValue(clampedSelectedF, B, a, b);
  const currentFirstDeriv = utilityFirstDerivative(clampedSelectedF, B, a, b);
  const currentSecondDeriv = utilitySecondDerivative(clampedSelectedF, B, a, b);

  const handleBudgetChange = (raw) => {
    const nextB = raw === '' ? 100 : Math.max(100, safeParseNumber(raw, 100));
    const nextOptimalF = (a * nextB) / (a + b);
    onUpdateBestSplit({
      ...bestSplit,
      B: nextB,
      selectedFood: Math.min(nextB - 1, Math.max(1, Math.round(nextOptimalF))),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Inputs, Optimum Results, Slider & Utility Curve */}
      <div className="lg:col-span-7 space-y-6">
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#121B2E]">
              Best Split (Differential Calculus Optimization)
            </h2>
            <p className="text-sm text-[#4A5568]">
              Maximize satisfaction utility{' '}
              <span className="font-mono text-[#0E7C6B]">U(F) = a·ln(F) + b·ln(B − F)</span> between
              Food and Fun.
            </p>
          </div>

          {/* Inputs B, a, b */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#E2ECE9]">
              <label htmlFor="opt-budget" className="block text-xs font-semibold text-[#4A5568] mb-1">
                Food + Fun Budget (B)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4A5568]">
                  ₹
                </span>
                <input
                  id="opt-budget"
                  type="number"
                  min="100"
                  step="100"
                  value={B}
                  onChange={(e) => handleBudgetChange(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-7 pr-2.5 py-1.5 font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#E2ECE9]">
              <label htmlFor="opt-a" className="block text-xs font-semibold text-[#4A5568] mb-1">
                Food Weight (a)
              </label>
              <input
                id="opt-a"
                type="number"
                min="0.5"
                step="0.5"
                value={a}
                onChange={(e) =>
                  onUpdateBestSplit({
                    ...bestSplit,
                    a: Math.max(0.5, safeParseNumber(e.target.value, 0.5)),
                  })
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-[#F9FBFA] p-3.5 border border-[#E2ECE9]">
              <label htmlFor="opt-b" className="block text-xs font-semibold text-[#4A5568] mb-1">
                Fun Weight (b)
              </label>
              <input
                id="opt-b"
                type="number"
                min="0.5"
                step="0.5"
                value={b}
                onChange={(e) =>
                  onUpdateBestSplit({
                    ...bestSplit,
                    b: Math.max(0.5, safeParseNumber(e.target.value, 0.5)),
                  })
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-mono text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
              />
            </div>
          </div>

          {/* Optimal KPIs */}
          {opt.valid && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#EEF7F5] border border-[#CBE0DB] p-4">
                <p className="text-xs font-semibold text-[#0E7C6B]">Optimal Food (F*)</p>
                <p className="text-2xl font-bold text-[#121B2E] mt-1">
                  {formatINR(opt.optimalFood)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F7F6] border border-[#DCE5E2] p-4">
                <p className="text-xs font-semibold text-[#4A5568]">Optimal Fun (B − F*)</p>
                <p className="text-2xl font-bold text-[#121B2E] mt-1">
                  {formatINR(opt.optimalFun)}
                </p>
              </div>
              <div className="rounded-xl bg-[#121B2E] text-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8CE0D1]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Max Utility U(F*)</span>
                </div>
                <p className="text-2xl font-bold font-mono mt-1">
                  {opt.maxUtility?.toFixed(3)}
                </p>
              </div>
            </div>
          )}

          {/* Interactive F Slider */}
          <div className="rounded-xl bg-[#F4F7F6] p-4 border border-[#DCE5E2] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label htmlFor="slider-f" className="text-sm font-semibold text-[#121B2E]">
                  Explore Allocation <span className="font-mono text-[#0E7C6B]">F</span>
                </label>
                <p className="text-xs text-[#4A5568]">
                  Drag F to watch <span className="font-mono">U(F)</span> peak at{' '}
                  {formatINR(opt.optimalFood)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateBestSplit({
                    ...bestSplit,
                    selectedFood: Math.round(opt.optimalFood),
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E7C6B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B6658] transition-colors cursor-pointer"
              >
                <Target className="h-3.5 w-3.5" />
                Snap to F* ({formatINR(opt.optimalFood)})
              </button>
            </div>

            <input
              id="slider-f"
              type="range"
              min={Math.max(1, Math.round(B * 0.04))}
              max={Math.max(2, Math.round(B * 0.96))}
              step={Math.max(1, Math.round(B / 80))}
              value={clampedSelectedF}
              onChange={(e) =>
                onUpdateBestSplit({ ...bestSplit, selectedFood: Number(e.target.value) })
              }
              className="teal-slider w-full"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs">
              <div className="rounded-lg bg-white p-2 border border-[#E2ECE9]">
                <span className="text-[#4A5568] block">Food (F)</span>
                <span className="font-bold text-[#121B2E]">{formatINR(clampedSelectedF)}</span>
              </div>
              <div className="rounded-lg bg-white p-2 border border-[#E2ECE9]">
                <span className="text-[#4A5568] block">Fun (B−F)</span>
                <span className="font-bold text-[#121B2E]">{formatINR(selectedFun)}</span>
              </div>
              <div className="rounded-lg bg-white p-2 border border-[#E2ECE9]">
                <span className="text-[#4A5568] block">U(F)</span>
                <span className="font-bold text-[#0E7C6B]">
                  {currentUtility !== null ? currentUtility.toFixed(4) : '—'}
                </span>
              </div>
              <div className="rounded-lg bg-white p-2 border border-[#E2ECE9]">
                <span className="text-[#4A5568] block">Slope U&apos;(F)</span>
                <span className="font-bold text-[#121B2E]">
                  {currentFirstDeriv !== null ? currentFirstDeriv.toExponential(2) : '—'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Utility Curve Chart */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#121B2E]">
                Utility Curve <span className="font-mono">U(F)</span>
              </h3>
              <p className="text-xs text-[#4A5568]">
                Teal dot marks maximum <span className="font-mono">F* = {formatINR(opt.optimalFood)}</span>;
                amber dot marks your slider <span className="font-mono">F = {formatINR(clampedSelectedF)}</span>.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF7F5] px-2.5 py-1 text-xs font-semibold text-[#0E7C6B]">
              <Sparkles className="h-3.5 w-3.5" />
              Concave Down (U&apos;&apos; &lt; 0)
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curveData} margin={{ top: 14, right: 20, left: 6, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE9" />
                <XAxis
                  dataKey="F"
                  type="number"
                  domain={[0, B]}
                  tickFormatter={(v) => `₹${v}`}
                  tick={{ fill: '#121B2E', fontSize: 12 }}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fill: '#4A5568', fontSize: 12 }}
                  tickFormatter={(v) => v.toFixed(1)}
                />
                <Tooltip
                  formatter={(value) => [Number(value).toFixed(4), 'U(F)']}
                  labelFormatter={(f) => `Food F = ${formatINR(f)} | Fun = ${formatINR(B - f)}`}
                  contentStyle={{ borderRadius: '12px', borderColor: '#CBE0DB' }}
                />
                <ReferenceLine
                  x={Number(opt.optimalFood.toFixed(2))}
                  stroke="#0E7C6B"
                  strokeDasharray="5 4"
                />
                <Line
                  type="monotone"
                  dataKey="utility"
                  stroke="#0E7C6B"
                  strokeWidth={3}
                  dot={false}
                />
                {opt.valid && opt.maxUtility !== null && (
                  <ReferenceDot
                    x={Number(opt.optimalFood.toFixed(2))}
                    y={Number(opt.maxUtility.toFixed(4))}
                    r={7}
                    fill="#0E7C6B"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                )}
                {currentUtility !== null && (
                  <ReferenceDot
                    x={clampedSelectedF}
                    y={Number(currentUtility.toFixed(4))}
                    r={6}
                    fill="#D97706"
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
          title="Show the math: First & Second Derivative Tests"
          subtitle="Setting U'(F) = 0 and proving U''(F) < 0"
        >
          <div className="space-y-2 font-mono text-xs text-[#121B2E]">
            {opt.steps.map((step, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3 border ${
                  idx === 3 || idx === 4 || idx === 6
                    ? 'bg-[#EEF7F5] border-[#CBE0DB] font-semibold text-[#0E7C6B]'
                    : 'bg-[#F9FBFA] border-[#E2ECE9]'
                }`}
              >
                {step}
              </div>
            ))}
          </div>

          {currentSecondDeriv !== null && (
            <div className="rounded-xl bg-[#F4F7F6] p-3.5 border border-[#DCE5E2] space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Live Values at Slider F = {formatINR(clampedSelectedF)}
              </p>
              <p className="font-mono text-xs text-[#121B2E]">
                U({clampedSelectedF}) = {currentUtility?.toFixed(4)}
              </p>
              <p className="font-mono text-xs text-[#121B2E]">
                U&apos;({clampedSelectedF}) = {currentFirstDeriv?.toFixed(6)}
              </p>
              <p className="font-mono text-xs text-[#0E7C6B]">
                U&apos;&apos;({clampedSelectedF}) = {currentSecondDeriv.toExponential(3)} &lt; 0
              </p>
            </div>
          )}
        </MathPanel>
      </div>
    </div>
  );
}
