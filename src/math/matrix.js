/**
 * Pure Matrix Mathematics Module (/src/math/matrix.js)
 * ----------------------------------------------------
 * All operations are implemented from scratch without external math libraries
 * so every step can be inspected and explained during a math presentation.
 */

/**
 * Safely coerces an arbitrary input value to a finite number (defaults to 0).
 * @param {unknown} value
 * @returns {number}
 */
export function toSafeNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return 0;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

/**
 * Formats a number concisely for math matrix / equation displays.
 * Rounds away tiny floating-point noise (e.g. 1e-12 -> 0) and limits decimals.
 * @param {number} value
 * @param {number} decimals
 * @returns {string}
 */
export function formatMathNum(value, decimals = 2) {
  if (!Number.isFinite(value)) return '0';
  const cleaned = Math.abs(value) < 1e-9 ? 0 : value;
  if (Number.isInteger(cleaned)) return String(cleaned);
  return Number(cleaned.toFixed(decimals)).toString();
}

/**
 * Multiplies an (m x n) matrix M by an (n x 1) column vector v: y = M · v.
 * Used for computing weekly row sums when v = 1 (column vector of ones).
 *
 * @param {number[][]} matrix - m x n matrix
 * @param {number[]} vector - length-n column vector
 * @returns {{ result: number[], steps: Array<{ rowIndex: number, terms: number[], expression: string, sum: number }> }}
 */
export function multiplyMatrixByVector(matrix, vector) {
  const result = [];
  const steps = [];

  for (let i = 0; i < matrix.length; i += 1) {
    const row = matrix[i];
    let sum = 0;
    const terms = [];

    for (let j = 0; j < vector.length; j += 1) {
      const aij = toSafeNumber(row[j]);
      const vj = toSafeNumber(vector[j]);
      const product = aij * vj;
      terms.push(product);
      sum += product;
    }

    result.push(sum);
    steps.push({
      rowIndex: i,
      terms,
      expression: terms.map((t) => formatMathNum(t)).join(' + '),
      sum,
    });
  }

  return { result, steps };
}

/**
 * Multiplies a (1 x m) row vector u^T by an (m x n) matrix M: c = u^T · M.
 * Used for computing category column sums when u^T = 1^T (row vector of ones).
 *
 * @param {number[]} rowVector - length-m row vector
 * @param {number[][]} matrix - m x n matrix
 * @returns {{ result: number[], steps: Array<{ colIndex: number, terms: number[], expression: string, sum: number }> }}
 */
export function multiplyRowVectorByMatrix(rowVector, matrix) {
  const numRows = matrix.length;
  const numCols = numRows > 0 ? matrix[0].length : 0;
  const result = [];
  const steps = [];

  for (let j = 0; j < numCols; j += 1) {
    let sum = 0;
    const terms = [];

    for (let i = 0; i < numRows; i += 1) {
      const ui = toSafeNumber(rowVector[i]);
      const aij = toSafeNumber(matrix[i][j]);
      const product = ui * aij;
      terms.push(product);
      sum += product;
    }

    result.push(sum);
    steps.push({
      colIndex: j,
      terms,
      expression: terms.map((t) => formatMathNum(t)).join(' + '),
      sum,
    });
  }

  return { result, steps };
}

/**
 * Computes row sums (E · 1), column sums (1^T · E), and grand total (1^T · E · 1)
 * for an expense matrix E of dimensions (weeks x categories).
 *
 * @param {number[][]} rawMatrix
 * @returns {{
 *   matrix: number[][],
 *   numRows: number,
 *   numCols: number,
 *   onesCol: number[],
 *   onesRow: number[],
 *   rowSums: number[],
 *   rowSteps: Array<{ rowIndex: number, terms: number[], expression: string, sum: number }>,
 *   colSums: number[],
 *   colSteps: Array<{ colIndex: number, terms: number[], expression: string, sum: number }>,
 *   grandTotal: number
 * }}
 */
