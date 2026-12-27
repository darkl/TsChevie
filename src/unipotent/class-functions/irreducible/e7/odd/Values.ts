import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { TorusSum, type TorusEvaluation } from '../../../symbolic/TorusPhase.js';
import { chartAt } from '../../e6/Parameters.js';
import { frame } from '../Factors.js';
import { fourier } from '../Green.js';
import { cubic } from '../Signed.js';
import { uniform, type Contribution } from '../Tori.js';
import type { EvenE7Term } from '../Values.js';
import type { OddE7Character } from './Catalog.js';
import { columnsOf, quartet, type OddE7Column } from './Columns.js';
import { oddE7Comparison, type OddE7ComparisonLabel } from './Comparison.js';
import { oddE7Green } from './Green.js';
import { quadratic } from './Quadratic.js';
import { centralPairing, evaluation } from './Pairing.js';

/** Choose chart translations and, on a split fibre, the diagonal lift and common Gauss convention. */
export interface OddE7Options {
  readonly characterChart?: number;
  readonly classChart?: number;
  readonly lift?: 0 | 1;
  readonly gaussSign?: 1 | -1;
  /** Explicitly request the parent sum or just its principal torus projection. */
  readonly projection?: 'parent' | 'uniform';
}
/** One cyclotomic half-power polynomial and its bilinear phase in turns. */
export type OddE7Term = EvenE7Term;
/** Formal bilinear phases in (1,b,k) and (1,m,j), in turns. */
export interface OddE7Expression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'parent' | 'uniform-projection';
  readonly terms: Iterable<OddE7Term, void, void>;
  readonly characterChart: number;
  readonly classChart: number;
}

function needsQuadratic(r: OddE7Character, c: OddE7Column) {
  if (!r.domain.type.includes('D') && !r.domain.type.startsWith('E')) {
    return false;
  }
  const z = frame(r.domain).findIndex((f) => f.model.complementary.length !== 0);
  if (
    z === -1 ||
    frame(r.domain)[z].model.complementary.every((row) => row[r.indices[z]].numerator === 0n)
  ) {
    return false;
  }
  if (c.domain.type === 'A2+A2+A2' || c.domain.type === 'A2+A5' || c.domain.type.startsWith('E')) {
    return false;
  }
  const nodes = quartet(c.domain);
  if (nodes === undefined) {
    return false;
  }
  // A quartet must meet each active linear factor in a perfect matching.
  // Such an induction vanishes unless all Jordan parts there are even.
  return frame(c.domain).every((f, i) => {
    const simple = f.cycle[0];
    if (!nodes.some((n) => simple.includes(n))) {
      return true;
    }
    const name = f.model.classLabels[c.columns[i]];
    if (c.domain.type.includes('D') && simple.length >= 4) {
      return c.columns[i] !== 0;
    }
    return !/[1357]/.test(name);
  });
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

function individual(r: OddE7Character, c: OddE7Column, options: OddE7Options) {
  const lift = options.lift ?? 0;
  const sign = r.constituent;
  if (sign === undefined || options.projection !== undefined) {
    return undefined;
  }
  if (c.domain.type === 'E7' && !oddE7Green(c.domain.field).marks[c.columns[0]].split) {
    return { coefficient: new Rational(1, 2) };
  }
  const slot = r.indices[0] + 1;
  if (r.domain.type === 'E6' && [3, 6, 17, 18, 19, 28, 29, 30].includes(slot)) {
    const label: OddE7ComparisonLabel = {
      ...r.domain.field,
      delta: ([1, -1] as const)[Number(r.domain.centralizer.phi[0] !== 0)],
      slot: slot as OddE7ComparisonLabel['slot'],
      gaussSign: options.gaussSign ?? 1,
    };
    if (c.regularSix && c.cubic !== undefined) {
      const pair = oddE7Comparison(label, { fibre: 'regular-six', cubic: c.cubic, lift });
      return { ordered: [pair.plus, pair.minus][Number(sign < 0)] };
    }
    if (c.domain.type === 'E7') {
      const u = oddE7Green(c.domain.field).marks[c.columns[0]];
      if (u.name === 'E7(a5)') {
        const pair = oddE7Comparison(label, {
          fibre: 'E7(a5)',
          order: ([1, 2, 3] as const)[u.offset],
          lift,
        });
        return { ordered: [pair.plus, pair.minus][Number(sign < 0)] };
      }
    }
  }
  throw new RangeError(
    'This individual restriction needs the folded 3A₁ or residual difference. Request the parent sum explicitly.',
  );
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
  const part = individual(r, c, options);
  if (options.projection !== 'uniform' && c.quadratic === undefined && needsQuadratic(r, c)) {
    throw new RangeError('This return needs signed 4A₁ induction in the connected centralizer');
  }
  let kind: OddE7Expression['kind'] = 'irreducible';
  if (options.projection === 'uniform') {
    kind = 'uniform-projection';
  }
  if (options.projection === 'parent') {
    kind = 'parent';
  }
  function* contributions(): Generator<EvenE7Term, void, void> {
    const phase = centralPairing(x, y);
    if (part?.ordered !== undefined) {
      yield { coefficient: part.ordered, theta: phase() };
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
  let terms: Iterable<OddE7Term, void, void> = Object.freeze({ [Symbol.iterator]: contributions });
  if (r.domain.type === 'E7' || c.domain.type === 'E7' || part?.ordered !== undefined) {
    const sum = new TorusSum();
    for (const t of terms) {
      sum.add(t.coefficient, t.theta);
    }
    terms = sum.terms();
  }
  return Object.freeze({
    kind,
    terms,
    characterChart,
    classChart,
    ...evaluation(terms, r.form, r.domain, c.domain, characterChart, classChart),
  });
}
