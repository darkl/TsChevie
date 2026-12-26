import {
  classicalSymbols,
  type ClassicalSymbol,
} from '../../../classical/characters/ClassicalSymbols.js';
import {
  signedFakeDegrees,
  symbolFamilyDegrees,
} from '../../../classical/characters/ClassicalCharacterData.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import type { SymplecticUnipotentCharacterRecord } from './OddTypes.js';

/**
 * Use the common C1/A1 degree identification for the internal Fourier frame.
 * The result record retains its original type-A partition, label and catalog index.
 * No field size or value table is needed for this metadata identification.
 */
export function jordanFourierSymbol(
  character: SymplecticUnipotentCharacterRecord,
  rank: number,
): ClassicalSymbol {
  if (character.parameter.kind === 'symbol') {
    return character.parameter.symbol;
  }
  if (rank !== 1) {
    throw new Error('Only the C1/A1 boundary uses partition metadata');
  }
  const symbols = classicalSymbols(rank);
  const { degrees } = symbolFamilyDegrees(symbols, signedFakeDegrees(rank));
  const matches = symbols.filter((_, i) => rationalValue(degrees[i]).equals(character.degree));
  if (matches.length !== 1) {
    throw new Error('The C1/A1 character must have a unique exact generic degree');
  }
  return matches[0];
}
