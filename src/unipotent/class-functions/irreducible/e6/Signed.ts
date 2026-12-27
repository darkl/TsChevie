import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, integerInverse, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { e6Table, cubicCorrection, e6Pairing } from './Green.js';
import { e6Frame, type E6Weight, type E6JordanClass, type E6InvolutionMark } from './Jordan.js';
import { involutionPositions } from './LeviTransport.js';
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
  return e6Table(c.domain.field).intermediate.map((row) => Value.of(row[c.columns[0]]));
}

/** Nonprincipal term of an ambient row, before applying a possible central twist. */
export function ambientCorrection(slot: number, c: E6JordanClass, delta: 1 | -1): Value {
  const S = e6Pairing(delta);
  const j = c.determinant ?? c.regular;
  if (j !== undefined) {
    return cubicCorrection(slot, j, delta);
  }
  let B: Value[];
  if (c.domain.field.characteristic === 'odd') {
    if (c.involution === undefined) {
      return new Value([]);
    }
    B = induced(c, c.involution, delta);
  } else {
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

// Coordinates of B_M on the positive mark of the odd involution
// theorem. M is the Levi closure of the actual connected centralizer.
function local(mark: E6InvolutionMark, delta: number) {
  switch (mark.partition) {
    case '2':
      return [q.pow(2)];
    case '4':
      return [q.pow(2), q.mul(0)];
    case '22':
      return [q.pow(3), q.pow(4)];
    case '6':
      return [q.pow(2), q.mul(0), q.mul(0)];
    case '42':
      return [q.pow(3), q.pow(4).mul(delta), q.mul(0)];
    case '222':
      return [q.pow(5), q.pow(6).mul(delta).add(q.pow(7)), q.pow(8).mul(delta)];
  }
}
function restrictionAtInvolution(mark: E6InvolutionMark, t: number, delta: number) {
  const vector = local(mark, delta).map((a) => Value.of(a).scale(mark.sign));
  if (vector.length === 1) {
    return vector[0];
  }
  if (vector.length === 2) {
    if (t === 3) {
      return new Value([]);
    }
    return combine(vector, [delta * (3 - 2 * t), 1]);
  }
  return combine(vector, ambient[t - 1]);
}

// With trivial twist each rational embedding contributes once.
// The rows below are 6(V_Gᵗ)⁻¹, acting on the three actual arm returns.
function induced(c: E6JordanClass, mark: E6InvolutionMark, delta: number) {
  const sums = [1, 2, 3].map((t) => {
    let D: Matrix;
    if (t === 3) {
      const triality = positions().find((A) => A[0][0] + A[5][5] === -1)!;
      D = triality.map((row) => row.map((x) => delta * x));
    } else {
      D = d5Return(t, delta);
    }
    const n = involutionPositions(c.domain.centralizer, D).length;
    return restrictionAtInvolution(mark, t, delta).scale(n);
  });
  return [
    [1, -3, 2],
    [2, 0, -2],
    [1, 3, 2],
  ].map((weights) => combine(sums, weights).scale(new Rational(1, 6)));
}

function restriction(c: E6JordanClass, t: number, delta: number) {
  if (c.domain.field.characteristic === 'odd') {
    if (c.involution === undefined) {
      return new Value([]);
    }
    return restrictionAtInvolution(c.involution, t, delta);
  }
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

/** Even equations (7)–(9) and odd equation (5), normalized on the connected inducing Levi. */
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
    if (c.involution !== undefined) {
      for (const { A, action } of involutionPositions(c.domain.centralizer, D)) {
        add(value, action, A);
      }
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
