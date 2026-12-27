import { type CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  affineColumn,
  TorusSum,
  torusEvaluation,
  type TorusEvaluation,
} from '../../symbolic/TorusPhase.js';
import { chartAt } from '../e6/Parameters.js';
import { pairing } from '../e6/Values.js';
import type { EvenE7Character, EvenE7Class } from './Catalog.js';
import type { EvenE7Chart } from './Domains.js';
import { corrections } from './Signed.js';
import { uniform, type Contribution } from './Tori.js';

/** Translate choices in the character and class lattice respectively. */
export interface EvenE7Options {
  readonly characterChart?: number;
  readonly classChart?: number;
  /** Inspect just (7), omitting the signed, cubic and exceptional contributions. */
  readonly projection?: 'uniform';
}
/** One exact coefficient times exp(2πi (1,k)ᵗ N (1,j) / d). */
export interface EvenE7Term {
  readonly coefficient: Value;
  readonly theta: Pick<EvenE7Chart, 'numerator' | 'denominator'>;
}
/** E₇ value with formal powers of q and exact marked phase functions. */
export interface EvenE7Expression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterChart: number;
  readonly classChart: number;
  /** Replayable Weyl sum. Large orbits are streamed, so equal phases can occur repeatedly. */
  readonly terms: Iterable<EvenE7Term, void, void>;
}

/** Stream the transporter sum unless one side is central, when equal
 * phases can be collected before the first specialization. */
export function torusTerms(
  terms: () => Generator<EvenE7Term, void, void>,
  collect: boolean,
): Iterable<EvenE7Term, void, void> {
  if (!collect) {
    return Object.freeze({ [Symbol.iterator]: terms });
  }
  const sum = new TorusSum();
  for (const t of terms()) {
    sum.add(t.coefficient, t.theta);
  }
  return sum.terms();
}

function termsFor(
  row: EvenE7Character,
  column: EvenE7Class,
  x: EvenE7Chart,
  y: EvenE7Chart,
  project: boolean,
) {
  // (-1)^(7+split rank D) equals the determinant of the full
  // normalized return, including the action on its central torus.
  const sign = (-1) ** row.domain.centralizer.twistWord.length;
  function* contributions(): Generator<Contribution, void, void> {
    yield* uniform(row, column, sign);
    if (!project) {
      yield* corrections(row, column, sign);
    }
  }
  function* terms(): Generator<EvenE7Term, void, void> {
    const phase = pairing(x, y);
    for (const { coefficient, D, A } of contributions()) {
      if (!coefficient.isZero) {
        yield Object.freeze({ coefficient, theta: phase(D, A) });
      }
    }
  }
  return torusTerms(terms, row.domain.type === 'E7' || column.domain.type === 'E7');
}

/**
 * Ordinary value on an intrinsically marked E₇ Jordan class in characteristic two.
 * The default includes the ten D₄, four cubic and two exceptional almost rows.
 * Parameters enter in character, class order. Each tuple is checked on specialization.
 * @example
 * const a=evenE7Catalog({qMod3:2});
 * const r=a.characters.find(r=>r.domain.type==='E7'&&r.label==='χ72')!;
 * const c=a.classes.find(c=>c.domain.type==='A2+A5'&&c.label==='3,6@1')!;
 * evenE7Character(r,c).specialize(2); // 3 + 8ζ₃
 */
export function evenE7Character(
  row: EvenE7Character,
  column: EvenE7Class,
  options: EvenE7Options = {},
): EvenE7Expression {
  const r = row.domain,
    c = column.domain;
  if (r.field !== c.field) {
    throw new RangeError('E7 row and class must use the same field and isogeny');
  }
  const { characterChart = 0, classChart = 0 } = options;
  const x = chartAt(r.charts, characterChart),
    y = chartAt(c.charts, classChart);
  const projection = options.projection === 'uniform';
  const terms = termsFor(row, column, x, y, projection);
  const evaluation = torusEvaluation(
    terms,
    (size, k, j) => {
      r.point(size, k, characterChart);
      c.point(size, j, classChart);
    },
    affineColumn,
  );
  let kind: EvenE7Expression['kind'] = 'irreducible';
  if (projection) {
    kind = 'uniform-projection';
  }
  return Object.freeze({ kind, characterChart, classChart, terms, ...evaluation });
}
