import React from 'react';
import { formatMathNum } from '../math/matrix.js';

/**
 * Renders a numeric matrix with mathematical square brackets.
 * Supports an optional augmented column divider (e.g. [A | b]) and column/row vectors.
 */
export default function MatrixDisplay({
  matrix,
  augmented = false,
  compact = false,
  highlightRow = -1,
  decimals = 2,
}) {
  if (!Array.isArray(matrix) || matrix.length === 0) return null;

  const numCols = matrix[0].length;
  const cellPadding = compact ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs sm:text-sm';

  return (
    <div className="overflow-x-auto max-w-full">
      <div className="matrix-brackets bg-[#F9FBFA] rounded">
        <table className="border-collapse font-mono tabular-nums text-[#121B2E]">
          <tbody>
            {matrix.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={rIdx === highlightRow ? 'bg-[#0E7C6B]/10 font-semibold' : undefined}
              >
                {row.map((val, cIdx) => {
                  const isRhs = augmented && cIdx === numCols - 1;
                  return (
                    <td
                      key={cIdx}
                      className={`${cellPadding} text-right whitespace-nowrap ${
                        isRhs
                          ? 'border-l-2 border-dashed border-[#0E7C6B]/60 pl-3 font-semibold text-[#0E7C6B]'
                          : ''
                      }`}
                    >
                      {formatMathNum(val, decimals)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
