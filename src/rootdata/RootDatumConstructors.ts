// Named root datum constructions adapted from Chevie.jl src/Cosets.jl (MIT).
// Copyright (c) 2025 Jean Michel <jean.michel@imj-prg.fr> and contributors.
// The classical constructions and CE6/CE7 retain their complete ambient lattices.
// See LICENSES/Chevie.jl.txt and docs/provenance.md.
import { rowHermite } from '../algebra/IntegerLattice.js';
import {
  fractions,
  identity,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
  type Matrix,
} from '../algebra/Matrix.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { RootDatum, coxgroup, intermediateGroup, type RootDatumOptions } from './RootDatum.js';
import { RootDatumCoset, spets } from './RootDatumCoset.js';
import { ReeFrobenius } from './ReeFrobenius.js';

type RootDatumArgument = number | Matrix | RootDatumOptions | undefined;

type SplitFactory = (...args: number[]) => RootDatum;
type TwistedFactory = (...args: number[]) => RootDatum | RootDatumCoset | ReeFrobenius;
/**
 * Names of supported split isogeny forms; classical parameters are natural-module dimensions.
 */
export type SplitRootDatumName =
  | 'gl'
  | 'sl'
  | 'pgl'
  | 'sp'
  | 'csp'
  | 'psp'
  | 'so'
  | 'pso'
  | 'spin'
  | 'gspin'
  | 'gpin'
  | 'cso'
  | 'halfspin'
  | 'tgl'
  | 'slmod'
  | 'E6'
  | 'E7'
  | 'E8'
  | 'E6sc'
  | 'E7sc'
  | 'CE6'
  | 'CE7'
  | 'F4'
  | 'G2';
/**
 * Names of supported root data with Frobenius actions on roots and ambient lattices.
 */
export type TwistedRootDatumName =
  | 'u'
  | 'su'
  | 'psu'
  | '2A'
  | '2D'
  | 'so-'
  | 'pso-'
  | 'spin-'
  | 'gspin-'
  | 'gpin-'
  | '3gpin8'
  | '3D4'
  | 'triality'
  | '3D4sc'
  | '2E6'
  | '2E6sc'
  | '2CE6'
  | '2F4';

function dimension(n: number, min: number = 1): number {
  if (!Number.isSafeInteger(n) || n < min) {
    throw new RangeError(`Dimension must be an integer at least ${min}`);
  }

  return n;
}

function even(n: number, min: number = 2): number {
  dimension(n, min);

  if (n % 2 !== 0) {
    throw new RangeError('This root datum requires an even dimension');
  }

  return n / 2;
}

function differences(n: number): number[][] {
  return identity(n)
    .slice(0, -1)
    .map((row, i) => row.map((x, j) => x - Number(j === i + 1)));
}

function lowerDifferences(n: number): number[][] {
  return identity(n).map((row, i) => row.map((x, j) => x - Number(i > 0 && j === i - 1)));
}

function swap(n: number, i: number, j: number): number[] {
  const p = Array.from({ length: n }, (_, i) => i);
  [p[i], p[j]] = [p[j], p[i]];

  return p;
}

function splitTorus(n: number): RootDatum {
  return new RootDatum([], [], { rank: dimension(n, 0) });
}

