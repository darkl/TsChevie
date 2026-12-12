import {
  rootdatum,
  unitaryClassTypes,
  oddOrthogonalClassTypes,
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

/** Inspect SO7 mixed-class character residues and reciprocal arguments through the packed public API. */
export function checkOddSOCharacterWorkflow(): readonly string[] {
  const formula = oddOrthogonalClassTypes(rootdatum('so', 7), { scope: 'all' }).expression(
    [1, 0, 1, 2, 1, 0, 1, 2],
    {
      primary: [{ degree: 1, sign: -1, partition: [2] }],
      plusOne: { rank: 1, unipotentLabel: '11' },
    },
  );
  const character = cyclicTorusCharacterParameters(formula, ['r', 's', 't']);
  const inverse = formula.terms[1].theta.argument[2];
  if (
    character.length !== 3 ||
    character[0].modulus.coefficient(0) !== -1n ||
    character[1].modulus.coefficient(0) !== 1n ||
    character[2].modulus.coefficient(0) !== 1n ||
    !character.every(
      (parameter, index) =>
        parameter.coordinate === index && parameter.modulus.coefficient(1) === 1n,
    ) ||
    formula.terms.length !== 4 ||
    !formula.terms.every((term) => term.coefficient.equals(new LaurentPolynomial([1, 1]))) ||
    inverse.kind !== 'power' ||
    inverse.exponent !== -1 ||
    inverse.value.kind !== 'eigenvalue'
  ) {
    throw new Error('Odd SO mixed character moduli and typed inversion');
  }
  return Object.freeze(['odd SO mixed torus character parameters and reciprocal arguments']);
}
