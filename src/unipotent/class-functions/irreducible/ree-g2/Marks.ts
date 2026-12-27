import { fieldParameter } from '../../../../rootdata/ReeFrobenius.js';
import type { G2ClassMark } from '../g2/Marks.js';
import { power, quadraticSign, trace, type G2RootArithmetic } from '../g2/RootCoordinates.js';
import type { ReeG2ClassLabel } from './Catalog.js';

type Sign = 1 | -1;
type Exponent = 0 | 1 | 2;

/** Intrinsic rational classes of B(u)Z(v), JB(u), and the regular unipotents Yⱼ.
 * Use the quadratic sign of u for both pairs and the Lang exponent for Y.
 */
export type ReeG2ClassMark =
  | { readonly kind: 'T' | 'JT'; readonly sign: Sign }
  | { readonly kind: 'Y'; readonly exponent: Exponent };

/** The corresponding outer classes of the split fixed group, with σ implicit.
 * The mixed representative is η^sign h₀ σ in the pinned root coordinates.
 */
export type ReeG2ShintaniMark =
  | { readonly kind: 'T' | 'eta-h0'; readonly sign: Sign }
  | { readonly kind: 'Y'; readonly exponent: Exponent };

/** Coordinates in the Ree Sylow group A(t)B(u)Z(v) or in the centralizer JB(u).
 * All entries belong to F_Q. Zero entries include the identity and J.
 */
export type ReeG2RootCoordinates<T> =
  | { readonly kind: 'unipotent'; readonly t: T; readonly u: T; readonly v: T }
  | { readonly kind: 'involution'; readonly u: T };

/** Validate a concrete size, including the parity on a root-oriented branch. */
export function reeField(
  size: number | bigint,
  mParity: 0 | 1 | undefined,
): ReturnType<typeof fieldParameter> {
  const field = fieldParameter(size, 3);
  if (mParity !== undefined && field.m % 2 !== mParity) {
    throw new RangeError('Field size conflicts with the chosen parity of m in Q=3^(2m+1)');
  }
  return field;
}

/** ε=(-1)^(m+1). In table coordinates T already denotes T^ε. */
export function orientation(mParity: 0 | 1 | undefined): Sign {
  if (mParity === 0) {
    return -1;
  }
  return 1;
}

const regular = ['Y', 'YT', 'YT^-1'] as const;
function exponent(j: number): Exponent {
  if (j === 0 || j === 1 || j === 2) {
    return j;
  }
  throw new RangeError('Expected a regular Ree exponent 0, 1 or 2');
}

function signed(a: number): Sign {
  if (a !== 1 && a !== -1) {
    throw new RangeError('Expected a Ree square class +1 or −1');
  }
  return a;
}

/** Convert an intrinsic Lang parameter to the root-oriented catalog label. */
export function markedLabel(mark: ReeG2ClassMark): ReeG2ClassLabel {
  if (mark.kind === 'Y') {
    return regular[exponent(mark.exponent)];
  }
  if (signed(mark.sign) === 1) {
    return mark.kind;
  }
  if (mark.kind === 'JT') {
    return 'JT^-1';
  }
  return 'T^-1';
}

/** Transport the generic table's two inverse pairs to the intrinsic coordinates. */
export function tableLabel(label: ReeG2ClassLabel, eps: Sign): ReeG2ClassLabel {
  if (eps === 1) {
    return label;
  }
  switch (label) {
    case 'T':
      return 'T^-1';
    case 'T^-1':
      return 'T';
    case 'JT':
      return 'JT^-1';
    case 'JT^-1':
      return 'JT';
    default:
      return label;
  }
}

/** Fusion into split G₂(Q). Both inverse pairs fuse to their negative split marks. */
export function splitMark(mark: ReeG2ClassMark): G2ClassMark {
  if (mark.kind === 'Y') {
    return { kind: 'regular', trace: exponent((2 * exponent(mark.exponent)) % 3) };
  }
  signed(mark.sign);
  if (mark.kind === 'T') {
    return { kind: 'subregular', productSign: -1 };
  }
  return { kind: 'involution', productSign: -1 };
}

/** Shintani correspondence N with xF²(x)⁻¹ on the Ree side. */
export function shintaniMark(mark: ReeG2ClassMark, eps: Sign): ReeG2ShintaniMark {
  switch (mark.kind) {
    case 'T':
      return { kind: 'T', sign: signed(mark.sign) };
    case 'JT':
      return { kind: 'eta-h0', sign: signed(eps * mark.sign) };
    case 'Y':
      return { kind: 'Y', exponent: exponent((exponent(mark.exponent) + 2) % 3) };
  }
}

/** Recover the Ree class from the outer representative zσ with z=x⁻¹F(x). */
export function inverseMark(mark: ReeG2ShintaniMark, eps: Sign): ReeG2ClassMark {
  switch (mark.kind) {
    case 'T':
      return { kind: 'T', sign: signed(mark.sign) };
    case 'eta-h0':
      return { kind: 'JT', sign: signed(eps * mark.sign) };
    case 'Y':
      return { kind: 'Y', exponent: exponent((exponent(mark.exponent) + 1) % 3) };
  }
}

/** Evaluate Proposition 1.1 in the supplied root-coordinate field. */
export function rootLabel<T>(
  size: number | bigint,
  mParity: 0 | 1,
  f: G2RootArithmetic<T>,
  inputs: ReeG2RootCoordinates<T>,
): ReeG2ClassLabel {
  const { q, t: d, m } = reeField(size, mParity);
  const { u } = inputs;
  const rational = (x: T) => f.equal(power(f, x, q), x);
  if (
    !rational(u) ||
    (inputs.kind === 'unipotent' && (!rational(inputs.t) || !rational(inputs.v)))
  ) {
    throw new RangeError('Expected rational Ree root coordinates in the base field');
  }
  if (inputs.kind === 'involution') {
    if (f.equal(u, f.zero)) {
      return 'J';
    }
    return markedLabel({ kind: 'JT', sign: quadraticSign(f, q, u) });
  }

  const { t, v } = inputs;
  if (!f.equal(t, f.zero)) {
    // Subtract one before applying the trace to remove the degree of
    // the field. This also works when the degree is a multiple of three.
    const denominator = power(f, t, 3n * d + 1n);
    const normalized = f.multiply(u, power(f, denominator, q - 2n));
    return regular[trace(f, 3, 2 * m + 1, f.one, normalized)];
  }
  if (!f.equal(u, f.zero)) {
    return markedLabel({ kind: 'T', sign: quadraticSign(f, q, u) });
  }
  if (!f.equal(v, f.zero)) {
    return 'X';
  }
  return '1';
}
