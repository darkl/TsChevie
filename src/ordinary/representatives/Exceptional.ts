import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { g2Chart } from './G2.js';
import { naturalStrings } from './NaturalStrings.js';
import { steinbergRepresentative } from './Steinberg.js';
import { integerInverse } from '../../algebra/Matrix.js';
import { pairing } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields } from './Field.js';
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
    .map((w) => w.map((x) => 0 - x)),
];
export const models = {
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
/** Unique regular classes in Levi subgroups with connected centre.
 * The marked non-Levi subsystems have separate component charts. */
function regularLevi(f: OrdinaryFamily, p: number) {
  if (f.domain.kind !== 'smith') {
    return false;
  }
  const t = f.domain.centralizerType;
  if (
    p !== 2 &&
    ((t === 'B2' && f.label === '4') ||
      (t === 'B3' && f.label === '7') ||
      (t === 'C3' && f.label === '6'))
  ) {
    return true;
  }
  if (t === 'A1' || t === '~A1') {
    return f.label === '2';
  }
  if (t === 'A2' || t === '~A2') {
    return f.label === '3';
  }
  if (t === 'A1+~A1') {
    return f.label === '2,2';
  }
  if (t === 'A2+~A1') {
    return f.label === '3,2';
  }
  if (t === 'A1+~A2') {
    return f.label === '2,3';
  }
  return false;
}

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
      if ((label === '~A1' && p !== 3) || (label === '(~A1)_3' && p === 3)) {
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
    if (f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && label === 'F4' && p > 3) {
      return [0, 1, 2, 3];
    }
    if (
      regularLevi(f, p) &&
      f.domain.kind === 'smith' &&
      f.domain.embedding !== undefined &&
      f.domain.embedding.roots.every((i) => i < 4)
    ) {
      return [...f.domain.embedding.roots];
    }
  }
  throw new RangeError('Natural matrix unavailable for this rational unipotent label');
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
  if (x === undefined || x.length !== cartan.length) {
    throw new RangeError('Expected a marked exceptional torus point');
  }
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b);
  let local: ReturnType<typeof g2Chart>;
  if (kind === 'g2') {
    local = g2Chart(model, f, tower);
  }
  const mixed =
    (kind === 'g2' &&
      f.label === '2' &&
      (f.series === 'long-nonsplit' || f.series === 'short-nonsplit')) ||
    regularLevi(f, b.data.characteristic);
  if (local === undefined && x.some((t) => t.mul(q - 1).denominator !== 1n)) {
    if (/^1+(,1+)*$/.test(f.label) || mixed) {
      return steinbergRepresentative(model, x, point, q, mixed);
    }
    throw new RangeError('Natural matrix unavailable for this nonsplit local class');
  }
  if (mixed && f.domain.kind === 'smith' && f.domain.embedding?.roots.some((i) => i >= 4)) {
    return steinbergRepresentative(model, x, point, q, true);
  }
  let indices: number[] = [];
  if (local === undefined) {
    indices = word(kind, f, b.data.characteristic);
  }
  const field = local?.field ?? b;
  const inverse = integerInverse(cartan);
  const values = weights.map((w) => {
    const coefficients = inverse.map((row) => row.reduce((s, v, i) => s + v * w[i], 0));
    return field.at(pairing(coefficients, x));
  });
  const diagonal = table(weights.length, (i, j) => Number(i === j) * values[i]);
  const semisimple = local?.descend(diagonal) ?? diagonal;
  const strings = naturalStrings(model, b);
  let u: Matrix = local?.unipotent ?? identity(weights.length);
  for (const i of indices) {
    if (x[i].numerator !== 0n) {
      throw new Error('Root is outside the centralizer');
    }
    u = a.times(u, strings.root(i, 1, 1));
  }
  const { matrix: unipotent, gram } = strings.adapt(u, indices.includes(3) && !indices.includes(2));
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  if (determinant !== 1 || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Inconsistent natural Jordan factors');
  }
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
    natural: {
      model: model.model,
      weights: weights.map((row) => row.slice()),
      word: indices,
      ...(local !== undefined && { g2: local.chart }),
    },
  };
}
