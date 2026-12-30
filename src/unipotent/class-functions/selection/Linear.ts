import { primaryModel } from './OrbitPoints.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import {
  linearPrimaryProfiles,
  linearOrbitCounter,
  linearProfileData,
  linearProfileName,
  generalLinearCentralizerOrder,
} from '../GeneralLinearClasses.js';
import { primaryMultiplicity } from '../catalogs/PrimaryCounting.js';
import { markUnitaryPrimary, unitaryCentralizerOrder } from '../catalogs/UnitaryPrimary.js';
import { symbolicElement } from '../symbolic/SymbolicElements.js';
import { linearCharacterDomain } from '../irreducible/type-a/LinearCharacterDomain.js';
import { generalLinearCharacterExpression } from '../irreducible/type-a/GeneralLinearCharacter.js';
import { unitaryCharacterExpression } from '../irreducible/type-a/UnitaryCharacter.js';
import { selector } from './Selection.js';
import { capacity, coordinate, eigenvalue, primary } from './Primary.js';
import { polynomial } from './Exact.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { LinearJordanPrimary } from '../irreducible/type-a/LinearCharacterTypes.js';
import type { OrdinaryGroup } from './Types.js';

export function linear(
  group: Extract<OrdinaryGroup, { kind: 'gl' | 'gu' }>,
  maximumTerms?: number,
) {
  const n = group.dimension;
  function model() {
    if (group.kind === 'gu') {
      const datum = rootdatum('u', n);
      return {
        sign: -1,
        action: 'unitary',
        datum,
        evaluate: unitaryCharacterExpression,
      } as const;
    }
    return {
      sign: 1,
      action: 'frobenius',
      datum: rootdatum('gl', n),
      evaluate: generalLinearCharacterExpression,
    } as const;
  }
  const { sign, action, datum, evaluate } = model();
  const orbitCount = linearOrbitCounter(sign);
  function* shapes() {
    for (const slots of linearPrimaryProfiles(n)) {
      const { pools, conditions } = linearProfileData(slots, orbitCount);
      yield {
        label: linearProfileName(slots),
        series: group.kind,
        domain: { kind: 'primary', action, slots } as const,
        multiplicity: polynomial(primaryMultiplicity(pools)),
        capacities: conditions.map(capacity),
      };
    }
  }
  function* rows() {
    for (const family of shapes()) {
      const factors = family.domain.slots.map((slot, i) => ({ ...slot, character: 'k' + (i + 1) }));
      const data = linearCharacterDomain(n, { factors }, sign);
      yield {
        ...family,
        native: data.character,
        degree: polynomial(data.degree),
        inputs: data.coordinates.map(coordinate),
      };
    }
  }
  function* columns() {
    for (const family of shapes()) {
      const slots = family.domain.slots;
      // The profiles already come from linearPrimaryProfiles(n). Use their
      // marking and order directly, without constructing a second class catalog.
      let native: readonly LinearJordanPrimary[];
      let centralizerOrder: LaurentPolynomial;
      if (sign === -1) {
        const profile = { primary: slots };
        native = markUnitaryPrimary(profile).primary;
        centralizerOrder = unitaryCentralizerOrder(profile);
      } else {
        centralizerOrder = generalLinearCentralizerOrder(slots);
        native = slots.map((slot, i) => ({
          ...slot,
          element: symbolicElement('x' + (i + 1), { fieldDegree: slot.degree }),
        }));
      }
      yield {
        ...family,
        native,
        centralizerOrder: polynomial(centralizerOrder),
        inputs: native.map((p) => eigenvalue(p.element)),
      };
    }
  }
  return selector(
    group,
    rows,
    columns,
    (row, column) => primary(evaluate(datum, row, column, maximumTerms)),
    undefined,
    primaryModel,
  );
}
