import { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { familySymbolicOrdinaryGreenRow } from '../../../../green/ClassProviders.js';
import { greenTable, unipotentClasses } from '../../../../green/ValueTables.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { integralTypeAPolynomial } from '../../../../type-a/TypeAFactorization.js';
import type { TrialityInvolutionClass } from './TrialityInvolutionClass.js';

const rankOne = unipotentClasses(rootdatum('pgl', 2), 0);

/** Ordinary isogeny-invariant Green factor; coupled rational marks remain separate even when values agree. */
export function trialityInvolutionGreen(
  parameter: TrialityInvolutionClass,
  word: readonly number[],
): { readonly row: number; readonly coefficient: LaurentPolynomial } {
  const table = greenTable(rankOne);
  let coefficient = LaurentPolynomial.of(1),
    row = 0;
  if (word.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= 4)) {
    throw new RangeError('An involution Green word uses the actual four-A1 roots');
  }
  for (const factor of parameter.factors) {
    const parity = word.reduce((sum, i) => sum + Number(factor.rootIndices.includes(i)), 0) % 2;
    let rankOneWord: readonly number[] = [];
    if (parity !== 0) {
      rankOneWord = [0];
    }
    const r = familySymbolicOrdinaryGreenRow(rankOne, rankOneWord);
    let label = '11';
    if (factor.partition.length === 1) {
      label = '2';
    }
    const column = table.columnNames.indexOf(label);
    if (column < 0) {
      throw new Error('Missing native rank-one Green column');
    }
    coefficient = coefficient.mul(
      integralLeviPolynomialPower(
        integralTypeAPolynomial(table.scalar[r][column]),
        factor.extensionDegree,
      ),
    );
    row = 2 * row + parity;
  }
  return Object.freeze({ row, coefficient });
}
