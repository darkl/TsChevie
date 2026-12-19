import {
  CyclotomicNumber,
  Coxeter,
  Rational,
  longestperm,
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityCubicToralCharacterExpression,
  trialityNonsplitCubicToralCharacterExpression,
  trialityNonsplitToralCharacterExpression,
  trialitySplitToralCharacterExpression,
  trialityPhi3SquaredToralCharacterExpression,
  trialityPhi6SquaredToralCharacterExpression,
  trialityJordanClass,
} from 'tschevie';
import type { SymbolicElement, TrialityJordanClass } from 'tschevie';

/** Check the named cyclic toral family and its shared class adapter in the packed browser. */
export function checkTrialityCubicToralCharacters(): readonly string[] {
  const G = rootdatum('3D4');
  const z = symbolicElement('cubicToralZ', { fieldDegree: 3 });
  const parameter = trialityJordanClass(G, {
    torus: subspets(G, []),
    coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z)],
    centralizerRoots: [2],
    characteristic: 0,
    label: '2',
  });
  const mixed = trialityCubicToralCharacterExpression(G, { name: 'theta' }, parameter);
  const r26 = CyclotomicNumber.rootOfUnity(26);
  if (
    mixed.publishedCharacter[0] !== 8 ||
    mixed.publishedCharacter[1] !== 0 ||
    mixed.parameter !== parameter ||
    mixed.conditions !== parameter.conditions ||
    mixed.normalizerActions.length !== 4 ||
    !mixed.characterCoordinates[0].modulus.equals(q.pow(3).sub(1).mul(q.add(1))) ||
    mixed.characterConditions.length !== 3 ||
    mixed.terms.length !== 2 ||
    !mixed.terms.every((term) => term.coefficient.equals(-1) && term.theta.argument.length === 1) ||
    !mixed
      .specialize({
        fieldSize: 3,
        character: [1],
        eigenvalues: { cubicToralZ: new Rational(1, 26) },
      })
      .value.equals(r26.add(r26.pow(-1)).neg())
  ) {
    throw new Error('Packed triality [8,0] mixed formula or cyclic character metadata failed');
  }
  const coordinates: readonly SymbolicElement[] = [0, 1, 2, 3].map((i) =>
    symbolicElement('toralPoint' + i, { fieldDegree: 6 }),
  );
  const regular = trialityCubicToralCharacterExpression(
    G,
    { name: 'theta' },
    {
      kind: 'regular-semisimple',
      torus: mixed.torus,
      coordinates,
    },
  );
  const r104 = CyclotomicNumber.rootOfUnity(104);
  const expected = [1, -1, 27, -27].reduce(
    (sum, k) => sum.sub(r104.pow(k)),
    CyclotomicNumber.of(0),
  );
  const options = {
    fieldSize: 3,
    character: [1],
    eigenvalues: {
      toralPoint0: new Rational(12, 104),
      toralPoint1: new Rational(4, 104),
      toralPoint2: new Rational(-13, 104),
      toralPoint3: new Rational(36, 104),
    },
  };
  if (
    regular.terms.length !== 4 ||
    !regular.terms.every((term) => term.coefficient.equals(-1)) ||
    !regular.specialize(options).value.equals(expected)
  ) {
    throw new Error('Packed triality [8,0] regular period or original-X transport failed');
  }
  let rejected = false;
  try {
    regular.specialize({ ...options, character: [4] });
  } catch (error: unknown) {
    rejected = error instanceof RangeError && /regular/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed triality [8,0] accepted an excluded character residue');
  }
  return [
    'triality [8,0] exact mixed theta arguments, primitive cubic torus and separate label exclusions',
    'triality [8,0] four regular transports and full lattice character validation',
    ...checkNonsplitCubicToralCharacters(),
    ...checkSplitToralCharacters(),
    ...checkPhi3SquaredToralCharacters(),
    ...checkPhi6SquaredToralCharacters(),
  ];
}

