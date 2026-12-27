import { Rational } from '../../../algebra/Rational.js';
import type { RootDatum } from '../../RootDatum.js';
import type { TorsionCoordinate } from './SemisimpleTypes.js';

/** Canonical representative in [0,1), with a reduced positive denominator. */
export function moduloOne(value: TorsionCoordinate): Rational {
  const x = Rational.of(value);
  let n = x.numerator % x.denominator;

  if (n < 0n) {
    n += x.denominator;
  }

  return new Rational(n, x.denominator);
}

/** Exact real-valued pairing before reduction modulo the integral cocharacter lattice. */
export function pairing(
  character: readonly (number | bigint)[],
  coordinates: readonly Rational[],
): Rational {
  return coordinates.reduce((sum, x, i) => sum.add(x.mul(character[i])), new Rational(0));
}

/** Reflect a lift in Y tensor Q; affine reflections use phase-1 in place of phase. */
export function reflectLift(
  coordinates: readonly Rational[],
  coroot: readonly number[],
  phase: Rational,
): Rational[] {
  return coordinates.map((x, i) => x.sub(phase.mul(coroot[i])));
}

/** Operations compare torus points in the same specified integral root datum. */
export function requireDatum(W: RootDatum, owner: RootDatum): void {
  if (owner !== W) {
    throw new RangeError('Semisimple elements must belong to the supplied root datum');
  }
}

/** Validate an explicit enumeration budget without rounding or silently truncating. */
export function enumerationBudget(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`${name} must be a positive safe integer`);
  }

  return value;
}
