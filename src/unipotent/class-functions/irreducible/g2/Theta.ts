import {
  CyclotomicHalfPolynomial as Poly,
  type CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { LaurentPolynomial, ONE, ZERO, q } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { rootOfUnity, specializeTheta } from '../../symbolic/EigenvalueSpecialization.js';
import type { Expansion, G2ClassFamily, MarkedClass } from './Jordan.js';
import type { G2ParameterDomain, G2PolynomialMatrix } from './Parameters.js';

/** A bilinear exponent k^t N j / d in turns, with [1] substituted for an empty coordinate tuple. */
export interface G2Theta {
  readonly numerator: G2PolynomialMatrix;
  readonly denominator: LaurentPolynomial;
}

/** A Green coefficient times exp(2πi theta). */
export interface G2CharacterTerm {
  readonly coefficient: Poly;
  readonly theta: G2Theta;
}

type Residues = readonly (number | bigint)[];

/** A sum on the two indicated parameter domains. The empty sum is zero on those domains. */
export interface G2CharacterExpression {
  /** A projection retains just the ordinary Deligne–Lusztig contribution. */
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterDomain: G2ParameterDomain;
  readonly column: G2ClassFamily;
  readonly terms: readonly G2CharacterTerm[];
  /** Evaluate the phases at q, keeping q formal in every Green coefficient. */
  polynomialValue(fieldSize: number | bigint, character?: Residues, eigenvalues?: Residues): Poly;
  /** Evaluate phases and Green coefficients exactly at a compatible prime power. */
  specialize(
    fieldSize: number | bigint,
    character?: Residues,
    eigenvalues?: Residues,
  ): CyclotomicRadicalValue;
}

// All nonconstant denominators are monic torus orders. A constant
// denominator retains any unresolved dependence on the field residue.
function remainder(value: LaurentPolynomial, modulus: LaurentPolynomial) {
  if (modulus.degree === 0) {
    const m = modulus.coefficient(0);
    return new LaurentPolynomial(
      value.coefficients.map((x) => {
        const r = ((x % m) + m) % m;
        if (2n * r > m) {
          return r - m;
        }
        return r;
      }),
      value.valuation,
    );
  }
  let p = value;
  while (p.degree >= modulus.degree) {
    p = p.sub(modulus.mul(p.coefficient(p.degree)).shift(p.degree - modulus.degree));
  }
  return p;
}

function freezeTheta(matrix: G2PolynomialMatrix, denominator: LaurentPolynomial): G2Theta {
  return Object.freeze({
    numerator: Object.freeze(matrix.map((row) => Object.freeze(row))),
    denominator,
  });
}

function zeroTheta(row: G2ParameterDomain, column: G2ParameterDomain) {
  return freezeTheta(
    row.numerator[0].map(() => column.numerator[0].map(() => ZERO)),
    ONE,
  );
}

// On the torus with action D the integral weight is x^t(qD-I). The class
// representative in this torus is A y. When only the class varies we can
// instead cancel the point modulus using (qD-I) A y.
function phase(row: G2ParameterDomain, column: G2ParameterDomain, D: Matrix, A: Matrix): G2Theta {
  if (row.series === 'G2' || column.series === 'G2') {
    return zeroTheta(row, column);
  }
  const DA = multiply(D, A);
  let cancel = ONE,
    denominator = row.denominator.mul(column.denominator);
  if (row.moduli.length !== 0) {
    cancel = row.denominator;
    denominator = column.denominator;
  } else if (column.moduli.length !== 0) {
    cancel = column.denominator;
    denominator = row.denominator;
  }
  const matrix = transpose(row.numerator).map((x) =>
    transpose(column.numerator).map((y) => {
      let entry = ZERO;
      for (const [i, a] of x.entries()) {
        for (const [j, b] of y.entries()) {
          entry = entry.add(a.mul(q.mul(DA[i][j]).sub(A[i][j])).mul(b));
        }
      }
      return remainder(entry.divExact(cancel), denominator);
    }),
  );
  if (matrix.every((line) => line.every((x) => x.isZero))) {
    return zeroTheta(row, column);
  }
  return freezeTheta(matrix, denominator);
}

// The value of a torus character at a fixed point has order dividing
// both orders. On the order-three pair the numerator is divisible by 3
// (all upper right Weyl entries are). Thus q mod 3 resolves the ninths.
// On the involution pair, keep exp(2πi(q-1)/4) if q mod 4 is still open.
function fixedTerm(
  row: G2ParameterDomain,
  column: G2ParameterDomain,
  phase: G2Theta,
  coefficient: Poly,
): G2CharacterTerm {
  const theta = zeroTheta(row, column);
  if (row.series !== column.series) {
    return { theta, coefficient };
  }
  const field = row.field;
  const entry = phase.numerator[0][0];
  const slope = entry.coefficient(1);
  let residue = 1;
  let residual = theta;
  if (row.series === 'order3' && field.characteristic !== 3) {
    residue = field.qMod3;
  } else if (row.series === 'involution' && field.characteristic !== 2) {
    residue = field.qMod4 ?? 1;
    if (field.qMod4 === undefined && slope % 2n !== 0n) {
      residual = freezeTheta([[q.sub(1)]], LaurentPolynomial.of(4));
    }
  }
  const exponent = new Rational(
    entry.coefficient(0) + BigInt(residue) * slope,
    phase.denominator.coefficient(0),
  );
  return { theta: residual, coefficient: coefficient.scale(rootOfUnity(moduloOne(exponent))) };
}

function torusTerms(
  row: G2ParameterDomain,
  expansion: Expansion,
  column: MarkedClass,
  project: boolean,
) {
  const terms = new Map<string, G2CharacterTerm>();
  const domain = column.family.domain;

  // Only the trivial dual point has these nonprincipal terms. All have
  // phase zero, so collect them with the ordinary terms before cancellation.
  if (!project && expansion.native !== undefined && column.contrasts.length !== 0) {
    const theta = zeroTheta(row, domain);
    const weights = expansion.native.fourier;
    const coefficient = column.contrasts.reduce(
      (sum, { index, value }) => sum.add(value.scale(new Rational(weights[index], 6))),
      Poly.of(ZERO),
    );
    if (!coefficient.isZero) {
      terms.set(JSON.stringify(theta), Object.freeze({ theta, coefficient }));
    }
  }

  for (const torus of expansion.tori) {
    for (const position of column.positions(torus.action)) {
      if (position.green.isZero) {
        continue;
      }

      let theta = phase(row, domain, torus.action, position.action);
      let coefficient = position.green.scale(torus.weight);
      if (row.moduli.length === 0 && domain.moduli.length === 0 && !theta.denominator.equals(ONE)) {
        ({ theta, coefficient } = fixedTerm(row, domain, theta, coefficient));
      }

      const key = JSON.stringify(theta);
      const previous = terms.get(key);
      if (previous !== undefined) {
        coefficient = coefficient.add(previous.coefficient);
      }
      if (coefficient.isZero) {
        terms.delete(key);
      } else {
        terms.set(key, Object.freeze({ coefficient, theta }));
      }
    }
  }
  return [...terms.values()];
}

/** Combine the marked Green terms, using the full native G2 block on unipotent columns. */
export function characterExpression(
  row: G2ParameterDomain,
  expansion: Expansion,
  marked: MarkedClass,
  project: boolean,
): G2CharacterExpression {
  const column = marked.family;
  let kind: G2CharacterExpression['kind'] = 'irreducible';
  let terms: G2CharacterTerm[] = [];
  if (!project && expansion.native !== undefined && column.series === 'G2') {
    const coefficient = expansion.native.values[marked.column];
    if (!coefficient.isZero) {
      terms.push(Object.freeze({ coefficient, theta: zeroTheta(row, column.domain) }));
    }
  } else {
    if (!expansion.uniform && project) {
      kind = 'uniform-projection';
    }
    terms = torusTerms(row, expansion, marked, project);
  }

  function polynomialValue(size: number | bigint, k: Residues = [], j: Residues = []): Poly {
    row.coordinates(size, k);
    column.domain.coordinates(size, j);
    let total = Poly.of(ZERO);
    for (const term of terms) {
      total = total.add(term.coefficient.scale(specializeTheta(term.theta, size, k, j)));
    }
    return total;
  }

  return Object.freeze({
    kind,
    characterDomain: row,
    column,
    terms: Object.freeze(terms),
    polynomialValue,
    specialize(size: number | bigint, k?: Residues, j?: Residues): CyclotomicRadicalValue {
      return polynomialValue(size, k, j).evaluate(size);
    },
  });
}
