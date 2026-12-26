import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  linearMatchingBlock,
  normalizedLinearBlocks,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import {
  selectOrthogonalBlock,
  orthogonalWittSign,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type {
  OddFieldOrthogonalOuterClass,
  EvenFieldData,
  OrthogonalOuterSummand,
  EvenFieldOrthogonalOuterClass,
  OuterClassData,
} from './OuterTypes.js';

/** Validate rational fixed summands against their dimension, Dickson parity and Witt sign. */
function outerFixedPrimary(
  fixed: EvenFieldOrthogonalOuterClass['fixed'],
  rank: number,
  expectedForm: EvenFieldData['fixedForm'],
): {
  readonly fixed: EvenFieldOrthogonalOuterClass['fixed'];
  readonly shape: EvenFieldData['shape'];
} {
  if (fixed === 'reflection' || fixed === 'regular') {
    return { fixed, shape: fixed };
  }
  if (!Array.isArray(fixed)) {
    throw new RangeError('Select a symmetry, a cyclic unipotent or rational fixed summands');
  }
  const summands: OrthogonalOuterSummand[] = [];
  let dimension = 0,
    dickson = 0,
    witt = 1,
    chains = 0;
  for (const block of fixed) {
    const { kind, length, form }: OrthogonalOuterSummand = block;
    if (
      (form !== 'split' && form !== 'nonsplit') ||
      !Number.isSafeInteger(length) ||
      length < 1 ||
      (kind !== 'cyclic' && kind !== 'paired') ||
      (kind === 'cyclic' && length % 2 !== 0) ||
      (kind === 'paired' && form === 'nonsplit' && length % 2 === 0)
    ) {
      throw new RangeError('Use even cyclic blocks or paired blocks with a compatible Witt form');
    }
    dimension += length * (1 + Number(kind === 'paired'));
    chains += 1 + Number(kind === 'paired');
    dickson += Number(kind === 'cyclic');
    witt *= 1 - 2 * Number(form === 'nonsplit');
    summands.push(Object.freeze({ kind, length, form }));
  }
  if (dimension !== 2 * rank) {
    throw new RangeError('The fixed summands must fill the remaining dimension');
  }
  if (dickson % 2 !== 1) {
    throw new RangeError('The fixed summands must have odd Dickson parity');
  }
  if ((witt === -1) !== (expectedForm === 'nonsplit')) {
    throw new RangeError('The fixed primary has the wrong Witt sign');
  }
  let shape: EvenFieldData['shape'] = 'other';
  if (chains === dimension - 1) {
    shape = 'reflection';
  } else if (chains === 1) {
    shape = 'regular';
  }
  return { fixed: Object.freeze(summands), shape };
}

/** Validate the marked Dickson-odd column shared by catalogs, torus and ordinary traces. */
export function evenOuterClassData(
  domain: OrthogonalCharacterDomain,
  parameter: EvenFieldOrthogonalOuterClass,
): EvenFieldData {
  const data = outerClassData(domain, parameter);
  if (!('fixedRank' in data)) {
    throw new RangeError('Select a characteristic-two outer class');
  }
  return data;
}

/** Common unipotent domain for the Springer catalog and the direct cuspidal source. */
export function outerUnipotentFixed(
  parameter: EvenFieldOrthogonalOuterClass,
  rank: number,
  form: EvenFieldData['fixedForm'],
): EvenFieldOrthogonalOuterClass['fixed'] {
  if (
    parameter.kind !== 'even-field' ||
    !Array.isArray(parameter.cycles) ||
    parameter.cycles.length !== 0
  ) {
    throw new RangeError('Select a characteristic-two outer unipotent class');
  }
  return outerFixedPrimary(parameter.fixed, rank, form).fixed;
}

/** Rank left for signed primaries after the two odd-dimensional eigenspaces. */
export function outerLinearRank(
  rank: number,
  {
    plusOne,
    minusOne,
    minusDiscriminant,
  }: Pick<OddFieldOrthogonalOuterClass, 'plusOne' | 'minusOne' | 'minusDiscriminant'>,
): number {
  const r = plusOne?.rank,
    s = minusOne?.rank;
  if (
    !Number.isSafeInteger(r) ||
    !Number.isSafeInteger(s) ||
    r < 0 ||
    s < 0 ||
    r + s >= rank ||
    (minusDiscriminant !== 1 && minusDiscriminant !== -1)
  ) {
    throw new RangeError('Select two odd eigenspaces and the discriminant of the negative space');
  }
  return rank - 1 - r - s;
}

/** Keep rational labels and the field conditions even for an identically zero trace. */
export function outerClassData(
  domain: OrthogonalCharacterDomain,
  parameter: OddFieldOrthogonalOuterClass | EvenFieldOrthogonalOuterClass,
): OuterClassData {
  const { rank } = domain;
  let freeRank = 0;
  if (parameter.kind === 'odd-field') {
    freeRank = outerLinearRank(rank, parameter);
  } else {
    if (parameter.kind !== 'even-field' || !Array.isArray(parameter.cycles)) {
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
    const sign = orthogonalWittSign(cycles, domain);
    let fixedForm: EvenFieldData['fixedForm'] = 'split';
    if (sign === -1) {
      fixedForm = 'nonsplit';
    }
    const { fixed, shape } = outerFixedPrimary(parameter.fixed, rank - freeRank, fixedForm);
    return {
      elements,
      linear,
      shape,
      fixedRank: rank - freeRank,
      fixedForm,
      parameter: Object.freeze({ kind: parameter.kind, cycles, fixed }),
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
