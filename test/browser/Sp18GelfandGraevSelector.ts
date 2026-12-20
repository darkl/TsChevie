import {
  rootdatum,
  symbolicElement,
  Rational,
  sp18GelfandGraevSelector,
  symplecticInvolutionSeriesExpression,
  type Sp18GelfandGraevDatum,
  type SymplecticInvolutionSeriesCharacter,
  type SymplecticSemisimpleCycleParameter,
} from 'tschevie';
import { sp18GelfandGraevSelector as selector } from 'tschevie/unipotent';

/** Select the marked Sp18 pair from a packed package and pass its label to the evaluator. */
export function checkSp18GelfandGraevSelector(): readonly string[] {
  if (selector !== sp18GelfandGraevSelector) {
    throw new Error('Packed Sp18 selector entry points');
  }
  let character: SymplecticInvolutionSeriesCharacter | undefined;
  for (const [q, epsilon, ratio, index] of [
    [3, -1, 1, 0],
    [5, 1, 1, 0],
    [9, 1, 1, 1],
    [25, 1, -1, 0],
  ] as const) {
    for (const two of [1, -1] as const) {
      for (const four of [1, -1] as const) {
        const datum: Sp18GelfandGraevDatum = {
          lengthSixSquareClass: 1,
          lengthFourDeterminantSquareClass: four,
          lengthTwoDeterminantSquareClass: two,
          additiveSquareClass: 1,
        };
        const selected = selector(q, datum);
        const supported = two * epsilon === -1 && four * epsilon === -1;
        const expected = supported ? (index === 0 ? '1,0' : '0,1') : '0,0';
        if (
          selected.multiplicities.join(',') !== expected ||
          selected.centralSign !== -epsilon ||
          selected.gaussRootRatio !== ratio ||
          (selected.selectedCharacter !== undefined) !== supported
        ) {
          throw new Error('Packed Sp18 ordered multiplicities and central sign');
        }
        if (q === 9 && supported) character = selected.selectedCharacter;
      }
    }
  }
  if (!character || character.negative[1].join(',') !== '0,1,2,3,4,5') {
    throw new Error('Packed Sp18 selected Waldspurger label');
  }
  const parameter: SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      { length: 9, sign: 1, multiplicity: 1, element: symbolicElement('x', { fieldDegree: 9 }) },
    ],
  };
  const expression = symplecticInvolutionSeriesExpression(
    rootdatum('sp', 18),
    character,
    parameter,
  );
  if (
    expression
      .specialize({
        fieldSize: 9,
        eigenvalues: { x: new Rational(1, 9n ** 9n - 1n) },
      })
      .value.toBigInt() !== 0n
  ) {
    throw new Error('Packed Sp18 supplied ordinary character label');
  }
  return ['Sp18 GGGR four binary fibres, Gauss roots, central sign and ordinary labels'];
}
