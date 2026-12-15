import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { typeDUnipotentColumn } from '../src/unipotent/type-d/TypeDColumn.js';
import {
  bipartitions,
  evenSignedParameters,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import type { EvenSignedParameter } from '../src/unipotent/classical/characters/ClassicalSymbols.js';

const rational = (p: a.ValuePolynomial) =>
  'denominator' in p ? p : new a.RationalLaurentPolynomial(p);

it.each([4, 5])(
  'matches complete split and nonsplit D%i value and Green columns',
  (rank) => {
    for (const twisted of [false, true]) {
      const G = a.rootdatum(twisted ? 'so-' : 'so', 2 * rank);
      const U = a.unipotentClasses(G, 2);
      const V = a.unipotentValues(U);
      const green = a.greenTable(U);
      const classes: readonly EvenSignedParameter[] = twisted
        ? bipartitions(rank)
            .filter((p) => p[1].length % 2 === 1)
            .map((partitions) => ({ partitions }))
        : evenSignedParameters(rank).classes;
      for (const [column] of U.rationalClasses.entries()) {
        const values = typeDUnipotentColumn(rank, twisted, column);
        for (const [i, row] of V.scalar.entries())
          expect(rational(values.values[i]).equals(row[column])).toBe(true);
        for (const [i, c] of classes.entries()) {
          expect(
            rational(values.green(c.partitions, c.degeneracy)).equals(green.scalar[i][column]),
          ).toBe(true);
        }
      }
    }
  },
  120000,
);
