/**
 * Sample data and localStorage persistence defaults for Smart Student Budget Planner.
 */

export const STORAGE_KEY = 'smart_student_budget_planner_v1';

export const DEFAULT_CATEGORIES = ['Food', 'Travel', 'Books', 'Recharge', 'Fun'];

export function createSampleState() {
  return {
    income: 10000,
    fixedExpenses: [
      { id: 'fx-1', name: 'Hostel Maintenance', amount: 1500 },
      { id: 'fx-2', name: 'Campus Bus Pass', amount: 500 },
    ],
    categories: [...DEFAULT_CATEGORIES],
    // 4 weeks x 5 categories (values in ₹)
    // Weekly totals: 1650, 1250, 1799, 1150 | Grand total: 5849
    expenseMatrix: [
      [900, 300, 200, 100, 150],
      [800, 250, 0, 0, 200],
      [850, 300, 350, 199, 100],
      [700, 200, 0, 0, 250],
    ],
    budgetSplit: {
      ratio: 2,
      savingsPercent: 20,
    },
    spendingAnalysis: {
      a: 200,
      b: 4,
      selectedDay: 15,
      budget: 7000,
    },
    bestSplit: {
      B: 4000,
      a: 3,
      b: 1,
      selectedFood: 3000,
    },
  };
}

/**
 * Ensures loaded localStorage state is structurally valid so older/partial data never crashes.
 */
export function normalizePlannerState(raw) {
  const sample = createSampleState();
  if (!raw || typeof raw !== 'object') return sample;

  const categories =
    Array.isArray(raw.categories) && raw.categories.length > 0
      ? raw.categories.map((c, idx) =>
          typeof c === 'string' && c.trim() !== '' ? c.trim() : `Category ${idx + 1}`
        )
      : sample.categories;

  const fixedExpenses = Array.isArray(raw.fixedExpenses)
    ? raw.fixedExpenses.map((item, idx) => ({
        id: item?.id || `fx-${idx}-${Date.now()}`,
        name: typeof item?.name === 'string' ? item.name : 'Fixed Expense',
        amount: Number.isFinite(Number(item?.amount)) ? Math.max(0, Number(item.amount)) : 0,
      }))
    : sample.fixedExpenses;

  const numCols = categories.length;
  const rawMatrix = Array.isArray(raw.expenseMatrix) ? raw.expenseMatrix : sample.expenseMatrix;
  const expenseMatrix = Array.from({ length: 4 }, (_, r) => {
    const row = Array.isArray(rawMatrix[r]) ? rawMatrix[r] : [];
    return Array.from({ length: numCols }, (__, c) => {
      const val = Number(row[c]);
      return Number.isFinite(val) && val >= 0 ? val : 0;
    });
  });

  const income =
    Number.isFinite(Number(raw.income)) && Number(raw.income) >= 0
      ? Number(raw.income)
      : sample.income;

  const budgetSplit = {
    ratio: Number.isFinite(Number(raw.budgetSplit?.ratio))
      ? Number(raw.budgetSplit.ratio)
      : sample.budgetSplit.ratio,
    savingsPercent: Number.isFinite(Number(raw.budgetSplit?.savingsPercent))
      ? Number(raw.budgetSplit.savingsPercent)
      : sample.budgetSplit.savingsPercent,
  };

  const spendingAnalysis = {
    a: Number.isFinite(Number(raw.spendingAnalysis?.a))
      ? Number(raw.spendingAnalysis.a)
      : sample.spendingAnalysis.a,
    b: Number.isFinite(Number(raw.spendingAnalysis?.b))
      ? Number(raw.spendingAnalysis.b)
      : sample.spendingAnalysis.b,
    selectedDay: Number.isFinite(Number(raw.spendingAnalysis?.selectedDay))
      ? Math.min(30, Math.max(0, Number(raw.spendingAnalysis.selectedDay)))
      : sample.spendingAnalysis.selectedDay,
    budget: Number.isFinite(Number(raw.spendingAnalysis?.budget))
      ? Math.max(0, Number(raw.spendingAnalysis.budget))
      : sample.spendingAnalysis.budget,
  };

  const B = Number.isFinite(Number(raw.bestSplit?.B))
    ? Math.max(100, Number(raw.bestSplit.B))
    : sample.bestSplit.B;
  const a = Number.isFinite(Number(raw.bestSplit?.a))
    ? Math.max(0.5, Number(raw.bestSplit.a))
    : sample.bestSplit.a;
  const b = Number.isFinite(Number(raw.bestSplit?.b))
    ? Math.max(0.5, Number(raw.bestSplit.b))
    : sample.bestSplit.b;
  const rawSelectedFood = Number(raw.bestSplit?.selectedFood);
  const selectedFood =
    Number.isFinite(rawSelectedFood) && rawSelectedFood > 0 && rawSelectedFood < B
      ? rawSelectedFood
      : (a * B) / (a + b);

  return {
    income,
    fixedExpenses,
    categories,
    expenseMatrix,
    budgetSplit,
    spendingAnalysis,
    bestSplit: { B, a, b, selectedFood },
  };
}
