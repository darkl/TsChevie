// G2 traces and root convention agree with MIT Chevie.jl tbl/weylg2.jl.
// G2 data: Meinolf Geck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';

// Newton iteration stays in BigInt, including coefficients beyond number precision.
function integerSquareRoot(n: bigint): bigint {
  let value = n;
  let next = (value + 1n) / 2n;
  while (next < value) {
    value = next;
    next = (value + n / value) / 2n;
  }

  return value;
}

function rootRequired(): never {
  throw new RangeError(
    'G2 traces need a square root in the rational Laurent coefficient ring; use independent squared parameters or supply rootProduct',
  );
}

function monomialRoot(value: Polynomial): Polynomial {
  if (value.isZero) {
    return Polynomial.of(0);
  }
  if (value.terms.length !== 1) {
    return rootRequired();
  }

  const term = value.terms[0];
  if (term.coefficient.numerator < 0n || term.powers.some(([, exponent]) => exponent % 2 !== 0)) {
    return rootRequired();
  }

  const numerator = integerSquareRoot(term.coefficient.numerator);
  const denominator = integerSquareRoot(term.coefficient.denominator);
  if (
    numerator * numerator !== term.coefficient.numerator ||
    denominator * denominator !== term.coefficient.denominator
  ) {
    return rootRequired();
  }

  return new Polynomial([
    {
      powers: term.powers.map(([name, exponent]) => [name, exponent / 2] as const),
      coefficient: new Rational(numerator, denominator),
    },
  ]);
}

function rootProduct(u: Polynomial, v: Polynomial, chosen: Polynomial | undefined): Polynomial {
  if (chosen !== undefined && !chosen.pow(2).equals(u.mul(v))) {
    throw new RangeError(
      'rootProduct must square to the product of the two parameter determinants',
    );
  }

  // These preferred extensions precede root hints in the native G2 convention.
  if (u.equals(v)) {
    return u;
  }
  if (u.equals(v.pow(3))) {
    return v.pow(2).neg();
  }
  if (v.equals(u.pow(3))) {
    return u.pow(2).neg();
  }
  if (chosen !== undefined) {
    return chosen;
  }

  return monomialRoot(u.mul(v));
}

/**
 * Six dihedral traces in native G2 row and minimal-class-word order.
 * For quadratic roots (x,y),(z,t), choose r^2=xyzt. The two-dimensional
 * rotation has determinant r^2 and trace -r; Cayley--Hamilton gives the
 * squared/cubed rotation traces -r^2 and 2r^3. Replacing r by -r gives
 * the other row. This calculation uses no parameter division.
 */
export function g2CharacterValues(
  parameters: HeckeParameters,
  chosen: Polynomial | undefined,
): HeckeCharacterValues {
  const [x, y] = parameters[0];
  const [z, t] = parameters[1];
  const r = rootProduct(x.mul(y), z.mul(t), chosen);

  const linear = (a: Polynomial, b: Polynomial): readonly Polynomial[] => {
    const rotation = a.mul(b);
    return Object.freeze([Polynomial.of(1), b, a, rotation, rotation.pow(2), rotation.pow(3)]);
  };

  const twoDimensional = (root: Polynomial): readonly Polynomial[] =>
    Object.freeze([
      Polynomial.of(2),
      z.add(t),
      x.add(y),
      root.neg(),
      x.mul(y).mul(z).mul(t).neg(),
      root.pow(3).mul(2),
    ]);

  return Object.freeze([
    linear(x, z),
    linear(y, t),
    linear(y, z),
    linear(x, t),
    twoDimensional(r),
    twoDimensional(r.neg()),
  ]);
}
