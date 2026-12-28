import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { TorusEvaluation } from '../../../symbolic/TorusPhase.js';
import { chartAt } from '../../e6/Parameters.js';
import { fourier } from '../Green.js';
import { cubic } from '../Signed.js';
import { uniform, type Contribution } from '../Tori.js';
import { torusTerms, type EvenE7Term } from '../Values.js';
import type { OddE7Character } from './Catalog.js';
import { columnsOf, type OddE7Column } from './Columns.js';
import type { EvenE7Chart } from '../Domains.js';
import { primitiveDifference } from './restriction/Primitive.js';
import type { OddE7HalfSpinMarks } from './restriction/PrimitiveMarks.js';
import { foldedData, pureProjection } from './restriction/Folded.js';
import { oddE7Comparison, slots, type OddE7ComparisonLabel } from './restriction/Comparison.js';
import { oddE7Green } from './Green.js';
import { mixedProjection } from './restriction/Triple.js';
import { quadratic } from './Quadratic.js';
import { centralPairing, evaluation } from './Pairing.js';

/** Choose chart translations and, on a split fibre, the diagonal lift and common Gauss convention. */
export interface OddE7Options {
  readonly characterChart?: number;
  readonly classChart?: number;
  readonly lift?: 0 | 1;
  readonly gaussSign?: 1 | -1;
  /** Optional consistency check against the relative sign derived from the column. */
  readonly tripleComparison?: 1 | -1;
  /** Check optional (5,1) transports against the ordered primitive signs of §8. */
  readonly halfSpin?: OddE7HalfSpinMarks;
  /** The parent, its torus projection, or the selected constituent minus its partner. */
  readonly projection?: 'parent' | 'uniform' | 'difference';
}
/** One cyclotomic half-power polynomial and its bilinear phase in turns. */
export type OddE7Term = EvenE7Term;
/** Formal bilinear phases in (1,b,k) and (1,m,j), in turns. */
export interface OddE7Expression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'parent' | 'uniform-projection' | 'difference';
  readonly terms: Iterable<OddE7Term, void, void>;
  readonly characterChart: number;
  readonly classChart: number;
}

function* parent(
  r: OddE7Character,
  c: OddE7Column,
  uniformOnly: boolean,
): Generator<Contribution, void, void> {
  const sign = (-1) ** r.domain.centralizer.twistWord.length;
  yield* uniform(r, c, sign);
  if (uniformOnly) {
    return;
  }
  if (c.cubic !== undefined) {
    yield* cubic(r, c, sign);
  }
  if (c.quadratic !== undefined) {
    yield* quadratic(r, c, sign);
  }
  if (r.domain.type === 'E7' && c.coxeter !== undefined) {
    const z = Cyc.rootOfUnity(4, c.coxeter),
      slot = r.indices[0];
    const factor = z
      .mul(fourier[75][slot])
      .add(z.conjugate().mul(fourier[74][slot]))
      .mul(new Rational(1, 6));
    yield { coefficient: new Value([factor], 3.5) };
  }
}

const half = new Rational(1, 2);

function comparison(r: OddE7Character, c: OddE7Column, options: OddE7Options) {
  if (r.domain.type !== 'E6') {
    return;
  }
  const slot = slots.find((i) => i === r.indices[0] + 1);
  if (slot === undefined) {
    return;
  }
  const label: OddE7ComparisonLabel = {
    ...r.domain.field,
    delta: ([1, -1] as const)[Number(r.domain.centralizer.phi[0] !== 0)],
    slot,
    gaussSign: options.gaussSign ?? 1,
  };
  const lift = options.lift ?? 0;
  if (c.regularSix && c.cubic !== undefined) {
    return oddE7Comparison(label, { fibre: 'regular-six', cubic: c.cubic, lift });
  }
  if (c.domain.type === 'E7') {
    const u = oddE7Green(c.domain.field).marks[c.columns[0]];
    if (u.name === 'E7(a5)') {
      return oddE7Comparison(label, {
        fibre: 'E7(a5)',
        order: ([1, 2, 3] as const)[u.offset],
        lift,
      });
    }
  }
}

