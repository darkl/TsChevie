import {
  CyclotomicNumber,
  Rational,
  goInducedCharacterExpression,
  projectiveOrthogonalInducedCharacterExpression,
  q,
  rootdatum,
  symbolicConstant,
  symbolicElement,
} from 'tschevie';
import type { GSOCharacter, GOInducedClass } from 'tschevie';

/** Inspect induced GO coefficients and enforce full scalar descent through the installed API. */
export function checkOrthogonalSimilitudeInduction(): readonly string[] {
  const mu = symbolicElement('mu', { fieldDegree: 1 });
  const c = symbolicElement('c', { fieldDegree: 2 });
  const character: GSOCharacter = {
    orthogonal: { factors: [], residual: { rank: 2, characterIndex: 1 } },
    extension: 1,
    multiplierCharacter: 'omega',
  };
  const eigenvalues = { mu: new Rational(1, 4), c: new Rational(1, 8) };
  for (const mixed of [false, true]) {
    const f = goInducedCharacterExpression(rootdatum('so', 4), character, {
      kind: 'connected',
      class: {
        kind: 'nonsquare',
        multiplier: mu,
        scalarRoot: c,
        orientation: 'even',
        cycles: [
          {
            length: 1,
            sign: 1,
            multiplicity: 2,
            unipotentPartition: mixed ? [2] : [1, 1],
            element: symbolicConstant(1),
          },
        ],
      },
    });
    if (
      !f.degree.equals(q.mul(2)) ||
      f.terms.length !== 1 ||
      !f.terms[0].coefficient.equals(mixed ? 1 : q.add(1)) ||
      JSON.stringify(f.terms[0].theta.argument) !== JSON.stringify([mu.expression]) ||
      !f
        .specialize({ fieldSize: 5, character: [1], eigenvalues })
        .value.equals(CyclotomicNumber.rootOfUnity(4).mul(mixed ? 1 : 6))
    ) {
      throw new Error('Packed induced GO symbolic and exact values failed');
    }
  }
  const parameter: GOInducedClass = {
    kind: 'nonsquare-outer',
    multiplier: mu,
    scalarRoot: c,
    cycles: [{ length: 1, sign: 1, multiplicity: 1, element: symbolicConstant(1) }],
    exchanged: { rank: 0 },
  };
  const f = projectiveOrthogonalInducedCharacterExpression(
    rootdatum('pso', 4),
    character,
    parameter,
  );
  if (
    f.terms.length ||
    !f.specialize({ fieldSize: 5, character: [2], eigenvalues }).value.equals(0)
  ) {
    throw new Error('Packed induced PGO outer value failed');
  }
  let rejected = false;
  try {
    f.specialize({ fieldSize: 5, character: [1], eigenvalues });
  } catch (error) {
    rejected = error instanceof RangeError && /scalar/.test(error.message);
  }
  if (!rejected) {
    throw new Error('Packed PGO zero trace skipped scalar descent');
  }
  return ['induced GO and scalar-trivial PGO characters'];
}
