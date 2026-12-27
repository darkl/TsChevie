import { integer, Rational } from '../../../../../algebra/Rational.js';
import type { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CentralLattice } from './CentralLattice.js';
import type {
  IntermediateTypeAClass,
  IntermediateTypeAClassFamily as Classes,
  IntermediateTypeARow,
  IntermediateTypeARowFamily as Rows,
  IntermediateTypeARowStarts,
  IntermediateTypeAMarks,
} from './CatalogTypes.js';
import { mod } from './CentralKernel.js';
import { compress, expand, exponent, scalarOrder, startsFor, translated } from './OrbitProfiles.js';
import { resolved } from './Evaluation.js';

type Starts = readonly bigint[];
type Torus = readonly Rational[];

interface Weight {
  readonly scalarWeight: bigint;
  readonly torusWeight: Starts;
  readonly extension: number;
}

function compare(a: Starts, b: Starts): number {
  for (const [i, x] of a.entries()) {
    if (x < b[i]) {
      return -1;
    }
    if (x > b[i]) {
      return 1;
    }
  }
  return 0;
}

function earlier(a: Torus, b: Torus): boolean {
  for (const [i, x] of a.entries()) {
    const delta = x.sub(b[i]);
    if (delta.numerator !== 0n) {
      return delta.numerator < 0n;
    }
  }
  return false;
}

/** Reduce supplied starts to the least Frobenius representatives and verify
 * the scalar stabilizer. Full-group lifts undergo this check during compression. */
export function normalizedStarts(
  f: Rows | Classes,
  q: bigint,
  values: readonly (number | bigint)[],
): Starts {
  const exponents = expand(f, q, values);
  const { starts, profile } = compress(f.domain, q, f.expanded, exponents);
  if (profile.order !== f.profile.order) {
    throw new RangeError('The decorated lift has a larger rational scalar stabilizer');
  }
  return starts;
}

function identifier(f: Rows | Classes, starts: Starts): string {
  return JSON.stringify([
    f.profile.order,
    f.profile.primary.map((p) => [p.degree, p.partition, p.residue]),
    starts.map(String),
  ]);
}

interface Representative {
  readonly starts: Starts;
  readonly exponents: Starts;
  readonly shifts: readonly Rational[];
}

// The class kernel and the allowed determinant twists both translate
// compressed starts. Keep every minimizing shift, since only the class
// action can break a tie by moving the independent central torus point.
function representative(f: Rows | Classes, q: bigint, values: Starts): Representative {
  let order = f.domain.determinantIndex;
  if ('obstruction' in f) {
    order = f.domain.obstructionCount;
  }
  let starts = values;
  const shifts = [new Rational(0)];
  for (let i = 1; i < order; i++) {
    const shift = new Rational(i, order);
    const next = translated(f, q, values, shift);
    const cmp = compare(next, starts);
    if (cmp > 0) {
      continue;
    }
    if (cmp < 0) {
      starts = next;
      shifts.length = 0;
    }
    shifts.push(shift);
  }

  return { starts, exponents: expand(f, q, starts), shifts };
}

function leastPoint({ translate }: CentralLattice, { shifts }: Representative, t: Torus): Torus {
  let torus = t;
  if (shifts[0].numerator !== 0n) {
    torus = translate(t, shifts[0]);
  }
  for (let i = 1; i < shifts.length; i++) {
    const point = translate(t, shifts[i]);
    if (earlier(point, torus)) {
      torus = point;
    }
  }

  return torus;
}

function column(
  l: CentralLattice,
  f: Classes,
  { starts, exponents }: Representative,
  torus: Torus,
): IntermediateTypeAClass {
  const { q } = l;
  const { labelPower, obstruction } = f;
  return {
    family: f,
    fieldSize: q,
    starts,
    torus,
    scalar: l.scalar(obstruction),
    exponents,
    key: [identifier(f, starts), obstruction, labelPower, torus.join(',')].join('/'),
    centralizerOrder: f.centralizerOrder.evaluate(q).toBigInt(),
    classSize: f.classSize.evaluate(q).toBigInt(),
  };
}

