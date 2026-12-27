import { integer } from '../../../../algebra/Rational.js';
import type { G2ClassFamily } from './Jordan.js';
import type { G2CharacterFamily, SplitG2Catalog } from './Catalog.js';
import type { G2ParameterDomain, SplitG2Field } from './Parameters.js';

type Exponent = 0 | 1 | 2;

/** Intrinsic cyclic coordinates for h⁻¹F(h) on the split G₂ supports.
 * The two product signs are χ₂(AB). In characteristic three the subregular
 * support uses this sign independently of the regular trace.
 */
export type G2ClassMark =
  | { readonly kind: 'involution' | 'subregular'; readonly productSign: 1 | -1 }
  | { readonly kind: 'order3'; readonly exponent: Exponent }
  | { readonly kind: 'regular'; readonly trace: Exponent };

/** An intrinsic mark or a power in the long A₂ determinant group.
 * For δ a generator of order q−ε, scalarPower is r with λ=δ^(r(q−ε)/3).
 * A ratio power measures B/A. A determinant power measures the conjugator
 * from a reference class whose intrinsic exponent is origin.
 */
export type G2MarkInput =
  | G2ClassMark
  | { readonly kind: 'ratio'; readonly power: number | bigint; readonly scalarPower: 1 | 2 }
  | {
      readonly kind: 'determinant';
      readonly power: number | bigint;
      readonly scalarPower: 1 | 2;
      readonly origin: Exponent;
    };

/** Ordered cubic classes (indices 0,1,2) and unipotent characters (indices 1,2)
 * for the same comparison generator. Changing the generator reverses both pairs.
 */
export interface G2CubicLabels {
  readonly classes: readonly [G2ClassFamily, G2ClassFamily, G2ClassFamily];
  readonly characters: readonly [G2CharacterFamily, G2CharacterFamily];
}

function residue(n: bigint): Exponent {
  const r = ((n % 3n) + 3n) % 3n;
  if (r === 0n) {
    return 0;
  }
  if (r === 1n) {
    return 1;
  }
  return 2;
}

/** Recover the intrinsic exponent from a local component index.
 * Characteristic three uses the opposite order on the regular C₃, as in
 * the final two Fourier rows of G2Characteristic3Provider.
 */
export function nativeMark(
  domain: G2ParameterDomain,
  multiplicity: number,
  index: number,
): G2ClassMark | undefined {
  if (multiplicity === 1) {
    return undefined;
  }
  const { field, series } = domain;
  if (series === 'order3') {
    return Object.freeze({ kind: 'order3', exponent: residue(BigInt(index)) });
  }
  if (
    series === 'involution' ||
    (series === 'G2' && field.characteristic === 3 && multiplicity === 2)
  ) {
    let kind: 'involution' | 'subregular' = 'involution';
    if (series === 'G2') {
      kind = 'subregular';
    }
    let productSign: 1 | -1 = 1;
    if (index === 1) {
      productSign = -1;
    }
    return Object.freeze({ kind, productSign });
  }
  if (series === 'G2' && field.characteristic === 2 && multiplicity === 2) {
    return Object.freeze({ kind: 'regular', trace: residue(BigInt(index)) });
  }
  if (series === 'G2' && field.characteristic === 3 && multiplicity === 3) {
    return Object.freeze({ kind: 'regular', trace: residue(-BigInt(index)) });
  }
  return undefined;
}

function intrinsic(field: SplitG2Field, input: G2MarkInput): G2ClassMark {
  if (input.kind !== 'ratio' && input.kind !== 'determinant') {
    return input;
  }
  if (field.characteristic === 3 || (input.scalarPower !== 1 && input.scalarPower !== 2)) {
    throw new RangeError('The mixed cubic series requires a scalar of order three');
  }
  // λ^j = (B/A)^((εq−1)/3). In Z/3 both units are self-inverse.
  // For a determinant conjugator the ratio changes by the inverse power.
  let j = BigInt(field.qMod3 * input.scalarPower) * integer(input.power);
  if (input.kind === 'determinant') {
    if (![0, 1, 2].includes(input.origin)) {
      throw new RangeError('Expected a cubic determinant origin 0, 1 or 2');
    }
    j = BigInt(input.origin) - j;
  }
  return { kind: 'order3', exponent: residue(j) };
}

function sameMark(a: G2ClassMark, b: G2ClassMark) {
  switch (a.kind) {
    case 'regular':
      return b.kind === a.kind && b.trace === a.trace;
    case 'order3':
      return b.kind === a.kind && b.exponent === a.exponent;
    default:
      return b.kind === a.kind && b.productSign === a.productSign;
  }
}

/** Select a cyclically marked family on the current characteristic branch. */
export function markedClass(
  field: SplitG2Field,
  classes: readonly G2ClassFamily[],
  input: G2MarkInput,
): G2ClassFamily {
  const mark = intrinsic(field, input);
  const family = classes.find((c) => c.mark !== undefined && sameMark(c.mark, mark));
  if (family === undefined) {
    throw new RangeError('The requested G₂ mark does not occur on this field branch');
  }
  return family;
}

/** Transport the first nonreal class together with the associated complex eigenvalue. */
export function cubicLabels(g: SplitG2Catalog, first: 1 | 2 | 'enomoto-yamada'): G2CubicLabels {
  let j = first;
  if (j === 'enomoto-yamada') {
    if (g.field.characteristic !== 2) {
      throw new RangeError('Enomoto–Yamada labels require characteristic two');
    }
    j = g.field.qMod3;
  }
  if (j !== 1 && j !== 2) {
    throw new RangeError('Supply the first nonreal exponent 1 or 2');
  }

  function column(exponent: Exponent) {
    if (g.field.characteristic === 3) {
      return g.markedClass({ kind: 'regular', trace: exponent });
    }
    return g.markedClass({ kind: 'order3', exponent });
  }
  const a = g.characterFamily('G2', 'G2[zeta3]');
  const b = g.characterFamily('G2', 'G2[zeta3^2]');
  let characters: G2CubicLabels['characters'] = [a, b];
  if (j === 2) {
    characters = [b, a];
  }
  return Object.freeze({
    classes: Object.freeze([column(0), column(j), column(residue(-BigInt(j)))] as const),
    characters: Object.freeze(characters),
  });
}
