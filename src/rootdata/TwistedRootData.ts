// Named root datum constructions adapted from Chevie.jl src/Cosets.jl (MIT).
// Copyright (c) 2025 Jean Michel <jean.michel@imj-prg.fr> and contributors.
// The classical constructions and CE6/CE7 retain their complete ambient lattices.
// See LICENSES/Chevie.jl.txt and docs/provenance.md.
import { identity } from '../algebra/Matrix.js';
import { coxgroup, type RootDatum } from './RootDatum.js';
import { spets, type RootDatumCoset } from './RootDatumCoset.js';
import { ReeFrobenius, ReeG2Frobenius } from './ReeFrobenius.js';
import { splitRootData as split, evenDimensionRank as even } from './SplitRootData.js';

type TwistedFactory = (
  ...args: number[]
) => RootDatum | RootDatumCoset | ReeFrobenius | ReeG2Frobenius;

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
  | '2F4'
  | '2G2';

function swap(n: number, i: number, j: number): number[] {
  const p = Array.from({ length: n }, (_, i) => i);
  [p[i], p[j]] = [p[j], p[i]];

  return p;
}

const reverse = (n: number) => Array.from({ length: n }, (_, i) => n - 1 - i);

const e6Twist = [5, 1, 4, 3, 2, 0];
const twisted: Record<TwistedRootDatumName, TwistedFactory> = {
  '2F4': () => new ReeFrobenius(),
  '2G2': () => new ReeG2Frobenius(),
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
/** Ordered Frobenius constructors, following the split prefix in supportedRootData. */
export { twisted as twistedRootData };
