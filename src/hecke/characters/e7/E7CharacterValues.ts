// Native E7 traces and the sign-dual rule: MIT Chevie.jl; see the generated data.
import type { HeckeParameters } from '../../HeckeTypes.js';
import type { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { homogeneousHeckeTraces } from '../HomogeneousTraces.js';
import { e7ClassWords } from './E7ClassData.js';
import { e7TraceIndices, e7TracePolynomials } from './data/TracePolynomials.js';

const lengths = e7ClassWords.map((word) => word.length);

/** Check whether the native entry has a nonzero odd power of the normalized root. */
export function e7TraceNeedsRoot(row: number, column: number): boolean {
  return e7TracePolynomials[e7TraceIndices[row][column]][2] === 1;
}

/** Evaluate one entry before the coefficient ring contains the full splitting root. */
export function e7CharacterValue(
  row: number,
  column: number,
  roots: HeckeParameters[number],
  root?: Polynomial,
): Polynomial {
  return homogeneousHeckeTraces(
    roots,
    [lengths[column]],
    e7TracePolynomials,
    [[e7TraceIndices[row][column]]],
    root,
  )[0][0];
}

/** Homogenize native q,v traces with q=-a/b and v=r/(-b), including zero roots. */
export function e7CharacterValues(
  roots: HeckeParameters[number],
  root: Polynomial,
): HeckeCharacterValues {
  return homogeneousHeckeTraces(roots, lengths, e7TracePolynomials, e7TraceIndices, root);
}
