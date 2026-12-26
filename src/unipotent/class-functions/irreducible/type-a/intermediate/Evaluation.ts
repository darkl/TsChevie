import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { equalMatrices } from '../../../../../algebra/Matrix.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { markUnitaryPrimary } from '../../../catalogs/UnitaryClassCatalog.js';
import { projectiveParameter } from '../../../catalogs/projective/ScalarStabilizer.js';
import type { GeneralLinearClassType } from '../../../DeligneLusztigTypes.js';
import { generalLinearCharacterExpression } from '../GeneralLinearCharacter.js';
import { unitaryCharacterExpression } from '../UnitaryCharacter.js';
import { intermediateTypeACharacter, type TypeACentralQuotient } from '../IntermediateTypeA.js';
import type { IntermediateTypeAExpression } from '../IntermediateTypeAExpression.js';
import { phase } from './OrbitProfiles.js';
import type {
  IntermediateTypeAClass,
  IntermediateTypeAClassFamily,
  IntermediateTypeARow,
  IntermediateTypeARowFamily,
  IntermediateTypeAValue,
  IntermediateTypeAMarks,
  IntermediateTypeARowStarts,
  IntermediateTypeAClassStarts,
} from './CatalogTypes.js';

export function character(primary: GeneralLinearClassType) {
  return { factors: primary.map((p, i) => ({ ...p, character: 'k' + (i + 1) })) };
}

function source(
  row: IntermediateTypeARowFamily,
  column: IntermediateTypeAClassFamily,
  limit?: number,
) {
  const {
    domain: { form, dimension },
  } = row;
  const label = character(row.expanded);
  const primary = column.expanded;
  if (form === 'unitary') {
    const data = markUnitaryPrimary({ primary });
    return unitaryCharacterExpression(rootdatum('u', dimension), label, data.primary, limit);
  }
  const data = projectiveParameter({ primary, scalarOrder: column.profile.order });
  return generalLinearCharacterExpression(rootdatum('gl', dimension), label, data.primary, limit);
}

/** Θ and the full-group character share the same expanded representatives. */
export function resolved(
  formula: IntermediateTypeAExpression,
  row: IntermediateTypeARow,
  column: IntermediateTypeAClass,
): Polynomial {
  const { fieldSize, exponents: character, torusWeight, scalarWeight } = row;
  if (column.fieldSize !== fieldSize) {
    throw new RangeError('Use the same field for the quotient row and class');
  }
  const {
    family: {
      domain: { step },
      expanded,
    },
    torus,
    scalar,
  } = column;
  const eigenvalues: Record<string, Rational> = {};
  for (const [i, p] of expanded.entries()) {
    eigenvalues['x' + (i + 1)] = phase(step, fieldSize, p.degree, column.exponents[i]);
  }
  return formula.polynomialValue({
    fieldSize,
    character,
    torusWeight,
    scalarWeight,
    torus,
    scalar,
    eigenvalues,
  });
}

/** Insert the automatic cyclic permutation and class mark into the §35 projector. */
export function orderedValue(
  group: TypeACentralQuotient,
  row: IntermediateTypeARowFamily,
  column: IntermediateTypeAClassFamily,
  marks: IntermediateTypeAMarks = {},
): IntermediateTypeAValue {
  const d = row.domain,
    c = column.domain;
  if (
    d !== c &&
    (d.dimension !== c.dimension ||
      d.form !== c.form ||
      d.fieldIndex !== c.fieldIndex ||
      d.kernelOrder !== c.kernelOrder ||
      !equalMatrices(d.frobenius, c.frobenius) ||
      d.kernelCoordinates.some((x, i) => x !== c.kernelCoordinates[i]))
  ) {
    throw new RangeError('Choose a class and row for the same central quotient and field branch');
  }

  const packet = intermediateTypeACharacter(source(row, column, group.maximumTerms), group);
  const formula = packet.orderedConstituent({
    order: row.profile.order,
    determinantPermutation: row.permutation,
    index: row.index,
    labelPower: column.labelPower,
    originPower: marks.originPower ?? 0,
    additiveCharacterSquareClass: marks.additiveCharacterSquareClass ?? 1,
  });

  return {
    row,
    column,
    formula,
    polynomialValue(
      fieldSize: number | bigint,
      x: IntermediateTypeARowStarts,
      y: IntermediateTypeAClassStarts,
    ): Polynomial {
      return resolved(formula, row.specialize(fieldSize, x), column.specialize(fieldSize, y));
    },
  };
}
