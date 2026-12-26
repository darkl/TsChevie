import { finiteField } from '../../../../algebra/FiniteField.js';
import { gcd, integer, lcm, modularInverse, type Rational } from '../../../../algebra/Rational.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { pairing } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { trialityTorusDomain } from './toral/TrialityTorusDomain.js';

type Coordinates = readonly Rational[];

/**
 * A point in cyclic coordinates written as fractions modulo one.
 * Omit both optional fields for literal equality. For regular points the embedded
 * derived torus computes the full normalizer orbit in its lattice coordinates.
 * Otherwise supply all images preserving the local mark in the chosen chart.
 */
export type TrialityPowerMark = { readonly coordinates: Coordinates } & (
  | { readonly torus: RootDatumSubcoset; readonly orbit?: never }
  | { readonly torus?: never; readonly orbit?: readonly Coordinates[] }
);

/** Coherent changes of the common roots of unity after imposing the supplied anchors. */
export interface TrialityPowerChoices {
  /** Least common multiple of all coordinate orders, including the anchors. */
  readonly modulus: bigint;
  /** Whether a power is a unit and preserves every prescribed mark. */
  accepts(power: number | bigint): boolean;
  /** Return inverse point and dual scalings modulo the common order. */
  transport(power: number | bigint): { readonly pointPower: bigint; readonly dualPower: bigint };
  /** Lazily choose one compatible global power for each distinct image of the target. */
  representativePowers(): Generator<bigint, void, undefined>;
}

interface Stabilizer {
  readonly order: bigint;
  readonly powers: ReadonlySet<bigint>;
}

function residue(x: bigint, m: bigint): bigint {
  return ((x % m) + m) % m;
}

// Combine two congruences even when orders overlap. The result is reduced modulo lcm(m,n).
function combine(a: bigint, m: bigint, b: bigint, n: bigint): bigint | undefined {
  const g = gcd(m, n);
  if ((b - a) % g !== 0n) {
    return undefined;
  }
  return a + m * residue(((b - a) / g) * modularInverse(m / g, n / g), n / g);
}

function images(q: bigint, mark: TrialityPowerMark): readonly Coordinates[] {
  const { coordinates, torus } = mark;
  if (torus === undefined) {
    return mark.orbit ?? [];
  }
  const { normalizer } = trialityTorusDomain(torus.parent, torus);
  if (
    coordinates.length !== torus.W.rank ||
    torus.inputF.some(
      (row, i) => pairing(row, coordinates).mul(q).sub(coordinates[i]).denominator !== 1n,
    )
  ) {
    throw new RangeError('Supply rational coordinates on the specified triality torus');
  }
  if (torus.parent.W.roots.some((root) => pairing(root, coordinates).denominator === 1n)) {
    throw new RangeError('Supply the orbit preserving the unipotent mark for a nonregular point');
  }
  return normalizer.map((action) => action.map((row) => pairing(row, coordinates)));
}

// If y=a x for a unit, each coordinate has the same order on both sides.
// Its numerator therefore determines a modulo that order.
function matchingPower(point: Coordinates, image: Coordinates): bigint | undefined {
  let power = 0n,
    order = 1n;
  for (const [i, x] of point.entries()) {
    const y = image[i],
      n = x.denominator;
    if (y.denominator !== n) {
      return undefined;
    }
    const b = y.numerator * modularInverse(x.numerator, n);
    const next = combine(power, order, b, n);
    if (next === undefined) {
      return undefined;
    }
    power = next;
    order = lcm(order, n);
  }
  return power;
}

function stabilizer(q: bigint, mark: TrialityPowerMark): Stabilizer {
  const point = mark.coordinates;
  const order = point.reduce((n, x) => lcm(n, x.denominator), 1n);
  if (gcd(q, order) !== 1n) {
    throw new RangeError('Torus coordinate orders must be prime to the characteristic');
  }

  const powers = new Set([1n % order]);
  for (const image of images(q, mark)) {
    if (
      image.length !== point.length ||
      image.reduce((n, x) => lcm(n, x.denominator), 1n) !== order
    ) {
      throw new RangeError('Orbit images must have the same dimension and order as the point');
    }
    const a = matchingPower(point, image);
    if (a !== undefined) {
      powers.add(a);
    }
  }
  for (const a of powers) {
    for (const b of powers) {
      if (!powers.has((a * b) % order)) {
        throw new RangeError('The supplied orbit does not give a subgroup of unit powers');
      }
    }
  }
  return { order, powers };
}

/**
 * Determine relative triality torus labels up to coherent powering, using one
 * identification of roots of unity for all marks. Each anchor fixes a point
 * or a normalizer orbit. The target need not be fixed.
 * @throws RangeError for nonrational embedded points or incompatible orbit data.
 * @example
 * const point = { coordinates: [new Rational(1, 7)] };
 * const choices = trialityPowerChoices(3, point);
 * choices.transport(3).dualPower; // 5n
 */
export function trialityPowerChoices(
  fieldSize: number | bigint,
  target: TrialityPowerMark,
  anchors: readonly TrialityPowerMark[] = [],
): TrialityPowerChoices {
  const { q } = finiteField(fieldSize, 0);
  const { order, powers } = stabilizer(q, target);
  const fixed = anchors
    .map((mark) => stabilizer(q, mark))
    .sort((a, b) => a.powers.size - b.powers.size);
  const modulus = fixed.reduce((m, x) => lcm(m, x.order), order);
  function accepts(power: number | bigint): boolean {
    const a = integer(power);
    return gcd(a, modulus) === 1n && fixed.every((x) => x.powers.has(residue(a, x.order)));
  }

  // Extend a prescribed target power to the anchors, without enumerating units
  // of the possibly much larger joint exponent.
  function lift(a: bigint, m: bigint, i: number): bigint | undefined {
    if (i === fixed.length) {
      return a;
    }
    const anchor = fixed[i];
    for (const b of anchor.powers) {
      const next = combine(a, m, b, anchor.order);
      if (next !== undefined) {
        const result = lift(next, lcm(m, anchor.order), i + 1);
        if (result !== undefined) {
          return result;
        }
      }
    }
    return undefined;
  }

  return Object.freeze({
    modulus,
    accepts,
    transport(power: number | bigint): { readonly pointPower: bigint; readonly dualPower: bigint } {
      if (!accepts(power)) {
        throw new RangeError('Choose a unit preserving the supplied anchors');
      }
      const pointPower = residue(integer(power), modulus);
      return Object.freeze({ pointPower, dualPower: modularInverse(pointPower, modulus) });
    },
    *representativePowers(): Generator<bigint, void, undefined> {
      const subgroup = [...powers].filter((a) => lift(a, order, 0) !== undefined);
      let step = 1n;
      for (const anchor of fixed) {
        if (anchor.powers.size === 1) {
          step = lcm(step, gcd(anchor.order, order));
        }
      }
      for (let a = 1n; a <= order; a += step) {
        if (gcd(a, order) !== 1n || subgroup.some((h) => (a * h) % order < a % order)) {
          continue;
        }
        const choice = lift(a % order, order, 0);
        if (choice !== undefined) {
          yield choice;
        }
      }
    },
  });
}
