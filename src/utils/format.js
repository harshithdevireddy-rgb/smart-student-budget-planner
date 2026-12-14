/**
 * Formatting and safe numeric parsing utilities.
 */

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats a number as Indian Rupees (₹) with thousands separators.
 * Safely handles NaN, null, undefined, and -0.
 *
 * @param {number | string | null | undefined} value
 * @param {{ decimals?: number }} options
 * @returns {string}
 */
export function formatINR(value, { decimals = 0 } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  const normalized = Math.abs(num) < 1e-9 ? 0 : num;
  const sign = normalized < 0 ? '−' : '';
  const absVal = Math.abs(normalized);
  const formatted =
    decimals > 0 ? inrDecimalFormatter.format(absVal) : inrWholeFormatter.format(Math.round(absVal));
  return `${sign}₹${formatted}`;
}

/**
 * Safely parses numeric input from form fields without crashing on empty/invalid values.
 * @param {string | number} raw
 * @param {number} fallback
 * @returns {number}
 */
export function safeParseNumber(raw, fallback = 0) {
  if (raw === '' || raw === null || raw === undefined) return fallback;
  const num = Number(raw);
  return Number.isFinite(num) ? num : fallback;
}
