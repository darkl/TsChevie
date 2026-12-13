import { symbolicConstant, symbolicElement } from '../../src/index.js';
import type { SymplecticSemisimpleCycleParameter } from '../../src/index.js';

const unit = symbolicConstant(1);

function primary(
  name: string,
  degree: number,
  multiplicity: number,
  partition: readonly number[],
): SymplecticSemisimpleCycleParameter['cycles'][number] {
  return {
    length: degree,
    sign: -1,
    multiplicity,
    unipotentPartition: partition,
    element: symbolicElement(name, { fieldDegree: 2 * degree, norm: unit, normToDegree: degree }),
  };
}
function fixed(
  rank: number,
  label: string,
): NonNullable<SymplecticSemisimpleCycleParameter['selfDualBlocks']>[number] {
  return { rank, element: unit, unipotentClass: { label, characteristic: 2 } };
}

/** All eleven Sp4(2) classes in the calibrated GAP fusion order. */
export function sp4EvenClasses(): readonly SymplecticSemisimpleCycleParameter[] {
  return [
    ...['1111', '22', '(22)', '211', '4(11)', '4(2)'].map((label) => ({
      cycles: [],
      selfDualBlocks: [fixed(2, label)],
    })),
    ...['11', '2'].map((label) => ({
      cycles: [primary('a', 1, 1, [1])],
      selfDualBlocks: [fixed(1, label)],
    })),
    ...[[1, 1], [2]].map((partition) => ({ cycles: [primary('a', 1, 2, partition)] })),
    { cycles: [primary('b', 2, 1, [1])] },
  ].map((point) => ({ kind: 'symplectic', stratum: 'semisimple-cycles', ...point }));
}

/** A rational unit-eigenspace label, optionally with a negative degree-one primary. */
export function evenSymplecticPoint(
  rank: number,
  label: string,
  mixed: boolean,
): SymplecticSemisimpleCycleParameter {
  const cycles: SymplecticSemisimpleCycleParameter['cycles'][number][] = [];
  if (mixed) {
    cycles.push(primary('a', 1, 1, [1]));
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles,
    selfDualBlocks: [fixed(rank, label)],
  };
}

/** Five unipotent calibration classes followed by the six Sp6(2) mixed columns. */
export function sp6EvenMixedClasses(): readonly SymplecticSemisimpleCycleParameter[] {
  return [
    ...['111111', '21111', '(22)11', '2211', '222'].map((label) =>
      evenSymplecticPoint(3, label, false),
    ),
    ...['1111', '22', '(22)', '211', '4(11)', '4(2)'].map((label) =>
      evenSymplecticPoint(2, label, true),
    ),
  ];
}
