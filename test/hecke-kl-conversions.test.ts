import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  oraclePolynomial,
  signedHeckeParent as oracleParent,
} from './fixtures/HeckeSourceReference.ts';
const { Coxeter, HeckeAlgebra, KazhdanLusztigBasis, MultivariateLaurentPolynomial: P } = api;
const v = P.variable('v');
const fixture = readFixture(
  'hecke-kl-basis.json',
  new URL('./fixtures/oracles/hecke-kl-basis.json', import.meta.url),
);

it('matches the pinned signed-bar C formula and inverts all C/C-prime transitions sparsely', () => {
  let elements = 0;
  for (const c of fixture.cases) {
    const H = oracleParent(api, { ...c, variables: [c.variable] });
    const K = new KazhdanLusztigBasis(H, c.weights, { normalization: c.mode });
    for (const [j, w] of c.basisWords.entries()) {
      const cp = K.basis(w),
        C = K.basis(w, 'c');
      const expected = H.element(
        c.cprime[j].map(([i, coefficients]) => {
          const y = c.basisWords[i];
          let p = oraclePolynomial(api, [c.variable], coefficients);
          p = new P(
            p.terms.map(({ coefficient, powers }) => ({
              coefficient,
              powers: powers.map(([s, e]) => [s, -e] as const),
            })),
          );
          if (c.mode === 'standard') {
            p = p.mul(v.pow(-2 * c.wordWeights[i]));
          }
          if ((w.length + y.length) % 2 !== 0) {
            p = p.neg();
          }
          return { word: y, coefficient: p };
        }),
      );
      expect(C.equals(expected)).toBe(true);
      expect(K.bar(C).equals(C)).toBe(true);
      expect(K.basis(w, 'c')).toBe(C);
      for (const family of ['c', 'cprime'] as const) {
        expect(K.coordinates(K.basis(w, family), family)).toEqual([
          { word: H.basis(w).terms[0].word, coefficient: P.of(1) },
        ]);
        const h = H.basis(w);
        const coordinates = K.coordinates(h, family);
        expect(Object.isFrozen(coordinates) && coordinates.every(Object.isFrozen)).toBe(true);
        expect(K.expand(coordinates, family).equals(h)).toBe(true);
        if (j < 3 || j === c.basisWords.length - 1) {
          const across = K.coordinates(K.basis(w, family), family === 'c' ? 'cprime' : 'c');
          expect(K.expand(across, family === 'c' ? 'cprime' : 'c').equals(K.basis(w, family))).toBe(
            true,
          );
        }
      }
      expect(K.normalizedCoefficient(w, w, 'c').equals(1)).toBe(true);
      elements++;
    }
  }
  expect(elements).toBe(536);
}, 30000);

it('fixes the A1 and A2 normalizations, coefficient ring extensions and C basis products', () => {
  const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
  const K = new KazhdanLusztigBasis(H, [1, 1]);
  const s = K.basis([0], 'c');
  expect(s.equals(H.generator(0).scale(v.pow(-1)).sub(v))).toBe(true);
  expect(K.coordinates(H.generator(0), 'c')).toEqual([
    { word: [0], coefficient: v },
    { word: [], coefficient: v.pow(2) },
  ]);
  expect(K.coordinates(s.mul(s), 'c')).toEqual([
    { word: [0], coefficient: v.add(v.pow(-1)).neg() },
  ]);
  const triple = s.mul(K.basis([1], 'c')).mul(s);
  expect(triple.equals(K.basis([0, 1, 0], 'c').add(s))).toBe(true);
  const x = P.variable('x').add(new api.Rational(2n ** 90n, 7n));
  const input = [
    { word: [0, 0], coefficient: x },
    { word: [0, 1], coefficient: v.pow(-3) },
  ];
  const h = K.expand(input, 'c');
  expect(K.expand(K.coordinates(h, 'c'), 'c').equals(h)).toBe(true);
  expect(K.coordinates(H.zero)).toEqual([]);
  expect(K.expand([]).isZero).toBe(true);
  expect(() => K.coordinates(new HeckeAlgebra(H.group, v.pow(2)).one)).toThrow(/parent/);
  expect(() => K.expand([{ word: [2], coefficient: 1 }])).toThrow(RangeError);
});
