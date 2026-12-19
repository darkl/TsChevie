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
  trialityJordanClass,
} from 'tschevie';
import type { SymbolicElement } from 'tschevie';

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
  ];
}
