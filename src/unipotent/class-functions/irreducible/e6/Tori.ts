import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { multiply, transpose, integerInverse, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { adjointE6Green } from './Green.js';
import { e6Frame, tensor, type E6Weight, type E6JordanClass } from './Jordan.js';
import type { E6ParameterDomain } from './Parameters.js';
import { e6Weyl } from './Weyl.js';

interface Torus {
  readonly action: Matrix;
  readonly ambient: number;
  readonly rows: readonly number[];
  readonly denominator: number;
}
const dualCache = new WeakMap<E6ParameterDomain, readonly Torus[]>();
const primalCache = new WeakMap<E6ParameterDomain, readonly Torus[]>();

// One word in the first component of each cycle represents the
// corresponding return class. Its rational Weyl group is the centralizer
// of the return, regardless of the number of components in that cycle.
/** Embedded torus actions, local rows and rational Weyl denominators. */
export function tori(label: E6Weight | E6JordanClass): readonly Torus[] {
  const { domain } = label;
  let cache = primalCache;
  if ('indices' in label) {
    cache = dualCache;
  }
  const known = cache.get(domain);
  if (known !== undefined) {
    return known;
  }
  const { W, F } = domain.centralizer;
  const factors = e6Frame(label);
  const local = factors.map((f) => f.model.tori());
  const { torusOrders } = adjointE6Green(domain.field.form);
  const result = productIndices(local.map((t) => t.length)).map((indices) => {
    const chosen = local.map((t, i) => t[indices[i]]);
    const word = chosen.flatMap((t, i) => t.word.map((j) => factors[i].cycle[0][j]));
    let action: Matrix = multiply(wordMatrix(W, word), F);
    if (domain.side === 'character') {
      action = transpose(action);
    } else if ('indices' in label) {
      // In the projected adjoint coordinates the invariant pairing is K⁻¹.
      action = integerInverse(action);
    }
    const order = characteristicPolynomial(action);
    const ambient = torusOrders.findIndex((t) => t.equals(order));
    if (ambient < 0) {
      throw new Error('Missing ambient E6 torus');
    }
    return {
      action,
      ambient,
      rows: chosen.map((t) => t.row),
      denominator: chosen.reduce((d, t) => d * t.denominator, 1),
    };
  });
  cache.set(domain, result);
  return result;
}

// The two returns lie in δW. Encode by the images of simple roots in W,
// cancelling δ before comparing the matrices on point columns.
interface Position {
  readonly index: number;
  count: number;
}
const positions = new Map<string, readonly Position[]>();
function transporters(a: Matrix, b: Matrix, c: E6JordanClass) {
  // Simple ambient roots are coordinate functions. The point is zero
  // modulo Z on each simple root of H, so only the other columns of
  // the transport matrix can affect an integral torus character.
  const axes = [0, 1, 2, 3, 4, 5].filter(
    (i) => !c.domain.centralizer.simpleRootIndices.includes(i),
  );
  const key = [a.join(), b.join(), axes.join()].join(';');
  const known = positions.get(key);
  if (known !== undefined) {
    return known;
  }
  const { elements, group, matrix } = e6Weyl();
  const target = a.map((r) => group.roots.findIndex((t) => r.every((x, i) => t[i] === x)));
  const source = multiply(group.roots, b).map((r) =>
    group.roots.findIndex((t) => r.every((x, i) => t[i] === x)),
  );
  const result: Position[] = [];
  const restrictions = new Map<string, Position>();
  for (let j = 0; j < elements.length; j++) {
    const p = elements[j].permutation;
    // D A = A S. Using all transporters keeps each disconnected repeat.
    if (!target.every((v, i) => p[v] === source[p[i]])) {
      continue;
    }
    if (axes.length === 6) {
      result.push({ index: j, count: 1 });
      continue;
    }
    const stamp = matrix(j)
      .map((row) => axes.map((i) => row[i]).join())
      .join(';');
    const item = restrictions.get(stamp);
    if (item === undefined) {
      const first = { index: j, count: 1 };
      restrictions.set(stamp, first);
      result.push(first);
    } else {
      item.count++;
    }
  }
  if (result.length === 0) {
    throw new Error('E6 torus fusion failed');
  }
  positions.set(key, result);
  return result;
}

interface LocalValue {
  readonly torus: Torus;
  readonly value: Value;
}
const localValues = new WeakMap<E6JordanClass, readonly LocalValue[]>();
function columns(c: E6JordanClass) {
  const previous = localValues.get(c);
  if (previous !== undefined) {
    return previous;
  }
  const frame = e6Frame(c);
  const result = tori(c).map((torus) => ({
    torus,
    value: Value.of(tensor(frame, (f, i) => f.model.green[torus.rows[i]][c.columns[i]])).scale(
      new Rational(1, torus.denominator),
    ),
  }));
  localValues.set(c, result);
  return result;
}

const rowTerms = new WeakMap<E6Weight, readonly { torus: Torus; weight: Rational }[]>();
function expansion(r: E6Weight) {
  const cached = rowTerms.get(r);
  if (cached !== undefined) {
    return cached;
  }
  const frame = e6Frame(r);
  // In dimension six det(F) = (-1)^split-rank. The ambient sign
  // is positive in both graph forms, with all central directions counted.
  const sign = characteristicPolynomial(r.domain.centralizer.F).coefficient(0);
  const terms = tori(r).flatMap((torus) => {
    const trace = frame.reduce((x, f, i) => x * f.model.traces[torus.rows[i]][r.indices[i]], 1);
    if (trace === 0) {
      return [];
    }
    return [{ torus, weight: new Rational(sign * BigInt(trace), torus.denominator) }];
  });
  rowTerms.set(r, terms);
  return terms;
}

/** Coefficient of a torus phase xᵗ(qD−I)Ay. Omitting D gives the constant term. */
export type E6Sink = (value: Value, D?: Matrix, A?: Matrix) => void;

/** Uniform projection of an ambient unipotent character on a proper mixed class. */
export function ambientProjection(slot: number, c: E6JordanClass): Value {
  const data = adjointE6Green(c.domain.field.form);
  return columns(c).reduce(
    (s, { torus, value }) => s.add(value.scale(data.traces[torus.ambient][slot])),
    new Value([]),
  );
}

/** Jordan torus sum with the two connected Weyl denominators retained. */
export function properProjection(row: E6Weight, column: E6JordanClass, add: E6Sink): void {
  const { green } = adjointE6Green(row.domain.field.form);
  const { matrix } = e6Weyl();
  for (const { torus: t, weight } of expansion(row)) {
    if (column.domain.type === 'E6') {
      add(Value.of(green[t.ambient][column.columns[0]]).scale(weight));
      continue;
    }
    for (const { torus: s, value } of columns(column)) {
      if (t.ambient !== s.ambient || value.isZero) {
        continue;
      }
      const coefficient = value.scale(weight);
      for (const { index, count } of transporters(t.action, s.action, column)) {
        if (count === 1) {
          add(coefficient, t.action, matrix(index));
        } else {
          add(coefficient.scale(count), t.action, matrix(index));
        }
      }
    }
  }
}
