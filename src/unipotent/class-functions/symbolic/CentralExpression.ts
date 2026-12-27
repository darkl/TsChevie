import type {
  CyclotomicHalfPolynomial,
  CyclotomicRadicalValue,
} from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { primePower } from '../../../algebra/FiniteField.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import { integer, type Rational } from '../../../algebra/Rational.js';
import { moduloOne } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { centralFrobenius, torusDiscrepancy } from './CentralTorus.js';
import { rootOfUnity } from './EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from './ExpressionTypes.js';
import {
  freezePolynomialMatrix,
  inversePencil,
  torusCoordinates,
  torusTurns,
} from './TorusPhase.js';

type Integral = readonly (number | bigint)[];

// The torus pairing needs the field size only, even for a large prime.
function validatedSize(size: number | bigint): bigint {
  const q = integer(size);
  primePower(q);
  return q;
}

/** Integral representatives of a central weight and a rational point in the same paired bases. */
export interface CentralTorusCoordinates {
  /** Character on the saturated centre, modulo the rows of qF−I. */
  readonly weight: Integral;
  /** Column j representing the point (qF−I)⁻¹j, modulo the columns of qF−I. */
  readonly digits: Integral;
}

/** An exact central torus pairing before choosing a field or either integral representative. */
export interface CentralTorusExpression {
  /** Finite action F on point columns. */
  readonly frobenius: Matrix;
  /** Turns kᵀNj/d, where N/d=(qF−I)⁻¹. */
  readonly theta: {
    readonly numerator: readonly (readonly LaurentPolynomial[])[];
    readonly denominator: LaurentPolynomial;
  };
  /** Convert a rational point in turns to integral coordinates, checking qF-fixity. */
  digits(fieldSize: number | bigint, phases: readonly Rational[]): readonly bigint[];
  /** Recover the point in turns with each coordinate in [0,1). */
  point(fieldSize: number | bigint, digits: Integral): readonly Rational[];
  /** Specialize the pairing, independently of any derived character. */
  specialize(fieldSize: number | bigint, coordinates: CentralTorusCoordinates): CyclotomicNumber;
}

/** Combine a derived spectrum and class with an integral central pairing. */
export interface CentralCharacterSpecialization extends DeligneLusztigExpressionSpecialization {
  /** Required for a central factor. Omit for an untwisted vector expression. */
  readonly central?: CentralTorusCoordinates;
}

/** A factored expression. Multiply the sum of the sources by the common central phase. */
export interface CentralCharacterExpression {
  readonly central: CentralTorusExpression;
  /** Resolve torus phases, preserving all polynomial coefficients. */
  polynomialValue(options: CentralCharacterSpecialization): CyclotomicHalfPolynomial;
  /** Resolve phases and evaluate the resulting polynomial at the same field size. */
  specialize(options: CentralCharacterSpecialization): CyclotomicRadicalValue;
}

/** Pair an integral weight with a point in the Frobenius quotient, including a trivial centre. */
export function centralTorusExpression(action: Matrix): CentralTorusExpression {
  const n = action.length;
  const frobenius = centralFrobenius(n, action);
  const { numerator, denominator } = inversePencil(frobenius);
  const theta = Object.freeze({ numerator: freezePolynomialMatrix(numerator), denominator });
  function check(values: Integral) {
    if (values.length !== n) {
      throw new RangeError('Supply one integral coordinate per central direction');
    }
    return values.map(integer);
  }
  return Object.freeze({
    frobenius,
    theta,
    digits(size: number | bigint, phases: readonly Rational[]): readonly bigint[] {
      if (phases.length !== n) {
        throw new RangeError('Supply one point coordinate per central direction');
      }
      const error = torusDiscrepancy(validatedSize(size), frobenius, phases);
      if (error.some((x) => x.denominator !== 1n)) {
        throw new RangeError('Expected a rational point of this central torus');
      }
      return Object.freeze(error.map((x) => x.numerator));
    },
    point(size: number | bigint, digits: Integral): readonly Rational[] {
      return Object.freeze(
        torusCoordinates(theta, validatedSize(size), check(digits)).map(moduloOne),
      );
    },
    specialize(
      size: number | bigint,
      { weight, digits }: CentralTorusCoordinates,
    ): CyclotomicNumber {
      return rootOfUnity(torusTurns(theta, validatedSize(size), check(weight), check(digits)));
    },
  });
}

/** Keep central and derived digits independent until the field and all spectral starts are supplied. */
export function centralProduct(
  central: CentralTorusExpression,
  source: (options: CentralCharacterSpecialization) => CyclotomicHalfPolynomial,
  zeroOffSubgroup: boolean = false,
): CentralCharacterExpression {
  function polynomialValue(options: CentralCharacterSpecialization) {
    const value = source(options);
    if (options.central === undefined) {
      if (central.frobenius.length !== 0 && !zeroOffSubgroup) {
        throw new RangeError('Supply the central weight and point digits');
      }
      return value;
    }
    return value.scale(central.specialize(options.fieldSize, options.central));
  }
  return {
    central,
    polynomialValue,
    specialize(options: CentralCharacterSpecialization): CyclotomicRadicalValue {
      return polynomialValue(options).evaluate(options.fieldSize);
    },
  };
}
