import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { gcd, Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { eigenvaluePhase, rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SpinReturnSign } from '../spin/SpinReturnSigns.js';

/** A power in a marked torus phase. Apply the exponent to the logarithm
 * in [0,1) before reducing the sum. A half power remembers the choice of lift. */
export interface SpinPacketPower {
  /** Zero-based dual coordinate multiplying this power. Omit for a prescribed exponent. */
  readonly coordinate?: number;
  readonly argument: EigenvalueExpression;
  readonly exponent: RationalLaurentPolynomial;
}

/** A faithful GSpin power is linear in a specified dual residue. */
export interface FaithfulGSpinPower extends SpinPacketPower {
  /** Index in characterCoordinates, including the multiplier and any norm twist. */
  readonly coordinate: number;
}

type Letter = Pick<SpinPacketPower, 'argument' | 'coordinate'>;
interface Weight<T> {
  readonly letter: T;
  readonly numerator: LaurentPolynomial;
  readonly denominator: bigint;
}

/** Accumulate exponents at the same marked argument and coordinate.
 * Before restriction the common denominator is two. After substitution
 * the prescribed powers can also have denominator four. */
export class SpinPowers<T extends Letter = Letter> {
  readonly #entries = new Map<string, Weight<T>>();

  /** Combine fractions in Z[q,q⁻¹] and remove cancelled powers immediately. */
  add(letter: T, numerator: LaurentPolynomial, denominator: bigint): void {
    const { argument, coordinate } = letter;
    if (numerator.isZero || (argument.kind === 'constant' && argument.value === 1)) {
      return;
    }
    const key = JSON.stringify([coordinate, expressionKey(argument)]);
    const old = this.#entries.get(key);
    if (old !== undefined) {
      if (old.denominator === denominator) {
        numerator = numerator.add(old.numerator);
      } else {
        const common = gcd(denominator, old.denominator);
        numerator = numerator
          .mul(old.denominator / common)
          .add(old.numerator.mul(denominator / common));
        denominator *= old.denominator / common;
      }
    }
    if (numerator.isZero) {
      this.#entries.delete(key);
    } else {
      this.#entries.set(key, { letter, numerator, denominator });
    }
  }

  /** Return reduced powers in first occurrence order. */
  finish(): readonly (T & Pick<SpinPacketPower, 'exponent'>)[] {
    return Object.freeze(
      Array.from(this.#entries.values(), ({ letter, numerator, denominator }) =>
        Object.freeze({
          ...letter,
          exponent: new RationalLaurentPolynomial(numerator, denominator),
        }),
      ),
    );
  }
}

interface Phase {
  readonly powers: readonly SpinPacketPower[];
  readonly sourceSign?: SpinReturnSign;
}

/** Order-independent key on a single return spectrum. Different heights or
 * Witt forms can have different primitive signs at the same torus character. */
export function spinPhaseKey({ powers, sourceSign }: Phase): string {
  return JSON.stringify([
    sourceSign?.height,
    sourceSign?.form,
    powers.map((p) => [p.coordinate, expressionKey(p.argument), p.exponent.toString()]).sort(),
  ]);
}

/** Pair prescribed and variable powers with the marked logarithms in turns.
 * Reduction modulo one follows the entire pairing, including all half determinants. */
export function spinPhase(
  powers: readonly SpinPacketPower[],
  field: bigint,
  values: ReadonlyMap<string, Rational>,
  residues: readonly bigint[],
): CyclotomicNumber {
  let angle = new Rational(0);
  for (const { argument, coordinate, exponent } of powers) {
    let turns = eigenvaluePhase(argument, field, values);
    if (coordinate !== undefined) {
      turns = turns.mul(residues[coordinate]);
    }
    angle = angle.add(turns.mul(exponent.evaluate(field)));
  }
  return rootOfUnity(moduloOne(angle));
}