function row(
  l: CentralLattice,
  f: Rows,
  { starts, exponents }: Representative,
  w: Weight,
): IntermediateTypeARow {
  const { q } = l;
  const { index } = f;
  const result: IntermediateTypeARow = {
    family: f,
    fieldSize: q,
    starts,
    ...w,
    exponents,
    degree: f.degree.evaluate(q).toBigInt(),
    key: [identifier(f, starts), index, w.extension, w.torusWeight.join(',')].join('/'),
    value(c: IntermediateTypeAClass, marks?: IntermediateTypeAMarks): CyclotomicHalfPolynomial {
      return resolved(f.expression(c.family, marks).formula, result, c);
    },
  };
  return result;
}

function classDeterminant(l: CentralLattice, f: Classes, point: Representative): boolean {
  const e = exponent(f.expanded, point.exponents);
  return mod(e - integer(f.determinantExponent), l.Q) === 0n;
}

/** One class from normalized starts, including the independent torus discrepancy. */
export function classAt(
  l: CentralLattice,
  f: Classes,
  starts: Starts,
  torus?: Torus,
): IntermediateTypeAClass {
  const point = representative(f, l.q, starts);
  if (!classDeterminant(l, f, point)) {
    throw new RangeError('The determinant does not match this lifting obstruction');
  }

  const t = torus ?? l.torus(f.obstruction);
  const checked = l.checkedPoint(l.scalar(f.obstruction), t);
  return column(l, f, point, leastPoint(l, point, checked));
}

/** Select the scalar extension of a normalized tuple modulo determinant twists. */
export function rowAt(
  l: CentralLattice,
  f: Rows,
  starts: Starts,
  input: Omit<IntermediateTypeARowStarts, 'starts'>,
): IntermediateTypeARow {
  const point = representative(f, l.q, starts);
  const { torusWeight } = l.weight(input.torusWeight);
  for (const w of l.extensions(torusWeight, exponent(f.expanded, point.exponents))) {
    if (input.extension === undefined || input.extension === w.extension) {
      return row(l, f, point, w);
    }
  }
  throw new RangeError('No compatible scalar extension for these starts and weight');
}

// Expand and test the scalar orbit once, before visiting any torus digit or weight.
function* tuples(l: CentralLattice, f: Rows | Classes): Generator<Representative, void, undefined> {
  if (f.multiplicity.evaluate(l.q).numerator === 0n) {
    return;
  }
  for (const starts of startsFor(f, l.q)) {
    const point = representative(f, l.q, starts);
    // The identity shift minimizes exactly one tuple in each orbit.
    if (point.shifts[0].numerator !== 0n) {
      continue;
    }
    if (scalarOrder(f.domain.step, l.q, f.expanded, point.exponents) === f.profile.order) {
      yield point;
    }
  }
}

/** Enumerate diagonal orbits together with the central torus. */
export function* classes(
  l: CentralLattice,
  f: Classes,
): Generator<IntermediateTypeAClass, void, undefined> {
  for (const point of tuples(l, f)) {
    if (!classDeterminant(l, f, point)) {
      continue;
    }
    for (const t of l.points(f.obstruction)) {
      if (!earlier(leastPoint(l, point, t), t)) {
        yield column(l, f, point, t);
      }
    }
  }
}

/** Enumerate the admissible central extensions once per determinant twist orbit. */
export function* rows(
  l: CentralLattice,
  f: Rows,
): Generator<IntermediateTypeARow, void, undefined> {
  for (const point of tuples(l, f)) {
    const e = exponent(f.expanded, point.exponents);
    for (const weight of l.weights()) {
      for (const w of l.extensions(weight, e)) {
        yield row(l, f, point, w);
      }
    }
  }
}
