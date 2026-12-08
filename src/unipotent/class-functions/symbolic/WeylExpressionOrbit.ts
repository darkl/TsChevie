import { integerInverse, multiply, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { symbolicFrobenius } from './SymbolicElements.js';
import { elementPower, elementProduct, expressionKey } from './SymbolicElementArithmetic.js';
import type { SymbolicElement } from './SymbolicElementTypes.js';
import type { SymbolicElementNormalizer } from './SymbolicRelations.js';

/** Apply an integral character matrix, then normalize under the declared class relations. */
export function symbolicMatrixImage(
  matrix: Matrix,
  point: readonly SymbolicElement[],
  normalize: SymbolicElementNormalizer = (value) => value,
): readonly SymbolicElement[] {
  return Object.freeze(
    matrix.map((row) =>
      normalize(
        elementProduct(
          row.flatMap((exponent, i) => {
            if (exponent === 0) {
              return [];
            }
            return [elementPower(point[i], exponent)];
          }),
        ),
      ),
    ),
  );
}

/** Stable Weyl-orbit identity in the multiplicative normal form. */
export function symbolicPointKey(point: readonly SymbolicElement[]): string {
  return point.map((value) => expressionKey(value.expression)).join('|');
}

/**
 * Enumerate an exact geometric Weyl orbit, then keep points fixed by the full qF_T.
 * Frobenius uses the declared field and norm constraints, so this enumeration
 * never chooses q, an eigenvalue or a torus character. An optional class-relation
 * normalizer identifies equal monomials before deduplication and qF matching.
 * Connected centralizers
 * give one Green contribution per distinct surviving torus point.
 */
export function rationalWeylExpressionPoints(
  group: RootDatum,
  frame: Matrix,
  F: Matrix,
  initial: readonly SymbolicElement[],
  maximumPoints: number,
  normalize: SymbolicElementNormalizer = (value) => value,
): readonly (readonly SymbolicElement[])[] {
  const inverse = integerInverse(frame);
  const generators = group.reflectionMatrices.map((reflection) =>
    multiply(multiply(frame, reflection), inverse),
  );
  const action = multiply(multiply(frame, F), inverse);
  const first = Object.freeze(initial.map(normalize));
  const queue: (readonly SymbolicElement[])[] = [first];
  const seen = new Set<string>([symbolicPointKey(first)]);
  for (let i = 0; i < queue.length; i++) {
    for (const generator of generators) {
      const point = symbolicMatrixImage(generator, queue[i], normalize);
      const key = symbolicPointKey(point);
      if (!seen.has(key)) {
        if (queue.length >= maximumPoints) {
          throw new RangeError('The symbolic Weyl orbit exceeds maximumTerms');
        }
        seen.add(key);
        queue.push(point);
      }
    }
  }
  return Object.freeze(
    queue.filter(
      (point) =>
        symbolicPointKey(
          symbolicMatrixImage(
            action,
            point.map((value) => symbolicFrobenius(value)),
            normalize,
          ),
        ) === symbolicPointKey(point),
    ),
  );
}
