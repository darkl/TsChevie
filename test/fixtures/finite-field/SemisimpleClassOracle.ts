// Independent polynomial classification and eigenvalue phases for finite-field fixtures.
import assert from 'node:assert/strict';
import {
  fieldEmbedding,
  monicPolynomials,
  polynomialQuotient,
  polynomialValue,
  type FixtureField,
} from './FiniteField.ts';

export type MatrixForm = 'general' | 'special' | 'projective';

function permutations(n: number): number[][] {
  if (n === 0) {
    return [[]];
  }
  return permutations(n - 1).flatMap((p) =>
    Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]),
  );
}

function phase(n: number, denominator: number): string {
  n = ((n % denominator) + denominator) % denominator;
  let a = n;
  let b = denominator;
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  n /= a;
  denominator /= a;
  if (denominator === 1) {
    return String(n);
  }
  return `${n}/${denominator}`;
}

function coordinates(
  exponents: readonly number[],
  denominator: number,
  form: MatrixForm,
): string[] {
  if (form === 'general') {
    return exponents.map((a) => phase(a, denominator));
  }
  if (form === 'projective') {
    return exponents.slice(1).map((b, i) => phase(exponents[i] - b, denominator));
  }
  const result: string[] = [];
  let sum = 0;
  for (const exponent of exponents.slice(0, -1)) {
    sum += exponent;
    result.push(phase(sum, denominator));
  }
  assert.equal(exponents.reduce((total, a) => total + a, 0) % denominator, 0);
  return result;
}

function characterMatrix(permutation: readonly number[], form: MatrixForm): number[][] {
  const inverse = Array<number>(permutation.length);
  for (const [i, image] of permutation.entries()) {
    inverse[image] = i;
  }
  if (form === 'general') {
    return inverse.map((image) => inverse.map((_, i) => Number(i === image)));
  }
  const rank = inverse.length - 1;
  return Array.from({ length: rank }, (_, i) => {
    const row = Array<number>(rank).fill(0);
    if (form === 'projective') {
      const a = inverse[i];
      const b = inverse[i + 1];
      for (let j = Math.min(a, b); j < Math.max(a, b); j++) {
        if (a < b) {
          row[j] = 1;
        } else {
          row[j] = -1;
        }
      }
    } else {
      for (let j = 0; j <= i; j++) {
        const image = inverse[j];
        if (image < rank) {
          row[image]++;
        }
        if (image > 0) {
          row[image - 1]--;
        }
      }
    }
    return row;
  });
}

/** Recover the entire eigenvalue multiset in a recorded cyclic splitting field. */
export function spectralClass(
  polynomial: readonly number[],
  base: FixtureField,
  extension: FixtureField,
  form: MatrixForm,
  frobeniusPower: number,
): { coordinates: string[]; exponents: number[]; connectedFrobenius: number[][] } {
  const embed = fieldEmbedding(base, extension);
  let rest = polynomial.map(embed);
  const exponents: number[] = [];
  let root = 1;
  for (let exponent = 0; exponent < extension.size - 1; exponent++) {
    while (rest.length > 1 && polynomialValue(rest, root, extension) === 0) {
      exponents.push(exponent);
      const quotient = polynomialQuotient(rest, [extension.neg(root), 1], extension);
      assert(quotient !== undefined);
      rest = quotient;
    }
    root = extension.mul(root, extension.generator);
  }
  assert.equal(rest.length, 1, 'The splitting field must contain every eigenvalue');
  assert.equal(exponents.length, polynomial.length - 1);
  const denominator = extension.size - 1;
  let ordered = exponents;
  let point = coordinates(ordered, denominator, form);
  for (const permutation of permutations(exponents.length)) {
    const candidate = permutation.map((i) => exponents[i]);
    const candidatePoint = coordinates(candidate, denominator, form);
    if (JSON.stringify(candidatePoint) < JSON.stringify(point)) {
      ordered = candidate;
      point = candidatePoint;
    }
  }
  const used = new Set<number>();
  const galois = ordered.map((a) => {
    const image = (((frobeniusPower * a) % denominator) + denominator) % denominator;
    const position = ordered.findIndex((b, i) => b === image && !used.has(i));
    assert(position >= 0, 'Eigenvalues must be stable under the actual field action');
    used.add(position);
    return position;
  });
  let matrix = characterMatrix(galois, form);
  if (frobeniusPower < 0) {
    matrix = matrix.map((row) => row.map((x) => -x));
  }
  return { coordinates: point, exponents: ordered, connectedFrobenius: matrix };
}

export function generalLinearOrder(q: number, n: number): number {
  let result = 1;
  for (let i = 0; i < n; i++) {
    result *= q ** n - q ** i;
  }
  assert(Number.isSafeInteger(result));
  return result;
}

function factorDegrees(
  input: readonly number[],
  field: FixtureField,
): { degree: number; multiplicity: number }[] {
  let rest = [...input];
  const factors: { degree: number; multiplicity: number }[] = [];
  for (let degree = 1; 2 * degree <= rest.length - 1; degree++) {
    for (const polynomial of monicPolynomials(field, degree)) {
      let multiplicity = 0;
      while (rest.length >= polynomial.length) {
        const quotient = polynomialQuotient(rest, polynomial, field);
        if (quotient === undefined) {
          break;
        }
        rest = quotient;
        multiplicity++;
      }
      if (multiplicity > 0) {
        factors.push({ degree, multiplicity });
      }
    }
  }
  if (rest.length > 1) {
    factors.push({ degree: rest.length - 1, multiplicity: 1 });
  }
  return factors;
}

/** Semisimple GL classes are monic nonzero-constant polynomials, with no squarefree restriction. */
export function polynomialSemisimpleClasses(
  field: FixtureField,
  n: number,
  projective: boolean,
): {
  groupOrder: number;
  classes: { polynomial: number[]; centralizerOrder: number }[];
} {
  const seen = new Set<string>();
  const classes: { polynomial: number[]; centralizerOrder: number }[] = [];
  let divisor = 1;
  if (projective) {
    divisor = field.size - 1;
  }
  const groupOrder = generalLinearOrder(field.size, n) / divisor;
  for (const polynomial of monicPolynomials(field, n)) {
    if (polynomial[0] === 0 || seen.has(JSON.stringify(polynomial))) {
      continue;
    }
    let stabilizer = 1;
    if (projective) {
      stabilizer = 0;
      for (let scalar = 1; scalar < field.size; scalar++) {
        const scaled = polynomial.map((a, i) => field.mul(a, field.pow(scalar, n - i)));
        seen.add(JSON.stringify(scaled));
        if (JSON.stringify(scaled) === JSON.stringify(polynomial)) {
          stabilizer++;
        }
      }
    }
    const connected = factorDegrees(polynomial, field).reduce(
      (order, factor) =>
        order * generalLinearOrder(field.size ** factor.degree, factor.multiplicity),
      1,
    );
    const centralizerOrder = (connected * stabilizer) / divisor;
    assert(Number.isSafeInteger(centralizerOrder));
    assert.equal(groupOrder % centralizerOrder, 0);
    classes.push({ polynomial, centralizerOrder });
  }
  return { groupOrder, classes };
}
