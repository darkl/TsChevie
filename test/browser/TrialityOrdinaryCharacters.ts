import {
  CyclotomicNumber,
  Rational,
  RationalLaurentPolynomial,
  trialityInvolutionClasses,
  trialityInvolutionUnipotentValue,
  trialityJordanUnipotentValue,
  trialityInvolutionCharacterExpression,
  unipotentClasses,
  trialitySplitA1CharacterExpression,
  trialityNonsplitA1CharacterExpression,
  trialitySplitA2CharacterExpression,
  trialityUnitaryA2CharacterExpression,
  Coxeter,
  longestperm,
  q,
  rootdatum,
  symbolicElement,
  subspets,
  symbolicConstant,
  symbolicFrobenius,
  type SymbolicElement,
  trialityJordanClass,
  trialityRegularTorusCharacterExpression,
  twistings,
  trialityToralCharacterExpression,
} from 'tschevie';
import { checkTrialityCubicCenterCharacters } from './TrialityCubicCenterCharacters.ts';
import { checkTrialityCubicToralCharacters } from './TrialityCubicToralCharacters.ts';

/** Exercise the root-lattice triality toral family through a fresh browser package. */
export function checkTrialityOrdinaryCharacters(): readonly string[] {
  const G = rootdatum('3D4sc');
  const z = symbolicElement('z', { fieldDegree: 12 });
  const f = trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'phi12',
      element: z,
    },
  );
  const root = CyclotomicNumber.rootOfUnity(13);
  const expected = [1, 5, 8, 12].reduce((sum, h) => sum.add(root.pow(h)), CyclotomicNumber.of(0));
  if (
    f.group !== G.W ||
    f.coset !== G ||
    f.torus.parent !== G ||
    f.normalizerActions.length !== 4 ||
    !f.characterCoordinates[0].modulus.equals(q.pow(4).sub(q.pow(2)).add(1)) ||
    !f.degree.equals(q.pow(6).sub(1).pow(2)) ||
    f.terms.length !== 4 ||
    !f.terms.every((term) => term.coefficient.equals(1) && term.theta.argument.length === 1) ||
    !f
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new Rational(1, 13) } })
      .value.equals(expected)
  ) {
    throw new Error('Packed triality Phi12 character, formal periods or marked pairing failed');
  }
  const regularParameter = {
    kind: 'regular-semisimple' as const,
    torus: f.torus,
    coordinates: f.torusPoint(z),
  };
  const regularRow = trialityJordanUnipotentValue(G, 'phi2,1', regularParameter);
  let unavailable = false;
  try {
    regularRow.specialize({ fieldSize: 2, eigenvalues: { z: 0 } });
  } catch {
    unavailable = true;
  }
  if (
    regularRow.publishedClass.join(',') !== '14,0' ||
    regularRow.parameter.torus !== f.torus ||
    !regularRow.value.equals(-1) ||
    !regularRow.nonuniformValue.isZero ||
    regularRow.specialize({ fieldSize: 2, eigenvalues: { z: new Rational(1, 13) } }) !== -1n ||
    !unavailable
  ) {
    throw new Error('Packed regular triality unipotent row lost its class guard or coefficient');
  }
  for (const [j, [label, sign]] of (
    [
      ['62(11)', 1],
      ['62(2)', -1],
    ] as const
  ).entries()) {
    const native = trialityJordanUnipotentValue(G, 'phi2,1', {
      kind: 'unipotent',
      label,
      characteristic: 2,
    });
    if (
      native.publishedClass.join(',') !== '1,' + (j + 6) ||
      !native.nonuniformAlmostCharacter.equals(q.pow(2).mul(sign)) ||
      !native.uniformValue.isZero ||
      !native.value.equals(new RationalLaurentPolynomial(q.pow(2).mul(sign), 2)) ||
      native.specialize({ fieldSize: 2, eigenvalues: {} }) !== 2n * BigInt(sign)
    ) {
      throw new Error('Packed native triality unipotent row lost the ordered u6/u7 phases');
    }
  }
  for (const [label, sign] of [
    ['3311(11)', -1],
    ['3311(2)', 1],
  ] as const) {
    const u = trialityToralCharacterExpression(
      G,
      { family: 'phi12', name: 'theta' },
      {
        kind: 'unipotent',
        characteristic: 2,
        label,
      },
    );
    if (
      u.parameter.kind !== 'unipotent' ||
      u.parameter.label !== label ||
      u.terms.length !== 1 ||
      !u.terms[0].coefficient.equals(q.pow(3).mul(sign).add(1))
    ) {
      throw new Error('Packed triality toral row lost its ordered rational unipotent labels');
    }
  }
  const adjoint = rootdatum('3D4');
  const a = symbolicElement('a', { fieldDegree: 3 });
  const cl = trialityJordanClass(adjoint, {
    torus: subspets(adjoint, []),
    coordinates: [a, symbolicFrobenius(a, 2), symbolicConstant(1), symbolicFrobenius(a)],
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const source = twistings(adjoint, []).find(
    (T) => T.order === 3 && T.F.reduce((sum, row, i) => sum + row[i], 0) === -2,
  );
  if (source === undefined) throw new Error('Missing packed Phi3-squared torus');
  const mixed = trialityRegularTorusCharacterExpression(
    adjoint,
    { torus: source, name: 'theta' },
    cl,
  );
  const miss = trialityToralCharacterExpression(adjoint, { family: 'phi12', name: 'theta' }, cl);
  if (
    mixed.terms.length !== 8 ||
    !mixed.terms.every((t) => t.coefficient.equals(q.neg().add(1))) ||
    miss.terms.length !== 0 ||
    !mixed
      .specialize({
        fieldSize: 2,
        character: [0, -2, 0, 0],
        eigenvalues: { a: new Rational(1, 7) },
      })
      .value.equals(-1) ||
    !miss
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { a: new Rational(1, 7) } })
      .value.equals(0)
  ) {
    throw new Error('Packed triality marked mixed class, Green weights or torus miss failed');
  }
  const involutions = trialityInvolutionClasses(adjoint);
  const plus = involutions.find((c) => c.normalizedSquareProduct === 1);
  const minus = involutions.find((c) => c.normalizedSquareProduct === -1);
  if (plus === undefined || minus === undefined) {
    throw new Error('Missing the two pinned rational involution marks');
  }
  const left = trialityInvolutionUnipotentValue(adjoint, '^3D4[1]', plus);
  const right = trialityInvolutionUnipotentValue(adjoint, '^3D4[1]', minus);
  if (
    involutions.length !== 5 ||
    plus.centralizer.W.components.length !== 4 ||
    !left.uniformValue.equals(right.uniformValue) ||
    left.value.equals(right.value) ||
    !left.value.equals(new RationalLaurentPolynomial(q.pow(2).add(1).neg(), 2)) ||
    !right.value.equals(new RationalLaurentPolynomial(q.pow(2).sub(1), 2)) ||
    left.specialize(3) !== -5n ||
    right.specialize(3) !== 4n
  ) {
    throw new Error('Packed triality involution Fourier complement or rational ordering failed');
  }
  const trivial = trialitySplitA1CharacterExpression(
    adjoint,
    { name: 'theta', unipotent: 'trivial' },
    plus,
  );
  const steinberg = trialitySplitA1CharacterExpression(
    adjoint,
    { name: 'theta', unipotent: 'steinberg' },
    plus,
  );
  if (
    trivial.publishedCharacter[0] !== 3 ||
    trivial.publishedCharacter[1] !== 0 ||
    steinberg.publishedCharacter[1] !== 1 ||
    trivial.terms.length !== 2 ||
    steinberg.terms.length !== 1 ||
    !trivial.terms.every((t) => t.coefficient.equals(1)) ||
    !trivial.characterCoordinates[0].modulus.equals(q.sub(1)) ||
    trivial.characterConditions[0].kind !== 'not-self-inverse' ||
    !trivial.specialize({ fieldSize: 5, character: [1], eigenvalues: {} }).value.equals(0) ||
    !steinberg.specialize({ fieldSize: 5, character: [1], eigenvalues: {} }).value.equals(-1)
  ) {
    throw new Error(
      'Packed triality positive-rank series, ordered rows or character domain failed',
    );
  }
  const fixedSteinberg = trialityInvolutionCharacterExpression(
    adjoint,
    { overQ: 'steinberg', overQ3: 'trivial' },
    involutions[1],
  );
  const cycledSteinberg = trialityInvolutionCharacterExpression(
    adjoint,
    { overQ: 'trivial', overQ3: 'steinberg' },
    involutions[1],
  );
  if (
    fixedSteinberg.publishedCharacter[1] !== 1 ||
    cycledSteinberg.publishedCharacter[1] !== 2 ||
    !fixedSteinberg.degree.equals(q.pow(8).add(q.pow(4)).add(1).shift(1)) ||
    !cycledSteinberg.degree.equals(q.pow(8).add(q.pow(4)).add(1).shift(3)) ||
    fixedSteinberg.combination.length !== 4 ||
    !fixedSteinberg.terms.every((t) => t.twiceCharacterWeight.length === t.theta.argument.length) ||
    !fixedSteinberg.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(-1) ||
    !cycledSteinberg.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(26)
  ) {
    throw new Error(
      'Packed triality dual involution series lost its ordered return fields or quadratic pairing',
    );
  }
  const native = unipotentClasses(G, 0);
  for (const [label, sign, value] of [
    ['3311(11)', 1, 39],
    ['3311(2)', -1, 21],
  ] as const) {
    if (!native.rationalClassNames.includes(label))
      throw new Error('Missing native triality label');
    const character = trialityInvolutionCharacterExpression(
      G,
      { overQ: 'steinberg', overQ3: 'trivial' },
      {
        kind: 'unipotent',
        characteristic: native.characteristic,
        label,
      },
    );
    const coefficient = character.terms
      .reduce(
        (sum, t) => sum.add(t.coefficient.numerator.mul(4n / t.coefficient.denominator)),
        q.mul(0),
      )
      .divExact(4);
    if (
      character.parameter.label !== label ||
      !coefficient.equals(q.pow(3).add(q.pow(2).mul(sign)).add(q)) ||
      !character.terms.every((t) =>
        t.theta.argument.every((x) => x.kind === 'constant' && x.value === 1),
      ) ||
      !character.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(value)
    )
      throw new Error('Packed native triality s2 input lost its ordered unipotent polynomial');
    const split = trialitySplitA1CharacterExpression(
      G,
      { name: 'theta', unipotent: 'trivial' },
      character.parameter,
    );
    if (
      split.parameter.label !== label ||
      split.terms.length !== 1 ||
      !split.terms[0].coefficient.equals(q.pow(3).add(q.pow(2).mul(sign)).add(q).add(1))
    )
      throw new Error('Packed split-center triality row lost the rational 3311 mark');
  }
  const cubic = symbolicElement('cubic', { fieldDegree: 3 });
  const baseField = symbolicElement('base', { fieldDegree: 1 });
  const regular = trialityInvolutionCharacterExpression(
    G,
    { overQ: 'trivial', overQ3: 'trivial' },
    {
      kind: 'regular-semisimple',
      torus: subspets(G, []),
      coordinates: [cubic, symbolicFrobenius(cubic, 2), baseField, symbolicFrobenius(cubic)],
    },
  );
  const splitRegular = trialitySplitA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'steinberg' },
    regular.parameter,
  );
  if (
    splitRegular.parameter.torus !== regular.parameter.torus ||
    splitRegular.contributions.length !== 12 ||
    splitRegular.terms.length !== 6 ||
    !splitRegular
      .specialize({
        fieldSize: 5,
        character: [1],
        eigenvalues: { cubic: new Rational(1, 124), base: new Rational(1, 2) },
      })
      .value.equals(-2)
  )
    throw new Error('Packed split-center triality evaluation lost the regular torus pairing');
  const empty = trialityInvolutionCharacterExpression(
    G,
    { overQ: 'trivial', overQ3: 'trivial' },
    {
      kind: 'regular-semisimple',
      torus: f.torus,
      coordinates: f.torusPoint(z),
    },
  );
  let evenRowRejected = false;
  try {
    empty.specialize({ fieldSize: 2, eigenvalues: { z: new Rational(1, 13) } });
  } catch (error: unknown) {
    evenRowRejected = error instanceof RangeError && /odd characteristic/.test(error.message);
  }
  if (
    regular.contributions.length !== 12 ||
    !regular.terms.every((t) => t.coefficient.equals(new RationalLaurentPolynomial(1, 4))) ||
    !regular
      .specialize({
        fieldSize: 5,
        eigenvalues: { cubic: new Rational(1, 124), base: new Rational(1, 2) },
      })
      .value.equals(-1) ||
    empty.terms.length !== 0 ||
    !empty.specialize({ fieldSize: 3, eigenvalues: { z: new Rational(1, 73) } }).value.equals(0) ||
    !empty.conditions.every((c) => !('prime' in c)) ||
    empty.characterConditions[0].kind !== 'characteristic-not' ||
    !evenRowRejected
  )
    throw new Error(
      'Packed triality regular transports, torus miss or separate odd-q row domain failed',
    );
  const a2 = trialitySplitA2CharacterExpression(adjoint, { name: 'theta', unipotent: [2, 1] }, cl);
  const seventh = CyclotomicNumber.rootOfUnity(7);
  const a2Expected = seventh.add(seventh.pow(-1)).add(seventh.pow(5).add(seventh.pow(-5)).mul(2));
  if (
    a2.publishedCharacter[0] !== 4 ||
    a2.publishedCharacter[1] !== 1 ||
    !a2.characterCoordinates[0].modulus.equals(q.pow(2).add(q).add(1)) ||
    a2.characterConditions[0].kind !== 'nonzero' ||
    a2.terms.length === 0 ||
    !a2
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { a: new Rational(1, 7) } })
      .value.equals(a2Expected)
  ) {
    throw new Error(
      'Packed split-A2 triality ordinary row, common Phi3 pairing or mixed coefficient failed',
    );
  }
  const weyl = new Coxeter(adjoint.W.cartan);
  const negativeTorus = subspets(adjoint, [], weyl.permtoword(longestperm(weyl)));
  const unitaryParameter = symbolicElement('unitary', {
    fieldDegree: 6,
    norm: symbolicConstant(1),
    normToDegree: 3,
  });
  const unitaryClass = trialityJordanClass(adjoint, {
    torus: negativeTorus,
    coordinates: [
      unitaryParameter,
      symbolicFrobenius(unitaryParameter, 2),
      symbolicConstant(1),
      symbolicFrobenius(unitaryParameter, 4),
    ],
    centralizerRoots: [2, 10],
    characteristic: 0,
    label: '21',
  });
  const splitValue = trialityJordanUnipotentValue(adjoint, '^3D4[1]', cl);
  const unitaryValue = trialityJordanUnipotentValue(adjoint, '^3D4[1]', unitaryClass);
  if (
    splitValue.publishedClass.join(',') !== '4,1' ||
    unitaryValue.publishedClass.join(',') !== '9,1' ||
    !splitValue.value.equals(q.neg().add(1)) ||
    !unitaryValue.value.equals(q) ||
    splitValue.specialize({ fieldSize: 2, eigenvalues: { a: new Rational(1, 7) } }) !== -1n ||
    unitaryValue.specialize({ fieldSize: 3, eigenvalues: { unitary: new Rational(1, 7) } }) !== 3n
  ) {
    throw new Error('Packed ambient triality row lost the split or unitary A2 class mark');
  }
  const unitaryRow = trialityUnitaryA2CharacterExpression(
    adjoint,
    { name: 'theta', unipotent: [2, 1] },
    unitaryClass,
  );
  const unitaryExpected = seventh
    .add(seventh.pow(-1))
    .mul(4)
    .add(seventh.pow(5).add(seventh.pow(-5)).mul(3));
  if (
    unitaryRow.publishedCharacter[0] !== 9 ||
    unitaryRow.publishedCharacter[1] !== 1 ||
    unitaryRow.characterCoordinates[0].degree !== 6 ||
    !unitaryRow.characterCoordinates[0].modulus.equals(q.pow(2).sub(q).add(1)) ||
    !unitaryRow
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { unitary: new Rational(1, 7) } })
      .value.equals(unitaryExpected)
  ) {
    throw new Error(
      'Packed unitary A2 ordered row, full Frobenius pairing or mixed Fourier normalization failed',
    );
  }
  const center = symbolicElement('center', { fieldDegree: 2, norm: symbolicConstant(1) });
  const nonsplitClass = trialityJordanClass(adjoint, {
    torus: negativeTorus,
    coordinates: [symbolicConstant(1), symbolicConstant(1), center, symbolicConstant(1)],
    centralizerRoots: [0, 1, 3],
    characteristic: 2,
    label: '2,2,2',
  });
  const nonsplit = trialityNonsplitA1CharacterExpression(
    adjoint,
    { name: 'theta', unipotent: 'trivial' },
    nonsplitClass,
  );
  const nonsplitSteinberg = trialityNonsplitA1CharacterExpression(
    adjoint,
    { name: 'theta', unipotent: 'steinberg' },
    nonsplitClass,
  );
  if (
    nonsplit.publishedCharacter[0] !== 7 ||
    nonsplit.characterCoordinates[0].degree !== 2 ||
    !nonsplit.characterCoordinates[0].modulus.equals(q.add(1)) ||
    nonsplit.parameter !== nonsplitClass ||
    nonsplit.terms.length !== 4 ||
    !nonsplit.terms.every((term) => term.coefficient.equals(-1)) ||
    !nonsplit
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { center: new Rational(1, 3) } })
      .value.equals(2) ||
    !nonsplitSteinberg
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { center: new Rational(1, 3) } })
      .value.equals(-1)
  ) {
    throw new Error(
      'Packed nonsplit-center A1 ordinary rows, norm-one pairing or mixed value failed',
    );
  }
  const scWeyl = new Coxeter(G.W.cartan);
  const scTorus = subspets(G, [], scWeyl.permtoword(longestperm(scWeyl)));
  const scCenter = symbolicElement('scCenter', { fieldDegree: 2, norm: symbolicConstant(1) });
  const scSquare: SymbolicElement = {
    ...scCenter,
    expression: { kind: 'power', value: scCenter.expression, exponent: 2 },
  };
  const scClass = trialityJordanClass(G, {
    torus: scTorus,
    coordinates: [scCenter, scCenter, scSquare, scCenter],
    centralizerRoots: [0, 1, 3],
    characteristic: 2,
    label: '2,2,2',
  });
  const scMixed = trialityNonsplitA1CharacterExpression(
    G,
    { name: 'theta', unipotent: 'trivial' },
    scClass,
  );
  const ambient = trialityJordanUnipotentValue(G, '^3D4[1]', scClass);
  if (
    ambient.publishedCharacter.join(',') !== '1,5' ||
    ambient.publishedClass.join(',') !== '7,1' ||
    !ambient.nonuniformAlmostCharacter.isZero ||
    !ambient.value.equals(-1) ||
    ambient.specialize({ fieldSize: 2, eigenvalues: { scCenter: new Rational(1, 3) } }) !== -1n
  ) {
    throw new Error('Packed triality ambient unipotent row on the marked norm-one class failed');
  }
  const scTransport = scClass.greenTransport;
  if (
    scTransport === undefined ||
    scClass.centralizer.parent !== G ||
    scClass.centralizer.W.rootLattice.quotient.torsion.length !== 2 ||
    scTransport.source !== scClass.centralizer ||
    scTransport.kernelOrder !== 4n ||
    scClass.unipotentClasses.coset !== scTransport.target ||
    scMixed.publishedCharacter[0] !== 7 ||
    !scMixed
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { scCenter: new Rational(1, 3) } })
      .value.equals(2)
  ) {
    throw new Error(
      'Packed native A1-cubed class lost its integral frame or certified Green transport',
    );
  }
  return [
    'triality ordinary toral characters, original lattice and marked theta pairing',
    'triality marked Jordan class, nonzero ordinary mixed value and proven empty intersection',
    'triality coupled involution labels, ordered nonuniform values and independent square-map calibration',
    'triality positive-rank and dual involution series, ordered return fields and exact theta arguments',
    'triality native unipotent labels and exact ordered s2 polynomials',
    'triality regular semisimple transports, nonzero value and validated torus miss',
    'triality ordered split-A2 ordinary row, Phi3 character and symbolic mixed coefficients',
    'triality ordered unitary-A2 ordinary row, Phi6 pairing and normalized mixed coefficients',
    'triality ambient unipotent row on split and unitary A2 mixed classes',
    'triality unipotent irreducibles on supplied owned regular semisimple points',
    'triality unified supplied-class evaluation with distinct native u6/u7 phases',
    'triality nonsplit-center A1 ordered rows, Phi2 character and nonzero mixed coefficients',
    'triality native simply connected A1-cubed mixed class and explicit central-isogeny Green comparison',
    'triality unipotent irreducible on a norm-one cyclic A1-cubed mixed class',
    ...checkTrialityCubicCenterCharacters(),
    ...checkTrialityCubicToralCharacters(),
  ];
}
