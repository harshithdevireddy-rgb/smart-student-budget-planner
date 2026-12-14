import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { computeExpenseMatrixTotals } from '../math/matrix.js';
import MathPanel from '../components/MathPanel.jsx';
import MatrixDisplay from '../components/MatrixDisplay.jsx';
import { formatINR, safeParseNumber } from '../utils/format.js';

export default function ExpenseMatrixTab({ categories, expenseMatrix, onUpdateCell }) {
  const {
    matrix,
    onesCol,
    onesRow,
    rowSums,
    rowSteps,
    colSums,
    colSteps,
    grandTotal,
  } = computeExpenseMatrixTotals(expenseMatrix);

  const chartData = categories.map((cat, idx) => ({
    category: cat || `Cat ${idx + 1}`,
    total: colSums[idx] ?? 0,
  }));

  const handleCellInput = (rIdx, cIdx, rawValue) => {
    const cleaned = rawValue === '' ? 0 : Math.max(0, safeParseNumber(rawValue, 0));
    onUpdateCell(rIdx, cIdx, cleaned);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Editable Matrix Table + Bar Chart */}
      <div className="lg:col-span-7 space-y-6">
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#121B2E]">
                Weekly Expense Matrix <span className="font-mono text-[#0E7C6B]">E</span>
              </h2>
              <p className="text-sm text-[#4A5568]">
                Edit any cell in rupees (₹). Row sums (<span className="font-mono">E·1</span>) and
                column sums (<span className="font-mono">1ᵀ·E</span>) update live.
              </p>
            </div>
            <div className="rounded-xl bg-[#EEF7F5] border border-[#CBE0DB] px-4 py-2 text-right shrink-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0E7C6B]">
                Grand Total
              </p>
              <p className="text-xl font-bold text-[#121B2E]">{formatINR(grandTotal)}</p>
            </div>
          </div>

          {/* Editable Matrix Grid */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-[#DCE5E2] bg-[#F4F7F6]">
                  <th className="px-2.5 py-2.5 text-left font-semibold text-[#121B2E] whitespace-nowrap">
                    Week
                  </th>
                  {categories.map((cat, cIdx) => (
                    <th
                      key={cIdx}
                      className="px-1.5 py-2.5 text-right font-semibold text-[#121B2E] min-w-[70px]"
                    >
                      {cat}
                    </th>
                  ))}
                  <th className="px-2.5 py-2.5 text-right font-bold text-[#0E7C6B] bg-[#EEF7F5] whitespace-nowrap min-w-[92px]">
                    Row Sum (E·1)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EFED]">
                {matrix.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#F9FBFA]">
                    <td className="px-2.5 py-2 font-semibold text-[#121B2E] whitespace-nowrap">
                      Week {rIdx + 1}
                    </td>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-1.5 py-2">
                        <input
                          type="number"
                          min="0"
                          aria-label={`Week ${rIdx + 1} ${categories[cIdx]}`}
                          value={cell === 0 ? '' : cell}
                          placeholder="0"
                          onChange={(e) => handleCellInput(rIdx, cIdx, e.target.value)}
                          className="w-full min-w-[64px] rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-right font-mono text-xs sm:text-sm text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none focus:ring-2 focus:ring-[#0E7C6B]/20"
                        />
                      </td>
                    ))}
                    <td className="px-2.5 py-2 text-right font-mono font-bold text-[#0E7C6B] bg-[#F4FAF8] whitespace-nowrap">
                      {formatINR(rowSums[rIdx])}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#121B2E]/20 bg-[#EEF7F5]">
                  <td className="px-2.5 py-3 font-bold text-[#0E7C6B] whitespace-nowrap">
                    Col Sum (1ᵀ·E)
                  </td>
                  {colSums.map((total, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-1.5 py-3 text-right font-mono font-bold text-[#121B2E] whitespace-nowrap"
                    >
                      {formatINR(total)}
                    </td>
                  ))}
                  <td className="px-2.5 py-3 text-right font-mono font-extrabold text-white bg-[#0E7C6B] whitespace-nowrap rounded-br-lg">
                    {formatINR(grandTotal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Bar Chart of Category Totals */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#121B2E]">Category Spending Totals</h3>
            <p className="text-xs text-[#4A5568]">
              Visualizing the column-sum vector <span className="font-mono">1ᵀ · E</span> across all
              4 weeks
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE9" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#121B2E', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                />
                <YAxis
                  tick={{ fill: '#4A5568', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Category Total']}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#CBE0DB',
                    color: '#121B2E',
                  }}
                />
                <Bar dataKey="total" fill="#0E7C6B" radius={[8, 8, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Right: Show the math panel */}
      <div className="lg:col-span-5">
        <MathPanel
          title="Show the math: Matrix Multiplication with 1"
          subtitle="Row sums (E · 1) and Column sums (1ᵀ · E)"
        >
          {/* E · 1 visual matrix multiplication */}
          <div className="space-y-3">
            <p className="font-semibold text-[#121B2E]">
              1. Weekly Totals via Column Ones Vector: <span className="font-mono text-[#0E7C6B]">E · 1</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F4F7F6] p-3 border border-[#E2ECE9] overflow-x-auto">
              <MatrixDisplay matrix={matrix} compact />
              <span className="font-mono font-bold text-[#121B2E]">×</span>
              <MatrixDisplay matrix={onesCol.map((v) => [v])} compact />
              <span className="font-mono font-bold text-[#121B2E]">=</span>
              <MatrixDisplay matrix={rowSums.map((v) => [v])} compact />
            </div>
            <div className="rounded-xl bg-[#F9FBFA] p-3 border border-[#E2ECE9] space-y-1.5 font-mono text-xs">
              {rowSteps.map((step) => (
                <div key={step.rowIndex} className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#4A5568]">
                    W{step.rowIndex + 1}: {step.expression}
                  </span>
                  <span className="font-bold text-[#0E7C6B]">= {formatINR(step.sum)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 1^T · E visual matrix multiplication */}
          <div className="space-y-3 pt-2 border-t border-[#E2ECE9]">
            <p className="font-semibold text-[#121B2E]">
              2. Category Totals via Row Ones Vector: <span className="font-mono text-[#0E7C6B]">1ᵀ · E</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F4F7F6] p-3 border border-[#E2ECE9] overflow-x-auto">
              <MatrixDisplay matrix={[onesRow]} compact />
              <span className="font-mono font-bold text-[#121B2E]">×</span>
              <MatrixDisplay matrix={matrix} compact />
              <span className="font-mono font-bold text-[#121B2E]">=</span>
              <MatrixDisplay matrix={[colSums]} compact />
            </div>
            <div className="rounded-xl bg-[#F9FBFA] p-3 border border-[#E2ECE9] space-y-1.5 font-mono text-xs">
              {colSteps.map((step) => (
                <div key={step.colIndex} className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#4A5568]">
                    {categories[step.colIndex]}: {step.expression}
                  </span>
                  <span className="font-bold text-[#0E7C6B]">= {formatINR(step.sum)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grand Total */}
          <div className="rounded-xl bg-[#EEF7F5] p-3.5 border border-[#CBE0DB]">
            <p className="text-xs font-semibold text-[#0E7C6B] uppercase tracking-wider">
              3. Grand Total = 1ᵀ · (E · 1)
            </p>
            <p className="font-mono text-xs sm:text-sm text-[#121B2E] mt-1">
              {rowSums.join(' + ')} = <span className="font-bold text-[#0E7C6B]">{formatINR(grandTotal)}</span>
            </p>
          </div>
        </MathPanel>
      </div>
    </div>
  );
}
