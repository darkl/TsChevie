import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';

for (const even of [false, true])
  for (const split of even ? [true, false] : [true]) {
    it(
      'preserves the original vector lattice and Frobenius even=' + even + ' split=' + split,
      () => {
        const dimension = even ? 6 : 7;
        let original: a.RootDatum | a.RootDatumCoset;
        if (split) {
          original = a.rootdatum('so', dimension);
        } else {
          original = a.rootdatum('so-', dimension);
        }
        const G = original instanceof a.RootDatumCoset ? original.W : original;
        const change = [
            [1, 2, 0],
            [0, 1, -3],
            [0, 0, 1],
          ],
          inverse = integerInverse(change);
        const reordered = [2, 0, 1];
        const roots = multiply(G.simpleroots, change);
        const coroots = multiply(G.simplecoroots, transpose(inverse));
        const datum = new a.RootDatum(
          reordered.map((i) => roots[i]),
          reordered.map((i) => coroots[i]),
        );
        let moved: a.RootDatum | a.RootDatumCoset = datum;
        if (original instanceof a.RootDatumCoset) {
          moved = a.spets(datum, multiply(multiply(inverse, original.F), change));
        }
        const b = a.symbolicElement('b', { fieldDegree: 2, norm: a.symbolicConstant(1) });
        const x = a.symbolicElement('x', { fieldDegree: 1 });
        const cycles = [
          { length: 1, sign: -1 as const, multiplicity: 1, element: b },
          {
            length: 2,
            sign: 1 as const,
            multiplicity: 1,
            element: a.symbolicElement('z', { fieldDegree: 2 }),
          },
        ];
        const parameter: a.OrthogonalValueParameter = even
          ? {
              kind: 'even-orthogonal',
              stratum: 'semisimple-cycles',
              cycles: split
                ? [{ length: 1, sign: 1, multiplicity: 3, element: x, unipotentPartition: [2, 1] }]
                : cycles,
              orientation: 'even',
            }
          : { kind: 'odd-orthogonal', stratum: 'semisimple-cycles', cycles, plusOne: { rank: 0 } };
        const character: a.OrthogonalJordanCharacter =
          even && split
            ? { factors: [{ degree: 1, sign: 1, partition: [3], character: 'eta' }] }
            : {
                factors: [
                  { degree: 1, sign: -1, partition: [1], character: 'eta' },
                  { degree: 2, sign: 1, partition: [1], character: 'xi' },
                ],
              };
        const native = a.orthogonalCharacterExpression(original, character, parameter);
        const actual = a.orthogonalCharacterExpression(moved, character, parameter);
        expect(actual.group).toBe(datum);
        if (moved instanceof a.RootDatumCoset) expect(actual.coset).toBe(moved);
        expect(actual.terms).toEqual(native.terms);
        expect(actual.degree).toEqual(native.degree);
        expect(actual.conditions).toEqual(native.conditions);
      },
    );
  }
