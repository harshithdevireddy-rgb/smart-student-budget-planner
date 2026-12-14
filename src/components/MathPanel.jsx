import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sigma } from 'lucide-react';

/**
 * Reusable collapsible "Show the math" panel, open by default.
 * Designed to sit alongside the results in each tab for live explanations.
 */
export default function MathPanel({ title = 'Show the math', subtitle, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <aside className="rounded-2xl border border-[#CBE0DB] bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-[#EEF7F5] border-b border-[#D7EAE5] text-left hover:bg-[#E4F2EE] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0E7C6B] text-white">
            <Sigma className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[#121B2E] leading-snug">{title}</h3>
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#0E7C6B]/10 px-2 py-0.5 text-[11px] font-medium text-[#0E7C6B]">
                Live Steps
              </span>
            </div>
            {subtitle && <p className="text-xs text-[#4A5568] mt-0.5 leading-snug">{subtitle}</p>}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0E7C6B] shrink-0">
          {isOpen ? 'Hide' : 'Expand'}
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {isOpen && <div className="p-5 space-y-4 text-sm text-[#121B2E]">{children}</div>}
    </aside>
  );
}
