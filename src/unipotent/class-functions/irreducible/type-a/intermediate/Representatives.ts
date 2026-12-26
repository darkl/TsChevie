import { integer, Rational } from '../../../../../algebra/Rational.js';
import type { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CentralLattice } from './CentralLattice.js';
import type {
  IntermediateTypeAClass,
  IntermediateTypeAClassFamily as Classes,
  IntermediateTypeAClassStarts,
  IntermediateTypeARow,
  IntermediateTypeARowFamily as Rows,
  IntermediateTypeARowStarts,
  IntermediateTypeAMarks,
} from './CatalogTypes.js';
import { compress, expand, exponent, mod, startsFor, translated } from './OrbitProfiles.js';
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

// Distinct primitive compressed orbits have stabilizer one modulo h.
// Reject translations of a larger group before selecting representatives.
function normalized(f: Rows | Classes, q: bigint, values: readonly (number | bigint)[]): Starts {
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

function column(
  l: CentralLattice,
  f: Classes,
  values: Starts,
  t: Torus,
  enumerating: boolean,
): IntermediateTypeAClass | undefined {
  const { q, translate } = l;
  const {
    domain: { obstructionCount: g },
    labelPower,
    obstruction,
  } = f;
  let starts = values,
    torus = t;
  for (let i = 1; i < g; i++) {
    const shift = new Rational(i, g);
    const next = translated(f, q, values, shift);
    const cmp = compare(next, starts);
    if (cmp > 0) {
      continue;
    }
    const point = translate(t, shift);
    if (cmp < 0 || earlier(point, torus)) {
      if (enumerating) {
        return;
      }
      torus = point;
      starts = next;
    }
  }

  return {
    family: f,
    fieldSize: q,
    starts,
    torus,
    scalar: l.scalar(obstruction),
    exponents: expand(f, q, starts),
    key: [identifier(f, starts), obstruction, labelPower, torus.join(',')].join('/'),
    centralizerOrder: f.centralizerOrder.evaluate(q).toBigInt(),
    classSize: f.classSize.evaluate(q).toBigInt(),
  };
}

function row(
  l: CentralLattice,
  f: Rows,
  values: Starts,
  w: Weight,
  enumerating: boolean,
): IntermediateTypeARow | undefined {
  const { q } = l;
  const {
    index,
    domain: { determinantIndex: ell },
  } = f;
  let starts = values;
  for (let i = 1; i < ell; i++) {
    const next = translated(f, q, values, new Rational(i, ell));
    if (compare(next, starts) < 0) {
      if (enumerating) {
        return;
      }
      starts = next;
    }
  }

  const representative: IntermediateTypeARow = {
    family: f,
    fieldSize: q,
    starts,
    ...w,
    exponents: expand(f, q, starts),
    degree: f.degree.evaluate(q).toBigInt(),
    key: [identifier(f, starts), index, w.extension, w.torusWeight.join(',')].join('/'),
    value(c: IntermediateTypeAClass, marks?: IntermediateTypeAMarks): CyclotomicHalfPolynomial {
      return resolved(f.expression(c.family, marks).formula, representative, c);
    },
  };
  return representative;
}

function classDeterminant(l: CentralLattice, f: Classes, starts: Starts): boolean {
  return mod(determinant(f, l, starts) - integer(f.determinantExponent), l.Q) === 0n;
}

function determinant(f: Rows | Classes, l: CentralLattice, starts: Starts): bigint {
  return exponent(f.expanded, expand(f, l.q, starts));
}

/** One validated quotient class, including the independent torus discrepancy. */
export function classAt(
  l: CentralLattice,
  f: Classes,
  input: IntermediateTypeAClassStarts,
): IntermediateTypeAClass {
  const values = normalized(f, l.q, input.starts);
  if (!classDeterminant(l, f, values)) {
    throw new RangeError('The determinant does not match this lifting obstruction');
  }

  const t = input.torus ?? l.torus(f.obstruction);
  const checked = l.checkedPoint(l.scalar(f.obstruction), t);
  return column(l, f, values, checked, false)!;
}

/** Select the normalized scalar extension after checking the full stabilizer. */
export function rowAt(
  l: CentralLattice,
  f: Rows,
  input: IntermediateTypeARowStarts,
): IntermediateTypeARow {
  const values = normalized(f, l.q, input.starts);
  const { torusWeight } = l.weight(input.torusWeight);
  for (const w of l.extensions(torusWeight, determinant(f, l, values))) {
    if (input.extension === undefined || input.extension === w.extension) {
      return row(l, f, values, w, false)!;
    }
  }
  throw new RangeError('No compatible scalar extension for these starts and weight');
}

function* tuples(l: CentralLattice, f: Rows | Classes): Generator<Starts, void, undefined> {
  if (f.multiplicity.evaluate(l.q).numerator === 0n) {
    return;
  }
  for (const starts of startsFor(f, l.q)) {
    const x = expand(f, l.q, starts);
    if (compress(f.domain, l.q, f.expanded, x).profile.order === f.profile.order) {
      yield starts;
    }
  }
}

/** Enumerate diagonal orbits together with the central torus. */
export function* classes(
  l: CentralLattice,
  f: Classes,
): Generator<IntermediateTypeAClass, void, undefined> {
  for (const starts of tuples(l, f)) {
    if (classDeterminant(l, f, starts)) {
      for (const t of l.points(f.obstruction)) {
        const c = column(l, f, starts, t, true);
        if (c) {
          yield c;
        }
      }
    }
  }
}

/** Enumerate the admissible central extensions once per determinant twist orbit. */
export function* rows(
  l: CentralLattice,
  f: Rows,
): Generator<IntermediateTypeARow, void, undefined> {
  for (const starts of tuples(l, f)) {
    const e = determinant(f, l, starts);
    for (const weight of l.weights()) {
      for (const w of l.extensions(weight, e)) {
        const r = row(l, f, starts, w, true);
        if (r) {
          yield r;
        }
      }
    }
  }
}
