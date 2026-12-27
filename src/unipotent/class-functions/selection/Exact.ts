import {
  CyclotomicHalfPolynomial,
  CyclotomicRadicalValue,
  type CyclotomicHalfInput,
} from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../algebra/Rational.js';
import type {
  OrdinaryPolynomial,
  OrdinaryPoint,
  OrdinaryExactValue,
  OrdinaryFamily,
} from './Types.js';

export function polynomial(input: CyclotomicHalfInput): OrdinaryPolynomial {
  const p = CyclotomicHalfPolynomial.of(input);
  const terms = [];
  for (const [i, coefficient] of p.coefficients.entries()) {
    if (!coefficient.isZero) {
      terms.push({ twicePower: 2 * p.valuation + i, coefficient: coefficient.toJSON() });
    }
  }
  return { terms };
}

export function exact(value: CyclotomicNumber | CyclotomicRadicalValue): OrdinaryExactValue {
  let scalar: CyclotomicRadicalValue;
  if (value instanceof CyclotomicRadicalValue) {
    scalar = value;
  } else {
    scalar = new CyclotomicRadicalValue(value);
  }
  return { a: scalar.a.toJSON(), b: scalar.b.toJSON(), radicand: String(scalar.radicand) };
}

export function integer(x: number | string): bigint {
  if (
    (typeof x === 'number' && Number.isSafeInteger(x)) ||
    (typeof x === 'string' && /^-?\d+$/.test(x))
  ) {
    return BigInt(x);
  }
  throw new RangeError('Use a safe integer or a decimal integer string');
}

export function turn(x: number | string): Rational {
  if (typeof x === 'string' && /^-?\d+\/\d+$/.test(x)) {
    const [n, d] = x.split('/');
    return new Rational(BigInt(n), BigInt(d));
  }
  return new Rational(integer(x));
}

export function readPoint(point: OrdinaryPoint, row: OrdinaryFamily, column: OrdinaryFamily) {
  const character = Array.from(point.character ?? [], integer);
  const coordinates = Array.from(point.classCoordinates ?? [], integer);
  const eigenvalues = Object.fromEntries(
    Object.entries(point.eigenvalues ?? {}).map(([key, v]) => [key, turn(v)]),
  );
  const names = column.inputs.filter((i) => i.kind === 'eigenvalue').map((i) => i.name);
  if (character.length !== row.inputs.length) {
    throw new RangeError('Expected ' + row.inputs.length + ' dual character coordinates');
  }
  if (
    coordinates.length !== column.inputs.length - names.length ||
    Object.keys(eigenvalues).length !== names.length ||
    names.some((n) => !Object.hasOwn(eigenvalues, n))
  ) {
    throw new RangeError(
      'Supply exactly these class inputs: ' + column.inputs.map((i) => i.name).join(', '),
    );
  }
  const { central } = point;
  const fieldSize = integer(point.fieldSize);
  if (central === undefined) {
    return { fieldSize, character, coordinates, eigenvalues };
  }
  if (column.domain.kind !== 'determinant' && column.domain.kind !== 'triality') {
    throw new RangeError('Central coordinates require a type A determinant or triality family');
  }
  if (central.torus !== undefined && central.digits !== undefined) {
    throw new RangeError('Choose either torus turns or Smith digits');
  }
  const { extension } = central;
  if (
    extension !== undefined &&
    (column.domain.kind !== 'determinant' ||
      !Number.isSafeInteger(extension) ||
      extension < 0 ||
      extension >= column.domain.central.extensionCount)
  ) {
    throw new RangeError('Choose an allowed scalar extension of this row');
  }
  let rank: number;
  if (column.domain.kind === 'triality') {
    rank = column.domain.central.basis.length;
  } else {
    rank = column.domain.central.variables.length;
  }
  for (const vector of [central.torus, central.weight, central.digits]) {
    if (vector !== undefined && vector.length !== rank) {
      throw new RangeError('Supply one coordinate per central torus direction');
    }
  }
  return {
    fieldSize,
    character,
    coordinates,
    eigenvalues,
    central: {
      extension,
      weight: central.weight?.map(integer),
      torus: central.torus?.map(turn),
      digits: central.digits?.map(integer),
    },
  };
}

export type NativePoint = ReturnType<typeof readPoint>;
