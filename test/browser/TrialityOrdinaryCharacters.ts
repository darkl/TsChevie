import {
  CyclotomicNumber,
  Rational,
  q,
  rootdatum,
  symbolicElement,
  trialityToralCharacterExpression,
} from 'tschevie';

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
  return ['triality ordinary toral characters, original lattice and marked theta pairing'];
}