export function computeExpenseMatrixTotals(rawMatrix) {
  const matrix = rawMatrix.map((row) => row.map((cell) => toSafeNumber(cell)));
  const numRows = matrix.length;
  const numCols = numRows > 0 ? matrix[0].length : 0;

  // Column vector of ones of length numCols (for E · 1)
  const onesCol = Array.from({ length: numCols }, () => 1);
  // Row vector of ones of length numRows (for 1^T · E)
  const onesRow = Array.from({ length: numRows }, () => 1);

  const { result: rowSums, steps: rowSteps } = multiplyMatrixByVector(matrix, onesCol);
  const { result: colSums, steps: colSteps } = multiplyRowVectorByMatrix(onesRow, matrix);

  // Grand total = 1^T · (E · 1)
  let grandTotal = 0;
  for (let i = 0; i < rowSums.length; i += 1) {
    grandTotal += onesRow[i] * rowSums[i];
  }

  return {
    matrix,
    numRows,
    numCols,
    onesCol,
    onesRow,
    rowSums,
    rowSteps,
    colSums,
    colSteps,
    grandTotal,
  };
}

/**
 * Computes the determinant of a 3x3 matrix using cofactor expansion along Row 1:
 *   det(A) = a11(a22*a33 - a23*a32) - a12(a21*a33 - a23*a31) + a13(a21*a32 - a22*a31)
 *
 * @param {number[][]} A - 3x3 matrix
 * @returns {{
 *   determinant: number,
 *   minors: { m11: number, m12: number, m13: number },
 *   terms: { t1: number, t2: number, t3: number },
 *   formulaText: string
 * }}
 */
export function determinant3x3(A) {
  const [[a11, a12, a13], [a21, a22, a23], [a31, a32, a33]] = A.map((r) =>
    r.map((v) => toSafeNumber(v))
  );

  // 2x2 minors along the first row
  const m11 = a22 * a33 - a23 * a32;
  const m12 = a21 * a33 - a23 * a31;
  const m13 = a21 * a32 - a22 * a31;

  const t1 = a11 * m11;
  const t2 = -a12 * m12;
  const t3 = a13 * m13;
  const rawDet = t1 + t2 + t3;
  const determinant = Math.abs(rawDet) < 1e-9 ? 0 : rawDet;

  const formulaText =
    `det(A) = ${formatMathNum(a11)}·(${formatMathNum(a22)}·${formatMathNum(a33)} − ${formatMathNum(a23)}·${formatMathNum(a32)})` +
    ` − ${formatMathNum(a12)}·(${formatMathNum(a21)}·${formatMathNum(a33)} − ${formatMathNum(a23)}·${formatMathNum(a31)})` +
    ` + ${formatMathNum(a13)}·(${formatMathNum(a21)}·${formatMathNum(a32)} − ${formatMathNum(a22)}·${formatMathNum(a31)})` +
    ` = ${formatMathNum(t1)} + (${formatMathNum(t2)}) + (${formatMathNum(t3)}) = ${formatMathNum(determinant)}`;

  return {
    determinant,
    minors: { m11, m12, m13 },
    terms: { t1, t2, t3 },
    formulaText,
  };
}

/**
 * Builds the 3x3 linear system A · x = b for Food (F), Travel (T), and Savings (S):
 *   Row 1: F + T + S = Income
 *   Row 2: F - ratio * T = 0
 *   Row 3: S = (savingsPercent / 100) * Income
 *
 * @param {number} income
 * @param {number} ratio
 * @param {number} savingsPercent
 * @returns {{ A: number[][], b: number[], equations: string[] }}
 */
