import type {
  EvenOrthogonalBlockOrbit,
  EvenOrthogonalConnectedLabels,
  EvenOrthogonalJordanBlock,
  EvenOrthogonalJordanProfile,
} from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';
import type { EvenOrthogonalLabel, SignedJordanCycle } from '../ConstrainedExpressionTypes.js';
import {
  orthogonalWittSign,
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from './OrthogonalBlockClasses.js';

type Orientation = EvenOrthogonalLabel['orientation'];
type MarkedSpaces = Pick<EvenOrthogonalJordanProfile, 'plusOne' | 'minusOne' | 'orientation'>;
type PrimaryBlocks = readonly (DecoratedTraceOrbit | SignedJordanCycle)[];
export type EvenBlock = OrthogonalBlockChoice | undefined;

function checkBlock(block: EvenOrthogonalJordanBlock | undefined): number {
  if (block === undefined) {
    return 0;
  }
  if (
    !Number.isSafeInteger(block?.rank) ||
    block.rank < 1 ||
    (block.form !== 'split' && block.form !== 'nonsplit')
  ) {
    throw new RangeError('An occupied ±1 eigenspace requires positive rank and a Witt form');
  }
  return block.rank;
}

function select(block?: EvenOrthogonalJordanBlock): EvenBlock {
  if (block !== undefined) {
    return selectOrthogonalBlock(block.rank, block.unipotentLabel, block.form);
  }
  return undefined;
}

/** Include the local Witt form with the full isometry orbit of a connected label. */
export function fullOrbit(block: OrthogonalBlockChoice): EvenOrthogonalBlockOrbit {
  if (block.form === undefined) {
    throw new Error('Expected an even-dimensional orthogonal factor');
  }
  return Object.freeze({ ...block.orbit, form: block.form });
}

/** Fulman–Guralnick, Lemma 3.15. A determinant −1 isometry centralizing
 * the element exists precisely when either fixed space has an odd part. */
export function orthogonalOrientations(
  fixed: readonly (readonly number[])[],
): readonly Orientation[] {
  if (fixed.some((parts) => parts.some((part) => part % 2 !== 0))) {
    return ['unique'];
  }
  return ['even', 'odd'];
}

/** Read both fixed partitions from the connected SO class labels. */
export function orientations(plus: EvenBlock, minus: EvenBlock): readonly Orientation[] {
  return orthogonalOrientations([plus?.orbit.partition ?? [], minus?.orbit.partition ?? []]);
}

function blockParameter(block: EvenOrthogonalBlockOrbit, label: string): EvenOrthogonalJordanBlock {
  return Object.freeze({ rank: block.rank, form: block.form, unipotentLabel: label });
}

interface FixedOrbits {
  plusOne?: EvenOrthogonalBlockOrbit;
  minusOne?: EvenOrthogonalBlockOrbit;
}

/** Realize one compatible tuple in a pair of fixed-space orbits. */
export function markedBlocks(orbits: FixedOrbits, labels: EvenOrthogonalConnectedLabels) {
  const result: { plusOne?: EvenOrthogonalJordanBlock; minusOne?: EvenOrthogonalJordanBlock } = {};
  if (orbits.plusOne !== undefined && labels.plusOne !== undefined) {
    result.plusOne = blockParameter(orbits.plusOne, labels.plusOne);
  }
  if (orbits.minusOne !== undefined && labels.minusOne !== undefined) {
    result.minusOne = blockParameter(orbits.minusOne, labels.minusOne);
  }
  return result;
}

function tuple(orbits: FixedOrbits, first: number, second: number): EvenOrthogonalConnectedLabels {
  const result: { plusOne?: string; minusOne?: string } = {};
  if (orbits.plusOne !== undefined) {
    result.plusOne = orbits.plusOne.labels[first];
  }
  if (orbits.minusOne !== undefined) {
    result.minusOne = orbits.minusOne.labels[second];
  }
  return Object.freeze(result);
}

/**
 * A rational component outside the identity component reverses both
 * occupied spaces. Local indices are 0,1 on a very-even pair and 0 on a
 * fixed label. Odd parity reverses the last occupied pair of a split orbit.
 */
export function connectedTuples(
  orbits: FixedOrbits,
  orientation: Orientation,
): readonly EvenOrthogonalConnectedLabels[] {
  const { plusOne, minusOne } = orbits;
  let first = 0;
  let second = 0;
  if (orientation === 'odd') {
    if (minusOne !== undefined) {
      second = 1;
    } else if (plusOne !== undefined) {
      first = 1;
    }
  }

  const result = [tuple(orbits, first, second)];
  if (
    plusOne !== undefined &&
    minusOne !== undefined &&
    (plusOne.labels.length === 2 || minusOne.labels.length === 2)
  ) {
    result.push(
      tuple(orbits, plusOne.labels.length - 1 - first, minusOne.labels.length - 1 - second),
    );
  }
  return Object.freeze(result);
}

/** Check dimensions before resolving labels or requesting a choice of orientation. */
export function evenJordanLinearRank(rank: number, input: MarkedSpaces): number {
  const remaining = rank - checkBlock(input.plusOne) - checkBlock(input.minusOne);
  if (remaining < 0) {
    throw new RangeError('The ±1 spaces exceed the defining rank');
  }
  return remaining;
}

/** The Witt sign of the orthogonal sum determines the ambient vector form. */
export function evenJordanForm(
  primary: PrimaryBlocks,
  ...blocks: readonly (Pick<OrthogonalBlockChoice, 'form'> | undefined)[]
): EvenOrthogonalJordanBlock['form'] {
  if (orthogonalWittSign(primary, ...blocks) === 1) {
    return 'split';
  }
  return 'nonsplit';
}

/**
 * Check the native labels in the same frame for both catalog lookup and
 * direct marked input. When the O orbit splits, either local reversal
 * changes the SO orientation. A simultaneous reversal preserves it.
 */
export function evenJordanSelection(
  input: MarkedSpaces,
  primary: PrimaryBlocks,
  form: EvenOrthogonalJordanBlock['form'],
) {
  const plus = select(input.plusOne);
  const minus = select(input.minusOne);
  if (evenJordanForm(primary, plus, minus) !== form) {
    throw new RangeError('The Witt signs must multiply to the ambient SO form');
  }

  let orientation: Orientation = 'unique';
  if (plus === undefined && minus === undefined) {
    if (input.orientation !== 'even' && input.orientation !== 'odd') {
      throw new RangeError('Choose even or odd orientation for a spectrum without ±1');
    }
    orientation = input.orientation;
  } else if (orientations(plus, minus).length === 2) {
    const left = secondLabel(plus, input.plusOne);
    const right = secondLabel(minus, input.minusOne);
    orientation = 'even';
    if (left !== right) {
      orientation = 'odd';
    }
  }
  if (input.orientation !== undefined && input.orientation !== orientation) {
    throw new RangeError('The SO orientation must agree with the connected labels');
  }
  return { plus, minus, orientation };
}

function secondLabel(block: EvenBlock, input: EvenOrthogonalJordanBlock | undefined): boolean {
  return (
    block !== undefined &&
    input?.unipotentLabel !== undefined &&
    block.orbit.labels[1] === input.unipotentLabel
  );
}

/** Canonical native SO tuple and the other tuples related by determinant compensation. */
export function evenJordanLabels(plus: EvenBlock, minus: EvenBlock, orientation: Orientation) {
  const orbits: FixedOrbits = {};
  if (plus !== undefined) {
    orbits.plusOne = fullOrbit(plus);
  }
  if (minus !== undefined) {
    orbits.minusOne = fullOrbit(minus);
  }
  const connectedLabels = connectedTuples(orbits, orientation);
  return {
    orbits,
    connectedLabels,
    chosen: markedBlocks(orbits, connectedLabels[0]),
    orthogonal: markedBlocks(orbits, tuple(orbits, 0, 0)),
  };
}