function individual(
  r: OddE7Character,
  c: OddE7Column,
  options: OddE7Options,
  x: EvenE7Chart,
  y: EvenE7Chart,
) {
  const lift = options.lift ?? 0;
  const sign = r.constituent;
  const differenceOnly = options.projection === 'difference';
  if (sign === undefined && differenceOnly) {
    throw new RangeError('A difference needs an ordered split restriction');
  }
  if (sign === undefined || options.projection === 'parent' || options.projection === 'uniform') {
    return undefined;
  }
  if (!c.split) {
    return { coefficient: half };
  }
  const pair = comparison(r, c, options);
  if (pair !== undefined) {
    if (differenceOnly) {
      return { ordered: pair.difference.scale(sign) };
    }
    return { ordered: [pair.plus, pair.minus][Number(sign < 0)] };
  }

  let weight = new Rational(sign, 2);
  if (differenceOnly) {
    weight = new Rational(sign);
  }
  if (c.domain.type === 'E7') {
    const difference = pureProjection(r, c, options.gaussSign ?? 1, lift);
    return { coefficient: half, difference: difference.scale(weight) };
  }
  const v = foldedData(r.domain).coefficients(r.indices);
  if (v.every((x) => x === 0)) {
    if (c.halfSpin !== undefined) {
      const terms = primitiveDifference(r, c, x, y, options.halfSpin, lift);
      return { coefficient: half, primitive: terms, weight };
    }
    return { coefficient: half };
  }
  if (c.triples.length === 2) {
    const supplied = options.tripleComparison;
    if (supplied !== undefined && supplied !== c.tripleComparison) {
      throw new RangeError('The E₇ triple comparison disagrees with the quadratic mark');
    }
  }
  return { coefficient: half, mixed: weight };
}

/**
 * Odd E₇ ordinary expression on a marked connected return. At specialization
 * prepend the scalar exponents b and m to the two parameter tuples. On a
 * fixed chart an empty tuple denotes scalar exponent zero.
 * @example
 * const a=oddE7Catalog({form:'regular',qMod12:5});
 * const r=a.characters.find(r=>r.domain.type==='E7'&&r.label==='χ1')!;
 * const c=a.columns.find(c=>c.domain.type==='E7'&&c.columns[0]===0)!;
 * oddE7Character(r,c).specialize(5,[2],[2]); // −1
 */
export function oddE7Character(
  r: OddE7Character,
  c: OddE7Column,
  options: OddE7Options = {},
): OddE7Expression {
  if (r.domain.field !== c.domain.field) {
    throw new RangeError('Choose the same odd E₇ residue on both sides');
  }
  if (
    (r.form === 'simple' || r.form === 'simply-connected') &&
    c.domain.liftingMultiplicity.isZero
  ) {
    throw new RangeError('The selected column has no simply connected lift');
  }
  if (!columnsOf(c.domain).includes(c)) {
    throw new RangeError('Choose a marked Jordan column from oddE7Catalog');
  }
  const { characterChart = 0, classChart = 0 } = options;
  const x = chartAt(r.domain.charts, characterChart),
    y = chartAt(c.domain.charts, classChart);
  const part = individual(r, c, options, x, y);
  let kind: OddE7Expression['kind'] = 'irreducible';
  if (options.projection === 'uniform') {
    kind = 'uniform-projection';
  }
  if (options.projection === 'parent') {
    kind = 'parent';
  }
  if (options.projection === 'difference') {
    kind = 'difference';
  }
  function* contributions(): Generator<EvenE7Term, void, void> {
    const phase = centralPairing(x, y);
    if (part?.ordered !== undefined) {
      yield { coefficient: part.ordered, theta: phase() };
      return;
    }
    if (part?.difference !== undefined && !part.difference.isZero) {
      yield { coefficient: part.difference, theta: phase() };
    }
    if (part?.primitive !== undefined) {
      for (const t of part.primitive) {
        yield { coefficient: t.coefficient.scale(part.weight), theta: t.theta };
      }
    }
    if (part?.mixed !== undefined) {
      for (const t of mixedProjection(r, c, options)) {
        yield { coefficient: t.coefficient.scale(part.mixed), theta: phase(t.D, t.A) };
      }
    }
    if (kind === 'difference') {
      return;
    }
    for (const t of parent(r, c, options.projection === 'uniform')) {
      if (t.coefficient.isZero) {
        continue;
      }
      let coefficient = t.coefficient;
      if (part?.coefficient !== undefined) {
        coefficient = coefficient.scale(part.coefficient);
      }
      yield { coefficient, theta: phase(t.D, t.A) };
    }
  }
  const terms = torusTerms(
    contributions,
    r.domain.type === 'E7' || c.domain.type === 'E7' || part?.ordered !== undefined,
  );
  return Object.freeze({
    kind,
    terms,
    characterChart,
    classChart,
    ...evaluation(terms, r.form, r.domain, c.domain, characterChart, classChart),
  });
}
