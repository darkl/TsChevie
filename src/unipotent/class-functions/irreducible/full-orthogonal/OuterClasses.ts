import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  linearMatchingBlock,
  normalizedLinearBlocks,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type {
  OddFieldOrthogonalOuterClass,
  EvenFieldOrthogonalOuterClass,
  OuterClassData,
} from './OuterTypes.js';

/** Keep rational labels and the field conditions even for an identically zero trace. */
export function outerClassData(
  rank: number,
  parameter: OddFieldOrthogonalOuterClass | EvenFieldOrthogonalOuterClass,
): OuterClassData {
  let freeRank = 0;
  if (parameter.kind === 'odd-field') {
    const r = parameter.plusOne?.rank,
      s = parameter.minusOne?.rank;
    if (
      !Number.isSafeInteger(r) ||
      !Number.isSafeInteger(s) ||
      r < 0 ||
      s < 0 ||
      r + s >= rank ||
      (parameter.minusDiscriminant !== 1 && parameter.minusDiscriminant !== -1)
    ) {
      throw new RangeError('Select two odd eigenspaces and the discriminant of the negative space');
    }
    freeRank = rank - 1 - r - s;
  } else {
    if (
      parameter.kind !== 'even-field' ||
      (parameter.fixed !== 'reflection' && parameter.fixed !== 'regular') ||
      !Array.isArray(parameter.cycles)
    ) {
      throw new RangeError(
        'Select a symmetry or a cyclic unipotent on the characteristic-two fixed space',
      );
    }
    for (const c of parameter.cycles) {
      freeRank += c.length * c.multiplicity;
    }
    if (!Number.isSafeInteger(freeRank) || freeRank < 0 || freeRank >= rank) {
      throw new RangeError('An outer class needs a nonempty fixed primary in characteristic two');
    }
  }
  const unit = symbolicConstant(1);
  const { blocks: cycles, elements } = normalizedLinearBlocks(parameter, freeRank, unit);
  const linear = cycles.map((b) => linearMatchingBlock(b, unit));
  const conditions = nonSelfDualCycleConditions(cycles, unit);
  if (parameter.kind === 'even-field') {
    return {
      elements,
      linear,
      fixedRank: rank - freeRank,
      parameter: Object.freeze({ kind: parameter.kind, cycles, fixed: parameter.fixed }),
      conditions: Object.freeze([
        Object.freeze({ kind: 'characteristic-is', prime: 2 } as const),
        ...conditions,
      ]),
    };
  }
  const plus = selectOrthogonalBlock(parameter.plusOne.rank, parameter.plusOne.unipotentLabel);
  const minus = selectOrthogonalBlock(parameter.minusOne.rank, parameter.minusOne.unipotentLabel);
  return {
    elements,
    linear,
    plus,
    minus,
    parameter: Object.freeze({
      kind: parameter.kind,
      cycles,
      plusOne: Object.freeze({ ...parameter.plusOne }),
      minusOne: Object.freeze({ ...parameter.minusOne }),
      minusDiscriminant: parameter.minusDiscriminant,
    }),
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not', prime: 2 } as const),
      ...conditions,
    ]),
  };
}