const split: Record<SplitRootDatumName, SplitFactory> = {
  gl: (n) => {
    dimension(n);

    if (n === 1) {
      return splitTorus(1);
    }

    const r = differences(n);

    return new RootDatum(r, r);
  },

  sl: (n) => {
    dimension(n);

    return new RootDatum(cartanmat('A', n - 1), identity(n - 1));
  },

  pgl: (n) => {
    dimension(n);

    return coxgroup('A', n - 1);
  },

  sp: (n) => {
    const d = even(n),
      cr = lowerDifferences(d),
      r = cr.map((row) => [...row]);
    r[0] = r[0].map((x) => 2 * x);

    return new RootDatum(r, cr);
  },

  psp: (n) => coxgroup('C', even(n)),

  csp: (n) => {
    const d = even(n),
      cr = differences(d + 1),
      r = cr.map((row) => [...row]);
    cr[0].splice(0, 2, 0, -1);
    r[0].splice(0, 2, 1, -2);

    return new RootDatum(r, cr);
  },

  so: (n) => {
    dimension(n, 3);
    const d = Math.floor(n / 2),
      r = lowerDifferences(d),
      cr = r.map((row) => [...row]);

    if (n % 2 !== 0) {
      cr[0][0] = 2;
    } else {
      r[0][1] = 1;
      cr[0][1] = 1;
    }

    return new RootDatum(r, cr);
  },

  pso: (n) => {
    dimension(n, 3);
    let type = 'D';

    if (n % 2 !== 0) {
      type = 'B';
    }

    return coxgroup(type, Math.floor(n / 2));
  },

  spin: (n) => {
    dimension(n, 3);
    let type = 'D';

    if (n % 2 !== 0) {
      type = 'C';
    }

    const rank = Math.floor(n / 2);

    return new RootDatum(cartanmat(type, rank), identity(rank));
  },

  cso: (n) => {
    const d = even(n, 4),
      r = Array.from({ length: d }, () => Array<number>(d + 1).fill(0)),
      cr = r.map((row) => [...row]);
    r[0].splice(0, 3, 1, -1, -1);
    cr[0].splice(0, 3, 0, -1, -1);

    for (let i = 1; i < d; i++) {
      r[i][i] = cr[i][i] = 1;
      r[i][i + 1] = cr[i][i + 1] = -1;
    }

    return new RootDatum(r, cr);
  },

  // Standard even GSpin is dual to CSO: its connected central quotient is SO.
  // CHEVIE's separate gpin construction has two central directions and quotient PSO.
  gspin: (n) => split.cso(n).dual(),

  gpin: (n) => {
    dimension(n, 3);
    const d = Math.floor(n / 2);
    let r = differences(d + 1),
      cr = r.map((row) => [...row]);

    if (n % 2 !== 0) {
      r[0][0] = 0;
      cr[0][1] = -2;
    } else {
      r[0][2] = -1;
      cr[0].splice(0, 3, 0, -1, -1);
      r = r.map((row) => [0, ...row]);
      cr = cr.map((row) => [0, ...row]);
      cr[0][0] = 1;
    }

    return new RootDatum(r, cr);
  },

  halfspin: (n) => {
    dimension(n, 8);

    if (n % 4 !== 0) {
      throw new RangeError('Halfspin dimension must be divisible by four');
    }

    const d = n / 2,
      c = cartanmat('D', d),
      cr = c.map((row) => row.map((x, j) => (j === d - 1 ? 0 : x)));
    cr[0][d - 1] = 1;
    const r = transpose(rationalMultiply(inverse(fractions(cr)), fractions(c))).map((row) =>
      row.map((x) => safeNumber(x.toBigInt())),
    );

    return new RootDatum(r, cr);
  },

  tgl: (n, k) => {
    dimension(n, 2);

    if (!Number.isSafeInteger(k)) {
      throw new RangeError('tgl parameter must be an integer');
    }

    if (gcd(BigInt(n), BigInt(k)) !== 1n) {
      throw new RangeError('tgl parameters must be coprime');
    }

    const x = cartanmat('A', n - 1).map((row) => [...row, 0]);
    const lat = rowHermite([...x, [...Array<number>(n - 2).fill(0), k, 1]]);
    const r = rationalMultiply(fractions(x), inverse(fractions(lat))).map((row) =>
      row.map((x) => safeNumber(x.toBigInt())),
    );
    const cr = multiply(identity(n).slice(0, -1), transpose(lat));

    return new RootDatum(r, cr);
  },

  slmod: (n, q) => {
    dimension(n, 2);
    dimension(q);

    if (n % q !== 0) {
      throw new RangeError('slmod parameter must divide the dimension');
    }

    return intermediateGroup(split.sl(n), [q - 1]);
  },

  E6: () => coxgroup('E', 6),

  E7: () => coxgroup('E', 7),

  E8: () => coxgroup('E', 8),

  E6sc: () => coxgroup('E', 6, { sc: true }),

  E7sc: () => coxgroup('E', 7, { sc: true }),

  F4: () => coxgroup('F', 4),

  G2: () => coxgroup('G', 2),

  CE6: () =>
    new RootDatum(
      [
        [2, 0, -1, 0, 0, 0, 1],
        [0, 2, 0, -1, 0, 0, 0],
        [-1, 0, 2, -1, 0, 0, -1],
        [0, -1, -1, 2, -1, 0, 0],
        [0, 0, 0, -1, 2, -1, 1],
        [0, 0, 0, 0, -1, 2, -1],
      ],
      identity(7).slice(0, 6),
    ),

  CE7: () =>
    new RootDatum(
      [
        [0, 2, -1, 0, 0, 0, 0, 0],
        [1, 0, 0, -1, 0, 0, 0, 0],
        [0, -1, 2, -1, 0, 0, 0, 0],
        [-1, 0, -1, 2, -1, 0, 0, 0],
        [1, 0, 0, -1, 2, -1, 0, 0],
        [-1, 0, 0, 0, -1, 2, -1, 0],
        [1, 0, 0, 0, 0, -1, 2, 0],
      ],
      [
        [0, 1, 0, 0, 0, 0, 0, 0],
        [2, 0, 0, 0, -1, 0, -1, -1],
        [0, 0, 1, 0, 0, 0, 0, 0],
        [0, 0, 0, 1, 0, 0, 0, 0],
        [0, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 1, 0, 0],
        [0, 0, 0, 0, 0, 0, 1, 0],
      ],
    ),
};

