import type { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { integer, Rational, safeNumber } from '../../../algebra/Rational.js';
import { moduloOne } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { finiteField } from '../../FiniteField.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
  GeneralLinearEigenvalueType,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';

export function eigenvaluePhase(
  expression: EigenvalueExpression,
  q: bigint,
  eigenvalues: ReadonlyMap<string, Rational>,
): Rational {
  if (expression.kind === 'constant') {
    if (expression.value === -1) {
      return new Rational(1, 2);
    }
    return new Rational(0);
  }
  if (expression.kind === 'even-square-root') {
    const mu = eigenvaluePhase(expression.value, q, eigenvalues);
    if (q % 2n !== 0n || !moduloOne(mu.mul(q - 1n)).equals(0)) {
      throw new RangeError('The unique multiplier root requires a base-field element and even q');
    }
    // 2*(q/2) = 1 modulo q-1. Halving a rational phase could give order 2(q-1).
    return moduloOne(mu.mul(q / 2n));
  }
  if (expression.kind === 'power') {
    return moduloOne(eigenvaluePhase(expression.value, q, eigenvalues).mul(expression.exponent));
  }
  if (expression.kind === 'eigenvalue') {
    const value = eigenvalues.get(expression.name);
    if (value === undefined) {
      throw new RangeError(`Missing eigenvalue parameter ${expression.name}`);
    }
    return value;
  }
  if (expression.kind === 'frobenius') {
    return moduloOne(
      eigenvaluePhase(expression.value, q, eigenvalues).mul(q ** BigInt(expression.power)),
    );
  }
  if (expression.kind === 'norm') {
    let exponent = 0n;
    for (let i = 0; i < expression.fromDegree; i += expression.toDegree) {
      exponent += q ** BigInt(i);
    }
    return moduloOne(eigenvaluePhase(expression.value, q, eigenvalues).mul(exponent));
  }
  return moduloOne(
    expression.factors.reduce(
      (sum, factor) => sum.add(eigenvaluePhase(factor, q, eigenvalues)),
      new Rational(0),
    ),
  );
}

/** Evaluate an exact reduced phase in turns. */
export function rootOfUnity(value: Rational): CyclotomicNumber {
  return CyclotomicNumber.rootOfUnity(safeNumber(value.denominator), safeNumber(value.numerator));
}

type PhaseEntry = LaurentPolynomial | CyclotomicHalfPolynomial;
type Residues = readonly (number | bigint)[];

/** Evaluate exp(2πi kᵀNj/d) on validated torus parameters, with [1] for a fixed label. */
export function specializeTheta(
  theta: {
    readonly numerator: readonly (readonly PhaseEntry[])[];
    readonly denominator: PhaseEntry;
  },
  size: number | bigint,
  k: Residues,
  j: Residues,
): CyclotomicNumber {
  let sum = 0n;
  for (const [i, line] of theta.numerator.entries()) {
    for (const [l, entry] of line.entries()) {
      sum += integer(k[i] ?? 1) * entry.evaluate(size).toBigInt() * integer(j[l] ?? 1);
    }
  }
  return rootOfUnity(moduloOne(new Rational(sum, theta.denominator.evaluate(size).toBigInt())));
}

// Torsion phases represent nonzero elements automatically. Check exact orbit
// lengths and disjointness before evaluating even an empty symbolic expression.
function parameters(
  parameter: readonly GeneralLinearEigenvalueType[],
  options: DeligneLusztigExpressionSpecialization,
  q: bigint,
): ReadonlyMap<string, Rational> {
  const values = new Map<string, Rational>();
  for (const primary of parameter) {
    if (!Object.hasOwn(options.eigenvalues, primary.eigenvalue)) {
      throw new RangeError(`Missing eigenvalue parameter ${primary.eigenvalue}`);
    }
    const value = moduloOne(options.eigenvalues[primary.eigenvalue]);
    if (!moduloOne(value.mul(q ** BigInt(primary.degree) - 1n)).equals(0)) {
      throw new RangeError('An eigenvalue must lie in its declared extension field');
    }
    for (let power = 1; power < primary.degree; power++) {
      if (moduloOne(value.mul(q ** BigInt(power))).equals(value)) {
        throw new RangeError('An eigenvalue must have the declared exact Frobenius orbit length');
      }
    }
    for (const other of parameter) {
      const previous = values.get(other.eigenvalue);
      if (previous !== undefined && other.degree === primary.degree) {
        for (let power = 0; power < primary.degree; power++) {
          if (moduloOne(previous.mul(q ** BigInt(power))).equals(value)) {
            throw new RangeError(
              'Different primary parameters must have disjoint Frobenius orbits',
            );
          }
        }
      }
    }
    values.set(primary.eigenvalue, value);
  }
  return values;
}

/** Specialize a formal character sum only after checking its finite-field assumptions. */
export function specializeExpression(
  parameter: readonly GeneralLinearEigenvalueType[],
  determinant: EigenvalueExpression,
  degrees: readonly number[],
  terms: readonly DeligneLusztigExpressionTerm[],
  options: DeligneLusztigExpressionSpecialization,
): SpecializedDeligneLusztigExpression {
  const q = finiteField(options.fieldSize, 0).q;
  const values = parameters(parameter, options, q);
  return specializeExpressionTerms(
    q,
    values,
    determinant,
    degrees.length,
    terms,
    options.character,
  );
}

/** Specialize exact Green/theta terms with a validated field and variable assignment. */
export function specializeExpressionTerms(
  q: bigint,
  values: ReadonlyMap<string, Rational>,
  determinant: EigenvalueExpression,
  coordinateCount: number,
  terms: readonly DeligneLusztigExpressionTerm[],
  selectedCharacter?: readonly (number | bigint)[],
): SpecializedDeligneLusztigExpression {
  let character: readonly (number | bigint)[] = Array<bigint>(coordinateCount).fill(0n);
  if (selectedCharacter !== undefined) {
    character = selectedCharacter;
  }
  if (character.length !== coordinateCount) {
    throw new RangeError('A symbolic torus character needs one exponent per torus cycle');
  }
  const exponents = character.map(integer);
  let value = CyclotomicNumber.of(0);
  const summands = terms.map((term) => {
    const thetaPhase = moduloOne(
      term.theta.argument.reduce(
        (sum, argument, i) => sum.add(eigenvaluePhase(argument, q, values).mul(exponents[i])),
        new Rational(0),
      ),
    );
    const theta = rootOfUnity(thetaPhase);
    const coefficient = term.coefficient.evaluate(q).toBigInt();
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ coefficient, theta, contribution });
  });
  return Object.freeze({
    fieldSize: q,
    value,
    determinant: rootOfUnity(eigenvaluePhase(determinant, q, values)),
    terms: Object.freeze(summands),
  });
}
