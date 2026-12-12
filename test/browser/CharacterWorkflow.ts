import {
  rootdatum,
  unitaryClassTypes,
  subspets,
  cyclicTorusCharacterParameters,
  LaurentPolynomial,
} from 'tschevie';
import type { CyclicTorusCharacterParameter } from 'tschevie/unipotent';

/** Follow the guide from a mixed U4 class and a rational torus to typed coefficients and theta trees. */
export function checkCharacterWorkflow(): readonly string[] {
  const group = rootdatum('u', 4);
  const catalog = unitaryClassTypes(group);
  const selected = catalog.classInfo({ primary: [{ degree: 2, partition: [1, 1] }] });
  const torus = subspets(group, [], [0]);
  const formula = catalog.expression(torus.twistWord, selected.profile);
  const character: readonly CyclicTorusCharacterParameter[] = cyclicTorusCharacterParameters(
    formula,
    ['r'],
  );
  const capacity = selected.conditions[0];
  if (
    'fieldSize' in formula ||
    torus.parent.W !== catalog.group ||
    formula.torus.parent.W !== catalog.group ||
    selected.profile.primary[0].partition.length !== 2 ||
    capacity.kind !== 'orbit-capacity' ||
    capacity.degree !== 2 ||
    capacity.required !== 1 ||
    character.length !== 1 ||
    character[0].coordinate !== 0 ||
    character[0].name !== 'r' ||
    !character[0].modulus.equals(new LaurentPolynomial([-1, 0, 0, 0, 1])) ||
    formula.terms.length !== 2 ||
    !formula.terms.every((term) => term.coefficient.equals(new LaurentPolynomial([1, 0, -1])))
  ) {
    throw new Error('Class, torus and formal character workflow');
  }
  const first = formula.terms[0].theta.argument[0];
  const second = formula.terms[1].theta.argument[0];
  if (
    first.kind !== 'eigenvalue' ||
    first.name !== 'x1' ||
    first.degree !== 2 ||
    second.kind !== 'power' ||
    second.exponent !== -1 ||
    second.value.kind !== 'frobenius' ||
    second.value.power !== 1 ||
    second.value.value.kind !== 'eigenvalue' ||
    second.value.value.name !== first.name
  ) {
    throw new Error('Typed inverse-Frobenius theta argument');
  }

  // Field sizes enter only after the symbolic class, torus, character and terms are inspected.
  if (
    selected.classExists(2) ||
    !selected.classExists(3) ||
    formula.classExists(2) ||
    !formula.classExists(3)
  ) {
    throw new Error('Class availability is independent of its formal torus sum');
  }
  return Object.freeze(['class and torus selection through typed formula inspection']);
}