const reverse = (n: number) => Array.from({ length: n }, (_, i) => n - 1 - i);

const e6Twist = [5, 1, 4, 3, 2, 0];
const twisted: Record<TwistedRootDatumName, TwistedFactory> = {
  '2F4': () => new ReeFrobenius(),
  u: (n) => {
    const w = split.gl(n);

    return spets(
      w,
      identity(n)
        .reverse()
        .map((row) => row.map((x) => -x)),
    );
  },

  su: (n) => {
    const w = split.sl(n);

    return spets(w, reverse(w.semisimpleRank));
  },

  psu: (n) => {
    const w = split.pgl(n);

    if (n === 2) {
      return w;
    } else {
      return spets(w, reverse(w.semisimpleRank));
    }
  },

  '2A': (n) => {
    const w = coxgroup('A', n);

    if (n === 1) {
      return w;
    } else {
      return spets(w, reverse(n));
    }
  },

  '2D': (n) => spets(coxgroup('D', n), swap(n, 0, 1)),

  'so-': (n) => {
    even(n, 4);
    const w = split.so(n);

    return spets(w, swap(w.semisimpleRank, 0, 1));
  },

  'pso-': (n) => {
    even(n, 4);
    const w = split.pso(n);

    return spets(w, swap(w.semisimpleRank, 0, 1));
  },

  'spin-': (n) => {
    even(n, 4);
    const w = split.spin(n);

    return spets(w, swap(w.semisimpleRank, 0, 1));
  },

  'gspin-': (n) => {
    const w = split.gspin(n);

    return spets(w, swap(w.semisimpleRank, 0, 1));
  },

  'gpin-': (n) => {
    const d = even(n, 4),
      f = identity(d + 2);
    f[0].splice(0, 3, 1, -1, 1);

    for (let i = 0; i < d + 2; i++) {
      f[i][1] = -1;
    }

    f[1][1] = -1;
    f[1][2] = 0;
    f[2][1] = 0;
    f[2][2] = -1;

    return spets(split.gpin(n), f);
  },

  '3gpin8': () =>
    spets(split.gpin(8), [
      [1, 1, 1, 0, 0, 0],
      [-2, 0, -1, -1, -1, -1],
      [-1, 0, -1, 0, 0, -1],
      [-1, 0, -1, 0, -1, 0],
      [-1, 0, -1, -1, 0, 0],
      [-1, -1, 0, 0, 0, 0],
    ]),

  '3D4': () => spets(coxgroup('D', 4), [1, 3, 2, 0]),

  triality: () => twisted['3D4'](),

  '3D4sc': () => spets(split.spin(8), [1, 3, 2, 0]),

  '2E6': () => spets(split.E6(), e6Twist),

  '2E6sc': () => spets(split.E6sc(), e6Twist),

  '2CE6': () =>
    spets(split.CE6(), [
      [0, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, -1],
    ]),
};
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

/**
 * Construct a supported twisted form with its normalized finite-order Frobenius action.
 * Classical dimensions must satisfy the named family's parity restrictions.
 * gspin- swaps the two D spin nodes and fixes the central character subspace.
 * @throws RangeError for unsupported names, dimensions or parameter counts.
 */
export function rootdatum(
  name: Exclude<TwistedRootDatumName, '2A' | 'psu' | '2F4'>,
  ...parameters: number[]
): RootDatumCoset;

/**
 * Dispatch a runtime root-datum name to its split or twisted constructor.
 * Use a literal supported name for a narrower return type.
 * @throws RangeError for an unknown name or invalid parameters.
 */
export function rootdatum(
  name: string,
  ...parameters: number[]
): RootDatum | RootDatumCoset | ReeFrobenius;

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
): RootDatum | RootDatumCoset | ReeFrobenius {
  if (typeof first !== 'string') {
    if (args.length === 0) {
      return new RootDatum(identity(first.length), first);
    }

    return new RootDatum(first, args[0] as Matrix, (args[1] ?? {}) as { rank?: number });
  }

  let create: SplitFactory | TwistedFactory | undefined;

  if (Object.hasOwn(split, first)) {
    create = (split as Record<string, SplitFactory>)[first];
  } else if (Object.hasOwn(twisted, first)) {
    create = (twisted as Record<string, TwistedFactory>)[first];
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