export function buildBudgetSystem(income, ratio, savingsPercent) {
  const safeIncome = toSafeNumber(income);
  const safeRatio = toSafeNumber(ratio);
  const safeSavingsPct = toSafeNumber(savingsPercent);
  const savingsAmount = (safeSavingsPct / 100) * safeIncome;

  const A = [
    [1, 1, 1],
    [1, -safeRatio, 0],
    [0, 0, 1],
  ];
  const b = [safeIncome, 0, savingsAmount];

  const ratioTerm =
    safeRatio === 0
      ? '0·T'
      : safeRatio > 0
      ? `− ${formatMathNum(safeRatio)}·T`
      : `+ ${formatMathNum(Math.abs(safeRatio))}·T`;

  const equations = [
    `F + T + S = ${formatMathNum(safeIncome)}`,
    `F ${ratioTerm} = 0`,
    `S = ${formatMathNum(safeSavingsPct)}% × ${formatMathNum(safeIncome)} = ${formatMathNum(savingsAmount)}`,
  ];

  return { A, b, equations };
}

/**
 * Formats a row elimination operation string, e.g. "R2 → R2 − R1" or "R2 → R2 + 2·R1".
 * @param {number} targetRow - 0-based index
 * @param {number} factor - multiplier such that R_target = R_target - factor * R_pivot
 * @param {number} pivotRow - 0-based index
 * @returns {string}
 */
function formatEliminationOp(targetRow, factor, pivotRow) {
  const t = `R${targetRow + 1}`;
  const p = `R${pivotRow + 1}`;
  if (Math.abs(factor - 1) < 1e-9) {
    return `${t} → ${t} − ${p}`;
  }
  if (Math.abs(factor + 1) < 1e-9) {
    return `${t} → ${t} + ${p}`;
  }
  if (factor > 0) {
    return `${t} → ${t} − ${formatMathNum(factor)}·${p}`;
  }
  return `${t} → ${t} + ${formatMathNum(Math.abs(factor))}·${p}`;
}

/**
 * Deep clones a 2D numeric matrix.
 * @param {number[][]} m
 * @returns {number[][]}
 */
function cloneMatrix(m) {
  return m.map((row) => [...row]);
}

/**
 * Solves an n x n linear system A · x = b using Gaussian elimination with
 * step-by-step [A | b] snapshots, row operation labels, and back-substitution.
 *
 * @param {number[][]} A
 * @param {number[]} b
 * @param {string[]} varNames
 */
