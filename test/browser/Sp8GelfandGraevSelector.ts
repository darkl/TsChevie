import {
  rootdatum,
  symbolicConstant,
  sp8GelfandGraevSelector,
  symplecticInvolutionSeriesExpression,
  type SymplecticSemisimpleCycleParameter,
} from 'tschevie';

/** Select the marked Sp8 row and evaluate a symbolic mixed value from a fresh package. */
export function checkSp8GelfandGraevSelector(): readonly string[] {
  const parameter: SymplecticSemisimpleCycleParameter = {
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
  };
  for (const [q, expected, first] of [
    [9, -171n, false],
    [25, -3975n, true],
  ] as const) {
    const datum = {
      lengthFourSquareClass: 1,
      lengthTwoDeterminantSquareClass: -1,
      additiveSquareClass: 1,
    } as const;
    const selection = sp8GelfandGraevSelector(q, datum);
    const character = selection.selectedCharacter;
    if (!character || selection.multiplicities.join(',') !== (first ? '1,0' : '0,1')) {
      throw new Error('Packed Sp8 GGGR order');
    }
    const expression = symplecticInvolutionSeriesExpression(
      rootdatum('sp', 8),
      character,
      parameter,
    );
    if (
      expression.branches[0].terms[0].coefficient.coefficient(1.5).toString() !==
        (first ? '-1/2' : '1/2') ||
      expression.specialize({ fieldSize: q, eigenvalues: {} }).value.toBigInt() !== expected
    ) {
      throw new Error('Packed Sp8 selected symbolic coefficient or mixed value');
    }
    const split = sp8GelfandGraevSelector(q, { ...datum, lengthTwoDeterminantSquareClass: 1 });
    if (split.selectedCharacter !== undefined || split.multiplicities.join(',') !== '0,0') {
      throw new Error('Packed Sp8 GGGR split-form multiplicities');
    }
  }
  return ['Sp8 GGGR ordered selector and exact symbolic mixed values'];
}
