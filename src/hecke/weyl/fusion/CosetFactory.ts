import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import type { WeylCosetTable } from '../cosets/tables/Types.js';
import type { WeylCosetFusion } from './CosetTypes.js';

/** Certify an inclusion of two Weyl cosets in common full lattice coordinates.
 * The source simple roots and paired coroots must occur in the target and the
 * quotient of their normalized Frobenius matrices must be a target Weyl element.
 * @throws RangeError for incompatible embeddings or actions, including central actions. */
export async function weylCosetFusion(
  source: WeylCosetTable,
  target: WeylCosetTable,
): Promise<WeylCosetFusion> {
  const { cosetFusion } = await import('./CosetFusion.js');
  return cosetFusion(source, target);
}

/** Fuse a subspets result into its immediate parent using native preferred coset axes.
 * A rationalTwistings entry supplies the required subcoset through its subcoset getter.
 * For another compatible target or a longer inclusion chain use weylCosetFusion. */
export async function weylSubcosetFusion(subcoset: RootDatumSubcoset): Promise<WeylCosetFusion> {
  const { weylCosetTable } = await import('../cosets/Factory.js');
  const [source, target] = await Promise.all([
    weylCosetTable(subcoset),
    weylCosetTable(subcoset.parent),
  ]);
  return weylCosetFusion(source, target);
}
