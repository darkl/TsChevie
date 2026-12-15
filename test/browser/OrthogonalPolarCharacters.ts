import {
  rootdatum,
  oddOrthogonalPolarClass,
  orthogonalCharacterExpression,
  symbolicElement,
  symbolicConstant,
  Rational,
  CyclotomicNumber,
} from 'tschevie';
import type { OddOrthogonalPolarCharacter } from 'tschevie';

/** Build a mixed SO5 formula with the original rational polar-quotient labels. */
export function checkOrthogonalPolarCharacters(): readonly string[] {
  const G = rootdatum('so', 5);
  const info = oddOrthogonalPolarClass(G, {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) }),
      },
    ],
    selfDualBlocks: [
      {
        rank: 1,
        element: symbolicConstant(1),
        unipotentClass: { characteristic: 2, label: '2' },
      },
    ],
  });
  const row: OddOrthogonalPolarCharacter = {
    characteristic: 2,
    residual: { rank: 1, characterIndex: 1 },
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  };
  const f = orthogonalCharacterExpression(G, row, info.parameter);
  const z = CyclotomicNumber.rootOfUnity(5);
  if (
    f.group !== G ||
    info.oneEigenspace.label !== '2' ||
    info.oneEigenspace.partition.join(',') !== '2,1' ||
    f.terms.map((t) => t.coefficient.toString()).join(',') !== '-1,-1,-1' ||
    f.terms[1].theta.argument[0].kind !== 'eigenvalue' ||
    f.degree.evaluate(4).toString() !== '51' ||
    !f
      .specialize({ fieldSize: 4, eigenvalues: { a: new Rational(1, 5) }, character: [1] })
      .value.equals(z.add(z.pow(-1)).add(1).neg())
  ) {
    throw new Error('Packed odd SO polar-quotient ordinary values failed');
  }
  return ['odd SO characteristic-two polar class and exact ordinary character'];
}
