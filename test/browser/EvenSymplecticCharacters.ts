import {
  rootdatum,
  symplecticCharacterExpression,
  symbolicElement,
  symbolicConstant,
  Rational,
} from 'tschevie';
import type { SymplecticJordanCharacter, SymplecticSemisimpleCycleParameter } from 'tschevie';

/** Compute an ordinary nonunipotent mixed value through the packed browser API. */
export function checkEvenSymplecticCharacters(): readonly string[] {
  const character: SymplecticJordanCharacter = {
    residual: { rank: 1, characterIndex: 0 },
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  };
  const parameter: SymplecticSemisimpleCycleParameter = {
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
        unipotentClass: { label: '2', characteristic: 2 },
      },
    ],
  };
  const expression = symplecticCharacterExpression(rootdatum('sp', 4), character, parameter);
  if (
    expression.terms.length !== 1 ||
    !expression.terms[0].coefficient.equals(1) ||
    expression.characterCoordinates[0].modulus.coefficient(0) !== 1n ||
    expression.degree.evaluate(4).toString() !== '204' ||
    !expression
      .specialize({ fieldSize: 4, eigenvalues: { a: new Rational(1, 5) }, character: [1] })
      .value.equals(1)
  ) {
    throw new Error('Packed even symplectic ordinary character reduction failed');
  }
  return ['even symplectic ordinary mixed character and symbolic dual parameter'];
}