/** The two source parameters remain separate on a nonzero mixed class in the installed package. */
function checkSplitToralCharacters(): readonly string[] {
  const G = rootdatum('3D4');
  const z = symbolicElement('splitToralZ', { fieldDegree: 1 });
  const cl = trialityJordanClass(G, {
    torus: subspets(G, []),
    coordinates: [symbolicConstant(1), symbolicConstant(1), z, symbolicConstant(1)],
    centralizerRoots: [0, 1, 3],
    characteristic: 2,
    label: '2,2,2',
  });
  const f = trialitySplitToralCharacterExpression(G, { name: 'theta' }, cl);
  if (
    f.publishedCharacter[0] !== 6 ||
    f.publishedCharacter[1] !== 0 ||
    f.parameter !== cl ||
    f.conditions !== cl.conditions ||
    f.normalizerActions.length !== 12 ||
    f.characterConditions.length !== 11 ||
    f.characterCoordinates.length !== 2 ||
    !f.characterCoordinates[0].modulus.equals(q.pow(3).sub(1)) ||
    !f.characterCoordinates[1].modulus.equals(q.sub(1)) ||
    f.terms.length !== 6 ||
    !f.terms.every((t) => t.coefficient.equals(1) && t.theta.argument.length === 2) ||
    !f
      .specialize({
        fieldSize: 4,
        character: [3, 1],
        eigenvalues: { splitToralZ: new Rational(1, 3) },
      })
      .value.equals(-3)
  ) {
    throw new Error(
      'Packed triality [6,0] joint pairing, mixed Green value or character metadata failed',
    );
  }
  let rejected = false;
  try {
    f.specialize({
      fieldSize: 4,
      character: [1, 0],
      eigenvalues: { splitToralZ: new Rational(1, 3) },
    });
  } catch (error: unknown) {
    rejected = error instanceof RangeError && /regular/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed triality [6,0] accepted a rational-normalizer stabilizer');
  }
  return [
    'triality [6,0] two source character parameters, twelve rational actions and nonzero mixed theta value',
  ];
}

/** The corrected k,l pairing remains visible in the installed two-coordinate ordinary API. */
function checkPhi3SquaredToralCharacters(): readonly string[] {
  const G = rootdatum('3D4');
  const z = symbolicElement('phi3SquaredZ', { fieldDegree: 3 });
  const cl = trialityJordanClass(G, {
    torus: subspets(G, []),
    coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z)],
    centralizerRoots: [2, 10],
    characteristic: 2,
    label: '21',
  });
  const f = trialityPhi3SquaredToralCharacterExpression(G, { name: 'theta' }, cl);
  const N = q.pow(2).add(q).add(1);
  if (
    f.publishedCharacter[0] !== 12 ||
    f.publishedCharacter[1] !== 0 ||
    f.parameter !== cl ||
    f.conditions !== cl.conditions ||
    f.characterCoordinates.length !== 2 ||
    !f.characterCoordinates.every((c) => c.modulus.equals(N) && c.degree === 3) ||
    f.normalizerActions.length !== 24 ||
    f.normalizerParameters.length !== 24 ||
    f.characterConditions.length !== 23 ||
    f.terms.length !== 8 ||
    !f.terms.every((t) => t.coefficient.equals(q.neg().add(1)) && t.theta.argument.length === 2) ||
    !f
      .specialize({
        fieldSize: 2,
        character: [1, 1],
        eigenvalues: { phi3SquaredZ: new Rational(1, 7) },
      })
      .value.equals(-1)
  ) {
    throw new Error(
      'Packed triality [12,0] source pairing, character domain or mixed Green formula failed',
    );
  }
  let rejected = false;
  try {
    f.specialize({
      fieldSize: 2,
      character: [1, 0],
      eigenvalues: { phi3SquaredZ: new Rational(1, 7) },
    });
  } catch (error: unknown) {
    rejected = error instanceof RangeError && /regular/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed triality [12,0] accepted a nonregular joint character');
  }
  return [
    'triality [12,0] corrected joint Phi3 periods, order-24 normalizer and exact mixed value',
  ];
}

