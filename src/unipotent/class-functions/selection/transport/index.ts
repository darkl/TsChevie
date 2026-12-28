export { spinFlagCompletion, type SpinFlagMark, type SpinFlagSpace } from './Frames.js';
import { integer } from '../Exact.js';
import { positiveSpinColumn } from '../../irreducible/elliptic/SpinGreenSeries.js';
import { spinSplitFlagValues, type SpinSplitFlagInput } from './SplitFlags.js';
export { spinSplitFlagValues, type SpinSplitFlagInput };
export type { SpinChainFlagInput } from './ChainFlags.js';
import { spinJordanTransport, type SpinJordanPair } from './Jordan.js';
export { spinJordanTransport, type SpinJordanPair };
export { spinDiagonalCocycle, type SpinDiagonalInput, type SpinDiagonalPair } from './Diagonal.js';
export {
  spinJordanDeterminant,
  spinRegularTraceSign,
  type SpinLinearJordanPair,
  type SpinRegularFactor,
  type SpinRegularTraceInput,
} from './Regular.js';
export type { SpinFieldSpace } from './Field.js';
import { returnBlock } from '../../irreducible/ordinary-return/ReturnPoint.js';
import {
  checkedResidue,
  quadraticSigns,
  spinPartition,
} from '../../irreducible/signed/SignedSpinDomain.js';
import type { SignedSpinFixed } from '../../irreducible/signed/SignedSpinTypes.js';
import type { OrthogonalBlockOrbit } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OrdinaryCharacterSelector, OrdinaryFamily } from '../Types.js';
import { field, spinCayleyClass, spinorNorm, type SpinIsometry } from './Forms.js';
export {
  spinDeterminantSign,
  spinorNorm,
  spinMaximalFamily,
  spinCayleyClass,
  type SpinLinearMap,
  type SpinIsometry,
  type SpinMatrix,
  type SpinQuadraticSpace,
  type SpinJordanInput,
  type SymplecticJordanInput,
  type SpinJordanOperator,
  type SpinIsotropicBases,
} from './Forms.js';
export {
  spinCliffordTransport,
  type SpinCliffordInput,
  type SpinCliffordWord,
} from './Clifford.js';

/** Convert a Cayley partition and its primitive signs to the native
 * connected orthogonal labels. A very-even partition has two proper
 * orientations. The first is the default for a full isometry orbit.
 * @throws RangeError for an incompatible partition, sign list or residue. */
export function spinCayleyColumn(
  input: Pick<SignedSpinFixed, 'partition' | 'signs'>,
  qMod8: 1 | 3 | 5 | 7,
): OrthogonalBlockOrbit {
  const { partition } = spinPartition(input.partition);
  return returnBlock(
    { eigenvalue: 1, partition, signs: input.signs },
    quadraticSigns(checkedResidue(qMod8)),
  ).orbit;
}

/** Recover the Spin₉ split mark from a single Jordan representative in
 * the pinned inducing frame. No reference Jordan operator is required. */
export function ordinaryF4SpinClass(
  selector: OrdinaryCharacterSelector,
  input: SpinSplitFlagInput,
): OrdinaryFamily;
/** Transport a positive split-flag Spin₉ reference over a proper isometry.
 * The reference and its image must use the same marked rational SO class.
 * @throws RangeError off the genuine five-partition support or on another field branch. */
export function ordinaryF4SpinClass(
  selector: OrdinaryCharacterSelector,
  partition: readonly number[],
  transport: SpinIsometry | SpinJordanPair,
): OrdinaryFamily;
export function ordinaryF4SpinClass(
  selector: OrdinaryCharacterSelector,
  source: readonly number[] | SpinSplitFlagInput,
  pair?: SpinIsometry | SpinJordanPair,
): OrdinaryFamily {
  const { group } = selector;
  const transport = pair ?? source;
  if (!('gram' in transport)) {
    throw new RangeError('Supply a marked Spin₉ vector space');
  }
  const { f } = field(transport.fieldSize);
  if (
    group.kind !== 'f4' ||
    integer(transport.fieldSize) % 12n !== BigInt(group.qMod12) ||
    transport.gram.length !== 9 * f
  ) {
    throw new RangeError('Use the Spin₉ vector space over the selected split F₄ branch');
  }
  let flags: ReturnType<typeof spinSplitFlagValues> | undefined;
  let partition: readonly number[];
  if ('gram' in source) {
    flags = spinSplitFlagValues(source);
    partition = flags.partition;
  } else {
    partition = source;
  }
  const name = partition.join('');
  if (
    !['9', '531', '522', '441', '22221'].includes(name) ||
    partition.some((n) => !Number.isInteger(n) || n < 1 || n > 9)
  ) {
    throw new RangeError('The partition is outside the split-flag support');
  }
  let sign: 1 | -1;
  if (flags !== undefined) {
    // Proposition 8.2 fixes the origin by positivity. Compare every
    // coefficient, including the degree-two local system on 531.
    const positive = positiveSpinColumn(partition, 1)([[1, 1], []]);
    if (flags.positive.add(positive.scale(-1)).isZero) {
      sign = 1;
    } else if (flags.positive.add(positive).isZero) {
      sign = -1;
    } else {
      throw new Error('Inconsistent split flag polynomial for Spin₉');
    }
  } else if ('actual' in transport) {
    const { fieldSize, gram, actual } = transport;
    if (spinCayleyClass({ fieldSize, gram, ...actual }).partition.join() !== partition.join()) {
      throw new RangeError('Wrong partition on the Spin₉ flag support');
    }
    sign = spinorNorm(spinJordanTransport(transport));
  } else if ('matrix' in transport) {
    sign = spinorNorm(transport);
  } else {
    throw new RangeError('Expected a Spin₉ comparison');
  }
  let offset: number | null = 0;
  while (offset !== null) {
    const page = selector.classes({ offset, limit: 128 });
    const c = page.items.find(
      (x) =>
        x.label.startsWith(name + '(') &&
        x.marks.some((m) => m.kind === 'split-flag' && m.sign === sign),
    );
    if (c !== undefined) {
      return c;
    }
    offset = page.nextOffset;
  }
  throw new RangeError('Missing marked Spin₉ flag column');
}

export type { OddE7Transports } from './E7Inputs.js';
export type { SpinComparisonGeometry } from './Comparisons.js';
export type {
  OddE7TripleFactor,
  OddE7FactorTransport,
  OddE7TriplePosition,
  OddE7TripleTransports,
} from './E7Triples.js';
