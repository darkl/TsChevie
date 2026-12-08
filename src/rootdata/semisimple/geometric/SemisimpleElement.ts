import { integer, lcm, Rational } from '../../../algebra/Rational.js';
import { validateMatrix } from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatum } from '../../RootDatum.js';
import type { TorusPullbackMatrix, TorsionCoordinate } from './SemisimpleTypes.js';
import { moduloOne, pairing, reflectLift, requireDatum } from './TorsionCoordinates.js';

/**
 * An exact torsion point of the maximal torus, represented in Y(T) tensor Q/Z.
 * Coordinate r means exp(2*pi*i*r) in the dual ambient character basis. Over
 * characteristic p, use points whose order is prime to p. The root datum retains
 * the isogeny form and every central-torus direction.
 */
export class SemisimpleElement {
  /** Original integral root datum; arithmetic and conjugacy retain this owner. */
  readonly W: RootDatum;
  /** Reduced phases in [0,1), in the full cocharacter basis. */
  readonly coordinates: readonly Rational[];
  /** Exact multiplicative order, the least common multiple of coordinate denominators. */
  readonly order: bigint;

  /**
   * Construct a torus point from one exact phase per ambient lattice coordinate.
   * @throws RangeError for a wrong coordinate count or a nonintegral numeric input.
   */
  constructor(W: RootDatum, coordinates: readonly TorsionCoordinate[]) {
    if (coordinates.length !== W.rank) {
      throw new RangeError('A semisimple element needs one coordinate per ambient lattice rank');
    }

    this.W = W;
    this.coordinates = Object.freeze(coordinates.map(moduloOne));
    this.order = this.coordinates.reduce((n, x) => lcm(n, x.denominator), 1n);
    Object.freeze(this);
  }

  /** Compare normalized coordinates in the same root datum, including its isogeny form. */
  equals(other: SemisimpleElement): boolean {
    return this.W === other.W && this.coordinates.every((x, i) => x.equals(other.coordinates[i]));
  }

  /**
   * Return the phase of an integral character evaluated at this torus point.
   * Phase zero means that the character value is one.
   * @throws RangeError for a character outside the full integral ambient coordinate space.
   */
  evaluate(character: readonly (number | bigint)[]): Rational {
    if (character.length !== this.W.rank) {
      throw new RangeError('A torus character needs the full ambient lattice rank');
    }

    const phase = this.coordinates.reduce(
      (sum, x, i) => sum.add(x.mul(integer(character[i]))),
      new Rational(0),
    );
    return moduloOne(phase);
  }

  /**
   * Multiply torus elements by adding their phases modulo one.
   * @throws RangeError if the points have different root-datum owners.
   */
  mul(other: SemisimpleElement): SemisimpleElement {
    requireDatum(this.W, other.W);
    return new SemisimpleElement(
      this.W,
      this.coordinates.map((x, i) => x.add(other.coordinates[i])),
    );
  }

  /** Return the inverse torus point, negating each phase modulo one. */
  inverse(): SemisimpleElement {
    return this.pow(-1n);
  }

  /**
   * Raise the torus point to an exact integer power; negative exponents are allowed.
   * @throws RangeError if a numeric exponent is not a safe integer.
   */
  pow(exponent: bigint | number): SemisimpleElement {
    const n = integer(exponent);
    return new SemisimpleElement(
      this.W,
      this.coordinates.map((x) => x.mul(n)),
    );
  }

  /**
   * Pull back a full integral character-row action M: phases transform by y*transpose(M).
   * This also accepts endomorphisms such as qF and preserves central directions.
   * @throws RangeError for a nonintegral matrix or dimensions other than rank by rank.
   */
  pullback(matrix: TorusPullbackMatrix): SemisimpleElement {
    validateMatrix(matrix, this.W.rank);

    if (matrix.length !== this.W.rank) {
      throw new RangeError('A torus pullback needs the full ambient square matrix');
    }

    return new SemisimpleElement(
      this.W,
      matrix.map((row) =>
        row.reduce((sum, a, i) => sum.add(this.coordinates[i].mul(integer(a))), new Rational(0)),
      ),
    );
  }

  /**
   * Pull back a Weyl word written in zero-based ambient simple reflections.
   * Character matrices multiply in written order, so the last letter acts first
   * on torus phases. Thus s.act(a.concat(b)) equals s.act(b).act(a).
   * @throws RangeError for a letter outside the ambient simple generators.
   */
  act(word: Word): SemisimpleElement {
    let coordinates = [...this.coordinates];

    for (let j = word.length - 1; j >= 0; j--) {
      const i = word[j];

      if (!Number.isSafeInteger(i) || i < 0 || i >= this.W.semisimpleRank) {
        throw new RangeError('Semisimple Weyl-word generator out of range');
      }

      coordinates = reflectLift(
        coordinates,
        this.W.simplecoroots[i],
        pairing(this.W.simpleroots[i], coordinates),
      ).map(moduloOne);
    }

    return new SemisimpleElement(this.W, coordinates);
  }

  /** Canonical exact coordinate strings, suitable for stable JSON and fixture comparisons. */
  toJSON(): readonly string[] {
    return this.coordinates.map((x) => x.toString());
  }
}

/** Internal coordinate key; callers scope their maps to one root-datum owner. */
export function semisimplePointKey(point: SemisimpleElement): string {
  return JSON.stringify(point.toJSON());
}

/**
 * Construct a torsion torus point in the actual root-datum lattice; omit phases for identity.
 * @throws RangeError for a wrong coordinate count or unsafe numeric input.
 * @example ss(rootdatum('sl', 2), [new Rational(1, 2)]).order; // 2n
 */
export function ss(
  W: RootDatum,
  coordinates: readonly TorsionCoordinate[] = Array<number>(W.rank).fill(0),
): SemisimpleElement {
  return new SemisimpleElement(W, coordinates);
}
