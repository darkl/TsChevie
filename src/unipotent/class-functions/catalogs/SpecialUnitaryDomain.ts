import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { unitaryOrderProduct } from '../../type-a/TypeAProducts.js';
import { specialUnitaryClassDomain } from '../GeneralLinearClassFrame.js';
import type { DeterminantForm, SpectrumSpecialization } from './DeterminantOneDomain.js';
import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import { specialUnitarySpectrum } from '../symbolic/signed-cycles/UnitaryCycles.js';
import {
  markUnitaryPrimary,
  unitaryCentralizerOrder,
  type UnitaryJordanParameter,
} from './UnitaryClassCatalog.js';

/** Marked unitary spectrum with one determinant relation on all its orbits. */
export interface SpecialUnitaryParameter {
  readonly kind: 'special-unitary';
  /** One variable per orbit, in canonical profile order with the U_n field and norm constraints. */
  readonly primary: UnitaryJordanParameter['primary'];
  /** Product of all eigenvalues, including the inverse Frobenius phases. */
  readonly determinant: EigenvalueExpression;
  /** Exact periods, disjointness and the equality determinant = 1. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Field size and orbit representatives as exact phases in Q/Z. */
export type SpecialUnitarySpecialization = SpectrumSpecialization;

/** Negative q-power orbits and the determinant onto the norm-one scalars. */
export function specialUnitaryForm(
  input: RootDatumCoset,
): DeterminantForm<SpecialUnitaryParameter> {
  return {
    ...specialUnitaryClassDomain(input),
    sign: -1,
    orderProduct: unitaryOrderProduct,
    centralizer: unitaryCentralizerOrder,
    mark: (profile) => specialUnitarySpectrum(markUnitaryPrimary(profile).primary),
  };
}
