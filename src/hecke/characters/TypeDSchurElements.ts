// Standard-trace normalization agrees with MIT Chevie.jl src/tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { EvenSignedParameter } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { typeBSchurElement } from './TypeBSchurElements.js';

/**
 * Standard-trace D Schur element, using the B formula at special roots (1,-1).
 * The index-two crossed product preserves the identity-coefficient trace.
 * An unsplit D character has two B extensions, hence s_D=s_B/2. An equal-pair
 * B character restricts to both split D constituents, each with s_D=s_B.
 * The chain roots normalize to q=-a/b and must be nonzero Laurent monomials;
 * zero Schur values at singular specializations remain exact zeros.
 */
export function typeDSchurElement(
  character: EvenSignedParameter,
  roots: readonly [Polynomial, Polynomial],
): Polynomial {
  const value = typeBSchurElement(
    character.partitions,
    [Polynomial.of(1), Polynomial.of(-1)],
    roots,
  );
  if (character.degeneracy === undefined) {
    return value.mul(new Rational(1, 2));
  }

  return value;
}
