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

function phase(
  expression: EigenvalueExpression,
  q: bigint,
  eigenvalues: ReadonlyMap<string, Rational>,
): Rational {
  if (expression.kind === 'eigenvalue') {
    const value = eigenvalues.get(expression.name);
    if (value === undefined) {
      throw new RangeError(`Missing eigenvalue parameter ${expression.name}`);
    }
    return value;
  }
  if (expression.kind === 'frobenius') {
    return moduloOne(phase(expression.value, q, eigenvalues).mul(q ** BigInt(expression.power)));
  }
  if (expression.kind === 'norm') {
    let exponent = 0n;
    for (let i = 0; i < expression.fromDegree; i += expression.toDegree) {
      exponent += q ** BigInt(i);
    }
    return moduloOne(phase(expression.value, q, eigenvalues).mul(exponent));
  }
  return moduloOne(
    expression.factors.reduce(
      (sum, factor) => sum.add(phase(factor, q, eigenvalues)),
      new Rational(0),
    ),
  );
}

function rootOfUnity(value: Rational): CyclotomicNumber {
  return CyclotomicNumber.rootOfUnity(safeNumber(value.denominator), safeNumber(value.numerator));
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
  let character: readonly (number | bigint)[] = Array<bigint>(degrees.length).fill(0n);
  if (options.character !== undefined) {
    character = options.character;
  }
  if (character.length !== degrees.length) {
    throw new RangeError('A symbolic torus character needs one exponent per torus cycle');
  }
  const exponents = character.map(integer);
  let value = CyclotomicNumber.of(0);
  const summands = terms.map((term) => {
    const thetaPhase = moduloOne(
      term.theta.argument.reduce(
        (sum, argument, i) => sum.add(phase(argument, q, values).mul(exponents[i])),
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
    determinant: rootOfUnity(phase(determinant, q, values)),
    terms: Object.freeze(summands),
  });
}
