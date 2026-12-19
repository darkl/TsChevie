import {
  CyclotomicNumber,
  Rational,
  q,
  rootdatum,
  subspets,
  symbolicConstant,
  symbolicElement,
  symbolicFrobenius,
  trialityCubicToralCharacterExpression,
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
  ];
}
