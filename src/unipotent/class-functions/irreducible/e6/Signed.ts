import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, integerInverse, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { adjointE6Green, e6Pairing } from './Green.js';
import { e6Frame, type E6Weight, type E6JordanClass } from './Jordan.js';
import type { E6Sink } from './Tori.js';
import { e6Weyl } from './Weyl.js';

// Columns of V_G and V_M, with the actual arm orders 1,2,3.
// The lines of B_G are 26,28,27 in the one-based common order.
const ambient = [
  [1, 2, 1],
  [-1, 0, 1],
  [1, -1, 1],
];
const slots = [25, 27, 26];
function defect(c: E6JordanClass) {
  const model = e6Frame(c)[0].model;
  return model.complementary.map((weights) =>
    weights.reduce(
      (s, w, i) => s.add(Value.of(model.values[i][c.columns[0]]).scale(w)),
      new Value([]),
    ),
  );
}

function combine(values: readonly Value[], weights: readonly number[]) {
  return values.reduce((s, x, i) => s.add(x.scale(weights[i])), new Value([]));
}

function pure(c: E6JordanClass) {
  return adjointE6Green(c.domain.field.form).intermediate.map((row) => Value.of(row[c.columns[0]]));
}

/** Nonprincipal term of an ambient row, before applying a possible central twist. */
export function ambientCorrection(slot: number, c: E6JordanClass, delta: 1 | -1): Value {
  const S = e6Pairing(delta);
  const j = c.determinant;
  if (j !== undefined) {
    const z = CyclotomicNumber.rootOfUnity(3, j);
    const w = z.mul(S[28][slot]).add(z.conjugate().mul(S[29][slot]));
    return Value.of(q.pow(3)).scale(w).scale(new Rational(1, 6));
  }
  let B: Value[];
  switch (c.domain.type) {
    case 'E6':
      B = pure(c);
      break;
    case 'D4': {
      const [x] = defect(c);
      B = ambient[c.domain.armOrder - 1].map((a) => x.scale(a));
      break;
    }
    case 'D5': {
      const [x, y] = defect(c);
      B = [x.scale(delta), x.scale(delta).add(y), y];
      break;
    }
    default:
      return new Value([]);
  }
  return combine(
    B,
    slots.map((i) => S[i][slot]),
  ).scale(new Rational(1, 6));
}

// W(E6) contains the six elements preserving the positive D4 frame.
// Restriction to the outer fundamental coweights gives the faithful S3
// action. Work in six dimensions for every pairing, including D5.
let normalizer: readonly Matrix[] | undefined;
function positions() {
  if (normalizer === undefined) {
    const { elements, matrix } = e6Weyl();
    const inner = [1, 2, 3, 4];
    normalizer = elements.flatMap(({ permutation: p }, i) =>
      inner.every((j) => inner.includes(p[j])) ? [matrix(i)] : [],
    );
  }
  return normalizer;
}

function d5Return(t: number, delta: number) {
  const D = positions().find((a) => {
    if (t === 1) {
      return a[0][0] === 1 && a[5][5] === 1;
    }
    return a[0][0] === 1 && a[0][5] === 1 && a[5][5] === -1;
  })!;
  return D.map((row) => row.map((x) => delta * x));
}

function embeddings(c: E6JordanClass, D: Matrix) {
  const result: Matrix[] = [];
  const seen = new Set<string>();
  const axis = [0];
  if (c.domain.type === 'D4') {
    axis.push(5);
  }
  for (const A of positions()) {
    const left = multiply(D, A),
      right = multiply(A, c.domain.centralizer.F);
    if (!axis.every((i) => left.every((r, j) => r[i] === right[j][i]))) {
      continue;
    }
    // Quotient by the transposition fixing the entire D5 line, not
    // by equality of the actual phases at an exceptional point.
    const key = axis.map((i) => A.map((r) => r[i]).join()).join(';');
    if (!seen.has(key)) {
      seen.add(key);
      result.push(A);
    }
  }
  return result;
}

function restriction(c: E6JordanClass, t: number, delta: number) {
  switch (c.domain.type) {
    case 'E6':
      return combine(pure(c), ambient[t - 1]);
    case 'D5': {
      if (t === 3) {
        return new Value([]);
      }
      return combine(defect(c), [delta * (3 - 2 * t), 1]);
    }
    case 'D4':
      return defect(c)[0];
    default:
      return new Value([]);
  }
}

/** Equations (7)–(9), normalized on the connected inducing Levi. */
export function properCorrection(r: E6Weight, c: E6JordanClass, delta: 1 | -1, add: E6Sink): void {
  if (r.domain.type !== 'D4' && r.domain.type !== 'D5') {
    return;
  }
  const entries = e6Frame(r)[0].model.complementary.map((row) => row[r.indices[0]]);
  function insert(t: number, D: Matrix, weight: Rational) {
    if (weight.numerator === 0n) {
      return;
    }
    const value = restriction(c, t, delta).scale(weight);
    if (value.isZero) {
      return;
    }
    if (c.domain.type === 'E6') {
      add(value);
      return;
    }
    for (const A of embeddings(c, D)) {
      add(value, D, A);
    }
  }
  if (r.domain.type === 'D4') {
    let D = transpose(r.domain.centralizer.F);
    if (r.domain.side === 'class') {
      D = integerInverse(r.domain.centralizer.F);
    }
    insert(r.domain.armOrder, D, entries[0]);
  } else {
    // C_M^t (V_M^t)^-1 uses the two rows in order 82,6211.
    for (const t of [1, 2]) {
      const weight = entries[0]
        .mul(delta * (3 - 2 * t))
        .add(entries[1])
        .div(2);
      insert(t, d5Return(t, delta), weight);
    }
  }
}
