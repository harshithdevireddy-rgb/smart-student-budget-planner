# Smart Student Budget Planner

An interactive, single-page web application built for a university **Mathematics Experiential Learning** project. It helps a student plan, track, and optimize a monthly budget while showing the **matrix algebra** and **calculus** steps behind every result.

## Tech Stack
- **Vite + React + Tailwind CSS**
- **Recharts** for interactive bar, pie/donut, and line charts
- **Pure JavaScript Math Modules** (no external math libraries for core computations)
- **localStorage** persistence (no backend required)

## Mathematical Modules (`/src/math/`)

| File | Mathematical Topics & Functions |
| --- | --- |
| `src/math/matrix.js` | • `multiplyMatrixByVector`, `multiplyRowVectorByMatrix`, `computeExpenseMatrixTotals`: Matrix-vector multiplication with the ones vector (`E · 1` for weekly row sums, `1ᵀ · E` for category column sums, and `1ᵀ · E · 1` for the grand total).<br>• `determinant3x3`: Cofactor expansion determinant of a `3×3` matrix.<br>• `buildBudgetSystem`, `solveGaussianElimination`: Full Gaussian elimination on `[A \| b]` with step-by-step row operation logs, singularity detection (`det(A) = 0`), and back-substitution for Food (`F`), Travel (`T`), and Savings (`S`). |
| `src/math/calculus.js` | • `spendingRate`, `cumulativeSpending`, `definiteIntegralSteps`: Burn rate `S'(t) = a + b·t` and definite integral `∫₀³⁰ (a + b·t) dt = [a·t + (b/2)·t²]₀³⁰`.<br>• `solveRunOutDay`, `generateSpendingCurve`: Quadratic formula solution to `(b/2)·t² + a·t = Budget` to find the run-out day.<br>• `utilityValue`, `utilityFirstDerivative`, `utilitySecondDerivative`, `solveOptimalSplit`: Maximizing `U(F) = a·ln(F) + b·ln(B − F)` via `U'(F) = 0` (`F* = a·B/(a + b)`) and verifying concavity with `U''(F*) < 0`. |

## Running Locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

Run math unit tests:
```bash
pnpm test
```

Build for production:
```bash
pnpm build
```
