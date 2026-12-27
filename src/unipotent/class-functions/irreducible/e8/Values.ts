import { affineColumn, torusEvaluation } from '../../symbolic/TorusPhase.js';
import { chartAt, weightCharts } from '../e6/Parameters.js';
import { pairing } from '../e6/Values.js';
import type { Contribution } from '../e7/Tori.js';
import {
  torusTerms,
  type EvenE7Options,
  type EvenE7Expression,
  type EvenE7Term,
} from '../e7/Values.js';
import type { OddE8Field } from './odd/Green.js';
import type { EvenE8Branch } from './Domains.js';
import type { EvenE8Character, EvenE8Class } from './Catalog.js';
import { cubic, cuspidal } from './Cubic.js';
import { ambient } from './Reflection.js';
import { regular } from './Regular.js';
import { uniform } from './Uniform.js';

/** Select torus translates or request just the projection in formula (1). */
export type EvenE8Options = EvenE7Options;
/** Polynomial coefficient with a bilinear exponent in turns. */
export type EvenE8Term = EvenE7Term;
/** Exact E₈ value before specifying the field or integer torus parameters. */
export type EvenE8Expression = EvenE7Expression;
const lift = weightCharts(1, () => ambient.cartan);
function* contributions(
  row: EvenE8Character,
  column: EvenE8Class,
  projection: boolean,
): Generator<Contribution, void, void> {
  const sign = (-1) ** row.domain.centralizer.twistWord.length;
  yield* uniform(row, column, sign, projection);
  if (projection || (row.domain.record === 1 && column.domain.record === 1)) {
    return;
  }
  yield* regular(row, column, sign);
  yield* cubic(row, column, sign);
  if (row.domain.record === 1) {
    yield { coefficient: cuspidal(row.indices[0], column) };
  }
}

/**
 * Evaluate a character of E₈ at a marked Jordan class in characteristic two.
 * Terms are replayable, with parameters in character, class order.
 * Specialization verifies both open centres including the residue of q.
 * @example
 * const a=evenE8Catalog({qMod15:2});
 * const c=a.classes.filter(c=>c.domain.record===3&&c.label==='u21,3@1')[0];
 * evenE8Character(a.characters[67],c).specialize(2).toBigInt(); // -2n
 */
export function evenE8Character(
  row: EvenE8Character,
  column: EvenE8Class,
  options: EvenE8Options = {},
): EvenE8Expression {
  return paired(row, column, options, contributions);
}

/** Expand the actual lattice pairing lazily, checking each marked point on specialization. */
export function paired<F extends OddE8Field | EvenE8Branch>(
  row: EvenE8Character<F>,
  column: EvenE8Class<F>,
  options: EvenE8Options,
  compute: (
    r: EvenE8Character<F>,
    c: EvenE8Class<F>,
    project: boolean,
  ) => Generator<Contribution, void, void>,
): EvenE8Expression {
  const r = row.domain,
    c = column.domain;
  if (r.field !== c.field) {
    throw new RangeError('E₈ parameters require the same field residue');
  }
  const { characterChart = 0, classChart = 0 } = options;
  const x = lift(chartAt(r.charts, characterChart)),
    y = chartAt(c.charts, classChart);
  const project = options.projection === 'uniform';
  function* expand(): Generator<EvenE8Term, void, void> {
    const phase = pairing(x, y);
    for (const { coefficient, D, A } of compute(row, column, project)) {
      if (!coefficient.isZero) {
        yield Object.freeze({ coefficient, theta: phase(D, A) });
      }
    }
  }
  const terms = torusTerms(
    expand,
    r.record === 1 || c.record === 1 || (r.dimension === 0 && c.dimension === 0),
  );
  const evaluation = torusEvaluation(
    terms,
    (size, k, j) => {
      r.point(size, k, characterChart);
      c.point(size, j, classChart);
    },
    affineColumn,
  );
  let kind: EvenE8Expression['kind'] = 'irreducible';
  if (project) {
    kind = 'uniform-projection';
  }
  return Object.freeze({ kind, terms, characterChart, classChart, ...evaluation });
}
