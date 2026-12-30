import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { integerInverse } from '../../algebra/Matrix.js';
import { pairing } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields, type Field } from './Field.js';
import { identity, matrices, table, equal, type Matrix } from './Matrix.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

// Cass–Gu–Zelingher, tsprograms 66dedc6, src/lib/root-sl2.ts. Fix the
// display order here so the labelling of tied weights is locale independent.
const g2 = [
  [0, 1],
  [1, -1],
  [-1, 2],
  [0, 0],
  [1, -2],
  [-1, 1],
  [0, -1],
];
const half = [
  [1, -1, 1, 0],
  [1, 0, -1, 1],
  [1, 0, 0, -1],
  [1, -1, 1, -1],
  [1, -1, 0, 1],
  [1, 0, -1, 0],
  [0, 1, -1, 0],
  [0, 0, 1, -1],
  [0, 0, 0, 1],
  [0, -1, 1, 1],
  [0, -1, 2, -1],
  [0, 0, -1, 2],
];
const f4 = [
  ...half,
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  ...half
    .slice()
    .reverse()
    .map((w) => w.map((x) => -x)),
];
const models = {
  g2: {
    model: 'G2',
    weights: g2,
    cartan: [
      [2, -1],
      [-3, 2],
    ],
  },
  f4: {
    model: 'F4',
    weights: f4,
    cartan: [
      [2, -1, 0, 0],
      [-1, 2, -1, 0],
      [0, -2, 2, -1],
      [0, 0, -1, 2],
    ],
  },
} as const;
type Model = (typeof models)[keyof typeof models];

function word(kind: keyof typeof models, f: OrdinaryFamily, p: number): number[] {
  const { series, label } = f;
  if (/^1+(,1+)*$/.test(label)) {
    return [];
  }
  if (kind === 'g2') {
    if (series === 'G2') {
      if (label === 'A1') {
        return [0];
      }
      if (label === '~A1' && p > 3) {
        return [1];
      }
      if (label === 'G2' && p > 3) {
        return [0, 1];
      }
    }
    if (
      (series === 'long-split' && label === '2') ||
      (series === 'involution' && label === '2,11') ||
      (series === 'order3' && label === '21')
    ) {
      return [0];
    }
    if (series === 'short-split' && label === '2') {
      return [1];
    }
  } else {
    if (f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && label === 'A1') {
      return [0];
    }
    if ((series === '0:1' || series === '2:1') && label === '2') {
      return [Number(series[0])];
    }
  }
  throw new RangeError('Natural matrix unavailable for this rational unipotent label');
}

/** Each i-string is a Sym^k of the standard SL2 module, with k at most two.
 * The second F4 zero vector is trivial for this selected root. */
function root({ cartan, weights }: Model, i: number, b: Field) {
  const u = identity(weights.length);
  for (const [j, w] of weights.entries()) {
    if (w[i] >= 0) {
      continue;
    }
    const up = w.map((x, r) => x + cartan[r][i]);
    const h = weights.findIndex((v) => v.every((x, r) => x === up[r]));
    if (h < 0) {
      throw new Error('Incomplete weight string');
    }
    u[h][j] = 1;
    if (w[i] === -2) {
      const k = weights.findIndex((v) => v.every((x, r) => x === -w[r]));
      u[h][j] = b.add(1, 1);
      u[k][h] = 1;
      u[k][j] = 1;
    }
  }
  return u;
}

/** Symmetric pairing of opposite weights in the chosen root-string basis. */
function invariant(model: Model, b: Field, index: number): Matrix | undefined {
  const { weights } = model;
  if (b.data.characteristic === 2) {
    return undefined;
  }
  const m = b.neg(1),
    z = b.mul(m, b.inverse(b.add(1, 1)));
  if (model.model === 'G2') {
    const c = [1, m, 1, z, 1, m, 1];
    return table(7, (i, j) => Number(i + j === 6) * c[i]);
  }
  const c = Array<number>(26).fill(1);
  for (const [j, w] of weights.entries()) {
    if (w[index] === -1) {
      const k = weights.findIndex((v) => v.every((x, r) => x === w[r] + model.cartan[r][index]));
      if (c[j] === 1 && c[k] === 1) {
        c[j] = m;
        c[25 - j] = m;
      }
    } else if (w[index] === -2) {
      c[12] = z;
    }
  }
  const gram = table(26, (i, j) => Number(i + j === 25) * c[i]);
  gram[12][13] = gram[13][12] = 0;
  gram[12][12] = c[12];
  gram[13][13] = 1;
  return gram;
}

/** The class coordinates give the values of the simple roots. Both
 * Cartan matrices are unimodular, so these fix every weight uniquely. */
export function exceptionalRepresentative(
  kind: keyof typeof models,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const model = models[kind],
    { cartan, weights } = model;
  const x = point.expanded?.turns.map(turn);
  if (
    x === undefined ||
    x.length !== cartan.length ||
    x.some((t) => t.mul(q - 1).denominator !== 1n)
  ) {
    throw new RangeError('Natural matrix unavailable for a nonsplit torus');
  }
  const b = fields(q, false).base,
    a = matrices(b);
  const indices = word(kind, f, b.data.characteristic);
  const inverse = integerInverse(cartan);
  const values = weights.map((w) => {
    const coefficients = inverse.map((row) => row.reduce((s, v, i) => s + v * w[i], 0));
    return b.at(pairing(coefficients, x));
  });
  const semisimple = table(weights.length, (i, j) => Number(i === j) * values[i]);
  let unipotent: Matrix = identity(weights.length);
  for (const i of indices) {
    if (x[i].numerator !== 0n) {
      throw new Error('Root is outside the centralizer');
    }
    unipotent = a.times(unipotent, root(model, i, b));
  }
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  if (determinant !== 1 || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Inconsistent natural Jordan factors');
  }
  const gram = invariant(model, b, indices[0] ?? 0);
  if (gram !== undefined) {
    a.checkForm(semisimple, gram);
    a.checkForm(unipotent, gram);
  }
  return {
    kind: 'matrix',
    field: b.data,
    matrix,
    semisimple,
    unipotent,
    point,
    primary: [],
    determinant,
    ...(gram !== undefined && { gram }),
    natural: { model: model.model, weights: weights.map((row) => row.slice()), word: indices },
  };
}
