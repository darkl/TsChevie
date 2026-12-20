import {
  symplecticGelfandGraevSelector,
  rootdatum,
  symbolicConstant,
  symplecticInvolutionSeriesExpression,
  type SymplecticGelfandGraevDatum,
} from 'tschevie';
import { symplecticGelfandGraevSelector as selector } from 'tschevie/unipotent';

/** Exercise the marked arbitrary-rank selector and its ordinary row in the installed browser. */
export function checkSymplecticGelfandGraevSelector(): readonly string[] {
  if (selector !== symplecticGelfandGraevSelector) {
    throw new Error('Packed symplectic selector exports');
  }
  for (const [k, q, binary, expected, ratio] of [
    [1, 3, [], '1,0', 1],
    [4, 3, [1, 1, 1], '0,1', 1],
    [4, 9, [-1, -1, -1], '0,1', 1],
    [4, 25, [-1, -1, -1], '1,0', -1],
    [4, 3, [1, -1, 1], '0,0', 1],
    [7, 3, [1, 1, 1, 1, 1, 1], '1,0', 1],
    [7, 27, [1, 1, 1, 1, 1, 1], '0,1', -1],
  ] as const) {
    const datum: SymplecticGelfandGraevDatum = {
      longSquareClass: 1,
      binaryDeterminantSquareClasses: binary,
      additiveSquareClass: 1,
    };
    const selection = selector(k, q, datum);
    if (
      selection.multiplicities.join(',') !== expected ||
      selection.gaussRootRatio !== ratio ||
      selection.partition.reduce((sum, n) => sum + n, 0) !== 2 * k * k
    ) {
      throw new Error('Packed staircase multiplicities and trace-field conventions');
    }
    const index = expected === '1,0' ? 0 : 1;
    if (expected === '0,0') {
      if (selection.selectedCharacter) throw new Error('Split binary form GGGR support');
    } else if (
      selection.selectedCharacter !== selection.characters[index] ||
      selection.selectedCharacter?.negative[index].length !== 2 * k
    ) {
      throw new Error('Packed staircase ordered cuspidal symbol');
    }
  }
  const character = selector(2, 25, {
    longSquareClass: 1,
    binaryDeterminantSquareClasses: [-1],
    additiveSquareClass: 1,
  }).selectedCharacter;
  if (!character) throw new Error('Packed marked symplectic character');
  const expression = symplecticInvolutionSeriesExpression(rootdatum('sp', 8), character, {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 3,
        element: symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: '42(11,11)' },
      },
      {
        rank: 1,
        element: symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: '2(2)' },
      },
    ],
  });
  if (expression.specialize({ fieldSize: 25, eigenvalues: {} }).value.toBigInt() !== -3975n) {
    throw new Error('Packed uniform selector to ordinary mixed value');
  }
  return ['Symplectic staircase selector, higher ranks, small fields and ordinary mixed label'];
}
