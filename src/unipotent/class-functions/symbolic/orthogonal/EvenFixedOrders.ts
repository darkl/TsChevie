import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { EvenOrthogonalCharacteristicTwoBlock } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import {
  outerComponentBlocks,
  type OuterGeometricParameter,
} from '../../irreducible/full-orthogonal/OuterClassMarks.js';
import type { OrthogonalOuterSummand } from '../../irreducible/full-orthogonal/OuterTypes.js';
import { orthogonalFactorOrder } from './OrthogonalBlockClasses.js';

type Form = OrthogonalOuterSummand['form'];
type Blocks = readonly (readonly number[])[];

function isolatedOdd(block: readonly number[]): boolean {
  return block.length === 1 && block[0] % 2 === 1;
}

/**
 * Full O centralizer on the 1-primary. Fulman–Saxl–Tiep, Thm. 2.5(ii)(c)
 * and (7), with the dimension in De Franceschi–Liebeck–O'Brien (5.2.2).
 * Count each full component factor once, using connected orders below.
 */
function fullFixedOrder(
  mark: OuterGeometricParameter,
  blocks: Blocks,
  oddForm: (size: number) => Form,
): LaurentPolynomial {
  const multiplicities = new Map<number, number>();
  const zero = new Set(mark.epsilonZeroParts);
  let dimension = 0;
  for (const [i, h] of mark.partition.entries()) {
    multiplicities.set(h, (multiplicities.get(h) ?? 0) + 1);
    const active = h % 2 === 0 && !zero.has(h);
    const chi = Math.floor((h + 1) / 2) + Number(active);
    dimension += (i + 1) * h - chi;
  }

  let reductive = ONE;
  for (const [h, count] of multiplicities) {
    // Leave one or two V(h) at an active size, pairing all remaining copies.
    const active = h % 2 === 0 && !zero.has(h);
    const pairs = Math.floor((count - Number(active)) / 2);
    if (pairs === 0) {
      continue;
    }
    let form: Form | undefined;
    if (blocks.some((b) => isolatedOdd(b) && b[0] === h)) {
      form = oddForm(h);
    }
    reductive = reductive.mul(orthogonalFactorOrder(pairs, form));
  }

  return reductive.shift(dimension - reductive.degree).mul(2n ** BigInt(blocks.length));
}

/** Full orthogonal centralizer using the actual signs on isolated odd pairs. */
export function outerFixedCentralizer(
  mark: OuterGeometricParameter,
  blocks: Blocks,
  representative: readonly OrthogonalOuterSummand[],
): LaurentPolynomial {
  return fullFixedOrder(mark, blocks, (h) => {
    const negative = representative.filter((b) => b.length === h && b.form === 'nonsplit').length;
    if (negative % 2 === 1) {
      return 'nonsplit';
    }
    return 'split';
  });
}

/**
 * The connected order follows directly unless an isolated odd factor needs
 * its own sign among several components. In that case the native rational
 * column supplies the order. Only the all-even paired case splits in SO.
 */
export function connectedFixedCentralizer(
  info: EvenOrthogonalCharacteristicTwoBlock,
): LaurentPolynomial | undefined {
  const blocks = outerComponentBlocks(info);
  if (blocks.length > 1 && blocks.some(isolatedOdd)) {
    return undefined;
  }
  const full = fullFixedOrder(info, blocks, () => info.form);
  if (blocks.length === 0) {
    return full;
  }
  return full.divExact(2);
}