/** The corrected k,l pairing remains visible in the installed two-coordinate ordinary API. */
function checkPhi6SquaredToralCharacters(): readonly string[] {
  const G = rootdatum('3D4');
  const z = symbolicElement('phi6SquaredZ', {
    fieldDegree: 6,
    norm: symbolicConstant(1),
    normToDegree: 3,
  });
  const W = new Coxeter(G.W.cartan);
  const cl = trialityJordanClass(G, {
    torus: subspets(G, [], W.permtoword(longestperm(W))),
    coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z, 4)],
    centralizerRoots: [2, 10],
    characteristic: 0,
    label: '21',
  });
  const f = trialityPhi6SquaredToralCharacterExpression(G, { name: 'theta' }, cl);
  const N = q.pow(2).sub(q).add(1);
  if (
    f.publishedCharacter[0] !== 13 ||
    f.publishedCharacter[1] !== 0 ||
    f.parameter !== cl ||
    f.conditions !== cl.conditions ||
    f.characterCoordinates.length !== 2 ||
    !f.characterCoordinates.every((c) => c.modulus.equals(N) && c.degree === 6) ||
    f.normalizerActions.length !== 24 ||
    f.normalizerParameters.length !== 24 ||
    f.characterConditions.length !== 23 ||
    f.terms.length !== 8 ||
    !f.terms.every((t) => t.coefficient.equals(q.add(1)) && t.theta.argument.length === 2) ||
    !f
      .specialize({
        fieldSize: 3,
        character: [1, 1],
        eigenvalues: { phi6SquaredZ: new Rational(1, 7) },
      })
      .value.equals(4)
  ) {
    throw new Error(
      'Packed triality [13,0] source pairing, character domain or mixed Green formula failed',
    );
  }
  let rejected = false;
  try {
    f.specialize({
      fieldSize: 3,
      character: [1, 0],
      eigenvalues: { phi6SquaredZ: new Rational(1, 7) },
    });
  } catch (error: unknown) {
    rejected = error instanceof RangeError && /regular/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed triality [13,0] accepted a nonregular joint character');
  }
  return [
    'triality [13,0] corrected joint Phi6 periods, order-24 normalizer and exact mixed value',
  ];
}

