import {
  rootdatum,
  unitaryClassTypes,
  projectiveLinearClassTypes,
  projectiveUnitaryClassTypes,
  specialLinearClassTypes,
  specialUnitaryClassTypes,
  oddOrthogonalClassTypes,
  evenOrthogonalClassTypes,
  deligneLusztigExpression,
  orthogonalCharacterExpression,
  torusCharacterPresentation,
  Rational,
  CyclotomicNumber,
  subspets,
  cyclicTorusCharacterParameters,
  LaurentPolynomial,
} from 'tschevie';
import type {
  CyclicTorusCharacterParameter,
  ScalarTorusCharacterPullback,
} from 'tschevie/unipotent';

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

/** Retain SO4− orientations, the full torus Frobenius and exact primitive character values. */
export function checkEvenSOCharacterWorkflow(): readonly string[] {
  const splitInput = rootdatum('so', 4);
  const splitInfo = evenOrthogonalClassTypes(splitInput).classInfo({
    primary: [{ degree: 2, sign: 1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'even',
  });
  const split = deligneLusztigExpression(splitInput, [1], splitInfo.parameter);
  const splitCharacter = cyclicTorusCharacterParameters(split)[0];
  if (
    splitCharacter.modulus.coefficient(0) !== -1n ||
    splitCharacter.modulus.coefficient(2) !== 1n ||
    split.terms.length !== 4 ||
    torusCharacterPresentation(split).specialize(3).order !== 8n
  ) {
    throw new Error('Split even SO positive-cycle character chart');
  }
  const input = rootdatum('so-', 4);
  const catalog = evenOrthogonalClassTypes(input);
  const z = CyclotomicNumber.rootOfUnity(5);
  const trace = z.add(z.pow(-1));
  const expected = [trace.add(1), trace.mul(-1)];
  for (const [index, orientation] of (['even', 'odd'] as const).entries()) {
    const info = catalog.classInfo({
      primary: [{ degree: 2, sign: -1 }],
      plusOne: 'absent',
      minusOne: 'absent',
      orientation,
    });
    const formula = deligneLusztigExpression(input, [0], info.parameter);
    const character = cyclicTorusCharacterParameters(formula, ['r']);
    let firstKind = 'eigenvalue';
    if (orientation === 'odd') {
      firstKind = 'frobenius';
    }
    if (
      character.length !== 1 ||
      character[0].modulus.valuation !== 0 ||
      character[0].modulus.coefficients.length !== 3 ||
      character[0].modulus.coefficient(0) !== 1n ||
      character[0].modulus.coefficient(1) !== 0n ||
      character[0].modulus.coefficient(2) !== 1n ||
      formula.terms.length !== 2 ||
      formula.terms[0].theta.argument[0].kind !== firstKind ||
      !formula.terms.every((term) => term.coefficient.equals(1)) ||
      torusCharacterPresentation(formula).specialize(3).order !== 10n ||
      !formula
        .specialize({
          fieldSize: 3,
          eigenvalues: { x1: new Rational(1, 10) },
          character: [1],
        })
        .value.equals(expected[index])
    ) {
      throw new Error('Even SO outer Frobenius, oriented theta arguments and exact values');
    }
  }
  const mixed = evenOrthogonalClassTypes(splitInput, { scope: 'all' }).classInfo({
    primary: [{ degree: 1, sign: 1, partition: [2] }],
    orientation: 'even',
  });
  const ordinary = orthogonalCharacterExpression(
    splitInput,
    {
      factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
      negativePlane: { form: 'split' },
      spinorTwist: true,
    },
    mixed.parameter,
  );
  if (
    ordinary.characterCoordinates.length !== 1 ||
    ordinary.terms.length !== 2 ||
    !ordinary.terms.every(
      (t) =>
        t.coefficient.equals(1) &&
        t.orthogonalPhase?.length === 1 &&
        String(t.orthogonalPhase[0].exponent.coefficient(1)) === '1/2',
    ) ||
    !ordinary
      .specialize({ fieldSize: 7, eigenvalues: { x1: new Rational(1, 6) }, character: [1] })
      .value.equals(-1)
  ) {
    throw new Error('Ordinary SO mixed values and prescribed quadratic phases');
  }
  return Object.freeze([
    'even SO split/nonsplit character chart and oriented primitive theta',
    'ordinary SO mixed negative-plane character and spinor twist',
  ]);
}

/** Select coupled SL/SU characters symbolically and retain both rational labels on mixed classes. */
export function checkDeterminantCharacterWorkflow(): readonly string[] {
  const input = rootdatum('su', 5);
  const formula = specialUnitaryClassTypes(input).expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const presentation = torusCharacterPresentation(formula, ['r', 's', 't', 'u']);
  const relation = presentation.determinantRelation;
  const phase = formula.terms[3].theta.argument[0];
  if (
    'fieldSize' in formula ||
    formula.group !== input.W ||
    presentation.torus !== formula.torus ||
    presentation.generators.length !== 4 ||
    presentation.argumentWeights.length !== 2 ||
    relation === undefined ||
    relation.length !== 2 ||
    !relation[0].equals(new LaurentPolynomial([1, -1])) ||
    !relation[1].equals(new LaurentPolynomial([1, -1, 1])) ||
    phase.kind !== 'power' ||
    phase.exponent !== -1 ||
    phase.value.kind !== 'frobenius' ||
    phase.value.power !== 1
  ) {
    throw new Error('SU determinant relation, primitive basis and inverse Frobenius transport');
  }
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new Rational(1, 8), x2: new Rational(1, 28) },
    character: [2n, 2n],
  };
  const value = formula.specialize(options);
  const shifted = formula.specialize({ ...options, character: [0n, 9n] });
  if (
    value.value.isZero ||
    !value.value.equals(shifted.value) ||
    !value.terms.every((term, i) => term.theta.equals(shifted.terms[i].theta)) ||
    presentation.specialize(3).order !== 56n
  ) {
    throw new Error('SU determinant twist restricts to the same character');
  }

  const linear = specialLinearClassTypes(rootdatum('sl', 6), { scope: 'all' }).expression(
    [0, 2, 3, 4],
    {
      primary: [
        { degree: 1, partition: [2] },
        { degree: 2, partition: [2] },
      ],
    },
  );
  const unitary = specialUnitaryClassTypes(rootdatum('su', 6), { scope: 'all' }).expression([1], {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2, 2] },
    ],
  });
  const cases = [
    {
      formula: linear,
      fieldSize: 7,
      eigenvalues: { x1: new Rational(-1, 6), x2: new Rational(1, 48) },
      character: [0n, 6n],
      expected: CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1)),
    },
    {
      formula: unitary,
      fieldSize: 3,
      eigenvalues: { x1: new Rational(0), x2: new Rational(1, 4) },
      character: [0n, 1n],
      expected: CyclotomicNumber.rootOfUnity(4).mul(4),
    },
  ];
  for (const entry of cases) {
    const data = torusCharacterPresentation(entry.formula);
    const determinant = data.determinantRelation;
    if (determinant === undefined || determinant.length !== 2) {
      throw new Error('Mixed determinant relation');
    }
    const labels = entry.formula.specializeLabels(entry);
    const twisted = entry.formula.specializeLabels({
      ...entry,
      character: entry.character.map(
        (k, i) => k + determinant[i].evaluate(entry.fieldSize).toBigInt(),
      ),
    });
    if (
      labels.length !== 2 ||
      twisted.length !== 2 ||
      !labels.every(
        (row, i) =>
          row.label.order === 2 &&
          row.label.power === i &&
          row.value.equals(entry.expected) &&
          twisted[i].label.power === row.label.power &&
          twisted[i].label.name === row.label.name &&
          twisted[i].value.equals(row.value),
      )
    ) {
      throw new Error('Mixed SL/SU rational labels and determinant-twist invariance');
    }
  }
  return Object.freeze([
    'SL/SU symbolic determinant relations, character restriction and distinct rational labels',
  ]);
}

