import { Rational } from '../../../../algebra/Rational.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { typeATorusLevi } from './EvenUnipotentInputs.js';
import type { SymplecticCharacterFactor } from './EvenCharacterTypes.js';
import type { EvenTorusCycle } from './EvenMixedPositions.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import {
  elementPower,
  elementProduct,
  expressionProduct,
} from '../../symbolic/SymbolicElementArithmetic.js';

/** A product of exact type-A torus expansions, leaving the Sp unipotent factor intact. */
export interface EvenCharacterExpansion {
  readonly coefficient: Rational;
  readonly cycles: readonly EvenTorusCycle[];
  /** Odd marking of an all-positive, even-length class in the dual D factor. */
  readonly reverseOrthogonalFrame?: boolean;
}

function symmetricCentralizer(parts: readonly number[]): bigint {
  let value = 1n;
  for (const length of new Set(parts)) {
    const count = parts.filter((part) => part === length).length;
    for (let i = 1; i <= count; i++) {
      value *= BigInt(length * i);
    }
  }
  return value;
}

/** Recover actual GL/U unipotents from their orthogonal torus basis, with preferred unitary signs. */
export function evenCharacterExpansions(
  factors: readonly SymplecticCharacterFactor[],
  maximumTerms: number,
): readonly EvenCharacterExpansion[] {
  let result: readonly EvenCharacterExpansion[] = [{ coefficient: new Rational(1), cycles: [] }];
  for (const [factorIndex, factor] of factors.entries()) {
    const size = factor.partition.reduce((sum, part) => sum + part, 0);
    const pieces: EvenCharacterExpansion[] = [];
    for (const parts of integerPartitions(size)) {
      const table = typeATorusLevi(size, 0, parts, factor.sign === -1);
      const row = table.targetCharacters.findIndex(
        (c) =>
          c.parameter.kind === 'partition' &&
          JSON.stringify(c.parameter.parts) === JSON.stringify(factor.partition),
      );
      if (row < 0) {
        throw new Error('Missing full type-A unipotent partition in the torus transform');
      }
      const coefficient = table.scalar[0][row];
      if (coefficient === 0n) {
        continue;
      }
      pieces.push({
        coefficient: new Rational(coefficient, symmetricCentralizer(parts)),
        cycles: parts.map((length) => ({
          length: length * factor.degree,
          sign: (factor.sign ** length) as 1 | -1,
          factor: factorIndex,
          relativeLength: length,
        })),
      });
    }
    if (result.length * pieces.length > maximumTerms) {
      throw new RangeError('Character torus expansion exceeds maximumTerms');
    }
    result = result.flatMap((before) =>
      pieces.map((piece) => ({
        coefficient: before.coefficient.mul(piece.coefficient),
        cycles: [...before.cycles, ...piece.cycles],
      })),
    );
  }
  return Object.freeze(
    result.map((piece) =>
      Object.freeze({
        coefficient: piece.coefficient,
        cycles: Object.freeze(piece.cycles.map((cycle) => Object.freeze(cycle))),
      }),
    ),
  );
}

/** Transport the determinants in the matching chart and append the original multiplier if selected. */
export function evenCharacterArguments(
  factors: readonly SymplecticCharacterFactor[],
  cycles: readonly EvenTorusCycle[],
  point: readonly SymbolicElement[],
  multiplier: SymbolicElement,
  includeMultiplier: boolean,
  determinantMultiplier: SymbolicElement = multiplier,
): readonly EigenvalueExpression[] {
  const argumentsList = factors.map((factor, index) => {
    const values: EigenvalueExpression[] = [];
    for (const [i, cycle] of cycles.entries()) {
      if (cycle.factor !== index) {
        continue;
      }
      const value = point[i];
      if (
        cycle.relativeLength === 1 ||
        (value.expression.kind === 'constant' &&
          value.expression.value === 1 &&
          determinantMultiplier.expression.kind === 'constant' &&
          determinantMultiplier.expression.value === 1)
      ) {
        values.push(value.expression);
      } else if (factor.sign === 1) {
        values.push(
          Object.freeze({
            kind: 'norm',
            value: value.expression,
            fromDegree: cycle.length,
            toDegree: factor.degree,
          }),
        );
      } else {
        const product: SymbolicElement[] = [];
        for (let power = 0; power < cycle.relativeLength; power++) {
          if (power % 2 === 1) {
            product.push(determinantMultiplier);
          }
          product.push(
            elementPower(symbolicFrobenius(value, factor.degree * power), (-1) ** power),
          );
        }
        values.push(elementProduct(product).expression);
      }
    }
    if (values.length === 0) {
      return symbolicConstant(1).expression;
    }
    return expressionProduct(values);
  });
  if (includeMultiplier) {
    argumentsList.push(multiplier.expression);
  }
  return Object.freeze(argumentsList);
}
