import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import { UnipotentClasses } from '../../../green/UnipotentClasses.js';
import {
  classicalFourier,
  classicalSymbols,
} from '../../../classical/characters/ClassicalSymbols.js';
import { symplecticBlockClass } from '../../symbolic/symplectic/SymplecticBlockClasses.js';
import type { SymplecticSelfDualBlock } from '../../symbolic/ConstrainedExpressionTypes.js';
import { localizedExchangedAlmost } from './ExchangedTraces.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { involutionBlock } from '../SymplecticInvolution.js';
import { localizedInvolutionAlmost } from './LocalTraces.js';

/**
 * Normalize a residual core in its recorded rational-label characteristic branch.
 * One fixed eigenvalue leaves a central unipotent class. Two geometric
 * eigenvalues use either the split trace product or the single return trace.
 */
export function symplecticCoreValues(
  rank: number,
  blocks: readonly SymplecticSelfDualBlock[],
  characteristic: 0 | 2,
  cycles: readonly (readonly RelativeSignedCycle[])[] = [],
): readonly ValuePolynomial[] {
  if (rank === 0) {
    return Object.freeze([ONE]);
  }

  const [first, second] = blocks;
  const exchanged = first.element.field.degree === 2;
  if (!exchanged && second === undefined) {
    const table = unipotentValues(new UnipotentClasses(rootdatum('sp', 2 * rank), characteristic));
    const column = table.columnNames.findIndex((label) => label === first.unipotentClass?.label);
    if (column < 0) {
      throw new RangeError('Select an exact Sp rational label in the recorded characteristic');
    }
    return Object.freeze(table.scalar.map((row) => row[column]));
  }
  if (characteristic === 2) {
    throw new RangeError('Characteristic two has a single self-dual eigenvalue');
  }

  const symbols = classicalSymbols(rank);
  let almost: readonly ValuePolynomial[];
  if (exchanged) {
    const choice = symplecticBlockClass(first.rank, 2, 0, first.unipotentClass);
    const [geometric, component] = choice.provider.rationalClasses[choice.column];
    almost = symbols.map((symbol) =>
      localizedExchangedAlmost(symbol, first.rank, { geometric, component }, cycles[0]),
    );
  } else {
    const [left, right] = blocks.map((block) => {
      if (block.unipotentClass === undefined) {
        throw new Error('A normalized self-dual factor must retain its rational unipotent label');
      }
      return involutionBlock({ rank: block.rank, unipotentLabel: block.unipotentClass.label });
    });
    almost = symbols.map((symbol) =>
      localizedInvolutionAlmost(symbol, left, right, cycles[0], cycles[1]),
    );
  }
  const scalar = classicalFourier(symbols).map((row) =>
    polynomialCombination(row.map((coefficient, i) => [almost[i], coefficient] as const)),
  );
  return Object.freeze(scalar);
}
