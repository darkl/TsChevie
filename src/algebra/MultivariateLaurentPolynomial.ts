import { Rational } from './Rational.js';
import type {
  CanonicalMultivariatePolynomial,
  LaurentPowers,
  MultivariateInput,
  MultivariatePolynomialData,
  MultivariateScalar,
  MultivariateTerm,
  MultivariateTermInput,
} from './MultivariateTypes.js';

function variableName(name: string): void {
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
    throw new RangeError('A variable name must be an ASCII identifier starting with a letter');
  }
}

function powers(input: LaurentPowers): LaurentPowers {
  const entries = new Map<string, number>();
  for (const [name, exponent] of input) {
    variableName(name);
    const sum = (entries.get(name) ?? 0) + exponent;
    if (!Number.isSafeInteger(exponent) || !Number.isSafeInteger(sum)) {
      throw new RangeError('Laurent exponents must remain safe integers');
    }
    entries.set(name, sum);
  }
  return Object.freeze(
    [...entries.keys()]
      .sort()
      .filter((name) => entries.get(name)! !== 0)
      .map((name) => Object.freeze([name, entries.get(name)!] as const)),
  );
}

function fractionPower(value: MultivariateScalar, exponent: number): Rational {
  const x = Rational.of(value);
  const n = BigInt(Math.abs(exponent));
  if (exponent < 0) {
    return new Rational(x.denominator ** n, x.numerator ** n);
  }
  return new Rational(x.numerator ** n, x.denominator ** n);
}

/**
 * An immutable element of Q[x_1^±1,...,x_r^±1] with named variables and sparse
 * exact rational coefficients. Variables commute; powers are safe integers.
 * Distinct variable sets combine naturally under addition and multiplication.
 */
export class MultivariateLaurentPolynomial {
  /** Canonical nonzero terms; named powers and coefficients are immutable. */
  readonly terms: readonly MultivariateTerm[];
  /** Sorted names of the variables actually occurring with nonzero exponent. */
  readonly variables: readonly string[];

  /**
   * Combine repeated variables, collect like monomials and remove zero terms.
   * Fractions are reduced with positive denominators by Rational.
   * @throws RangeError for malformed names, unsafe exponents or inexact number coefficients.
   */
  constructor(terms: readonly MultivariateTermInput[]) {
    const result = new Map<string, MultivariateTerm>();
    for (const term of terms) {
      const p = powers(term.powers);
      const key = JSON.stringify(p);
      const coefficient = Rational.of(term.coefficient).add(result.get(key)?.coefficient ?? 0);
      if (coefficient.numerator === 0n) {
        result.delete(key);
      } else {
        result.set(key, Object.freeze({ powers: p, coefficient }));
      }
    }
    this.terms = Object.freeze([...result.keys()].sort().map((key) => result.get(key)!));
    this.variables = Object.freeze(
      [...new Set(this.terms.flatMap((term) => term.powers.map(([name]) => name)))].sort(),
    );
    Object.freeze(this);
  }

  /** Lift an exact rational scalar, preserving an existing immutable polynomial. */
  static of(value: MultivariateInput): MultivariateLaurentPolynomial {
    if (value instanceof MultivariateLaurentPolynomial) {
      return value;
    }
    return new MultivariateLaurentPolynomial([{ powers: [], coefficient: value }]);
  }

  /**
   * Create a named indeterminate with coefficient one.
   * @throws RangeError unless name is an ASCII identifier beginning with a letter.
   * @example MultivariateLaurentPolynomial.variable('x').pow(-2).toString(); // "x^-2"
   */
  static variable(name: string): MultivariateLaurentPolynomial {
    return new MultivariateLaurentPolynomial([{ powers: [[name, 1]], coefficient: 1 }]);
  }

  /** Whether every coefficient vanishes after collecting like monomials. */
  get isZero(): boolean {
    return this.terms.length === 0;
  }

  /** Return the exact coefficient of one normalized named Laurent monomial. */
  coefficient(input: LaurentPowers): Rational {
    const key = JSON.stringify(powers(input));
    return (
      this.terms.find((term) => JSON.stringify(term.powers) === key)?.coefficient ?? new Rational(0)
    );
  }

  /** Add over the union of the variable names; rational scalars are constants. */
  add(value: MultivariateInput): MultivariateLaurentPolynomial {
    return new MultivariateLaurentPolynomial([
      ...this.terms,
      ...MultivariateLaurentPolynomial.of(value).terms,
    ]);
  }

  /** Negate every coefficient while retaining named exponents. */
  neg(): MultivariateLaurentPolynomial {
    return new MultivariateLaurentPolynomial(
      this.terms.map((term) => ({ powers: term.powers, coefficient: term.coefficient.neg() })),
    );
  }

  /** Subtract a polynomial or exact rational constant. */
  sub(value: MultivariateInput): MultivariateLaurentPolynomial {
    return this.add(MultivariateLaurentPolynomial.of(value).neg());
  }

