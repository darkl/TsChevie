import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import { Rational, gcd } from '../../../../algebra/Rational.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../../classical/characters/SymmetricCharacters.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { signedBlockMatches } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { typeAMatchingBlocks } from '../../symbolic/signed-cycles/TypeAPrimaryMatching.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import {
  elementNorm,
  elementRecord,
  frobeniusExpression,
  expressionKey,
  expressionPower,
  expressionProduct,
  thetaExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type {
  GeneralLinearJordanCharacter,
  LinearJordanPrimary,
  LinearCharacterTerm,
} from './LinearCharacterTypes.js';

interface LinearCycle {
  readonly length: number;
  readonly sign: 1 | -1;
  readonly relativeLength: number;
  readonly factor: number;
}
interface LinearExpansion {
  readonly coefficient: Rational;
  readonly cycles: readonly LinearCycle[];
}

/** Symmetric-group torus transform of the unipotent row in each rational dual GL or GU factor. */
function expansions(
  character: GeneralLinearJordanCharacter,
  budget: number,
  step: 1 | -1,
): readonly LinearExpansion[] {
  let result: readonly LinearExpansion[] = [{ coefficient: new Rational(1), cycles: [] }];
  for (const [factor, f] of character.factors.entries()) {
    const pieces: LinearExpansion[] = [];
    for (const parts of integerPartitions(f.partition.reduce((a, b) => a + b, 0))) {
      const trace = symmetricCharacter(f.partition, parts);
      if (trace !== 0n) {
        pieces.push({
          coefficient: new Rational(trace, partitionCentralizer(parts)),
          cycles: parts.map((relativeLength) => ({
            length: f.degree * relativeLength,
            relativeLength,
            sign: (step ** (f.degree * relativeLength)) as 1 | -1,
            factor,
          })),
        });
      }
    }
    if (result.length * pieces.length > budget) {
      throw new RangeError('GL character torus expansion exceeds maximumTerms');
    }
    result = result.flatMap((before) =>
      pieces.map((piece) => ({
        coefficient: before.coefficient.mul(piece.coefficient),
        cycles: [...before.cycles, ...piece.cycles],
      })),
    );
  }
  return result;
}

/** Restrict a cycle norm to the actual field of the matched eigenvalue.
 * N_(L/D)(x) = N_(E/gcd(E,D))(x)^(L/lcm(E,D)) for x in F_(q^E). */
function fieldNormArgument(
  point: SymbolicElement,
  length: number,
  target: number,
): EigenvalueExpression {
  const common = Number(gcd(BigInt(point.field.degree), BigInt(target)));
  let value = point.expression;
  if (common !== point.field.degree) {
    if (point.expression.kind === 'frobenius') {
      const origin = elementRecord(point.expression.value, point.field.degree, [point]);
      value = frobeniusExpression(
        elementNorm(origin, common),
        point.expression.power,
        point.constraints,
      );
    } else {
      value = elementNorm(point, common);
    }
  }
  const exponent = (length * common) / (point.field.degree * target);
  return expressionPower(value, exponent);
}

/** Determinant on an embedded cycle, retaining inverse Frobenius for a unitary target. */
function determinantArgument(
  point: SymbolicElement,
  length: number,
  target: number,
  step: 1 | -1,
): EigenvalueExpression {
  if (step === 1 || target % 2 === 0) {
    return fieldNormArgument(point, length, target);
  }
  if (length % 2 !== 0) {
    return fieldNormArgument(point, 2 * length, 2 * target);
  }
  const norm = fieldNormArgument(point, length, 2 * target);
  return expressionProduct([
    norm,
    expressionPower(frobeniusExpression(norm, target, point.constraints), -1),
  ]);
}

/** Sign converting the permutation-character Weyl average to an actual GL or GU row. */
export function linearWeylSign(character: GeneralLinearJordanCharacter, step: 1 | -1 = 1): number {
  const rank = character.factors.reduce(
    (n, f) => n + f.degree * f.partition.reduce((a, b) => a + b, 0),
    0,
  );
  let exponent = character.factors.reduce(
    (n, f) => n + (f.degree - 1) * f.partition.reduce((a, b) => a + b, 0),
    0,
  );
  if (step === -1) {
    exponent =
      Math.floor(rank / 2) +
      character.factors.reduce((sum, f) => {
        if (f.degree % 2 === 0) {
          return sum + f.partition.reduce((a, b) => a + b, 0);
        }
        return sum + f.partition.reduce((a, k) => a + (k * (k - 1)) / 2, 0);
      }, 0);
  }
  return (-1) ** exponent;
}

/** Recover actual GL and GU irreducibles from signed torus induction and cached primary Green factors. */
export function linearCharacterTerms(
  character: GeneralLinearJordanCharacter,
  primary: readonly LinearJordanPrimary[],
  orbits: readonly (readonly SymbolicElement[])[],
  budget: number,
  step: 1 | -1 = 1,
): readonly LinearCharacterTerm[] {
  const blocks = typeAMatchingBlocks(primary, step, orbits);
  const pieces = expansions(character, budget, step);
  const sign = linearWeylSign(character, step);
  const sums = new Map<string, LinearCharacterTerm>();
  let count = 0;
  for (const piece of pieces) {
    const target = piece.cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
    for (const match of signedBlockMatches(blocks, target, budget)) {
      if (++count > budget) {
        throw new RangeError('GL ordinary values exceed maximumTerms');
      }
      const argument = character.factors.map((f, index) =>
        expressionProduct(
          piece.cycles.flatMap((cycle, i) =>
            cycle.factor === index
              ? [determinantArgument(match.point[i], cycle.length, f.degree, step)]
              : [],
          ),
        ),
      );
      const key = JSON.stringify(argument.map(expressionKey));
      const previous = sums.get(key);
      const coefficient = rationalValue(
        polynomialCombination([
          [match.coefficient, piece.coefficient.mul(sign)],
          [previous?.coefficient ?? ONE.mul(0), 1],
        ]),
      );
      sums.set(key, Object.freeze({ coefficient, theta: thetaExpression(argument) }));
    }
  }
  return Object.freeze([...sums.values()].filter((t) => !t.coefficient.isZero));
}
