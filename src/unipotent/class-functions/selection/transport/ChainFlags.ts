import {
  checkedResidue,
  fixedDeterminant,
  quadraticSigns,
  spinPartition,
  supported,
  type QuadraticSigns,
} from '../../irreducible/signed/SignedSpinDomain.js';
import type {
  Sign,
  SignedSpinColumn,
  SignedSpinFixed,
} from '../../irreducible/signed/SignedSpinTypes.js';
import type { SpinFlagMark } from './Frames.js';

/** Cayley primitive determinants, longest odd length first. The residue
 * is that of the local field, hence 1 on a quadratic return. */
export interface SpinChainFlagInput extends Pick<SignedSpinFixed, 'partition' | 'signs'> {
  readonly qMod8: number;
}

/** The two boundary coordinates used by the width-one flag quotient. */
export function planeBoundary(column: SignedSpinColumn) {
  const r = column.first.find((x) => x.selected === 1)?.length;
  const boundary = column.second.find((x) => x.radical === 1 || x.fromAbove === 1);
  if (r === undefined || !boundary || column.width !== 1) {
    throw new Error('Expected a single regular plane');
  }
  return { r, direction: boundary.direction, diagonal: boundary.diagonal };
}

// In the ordered middle-line frame, deleting (2h+1,2h−1) changes
// the end h−1 times, plus one for each earlier odd length. Reversing
// the direction reflects one whole odd chain. Inserting that pair
// starts one level higher and has the opposite parity.
function crossing(partition: readonly number[], longer: number): boolean {
  let parity = (longer - 3) / 2;
  for (const length of partition) {
    if (length > longer && length % 2 === 1) {
      parity++;
    }
  }
  return parity % 2 === 1;
}

/** In a nonempty triangular seed an improper completion is corrected
 * by reversing one residual chain. Only the nonisotropic lowering
 * across a chain of length r−2 then contributes a determinant sign. */
export function triangularFlagSign(
  { two }: QuadraticSigns,
  columns: readonly SignedSpinColumn[],
): Sign {
  let value: Sign = 1;
  for (const column of columns) {
    if (column.second.some((b) => b.fromAbove === 1 && b.untouched === 1 && b.direction === 0)) {
      value = (value * two) as Sign;
    }
  }
  return value;
}

/** Complete a maximal flag relative to the ordered Cayley chain frame.
 * The determinant normalization absorbs κ(2) on joining or separating a
 * pair. On an odd space the final line restores properness at every step. */
export function chainFlagModel({ partition, signs, qMod8 }: SpinChainFlagInput) {
  const field = quadraticSigns(checkedResidue(qMod8));
  const { size } = spinPartition(partition);
  const block: SignedSpinFixed = { eigenvalue: 1, partition, signs };
  fixedDeterminant(block);
  if (size % 4 > 1) {
    throw new RangeError('Use dimension 4r or 4r+1 for a maximal two-plane flag');
  }
  if (!supported([block], -1)) {
    throw new RangeError('Repeated odd lengths or unequal primitive signs cancel the flag sum');
  }
  function complete(columns: readonly SignedSpinColumn[]): SpinFlagMark {
    let family: Sign = 1;
    let spinor = triangularFlagSign(field, columns);
    if (size % 2 !== 0) {
      return { family, spinor };
    }
    let current = block;
    for (const column of columns) {
      const { r, direction, diagonal } = planeBoundary(column);
      const next = column.quotient;
      if (next !== undefined && !('eigenvalue' in next)) {
        throw new Error('Expected a fixed perpendicular quotient');
      }
      if (direction !== 0 || diagonal !== 0) {
        let flip: boolean;
        let primitive: Sign;
        if (direction !== 0) {
          flip = crossing(current.partition, r) !== (direction === -1);
          primitive = current.signs[0];
        } else {
          flip = !crossing(current.partition, r - 1);
          primitive = next!.signs[0];
        }
        if (flip) {
          family = -family as Sign;
          spinor = (spinor * primitive) as Sign;
        }
      }
      if (next !== undefined) {
        current = next;
      }
    }
    return { family, spinor };
  }
  return { block, complete, rank: Math.floor(size / 4), field };
}
