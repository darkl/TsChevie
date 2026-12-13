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

/**
 * Normalize a residual core in its recorded rational-label characteristic branch.
 * A missing sign leaves a central unipotent class. Frobenius power compatibility
 * fixes all cuspidal comparison phases, including higher-defect columns.
 */
export function symplecticCoreValues(
  plus: SymplecticInvolutionBlock | undefined,
  minus: SymplecticInvolutionBlock | undefined,
  characteristic: 0 | 2 = 0,
): readonly ValuePolynomial[] {
  const rank = (plus?.rank ?? 0) + (minus?.rank ?? 0);
  if (rank === 0) {
    return Object.freeze([ONE]);
  }
  if (plus === undefined || minus === undefined) {
    const block = plus ?? minus;
    if (block === undefined) {
      throw new Error('Missing nonzero residual block');
    }
    const table = unipotentValues(new UnipotentClasses(rootdatum('sp', 2 * rank), characteristic));
    const column = table.columnNames.indexOf(block.unipotentLabel);
    if (column < 0) {
      throw new RangeError('Select an exact Sp rational label in the recorded characteristic');
    }
    return Object.freeze(table.scalar.map((row) => row[column]));
  }
  if (characteristic === 2) {
    throw new RangeError('Characteristic two has a single self-dual eigenvalue');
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
  return Object.freeze(scalar);
}
