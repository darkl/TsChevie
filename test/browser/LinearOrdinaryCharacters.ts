import {
  determinantOneJordanClass,
  generalLinearCharacterExpression,
  unitaryCharacterExpression,
  projectiveUnitaryCharacterExpression,
  projectiveUnitaryClassTypes,
  specialUnitaryCharacterExpression,
  symbolicConstant,
  specialLinearCharacterExpression,
  Rational,
  RationalLaurentPolynomial,
  CyclotomicNumber,
  q,
  rootdatum,
  symbolicElement,
} from 'tschevie';

/** Exercise actual type-A rows and unchanged determinant fibres through the installed ESM API. */
export function checkLinearOrdinaryCharacters(): readonly string[] {
  const x = symbolicElement('x', { fieldDegree: 1 }),
    y = symbolicElement('y', { fieldDegree: 1 });
  const formula = generalLinearCharacterExpression(
    rootdatum('gl', 3),
    {
      factors: [
        { degree: 1, partition: [1, 1], character: 'eta' },
        { degree: 1, partition: [1], character: 'xi' },
      ],
    },
    [
      { degree: 1, partition: [1, 1], element: x },
      { degree: 1, partition: [1], element: y },
    ],
  );
  if (
    formula.terms.length !== 2 ||
    !formula.terms[0].coefficient.equals(q) ||
    !formula.terms[1].coefficient.equals(q.add(1)) ||
    formula.terms[0].theta.argument[0].kind !== 'power' ||
    formula.terms[1].theta.argument[0].kind !== 'product'
  ) {
    throw new Error('GL ordinary mixed coefficients and formal character arguments');
  }
  const G = rootdatum('sl', 4),
    b = symbolicElement('b', { fieldDegree: 2 });
  for (const power of [0, 1]) {
    const selected = determinantOneJordanClass(
      G,
      { kind: 'special-linear', primary: [{ degree: 2, partition: [2], element: b }] },
      power,
    );
    const f = specialLinearCharacterExpression(
      G,
      { factors: [{ degree: 1, partition: [3, 1], character: 'eta' }], descent: 'psl' },
      selected,
    );
    const value = f.specialize({
      fieldSize: 3,
      character: [0],
      eigenvalues: { b: new Rational(1, 4) },
    });
    if (
      f.terms.length !== 1 ||
      !f.terms[0].coefficient.equals(-1) ||
      value.label.power !== power ||
      value.projectiveLabel.power !== power ||
      !value.value.equals(-1)
    ) {
      throw new Error('Individual extendible PSL ordinary value and two determinant labels');
    }
  }
  const H = rootdatum('sl', 4);
  const marked = determinantOneJordanClass(H, {
    kind: 'special-linear',
    primary: [{ degree: 2, partition: [2], element: b }],
  });
  const split = specialLinearCharacterExpression(
    H,
    {
      factors: [{ degree: 2, partition: [2], character: 'theta' }],
      descent: 'psl',
    },
    marked,
  ).orderedConstituent({
    order: 2,
    index: 0,
    determinantPermutation: [1, 0],
    originPower: 1,
  });
  const component = split.components[1];
  if (
    !split.degree.evaluate(3).equals(26) ||
    component.source.parameter[0].partition.join(',') !== '1' ||
    component.source.characterCoordinates[0].degree !== 1 ||
    component.coordinates[0].shift.toString() !== '1/2' ||
    !component.coefficient.equals(new RationalLaurentPolynomial(1, 2)) ||
    split
      .specialize({ fieldSize: 3, character: [2], eigenvalues: { b: new Rational(1, 4) } })
      .value.toString() !== '0'
  ) {
    throw new Error('Ordered PSL compressed GL trace and companion origin');
  }
  const S = rootdatum('sl', 2);
  const f = specialLinearCharacterExpression(
    S,
    {
      factors: [{ degree: 2, partition: [1], character: 'theta' }],
      descent: 'psl',
    },
    determinantOneJordanClass(S, {
      kind: 'special-linear',
      primary: [{ degree: 1, partition: [2], element: symbolicElement('s', { fieldDegree: 1 }) }],
    }),
  ).orderedConstituent({
    order: 2,
    index: 0,
    determinantPermutation: [1, 0],
    originPower: 0,
  });
  const value = f.specialize({ fieldSize: 3, character: [2], eigenvalues: { s: 0 } });
  if (
    !value.value.equals(CyclotomicNumber.rootOfUnity(3)) ||
    f.terms[1].gauss?.order !== 2 ||
    f.whittakerIntervals.join(',') !== '2'
  ) {
    throw new Error('Ordered SL2 Whittaker phase and typed Gauss factor');
  }
  const ux = symbolicElement('ux', { fieldDegree: 2, norm: symbolicConstant(1) });
  const uy = symbolicElement('uy', { fieldDegree: 2, norm: symbolicConstant(1) });
  const unitary = unitaryCharacterExpression(
    rootdatum('u', 3),
    {
      factors: [
        { degree: 1, partition: [2], character: 'eta' },
        { degree: 1, partition: [1], character: 'xi' },
      ],
    },
    [
      { degree: 1, partition: [2], element: ux },
      { degree: 1, partition: [1], element: uy },
    ],
  );
  const PG = rootdatum('psu', 2);
  const projective = projectiveUnitaryCharacterExpression(
    PG,
    {
      factors: [{ degree: 1, partition: [2], character: 'eta' }],
    },
    projectiveUnitaryClassTypes(PG).classInfo({
      primary: [{ degree: 2, partition: [1] }],
      scalarOrder: 2,
    }).parameter,
  );
  if (
    unitary.terms.length !== 2 ||
    !unitary.terms.every((t) => t.coefficient.equals(1)) ||
    !unitary.characterCoordinates.every((c) => c.modulus.equals(q.add(1))) ||
    !projective
      .specialize({ fieldSize: 3, character: [2], eigenvalues: { x1: new Rational(1, 8) } })
      .value.equals(-1)
  ) {
    throw new Error('Ordinary GU mixed coefficients and nontrivial PGU norm-one descent');
  }
  const cubicGroup = rootdatum('su', 3);
  const cubic = specialUnitaryCharacterExpression(
    cubicGroup,
    {
      factors: ['alpha', 'beta', 'gamma'].map((character) => ({
        degree: 1,
        partition: [1],
        character,
      })),
      descent: 'psu',
    },
    determinantOneJordanClass(
      cubicGroup,
      {
        kind: 'special-unitary',
        primary: [{ degree: 1, partition: [3], element: ux }],
      },
      1,
    ),
  ).orderedConstituent({
    order: 3,
    index: 1,
    determinantPermutation: [1, 2, 0],
    originPower: 0,
  });
  const cubicValue = cubic.specialize({
    fieldSize: 5,
    character: [0, 2, 4],
    eigenvalues: { ux: 0 },
  });
  if (
    !cubic.components[1].coefficient.equals(new RationalLaurentPolynomial(q.mul(2), 3)) ||
    !cubicValue.value.equals(3) ||
    cubicValue.projectiveLabel.power !== 1
  ) {
    throw new Error('Ordered PSU3 cubic trace, symbolic coefficient and determinant phase');
  }
  const pairGroup = rootdatum('su', 2);
  const pair = specialUnitaryCharacterExpression(
    pairGroup,
    {
      factors: [{ degree: 2, partition: [1], character: 'eta' }],
    },
    determinantOneJordanClass(pairGroup, {
      kind: 'special-unitary',
      primary: [{ degree: 1, partition: [2], element: ux }],
    }),
  ).orderedConstituent({
    order: 2,
    index: 0,
    determinantPermutation: [1, 0],
    originPower: 0,
  });
  if (
    !pair
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { ux: 0 } })
      .value.equals(CyclotomicNumber.rootOfUnity(3).pow(2).add(1)) ||
    pair.components[1].regularScalar?.quadraticGauss !== true
  ) {
    throw new Error('Ordered SU2 dual Gelfand-Graev phase and exact Gauss factor');
  }
  const SU = rootdatum('su', 4);
  for (const power of [0, 1]) {
    const selected = determinantOneJordanClass(
      SU,
      {
        kind: 'special-unitary',
        primary: [{ degree: 2, partition: [2], element: b }],
      },
      power,
    );
    const value = specialUnitaryCharacterExpression(
      SU,
      {
        factors: [{ degree: 1, partition: [3, 1], character: 'eta' }],
        descent: 'psu',
      },
      selected,
    ).specialize({ fieldSize: 5, character: [1], eigenvalues: { b: new Rational(1, 8) } });
    if (value.label.power !== power || value.projectiveLabel.power !== power) {
      throw new Error('Ordinary PSU descent and two relative rational labels');
    }
  }
  return [
    'Ordinary GU, norm-one PGU and ordered SU/PSU constituents',
    'Ordered PSL compressed trace, companion origin and exact Gauss phase',
    'GL ordinary mixed coefficient and character monomials',
    'PSL ordinary descent and determinant fibre labels',
  ];
}