export function solveGaussianElimination(A, b, varNames = ['F', 'T', 'S']) {
  const n = A.length;
  // Form augmented matrix [A | b]
  const aug = A.map((row, i) => [...row.map((v) => toSafeNumber(v)), toSafeNumber(b[i])]);

  const detInfo = n === 3 ? determinant3x3(A) : null;
  const steps = [
    {
      stepNumber: 0,
      operation: 'Initial [A | b]',
      description: 'Write the coefficients of F, T, S and constants as an augmented matrix.',
      matrix: cloneMatrix(aug),
    },
  ];

  let stepCounter = 1;
  let singularDetected = false;

  // Forward elimination
  for (let col = 0; col < n; col += 1) {
    // Only swap rows if the current pivot is 0 (preserves natural order when non-zero)
    if (Math.abs(aug[col][col]) < 1e-9) {
      let swapRow = -1;
      let maxVal = 0;
      for (let r = col + 1; r < n; r += 1) {
        const candidate = Math.abs(aug[r][col]);
        if (candidate > 1e-9 && candidate > maxVal) {
          maxVal = candidate;
          swapRow = r;
        }
      }

      if (swapRow !== -1) {
        const temp = aug[col];
        aug[col] = aug[swapRow];
        aug[swapRow] = temp;
        steps.push({
          stepNumber: stepCounter++,
          operation: `R${col + 1} ↔ R${swapRow + 1}`,
          description: `Pivot in column ${col + 1} was 0; swap R${col + 1} and R${swapRow + 1}.`,
          matrix: cloneMatrix(aug),
        });
      } else {
        singularDetected = true;
        continue;
      }
    }

    const pivot = aug[col][col];

    // Eliminate entries below the pivot in the current column
    for (let row = col + 1; row < n; row += 1) {
      const targetVal = aug[row][col];
      if (Math.abs(targetVal) < 1e-9) {
        // Already zero; skip redundant step
        continue;
      }

      const factor = targetVal / pivot;
      for (let k = col; k <= n; k += 1) {
        aug[row][k] -= factor * aug[col][k];
        if (Math.abs(aug[row][k]) < 1e-9) {
          aug[row][k] = 0;
        }
      }

      const op = formatEliminationOp(row, factor, col);
      steps.push({
        stepNumber: stepCounter++,
        operation: op,
        description: `Eliminate the ${varNames[col]} term in row ${row + 1} using pivot row ${col + 1}.`,
        matrix: cloneMatrix(aug),
      });
    }
  }

  // Check for singularity (zero determinant or zero diagonal in echelon form)
  const zeroPivot = aug.some((row, idx) => Math.abs(row[idx]) < 1e-9);
  if (singularDetected || zeroPivot || (detInfo && Math.abs(detInfo.determinant) < 1e-9)) {
    // Determine whether system is inconsistent (0 = nonzero) or has infinite solutions
    let inconsistent = false;
    for (let r = 0; r < n; r += 1) {
      const allCoeffZero = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-9);
      const rhsNonZero = Math.abs(aug[r][n]) >= 1e-9;
      if (allCoeffZero && rhsNonZero) {
        inconsistent = true;
        break;
      }
    }

    return {
      unique: false,
      status: inconsistent ? 'inconsistent' : 'infinite',
      determinant: detInfo ? detInfo.determinant : 0,
      detInfo,
      steps,
      backSubstitutionSteps: [],
      solution: null,
      message: inconsistent
        ? 'No solution exists: row reduction produced a contradiction (0 = non-zero) and det(A) = 0.'
        : 'No unique solution exists: the equations are linearly dependent (infinitely many solutions, det(A) = 0).',
    };
  }

  // Back-substitution from last row (n - 1) up to row 0
  const solution = Array(n).fill(0);
  const backSubstitutionSteps = [];

  for (let i = n - 1; i >= 0; i -= 1) {
    let rhs = aug[i][n];
    const knownParts = [];

    for (let j = i + 1; j < n; j += 1) {
      const coeff = aug[i][j];
      if (Math.abs(coeff) >= 1e-9) {
        rhs -= coeff * solution[j];
        knownParts.push(`${formatMathNum(coeff)}·(${formatMathNum(solution[j])})`);
      }
    }

    const diag = aug[i][i];
    const val = rhs / diag;
    solution[i] = Math.abs(val) < 1e-9 ? 0 : val;

    // Build readable equation line for the presentation panel
    const lhsTerms = [];
    for (let j = i; j < n; j += 1) {
      const coeff = aug[i][j];
      if (Math.abs(coeff) >= 1e-9) {
        lhsTerms.push(`${formatMathNum(coeff)}·${varNames[j]}`);
      }
    }

    const rowEquation = `${lhsTerms.join(' + ').replace(/\+\s−/g, '− ')} = ${formatMathNum(aug[i][n])}`;
    const substitutedEquation =
      knownParts.length > 0
        ? `${formatMathNum(diag)}·${varNames[i]} + ${knownParts.join(' + ')} = ${formatMathNum(aug[i][n])}`
        : `${formatMathNum(diag)}·${varNames[i]} = ${formatMathNum(aug[i][n])}`;

    backSubstitutionSteps.push({
      variable: varNames[i],
      rowIndex: i,
      rowEquation,
      substitutedEquation,
      solvedLine: `${varNames[i]} = ${formatMathNum(rhs)} / ${formatMathNum(diag)} = ${formatMathNum(solution[i])}`,
      value: solution[i],
    });
  }

  return {
    unique: true,
    status: 'unique',
    determinant: detInfo ? detInfo.determinant : null,
    detInfo,
    steps,
    backSubstitutionSteps,
    solution,
    message: 'Unique solution found via Gaussian elimination and back-substitution.',
  };
}
