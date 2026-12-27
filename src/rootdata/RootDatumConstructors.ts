// Named root datum constructions adapted from Chevie.jl src/Cosets.jl (MIT).
// Copyright (c) 2025 Jean Michel <jean.michel@imj-prg.fr> and contributors.
// The classical constructions and CE6/CE7 retain their complete ambient lattices.
// See LICENSES/Chevie.jl.txt and docs/provenance.md.
import { identity, type Matrix } from '../algebra/Matrix.js';
import { RootDatum, type RootDatumOptions } from './RootDatum.js';
import { spets, type RootDatumCoset } from './RootDatumCoset.js';
import type { ReeFrobenius, ReeG2Frobenius } from './ReeFrobenius.js';
import { splitRootData as split, splitTorus, type SplitRootDatumName } from './SplitRootData.js';
import { twistedRootData as twisted, type TwistedRootDatumName } from './TwistedRootData.js';

export type { SplitRootDatumName } from './SplitRootData.js';
export type { TwistedRootDatumName } from './TwistedRootData.js';

type RootDatumArgument = number | Matrix | RootDatumOptions | undefined;
type NamedRootDatumFactory = (
  ...args: number[]
) => RootDatum | RootDatumCoset | ReeFrobenius | ReeG2Frobenius;

/**
 * Supported named root-datum constructors, including split and twisted forms.
 */
export const supportedRootData = Object.freeze([...Object.keys(split), ...Object.keys(twisted)]);

/**
 * Construct a named split root datum with its full integral lattices.
 * Classical names use the natural matrix dimension: gl(3) has rank 3 and semisimple rank 2.
 * Even gspin is the dual CSO datum, with one central direction and connected central quotient SO.
 * The CHEVIE gpin name retains its distinct two-dimensional connected center in even dimension.
 * Exceptional names such as G2 take no numeric parameter; slmod and tgl take two.
 * @throws RangeError for an unknown name, invalid dimensions or incorrect parameter count.
 * @example rootdatum("gl", 3).centralCocharacters.basis; // [[1,1,1]]
 * @example rootdatum("gspin", 8).rank; // 5
 */
export function rootdatum(name: SplitRootDatumName, ...parameters: number[]): RootDatum;

/**
 * Construct the rank-one 2A convention, which is split and therefore returns RootDatum.
 */
export function rootdatum(name: '2A', rank: 1): RootDatum;

/**
 * Construct psu in dimension two, which is split and therefore returns RootDatum.
 */
export function rootdatum(name: 'psu', dimension: 2): RootDatum;

/**
 * Construct 2A by semisimple rank or psu by matrix dimension.
 * The low-rank split exception returns RootDatum; other supported cases return RootDatumCoset.
 */
export function rootdatum(name: '2A' | 'psu', parameter: number): RootDatum | RootDatumCoset;

/**
 * Construct the exceptional characteristic-two F4 Frobenius isogeny.
 * Its pullback(Q) is integral for Q=2^(2m+1); groupOrder(2) retains the full Ree group.
 * @example rootdatum("2F4").groupOrder(2); // 35942400n
 */
export function rootdatum(name: '2F4'): ReeFrobenius;
/** Small Ree group ²G₂, with integral pullback for Q=3^(2m+1), including Q=3. */
export function rootdatum(name: '2G2'): ReeG2Frobenius;

/**
 * Construct a supported twisted form with its normalized finite-order Frobenius action.
 * Classical dimensions must satisfy the named family's parity restrictions.
 * gspin- swaps the two D spin nodes and fixes the central character subspace.
 * @throws RangeError for unsupported names, dimensions or parameter counts.
 */
export function rootdatum(
  name: Exclude<TwistedRootDatumName, '2A' | 'psu' | '2F4' | '2G2'>,
  ...parameters: number[]
): RootDatumCoset;

/** Select an ordinary split or twisted datum when the name ranges over both kinds. */
export function rootdatum(
  name: Exclude<SplitRootDatumName | TwistedRootDatumName, '2F4' | '2G2'>,
  ...parameters: number[]
): RootDatum | RootDatumCoset;

/**
 * Dispatch a runtime root-datum name to its split or twisted constructor.
 * Use a literal supported name for a narrower return type.
 * @throws RangeError for an unknown name or invalid parameters.
 */
export function rootdatum(
  name: string,
  ...parameters: number[]
): RootDatum | RootDatumCoset | ReeFrobenius | ReeG2Frobenius;

/**
 * Construct the adjoint root datum (I,C) from an integral finite Cartan matrix C.
 * The matrix may be reducible; invalid or unsupported Cartan data raise RangeError.
 */
export function rootdatum(cartan: Matrix): RootDatum;

/**
 * Construct a root datum from paired integral row matrices in the full ambient lattices.
 * The Cartan pairing is simpleCoroots * transpose(simpleRoots).
 * Supply options.rank when empty matrices must retain a central torus.
 * @throws RangeError for incompatible dimensions, unsafe entries or invalid Cartan data.
 */
export function rootdatum(
  roots: Matrix,
  coroots: Matrix,
  options?: { readonly rank?: number },
): RootDatum;

export function rootdatum(
  first: string | Matrix,
  ...args: RootDatumArgument[]
): RootDatum | RootDatumCoset | ReeFrobenius | ReeG2Frobenius {
  if (typeof first !== 'string') {
    if (args.length === 0) {
      return new RootDatum(identity(first.length), first);
    }

    return new RootDatum(first, args[0] as Matrix, (args[1] ?? {}) as { rank?: number });
  }

  let create: NamedRootDatumFactory | undefined;

  if (Object.hasOwn(split, first)) {
    create = (split as Record<string, NamedRootDatumFactory>)[first];
  } else if (Object.hasOwn(twisted, first)) {
    create = (twisted as Record<string, NamedRootDatumFactory>)[first];
  }

  if (!create) {
    throw new RangeError(`Supported root data: ${supportedRootData.join(', ')}; received ${first}`);
  }

  if (args.length !== create.length) {
    throw new RangeError(`Root datum ${first} expects ${create.length} parameters`);
  }

  if (args.some((x) => typeof x !== 'number')) {
    throw new RangeError('Root datum parameters must be integers');
  }

  return create(...(args as number[]));
}

/**
 * Construct a split torus with character and cocharacter lattices Z^rank and no roots.
 * @throws RangeError unless rank is a nonnegative safe integer.
 */
export function torus(rank: number): RootDatum;

/**
 * Construct a torus with finite-order integral Frobenius matrix acting on character rows.
 * The matrix dimension determines the ambient rank; the dual action is its inverse transpose.
 * @throws RangeError unless the matrix is integral, invertible over Z and of order at most 1024.
 */
export function torus(action: Matrix): RootDatumCoset;

export function torus(value: number | Matrix): RootDatum | RootDatumCoset {
  if (typeof value === 'number') {
    return splitTorus(value);
  } else {
    return spets(splitTorus(value.length), value);
  }
}
