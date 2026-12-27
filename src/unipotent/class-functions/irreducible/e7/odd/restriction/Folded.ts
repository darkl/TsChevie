import { CyclotomicHalfPolynomial as Value } from '../../../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../../../algebra/Rational.js';
import { productIndices } from '../../../../../products/ProductCombinatorics.js';
import { frame } from '../../Factors.js';
import type { OddE7Character } from '../Catalog.js';
import { transport } from '../Fusion.js';
import type { OddE7Column } from '../Columns.js';
import { gaussCube, slots } from './Comparison.js';
import type { OddE7Domain } from '../Domains.js';
import { constraints, type FoldedReturn, type ParabolicTest } from './FoldedWeyl.js';
import { oddE7Green } from '../Green.js';

type Data = ReturnType<typeof constraints>;
// Measure norms in units of 1/|B|. All intermediate quantities are
// small integers even for F4. Impose each test as soon as its last
// column becomes known. Larger norms cannot improve a minimum.
function solve({ columns, order, tests }: Data) {
  const costs = columns.map((c) => order / c.denominator);
  const ends: ParabolicTest[][] = columns.map(() => []);
  for (const t of tests) {
    let last = t.counts.length - 1;
    while (t.counts[last] === 0) {
      last--;
    }
    ends[last].push(t);
  }
  return (row: number) => {
    const vector = columns.map(() => 0);
    let best = order;
    let answer: number[] | undefined,
      unique = false;
    function visit(j: number, cost: number) {
      if (j === columns.length) {
        unique = answer === undefined || cost < best;
        best = cost;
        answer = [...vector];
        return;
      }
      const unit = costs[j];
      for (let m = 0; cost + m * m * unit <= best; m++) {
        const choices = [m];
        if (m > 0 && cost > 0) {
          choices.push(-m);
        }
        for (const x of choices) {
          vector[j] = x;
          const valid = ends[j].every((t) => {
            let sum = 0;
            for (let k = 0; k <= j; k++) {
              sum += t.counts[k] * vector[k];
            }
            return (sum - t.bits[row] * t.size) % (2 * t.size) === 0;
          });
          if (valid) {
            visit(j + 1, cost + m * m * unit);
          }
        }
      }
    }
    visit(0, 0);
    if (answer === undefined || !unique) {
      throw new Error('The parabolic tests did not determine a unique minimum for ' + row);
    }
    return answer;
  };
}

function gram(rows: readonly number[][], data: Data) {
  const costs = data.columns.map((c) => data.order / c.denominator);
  return (i: number, j: number) => rows[i].reduce((s, v, k) => s + v * rows[j][k] * costs[k], 0);
}

// 12 times the residual projector K H Kᵗ in (19). The nonzero
// off-diagonal entries propagate the orientation anchored by Φ12.
function align(rows: number[][], data: Data) {
  const K = [
    [1, 0, 0],
    [0, 1, 0],
    [-1, 1, 0],
    [0, 1, 0],
    [-1, 0, 0],
    [-1, 1, 0],
    [0, 0, 1],
    [1, -2, -1],
  ];
  const H = [
    [4, 2, 0],
    [2, 3, -2],
    [0, -2, 8],
  ];
  const I = slots.map((i) => i - 1);
  const vectors = I.map((i) => rows[i]);
  const pair = gram(vectors, data);
  const anchored = new Set([6]);
  const chosen = rows[28].findIndex((x, i) => x !== 0 && data.columns[i].denominator === 12);
  if (chosen < 0 || Math.abs(rows[28][chosen]) !== 1) {
    throw new Error('Missing E₆ Coxeter anchor');
  }
  function flip(j: number) {
    for (let k = 0; k < vectors[j].length; k++) {
      vectors[j][k] *= -1;
    }
  }
  if (rows[28][chosen] === -1) {
    flip(6);
  }
  for (const i of anchored) {
    for (let j = 0; j < 8; j++) {
      const entry = K[i].reduce(
        (s, x, a) => s + x * H[a].reduce((t, y, b) => t + y * K[j][b], 0),
        0,
      );
      const wanted = (12 * Number(i === j) - entry) * data.order;
      if (wanted === 0 && pair(i, j) === 0) {
        continue;
      }
      if (!anchored.has(j)) {
        if (12 * pair(i, j) !== wanted) {
          flip(j);
        }
        anchored.add(j);
      }
      if (12 * pair(i, j) !== wanted) {
        throw new Error('Incompatible E₆ comparison projector');
      }
    }
  }
  if (anchored.size !== 8) {
    throw new Error('Disconnected E₆ orientation graph');
  }
}

/** Signed restriction coefficients and their commuting torus actions. */
export interface FoldedData {
  readonly columns: readonly FoldedReturn[];
  readonly triple: readonly number[];
  readonly tests: number;
  /** Retrieve the ordered difference row of an invariant label. */
  coefficients(indices: readonly number[]): readonly number[];
}

const cache = new Map<string, FoldedData>();
/** Invert the integral parabolic constraints of §7 before evaluating any marked column. */
export function foldedData(d: OddE7Domain): FoldedData {
  const known = cache.get(d.id);
  if (known !== undefined) {
    return known;
  }
  const move = transport(d);
  const labels = productIndices(frame(d).map((f) => f.model.rowLabels.length)).filter((label) =>
    move(label).every((x, i) => x === label[i]),
  );
  const data = constraints(d, labels);
  const minimum = solve(data);
  const rows = labels.map((_, i) => minimum(i));
  const { columns, triple } = data;
  if (d.type === 'E6') {
    align(rows, data);
  }
  for (const [j, c] of columns.entries()) {
    for (let k = 0; k <= j; k++) {
      const product = rows.reduce((s, row) => s + row[j] * row[k], 0);
      if (product !== c.denominator * Number(j === k)) {
        throw new Error('Incorrect folded Gram matrix on ' + d.id);
      }
    }
  }
  const index = new Map(labels.map((label, i) => [label.join(), rows[i]]));
  const result = {
    columns,
    triple,
    tests: data.tests.length,
    coefficients(indices: readonly number[]): readonly number[] {
      const v = index.get(indices.join());
      if (v === undefined) {
        throw new RangeError('Choose an invariant E₇ label');
      }
      return v;
    },
  };
  cache.set(d.id, result);
  return result;
}

/** Folded projection on a central translate of a unipotent class, before its central phase. */
export function pureProjection(
  r: OddE7Character,
  c: OddE7Column,
  gaussSign: 1 | -1,
  lift: 0 | 1,
): Value {
  const data = foldedData(r.domain);
  const v = data.coefficients(r.indices);
  const g = oddE7Green(r.domain.field).triples;
  const x = data.columns.reduce(
    (s, t, j) =>
      s.add(Value.of(g[t.column][c.columns[0]]).scale(new Rational(v[j], t.denominator))),
    new Value([]),
  );
  return x.mul(gaussCube(c.domain.field, gaussSign, lift));
}
