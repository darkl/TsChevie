import type { Contribution } from '../../e7/Tori.js';
import { cubic, cuspidal } from '../Cubic.js';
import { uniform } from '../Uniform.js';
import { paired, type EvenE8Expression, type EvenE8Options, type EvenE8Term } from '../Values.js';
import type { OddE8Character, OddE8Class } from './Catalog.js';
import { quadratic } from './Quadratic.js';
import { quartic } from './Quartic.js';
import { exceptional } from './Cuspidal.js';

/** Torus chart selection and optional uniform projection. */
export type OddE8Options = EvenE8Options;
/** Symbolic ordinary value with replayable paired torus phases. */
export type OddE8Expression = EvenE8Expression;
/** One exact coefficient and its phase in turns. */
export type OddE8Term = EvenE8Term;

function* compute(
  r: OddE8Character,
  c: OddE8Class,
  projection: boolean,
): Generator<Contribution, void, void> {
  const sign = (-1) ** r.domain.centralizer.twistWord.length;
  yield* uniform(r, c, sign, projection);
  if (projection || (r.domain.record === 1 && c.domain.record === 1)) {
    return;
  }
  yield* quadratic(r, c, sign);
  yield* quartic(r, c, sign);
  yield* cubic(r, c, sign);
  if (r.domain.record === 1) {
    yield { coefficient: cuspidal(r.indices[0], c) };
    yield { coefficient: exceptional(r.indices[0], c) };
  }
}

/** Evaluate an ordinary E₈ character in characteristic three or five on a marked class. */
export function oddE8Character(
  r: OddE8Character,
  c: OddE8Class,
  options: OddE8Options = {},
): OddE8Expression {
  return paired(r, c, options, compute);
}
