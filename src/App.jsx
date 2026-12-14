import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import SetupTab from './tabs/SetupTab.jsx';
import ExpenseMatrixTab from './tabs/ExpenseMatrixTab.jsx';
import BudgetSplitTab from './tabs/BudgetSplitTab.jsx';
import SpendingAnalysisTab from './tabs/SpendingAnalysisTab.jsx';
import BestSplitTab from './tabs/BestSplitTab.jsx';
import {
  createSampleState,
  normalizePlannerState,
  STORAGE_KEY,
} from './data/sampleData.js';

function loadInitialState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return createSampleState();
    return normalizePlannerState(JSON.parse(saved));
  } catch {
    return createSampleState();
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('setup');
  const [planner, setPlanner] = useState(loadInitialState);
  const [sampleNotice, setSampleNotice] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(planner));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [planner]);

  const handleLoadSample = () => {
    setPlanner(createSampleState());
    setSampleNotice(true);
    window.setTimeout(() => setSampleNotice(false), 2500);
  };

  const handleChangeIncome = (income) => {
    setPlanner((prev) => ({ ...prev, income }));
  };

  const handleUpdateFixedExpenses = (fixedExpenses) => {
    setPlanner((prev) => ({ ...prev, fixedExpenses }));
  };

  const handleAddCategory = (name) => {
    setPlanner((prev) => ({
      ...prev,
      categories: [...prev.categories, name],
      expenseMatrix: prev.expenseMatrix.map((row) => [...row, 0]),
    }));
  };

  const handleRenameCategory = (index, name) => {
    setPlanner((prev) => ({
      ...prev,
      categories: prev.categories.map((cat, idx) => (idx === index ? name : cat)),
    }));
  };

  const handleRemoveCategory = (index) => {
    setPlanner((prev) => {
      if (prev.categories.length <= 1) return prev;
      return {
        ...prev,
        categories: prev.categories.filter((_, idx) => idx !== index),
        expenseMatrix: prev.expenseMatrix.map((row) =>
          row.filter((_, colIdx) => colIdx !== index)
        ),
      };
    });
  };

  const handleUpdateMatrixCell = (rowIdx, colIdx, value) => {
    setPlanner((prev) => ({
      ...prev,
      expenseMatrix: prev.expenseMatrix.map((row, r) =>
        r === rowIdx ? row.map((cell, c) => (c === colIdx ? value : cell)) : row
      ),
    }));
  };

  const handleUpdateBudgetSplit = (budgetSplit) => {
    setPlanner((prev) => ({ ...prev, budgetSplit }));
  };

  const handleUpdateSpending = (spendingAnalysis) => {
    setPlanner((prev) => ({ ...prev, spendingAnalysis }));
  };

  const handleUpdateBestSplit = (bestSplit) => {
    setPlanner((prev) => ({ ...prev, bestSplit }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F6] text-[#121B2E]">
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {sampleNotice && (
          <div className="mb-4 rounded-xl border border-[#CBE0DB] bg-[#EEF7F5] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#0E7C6B]">
            Sample dataset loaded across all tabs (₹10,000 income, 4×5 expense matrix, and calculus defaults).
          </div>
        )}

        {activeTab === 'setup' && (
          <SetupTab
            state={planner}
            onChangeIncome={handleChangeIncome}
            onUpdateFixedExpenses={handleUpdateFixedExpenses}
            onAddCategory={handleAddCategory}
            onRenameCategory={handleRenameCategory}
            onRemoveCategory={handleRemoveCategory}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'matrix' && (
          <ExpenseMatrixTab
            categories={planner.categories}
            expenseMatrix={planner.expenseMatrix}
            onUpdateCell={handleUpdateMatrixCell}
          />
        )}

        {activeTab === 'split' && (
          <BudgetSplitTab
            income={planner.income}
            budgetSplit={planner.budgetSplit}
            onUpdateBudgetSplit={handleUpdateBudgetSplit}
          />
        )}

        {activeTab === 'analysis' && (
          <SpendingAnalysisTab
            spendingAnalysis={planner.spendingAnalysis}
            onUpdateSpending={handleUpdateSpending}
          />
        )}

        {activeTab === 'optimize' && (
          <BestSplitTab
            bestSplit={planner.bestSplit}
            onUpdateBestSplit={handleUpdateBestSplit}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE5E2] bg-white py-4 px-4 text-center text-xs sm:text-sm text-[#4A5568]">
        [Your name] · [Class / Section] · Mathematics Experiential Learning
      </footer>
    </div>
  );
}