/** Inspect scalar-trivial PGL/PGU characters and evaluate a C2-stabilized mixed class. */
export function checkProjectiveCharacterWorkflow(): readonly string[] {
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  };
  const linear = projectiveLinearClassTypes(rootdatum('pgl', 4), { scope: 'all' }).expression(
    [0],
    profile,
  );
  const unitary = projectiveUnitaryClassTypes(rootdatum('psu', 4), { scope: 'all' }).expression(
    [1],
    profile,
  );
  const cases = [
    { formula: linear, tuple: [0, 1, -1], scalarConstant: -1n, order: 16n },
    { formula: unitary, tuple: [1, -1, 0], scalarConstant: 1n, order: 32n },
  ];
  for (const entry of cases) {
    const presentation = torusCharacterPresentation(entry.formula, ['r', 's', 't']);
    const pullback: ScalarTorusCharacterPullback | undefined = presentation.scalarPullback;
    if (
      pullback === undefined ||
      pullback.scalarModulus.valuation !== 0 ||
      pullback.scalarModulus.degree !== 1 ||
      pullback.scalarModulus.coefficient(0) !== entry.scalarConstant ||
      pullback.scalarModulus.coefficient(1) !== 1n ||
      pullback.character(entry.tuple).reduce((s, k) => s + k, 0n) !== 0n ||
      presentation.determinantRelation !== undefined ||
      entry.formula.parameter.scalarOrder !== 2 ||
      entry.formula.terms.length !== 2 ||
      !entry.formula.terms.every((term) => term.coefficient.equals(1))
    ) {
      throw new Error('Projective scalar-trivial symbolic character presentation');
    }
    const finite = presentation.specialize(3);
    const options = {
      fieldSize: 3,
      eigenvalues: { x1: new Rational(0), x2: new Rational(1, 2) },
      character: finite.argumentExponents(entry.tuple),
    };
    const value = entry.formula.specialize(options);
    const shifted = entry.formula.specialize({
      ...options,
      eigenvalues: { x1: options.eigenvalues.x2, x2: options.eigenvalues.x1 },
    });
    if (
      finite.order !== entry.order ||
      !value.value.equals(-2) ||
      !shifted.value.equals(value.value) ||
      shifted.rationalKey !== value.rationalKey
    ) {
      throw new Error('Projective scalar-stabilized mixed class counted once');
    }
  }
  return Object.freeze([
    'PGL/PGU scalar-trivial character presentations and mixed rational labels',
  ]);
}
