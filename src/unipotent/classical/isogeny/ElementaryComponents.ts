// Component character conventions follow MIT Chevie.jl Ucl.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ClassicalClass } from '../springer/ClassicalSpringer.js';

// CHEVIE orders C2 factors lexicographically, with the sign character first
// and the trivial character last. Tensoring that pairing labels the full V4.
/**
 * Character table and tensor labels of an elementary abelian component group.
 * Binary points are lexicographic; character rows start with the product of
 * all signs and end with the trivial character. Indices use exact arithmetic
 * without a fixed-width bit mask.
 */
export function elementaryComponentData(
  order: number,
): Pick<ClassicalClass, 'componentClassNames' | 'componentCharacterNames' | 'componentCharacters'> {
  if (!Number.isSafeInteger(order) || order < 1 || !Number.isInteger(Math.log2(order))) {
    throw new RangeError('Elementary component order must be a positive power of two');
  }

  const rank = Math.log2(order);
  const points = Array.from({ length: order }, (_, i) =>
    Array.from({ length: rank }, (_, j) => Math.floor(i / 2 ** (rank - j - 1)) % 2),
  );
  const names = Object.freeze(
    points.map((point) =>
      point
        .map((bit) => {
          if (bit === 0) {
            return '11';
          }

          return '2';
        })
        .join(','),
    ),
  );
  const characters = Object.freeze(
    points.map((_, i) =>
      Object.freeze(
        points.map((point) => {
          const exponent = point.reduce((sum, bit, j) => sum + bit * points[order - 1 - i][j], 0);

          if (exponent % 2 === 0) {
            return 1n;
          }

          return -1n;
        }),
      ),
    ),
  );

  return {
    componentClassNames: names,
    componentCharacterNames: names,
    componentCharacters: characters,
  };
}