  /** Multiply by sparse convolution and collect coincident Laurent monomials. */
  mul(value: MultivariateInput): MultivariateLaurentPolynomial {
    const b = MultivariateLaurentPolynomial.of(value);
    return new MultivariateLaurentPolynomial(
      this.terms.flatMap((a) =>
        b.terms.map((term) => ({
          powers: [...a.powers, ...term.powers],
          coefficient: a.coefficient.mul(term.coefficient),
        })),
      ),
    );
  }

  /**
   * Raise to an integer power by binary exponentiation. Negative powers apply
   * to a single nonzero monomial, the units of this rational Laurent ring.
   * @throws RangeError for unsafe/noninteger powers or a nonunit negative power.
   */
  pow(exponent: number): MultivariateLaurentPolynomial {
    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Polynomial powers must be safe integers');
    }
    if (exponent < 0) {
      if (this.terms.length !== 1) {
        throw new RangeError('Negative powers require a single nonzero monomial');
      }
      const term = this.terms[0];
      return new MultivariateLaurentPolynomial([
        {
          powers: term.powers.map(([v, e]) => [v, e * exponent] as const),
          coefficient: fractionPower(term.coefficient, exponent),
        },
      ]);
    }
    let result = MultivariateLaurentPolynomial.of(1);
    let base: MultivariateLaurentPolynomial = this;
    let n = exponent;
    while (n > 0) {
      if (n % 2 !== 0) {
        result = result.mul(base);
      }
      n = Math.floor(n / 2);
      if (n > 0) {
        base = base.mul(base);
      }
    }
    return result;
  }

  /** Compare exact normalized coefficients; rational scalars are lifted as constants. */
  equals(value: MultivariateInput): boolean {
    const b = MultivariateLaurentPolynomial.of(value);
    return (
      this.terms.length === b.terms.length &&
      this.terms.every(
        (term, i) =>
          JSON.stringify(term.powers) === JSON.stringify(b.terms[i].powers) &&
          term.coefficient.equals(b.terms[i].coefficient),
      )
    );
  }

  /**
   * Substitute exact rational values for every occurring variable.
   * @throws RangeError for a missing variable or zero raised to a negative power.
   */
  evaluate(values: Readonly<Record<string, MultivariateScalar>>): Rational {
    let result = new Rational(0);
    for (const term of this.terms) {
      let coefficient = term.coefficient;
      for (const [name, exponent] of term.powers) {
        if (!Object.hasOwn(values, name)) {
          throw new RangeError('Missing value for variable ' + name);
        }
        coefficient = coefficient.mul(fractionPower(values[name], exponent));
      }
      result = result.add(coefficient);
    }
    return result;
  }

  /**
   * Serialize exact coefficients as sorted [exponent vector, rational string]
   * pairs in the given variable basis. Extra unused variables have exponent zero.
   * @throws RangeError for repeated/invalid names or an omitted occurring variable.
   */
  toCanonical(variableOrder: readonly string[]): CanonicalMultivariatePolynomial {
    variableOrder.forEach(variableName);
    if (
      new Set(variableOrder).size !== variableOrder.length ||
      this.variables.some((v) => !variableOrder.includes(v))
    ) {
      throw new RangeError(
        'The canonical variable basis must be unique and contain every variable',
      );
    }
    return Object.freeze(
      this.terms
        .map((term) => {
          const p = new Map(term.powers);
          return Object.freeze([
            Object.freeze(variableOrder.map((v) => p.get(v) ?? 0)),
            term.coefficient.toString(),
          ] as const);
        })
        .sort((a, b) => {
          for (let i = 0; i < variableOrder.length; i++) {
            if (a[0][i] !== b[0][i]) {
              return a[0][i] - b[0][i];
            }
          }
          return 0;
        }),
    );
  }

  /** Serialize with an alphabetical variable basis and exact rational coefficients. */
  toJSON(): MultivariatePolynomialData {
    return Object.freeze({ variables: this.variables, terms: this.toCanonical(this.variables) });
  }

  /** Format a readable exact expression; canonical oracle comparisons use toCanonical. */
  toString(): string {
    if (this.isZero) {
      return '0';
    }
    const ordered = [...this.terms].sort((a, b) => {
      const weight = (term: MultivariateTerm): bigint =>
        term.powers.reduce((n, [, e]) => n + BigInt(e), 0n);
      if (weight(a) < weight(b)) {
        return 1;
      }
      if (weight(a) > weight(b)) {
        return -1;
      }
      const first = JSON.stringify(a.powers);
      const second = JSON.stringify(b.powers);
      if (first < second) {
        return -1;
      }
      if (first > second) {
        return 1;
      }
      return 0;
    });
    let result = '';
    for (const term of ordered) {
      const negative = term.coefficient.numerator < 0n;
      let coefficient = term.coefficient;
      if (negative) {
        coefficient = coefficient.neg();
      }
      let text = term.powers
        .map(([v, e]) => {
          if (e === 1) {
            return v;
          }
          return v + '^' + e;
        })
        .join('*');
      if (text.length === 0) {
        text = coefficient.toString();
      } else if (!coefficient.equals(1)) {
        text = coefficient.toString() + '*' + text;
      }
      if (result.length === 0) {
        if (negative) {
          result = '-';
        }
      } else if (negative) {
        result += ' - ';
      } else {
        result += ' + ';
      }
      result += text;
    }
    return result;
  }
}
