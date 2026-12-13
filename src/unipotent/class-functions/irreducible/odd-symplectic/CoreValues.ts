import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import { UnipotentClasses } from '../../../green/UnipotentClasses.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { classicalFourier } from '../../../classical/characters/ClassicalSymbols.js';
import type { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { involutionBlock } from '../SymplecticInvolution.js';
import type { SymplecticInvolutionBlock } from '../UnipotentCharacterValueTypes.js';
import { localizedInvolutionAlmost } from './LocalTraces.js';

/** Complete residual row vector and its sufficient field-size hypothesis. */
export interface SymplecticCoreValues {
  readonly scalar: readonly ValuePolynomial[];
  readonly bound: number;
}

/** Normalize a complete residual core; a missing sign leaves a central unipotent class. */
export function symplecticCoreValues(
  plus: SymplecticInvolutionBlock | undefined,
  minus: SymplecticInvolutionBlock | undefined,
): SymplecticCoreValues {
  const rank = (plus?.rank ?? 0) + (minus?.rank ?? 0);
  if (rank === 0) {
    return Object.freeze({ scalar: Object.freeze([ONE]), bound: 0 });
  }
  if (plus === undefined || minus === undefined) {
    const block = plus ?? minus;
    if (block === undefined) {
      throw new Error('Missing nonzero residual block');
    }
    const table = unipotentValues(new UnipotentClasses(rootdatum('sp', 2 * rank), 0));
    const column = table.columnNames.indexOf(block.unipotentLabel);
    if (column < 0) {
      throw new RangeError('Select an exact odd-characteristic Sp rational label');
    }
    return Object.freeze({
      scalar: Object.freeze(table.scalar.map((row) => row[column])),
      bound: 0,
    });
  }
  const left = involutionBlock(plus),
    right = involutionBlock(minus);
  const symbols = unipotentCharacters(rootdatum('sp', 2 * rank)).characters.map(
    (character): ClassicalSymbol => {
      if (character.parameter.kind !== 'symbol') {
        throw new Error('A symplectic row requires its symbol');
      }
      return character.parameter.symbol;
    },
  );
  const almost = symbols.map((symbol) => localizedInvolutionAlmost(symbol, left, right));
  const scalar = classicalFourier(symbols).map((row) =>
    polynomialCombination(row.map((coefficient, i) => [almost[i], coefficient] as const)),
  );
  // Torus columns and the defect-three series have an all-odd-q normalization.
  // The latter transports the known Sp4 seed through connected-center induction.
  // A vanished higher column needs no comparison scalar; retain the large-field
  // condition exactly when a higher cuspidal normalization can affect the value.
  let bound = 0;
  if (almost.some((value, i) => symbols[i].defect > 3 && !value.isZero)) {
    bound = 2 * rank;
  }
  return Object.freeze({ scalar: Object.freeze(scalar), bound });
}
