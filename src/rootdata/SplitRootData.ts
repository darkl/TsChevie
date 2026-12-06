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
} from '../algebra/Matrix.js';
import { gcd, safeNumber } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { RootDatum, coxgroup, intermediateGroup } from './RootDatum.js';

type SplitFactory = (...args: number[]) => RootDatum;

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
function dimension(n: number, min: number = 1): number {
  if (!Number.isSafeInteger(n) || n < min) {
    throw new RangeError(`Dimension must be an integer at least ${min}`);
  }

  return n;
}

/** Validate an even natural-module dimension and return its half-rank. */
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

/** Construct an empty root system in the full ambient lattice Z^rank. */
function splitTorus(n: number): RootDatum {
  return new RootDatum([], [], { rank: dimension(n, 0) });
}

/** Ordered split constructors; callback arity is checked by the public facade. */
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

export { split as splitRootData, even as evenDimensionRank, splitTorus };
