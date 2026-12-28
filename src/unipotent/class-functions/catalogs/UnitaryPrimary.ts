import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { linearCentralizerOrder, unitaryReturnSign } from '../GeneralLinearClasses.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { symbolicCycleElement } from '../symbolic/signed-cycles/SignedCycleData.js';
import type { UnitaryClassProfile, UnitaryJordanParameter } from './UnitaryClassCatalog.js';

/** Assign formal orbit representatives and their unitary field constraints in profile order. */
export function markUnitaryPrimary(profile: UnitaryClassProfile): UnitaryJordanParameter {
  const one = symbolicConstant(1);
  const primary = profile.primary.map((block, index) =>
    Object.freeze({
      ...block,
      element: symbolicCycleElement(
        'x' + (index + 1),
        block.degree,
        unitaryReturnSign(block.degree),
        one,
      ),
    }),
  );
  return Object.freeze({ kind: 'unitary', primary: Object.freeze(primary) });
}

/** Product of the linear and unitary centralizer factors in the full group. */
export function unitaryCentralizerOrder(profile: UnitaryClassProfile): LaurentPolynomial {
  let order = ONE;
  for (const block of profile.primary) {
    order = order.mul(linearCentralizerOrder(block, unitaryReturnSign(block.degree)));
  }
  return order;
}
