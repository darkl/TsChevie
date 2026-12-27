import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { multiply, rowTimes, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { Column, Row } from './Fourier.js';
import { middleColumn } from './Mixed.js';

// The middle pair is the tip of the signed chain. In rank three the
// extra relative generator changes the sign of the remaining coordinate.
function middleReturns(row: Row) {
  const { roots, model } = row.factors[0];
  const centralizer = row.domain.centralizer;
  const [i, j, k] = roots;
  const words: number[][] = [[]];
  if (roots.length === 3) {
    words.push([k, j, i, j, k]);
  }
  const sign = row.domain.torusOrder.coefficient(0) * BigInt((-1) ** row.domain.dimension);
  const start = model.principal;
  return words.map((word, l) => {
    const action = transpose(multiply(wordMatrix(centralizer.W, word), centralizer.F));
    let weight = model.fourier[start][row.indices[0]];
    if (roots.length === 3) {
      weight = weight
        .mul(1 - 2 * l)
        .add(model.fourier[start + 1][row.indices[0]])
        .div(2);
    }
    return { action, weight: weight.mul(sign) };
  });
}

function trace(matrix: Matrix) {
  return matrix.reduce((s, r, i) => s + r[i], 0);
}

// By transitivity, if the intersection is the full middle Levi, its
// almost row induces by (4) in G and by (α,1) in a rank-three Levi.
function induced(column: Column, action: Matrix) {
  const { model } = column.factors[0];
  const u = column.columns[0];
  if (model.type === 'F') {
    return middleColumn(action).reduce(
      (s, n, i) => s.add(model.almost(25 + i, u).scale(n)),
      new Value([]),
    );
  }
  if (model.principal === 5) {
    return model.almost(5, u);
  }
  const alpha = trace(action) - trace(column.family.domain.centralizer.F) + 1;
  if (alpha !== 1 && alpha !== -1) {
    throw new Error('Expected a signed rank-one return in the middle Levi');
  }
  return model.almost(10, u).scale(alpha).add(model.almost(11, u));
}

/** Apply Theorems 4.1 and 6.1 on the even branch after removing the principal projection. */
export function middleTerms(
  row: Row,
  column: Column,
  add: (value: Value, action?: Matrix, transporter?: Matrix) => void,
): void {
  const { domain } = column.family;
  if (!['B2', 'B3', 'C3', 'F4'].includes(domain.type)) {
    return;
  }
  const pair = row.factors[0].roots
    .slice(0, 2)
    .map((i) => row.domain.centralizer.W.simplecoroots[i]);
  for (const { action, weight } of middleReturns(row)) {
    if (weight.numerator === 0n) {
      continue;
    }
    if (domain.type === 'F4') {
      add(induced(column, action).scale(weight));
      continue;
    }
    // A proper Levi intersection kills B by cuspidality. In every
    // surviving position the middle Weyl group fixes the point, so
    // a coset modulo W_H is already a single rational double coset.
    for (const { transporter } of column.weyl.positions(action)) {
      const contains = pair.every((root) => {
        const r = rowTimes(root, transporter);
        return domain.centralizer.W.roots.some((v) => v.every((x, i) => x === r[i]));
      });
      if (contains) {
        add(induced(column, action).scale(weight), action, transporter);
      }
    }
  }
}
