import { integer } from '../Exact.js';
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

/** Transport a positive split-flag Spin₉ reference over a proper isometry.
 * The reference and its image must use the same marked rational SO class.
 * @throws RangeError off the genuine five-partition support or on another field branch. */
export function ordinaryF4SpinClass(
  selector: OrdinaryCharacterSelector,
  partition: readonly number[],
  transport: SpinIsometry | SpinJordanPair,
): OrdinaryFamily {
  const { group } = selector;
  const { f } = field(transport.fieldSize);
  if (
    group.kind !== 'f4' ||
    integer(transport.fieldSize) % 12n !== BigInt(group.qMod12) ||
    transport.gram.length !== 9 * f
  ) {
    throw new RangeError('Use the Spin₉ vector space over the selected split F₄ branch');
  }
  const name = partition.join('');
  if (
    !['9', '531', '522', '441', '22221'].includes(name) ||
    partition.some((n) => !Number.isInteger(n) || n < 1 || n > 9)
  ) {
    throw new RangeError('The partition is outside the split-flag support');
  }
  let point: SpinIsometry;
  if ('actual' in transport) {
    const { fieldSize, gram, actual } = transport;
    if (spinCayleyClass({ fieldSize, gram, ...actual }).partition.join() !== partition.join()) {
      throw new RangeError('Wrong partition on the Spin₉ flag support');
    }
    point = spinJordanTransport(transport);
  } else {
    point = transport;
  }
  const sign = spinorNorm(point);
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

export type { OddE7Transports, SpinComparisonGeometry } from './Comparisons.js';
export type {
  OddE7TripleFactor,
  OddE7FactorTransport,
  OddE7TriplePosition,
  OddE7TripleTransports,
} from './E7Triples.js';