/** The signed companion keeps a zero period distinct from its empty character domain at q=2. */
function checkNonsplitCubicToralCharacters(): readonly string[] {
  const G = rootdatum('3D4');
  const W = new Coxeter(G.W.cartan);
  const z = symbolicElement('nonsplitCubicZ', {
    fieldDegree: 6,
    norm: symbolicConstant(1),
    normToDegree: 3,
  });
  const parameter = trialityJordanClass(G, {
    torus: subspets(G, [], W.permtoword(longestperm(W))),
    coordinates: [z, symbolicFrobenius(z, 2), symbolicConstant(1), symbolicFrobenius(z, 4)],
    centralizerRoots: [2],
    characteristic: 2,
    label: '2',
  });
  const mixed = trialityNonsplitCubicToralCharacterExpression(G, { name: 'theta' }, parameter);
  const r65 = CyclotomicNumber.rootOfUnity(65);
  if (
    mixed.publishedCharacter[0] !== 11 ||
    mixed.publishedCharacter[1] !== 0 ||
    mixed.parameter !== parameter ||
    mixed.conditions !== parameter.conditions ||
    mixed.normalizerActions.length !== 4 ||
    !mixed.characterCoordinates[0].modulus.equals(q.pow(3).add(1).mul(q.sub(1))) ||
    mixed.characterConditions[0].kind !== 'not-divisible' ||
    !mixed.characterConditions[0].divisor.equals(q.sub(1)) ||
    mixed.terms.length !== 2 ||
    !mixed.terms.every((term) => term.coefficient.equals(-1) && term.theta.argument.length === 1) ||
    !mixed
      .specialize({
        fieldSize: 4,
        character: [1],
        eigenvalues: { nonsplitCubicZ: new Rational(1, 65) },
      })
      .value.equals(r65.add(r65.pow(-1)).neg())
  ) {
    throw new Error(
      'Packed triality [11,0] mixed coefficient, norm transport or character domain failed',
    );
  }
  const regular = trialityNonsplitCubicToralCharacterExpression(
    G,
    { name: 'theta' },
    {
      kind: 'regular-semisimple',
      torus: mixed.torus,
      coordinates: [0, 1, 2, 3].map((i) =>
        symbolicElement('negativePoint' + i, { fieldDegree: 6 }),
      ),
    },
  );
  const specialized = regular.specialize({
    fieldSize: 3,
    character: [1],
    eigenvalues: {
      negativePoint0: new Rational(6, 56),
      negativePoint1: new Rational(-2, 56),
      negativePoint2: new Rational(-7, 56),
      negativePoint3: new Rational(-18, 56),
    },
  });
  const r56 = CyclotomicNumber.rootOfUnity(56);
  if (
    regular.terms.length !== 4 ||
    !regular.terms.every((term) => term.coefficient.equals(-1)) ||
    specialized.terms.length !== 4 ||
    !specialized.value.equals(0)
  ) {
    throw new Error(
      'Packed triality [11,0] regular period lost its four transports before cancellation',
    );
  }
  for (const exponent of [1, -1, 27, -27]) {
    if (!specialized.terms.some((term) => term.theta.equals(r56.pow(exponent)))) {
      throw new Error('Packed triality [11,0] regular theta pairing failed');
    }
  }
  const native = trialityNonsplitCubicToralCharacterExpression(
    G,
    { name: 'theta' },
    {
      kind: 'unipotent',
      characteristic: 2,
      label: '62(11)',
    },
  );
  let rejected = false;
  try {
    native.specialize({ fieldSize: 2, character: [1], eigenvalues: {} });
  } catch (error: unknown) {
    rejected = error instanceof RangeError && /regular/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed triality [11,0] accepted a character label in its empty q=2 domain');
  }
  return [
    'triality [11,0] exact mixed coefficients, intermediate norm and cyclic character domain',
    'triality [11,0] regular theta cancellation and separate q=2 character-family absence',
    ...checkNonsplitToralCharacters(parameter),
  ];
}

/** Reuse the marked [10,1] class for the two independent norm-one coordinates of [15,0]. */
function checkNonsplitToralCharacters(cl: TrialityJordanClass): readonly string[] {
  const f = trialityNonsplitToralCharacterExpression(cl.coset, { name: 'theta' }, cl);
  const [cubic, base] = f.characterCoordinates;
  // q=4 and z of order 65. The three inverse pairs have exponents k,
  // k+13l and 12k+13l in that order-65 group, since N(z)=z^13.
  const root = CyclotomicNumber.rootOfUnity(65);
  const expected = [5, 18, 8].reduce(
    (sum, i) => sum.add(root.pow(i)).add(root.pow(-i)),
    CyclotomicNumber.of(0),
  );
  if (
    f.publishedCharacter[0] !== 15 ||
    cubic.degree !== 6 ||
    !cubic.modulus.equals(q.pow(3).add(1)) ||
    base.degree !== 2 ||
    !base.modulus.equals(q.add(1)) ||
    f.terms.length !== 6 ||
    !f.terms.every((t) => t.coefficient.equals(1) && t.theta.argument.length === 2) ||
    !f
      .specialize({
        fieldSize: 4,
        character: [5, 1],
        eigenvalues: { nonsplitCubicZ: new Rational(1, 65) },
      })
      .value.equals(expected)
  ) {
    throw new Error('Packed triality [15,0] ordered periods or mixed norm transport failed');
  }
  return ['triality [15,0] ordered norm-one parameters and six mixed phases'];
}
