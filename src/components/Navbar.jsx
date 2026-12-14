import React from 'react';
import {
  Calculator,
  Grid3X3,
  Scale,
  Settings2,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

export const TABS = [
  { id: 'setup', label: 'Setup', icon: Settings2 },
  { id: 'matrix', label: 'Expense Matrix', icon: Grid3X3 },
  { id: 'split', label: 'Budget Split', icon: Scale },
  { id: 'analysis', label: 'Spending Analysis', icon: TrendingUp },
  { id: 'optimize', label: 'Best Split', icon: Sparkles },
];

export default function Navbar({ activeTab, onSelectTab }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE5E2] bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E7C6B] text-white shadow-sm">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#121B2E]">
                Smart Student Budget Planner
              </h1>
              <p className="text-xs text-[#4A5568]">
                Matrix Algebra &amp; Calculus Experiential Learning Lab
              </p>
            </div>
          </div>

          {/* 5 Navigation Tabs */}
          <nav
            aria-label="Planner sections"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0E7C6B] text-white shadow-sm'
                      : 'bg-[#F4F7F6] text-[#121B2E] hover:bg-[#E5EFEC]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
