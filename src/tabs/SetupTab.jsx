import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2, Wallet, Tag, Receipt } from 'lucide-react';
import MathPanel from '../components/MathPanel.jsx';
import { formatINR, safeParseNumber } from '../utils/format.js';

export default function SetupTab({
  state,
  onChangeIncome,
  onUpdateFixedExpenses,
  onAddCategory,
  onRenameCategory,
  onRemoveCategory,
  onLoadSample,
}) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newFixedName, setNewFixedName] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('');

  const totalFixed = state.fixedExpenses.reduce(
    (sum, item) => sum + safeParseNumber(item.amount, 0),
    0
  );
  const netAfterFixed = safeParseNumber(state.income, 0) - totalFixed;

  const handleAddFixed = (e) => {
    e.preventDefault();
    const label = newFixedName.trim();
    if (!label) return;
    const amt = Math.max(0, safeParseNumber(newFixedAmount, 0));
    onUpdateFixedExpenses([
      ...state.fixedExpenses,
      { id: `fx-${Date.now()}`, name: label, amount: amt },
    ]);
    setNewFixedName('');
    setNewFixedAmount('');
  };

  const handleFixedItemChange = (id, field, value) => {
    onUpdateFixedExpenses(
      state.fixedExpenses.map((item) => {
        if (item.id !== id) return item;
        if (field === 'amount') {
          const parsed = value === '' ? 0 : Math.max(0, safeParseNumber(value, 0));
          return { ...item, amount: parsed };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const handleRemoveFixed = (id) => {
    onUpdateFixedExpenses(state.fixedExpenses.filter((item) => item.id !== id));
  };

  const handleAddCatSubmit = (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCategoryName('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Inputs & Controls */}
      <div className="lg:col-span-7 space-y-6">
        {/* Top Action Card */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#121B2E]">Monthly Budget Setup</h2>
              <p className="text-sm text-[#4A5568] mt-0.5">
                Configure your monthly income, fixed commitments, and spending categories.
              </p>
            </div>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E7C6B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0B6658] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Load sample data
            </button>
          </div>

          {/* Summary KPI Strip */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F4F7F6] p-3.5 border border-[#E2ECE9]">
              <p className="text-xs font-medium text-[#4A5568]">Monthly Income</p>
              <p className="text-xl font-bold text-[#121B2E] mt-1">
                {formatINR(state.income)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F7F6] p-3.5 border border-[#E2ECE9]">
              <p className="text-xs font-medium text-[#4A5568]">Fixed Expenses</p>
              <p className="text-xl font-bold text-[#121B2E] mt-1">{formatINR(totalFixed)}</p>
            </div>
            <div className="rounded-xl bg-[#EEF7F5] p-3.5 border border-[#CBE0DB]">
              <p className="text-xs font-medium text-[#0E7C6B]">After Fixed Expenses</p>
              <p className="text-xl font-bold text-[#0E7C6B] mt-1">
                {formatINR(netAfterFixed)}
              </p>
            </div>
          </div>
        </section>

        {/* Monthly Income Card */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4">
            <Wallet className="h-5 w-5 text-[#0E7C6B]" />
            <h3 className="text-base font-bold text-[#121B2E]">Monthly Income (₹)</h3>
          </div>
          <label className="block text-xs font-medium text-[#4A5568] mb-1.5" htmlFor="income-input">
            Total allowance / stipend / earnings per month (default ₹10,000)
          </label>
          <div className="relative max-w-xs">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#4A5568]">
              ₹
            </span>
            <input
              id="income-input"
              type="number"
              min="0"
              step="100"
              value={state.income === 0 ? '' : state.income}
              placeholder="0"
              onChange={(e) => {
                const raw = e.target.value;
                onChangeIncome(raw === '' ? 0 : Math.max(0, safeParseNumber(raw, 0)));
              }}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-8 pr-4 py-2.5 text-base font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none focus:ring-2 focus:ring-[#0E7C6B]/20"
            />
          </div>
        </section>

        {/* Fixed Expenses Card */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Receipt className="h-5 w-5 text-[#0E7C6B]" />
              <h3 className="text-base font-bold text-[#121B2E]">Fixed Monthly Expenses</h3>
            </div>
            <span className="text-xs font-semibold text-[#0E7C6B] bg-[#EEF7F5] px-2.5 py-1 rounded-full">
              Total: {formatINR(totalFixed)}
            </span>
          </div>

          <div className="space-y-2.5">
            {state.fixedExpenses.length === 0 ? (
              <p className="text-sm text-[#4A5568] italic">
                No fixed expenses added. Add recurring commitments below.
              </p>
            ) : (
              state.fixedExpenses.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-xl bg-[#F9FBFA] p-2.5 border border-[#E2ECE9]"
                >
                  <input
                    type="text"
                    value={item.name}
                    aria-label="Fixed expense name"
                    onChange={(e) => handleFixedItemChange(item.id, 'name', e.target.value)}
                    className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <div className="relative w-36">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4A5568]">
                        ₹
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={item.amount === 0 ? '' : item.amount}
                        placeholder="0"
                        aria-label={`${item.name} amount`}
                        onChange={(e) => handleFixedItemChange(item.id, 'amount', e.target.value)}
                        className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-7 pr-3 py-1.5 text-sm font-semibold text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFixed(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddFixed} className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              placeholder="New fixed expense (e.g. Wi-Fi)"
              value={newFixedName}
              onChange={(e) => setNewFixedName(e.target.value)}
              className="flex-1 rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0E7C6B] focus:outline-none"
            />
            <input
              type="number"
              min="0"
              placeholder="Amount ₹"
              value={newFixedAmount}
              onChange={(e) => setNewFixedAmount(e.target.value)}
              className="w-full sm:w-32 rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0E7C6B] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E7C6B] px-4 py-2 text-sm font-semibold text-[#0E7C6B] hover:bg-[#EEF7F5] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>
        </section>

        {/* Categories Card */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Tag className="h-5 w-5 text-[#0E7C6B]" />
              <h3 className="text-base font-bold text-[#121B2E]">Expense Categories</h3>
            </div>
            <span className="text-xs font-medium text-[#4A5568]">
              {state.categories.length} columns in matrix E
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {state.categories.map((cat, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl bg-[#F9FBFA] p-2 border border-[#E2ECE9]"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0E7C6B]/10 text-xs font-mono font-semibold text-[#0E7C6B]">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={cat}
                  aria-label={`Category ${idx + 1}`}
                  onChange={(e) => onRenameCategory(idx, e.target.value)}
                  className="flex-1 min-w-0 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-sm font-medium text-[#121B2E] focus:border-[#0E7C6B] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={state.categories.length <= 1}
                  onClick={() => onRemoveCategory(idx)}
                  aria-label={`Remove ${cat}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCatSubmit} className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              placeholder="Add category (e.g. Stationery)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0E7C6B] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E7C6B] px-4 py-2 text-sm font-semibold text-[#0E7C6B] hover:bg-[#EEF7F5] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          </form>
        </section>
      </div>

      {/* Right: Show the math panel */}
      <div className="lg:col-span-5">
        <MathPanel
          title="Show the math: Mathematical Model Setup"
          subtitle="How your inputs parameterize the matrices & equations"
        >
          <div className="rounded-xl bg-[#F4F7F6] p-4 border border-[#E2ECE9] space-y-2">
            <p className="font-semibold text-[#121B2E]">1. Net Disposable Balance</p>
            <p className="font-mono text-xs sm:text-sm text-[#0E7C6B]">
              Net = Income − Σ Fixed = {formatINR(state.income)} − {formatINR(totalFixed)} ={' '}
              {formatINR(netAfterFixed)}
            </p>
            <p className="text-xs text-[#4A5568]">
              Fixed commitments are summed as a vector dot product{' '}
              <span className="font-mono">1ᵀ · f</span> over {state.fixedExpenses.length} items.
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F7F6] p-4 border border-[#E2ECE9] space-y-2">
            <p className="font-semibold text-[#121B2E]">2. Expense Matrix Dimensions</p>
            <p className="font-mono text-xs sm:text-sm text-[#0E7C6B]">
              E ∈ ℝ^(4 × {state.categories.length})
            </p>
            <p className="text-xs text-[#4A5568]">
              4 rows (Weeks 1–4) × {state.categories.length} columns ({state.categories.join(', ')}
              ). Adding or removing a category dynamically resizes matrix <span className="font-mono">E</span>.
            </p>
          </div>

          <div className="rounded-xl bg-[#F4F7F6] p-4 border border-[#E2ECE9] space-y-2">
            <p className="font-semibold text-[#121B2E]">3. Linear System Right-Hand Side</p>
            <p className="font-mono text-xs sm:text-sm text-[#0E7C6B]">
              b = [ {state.income}, 0, {Math.round((state.budgetSplit.savingsPercent / 100) * state.income)} ]ᵀ
            </p>
            <p className="text-xs text-[#4A5568]">
              Monthly Income ({formatINR(state.income)}) feeds directly into the{' '}
              <span className="font-semibold">Budget Split</span> Gaussian elimination solver{' '}
              <span className="font-mono">A·x = b</span>.
            </p>
          </div>
        </MathPanel>
      </div>
    </div>
  );
}
