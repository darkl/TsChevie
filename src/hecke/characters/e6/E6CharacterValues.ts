// Ordered-root evaluation of the attributed E6 trace polynomials.
import type { HeckeParameters } from '../../HeckeTypes.js';
import type { HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { homogeneousHeckeTraces } from '../HomogeneousTraces.js';
import { e6ClassWords } from './E6CharacterData.js';
import { e6TraceIndices, e6TracePolynomials } from './E6TracePolynomials.js';

const lengths = e6ClassWords.map((word) => word.length);

/** Homogenize every native E6 polynomial to (-b)^l P(-a/b), including zero roots. */
export function e6CharacterValues(roots: HeckeParameters[number]): HeckeCharacterValues {
  return homogeneousHeckeTraces(roots, lengths, e6TracePolynomials, e6TraceIndices);
}
