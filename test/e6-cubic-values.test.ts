import { expect, it } from 'vitest';
import {
  translateE6Class,
  cubicE6Catalog,
  q,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
  type CubicE6Class,
  type CubicE6Character,
} from '../src/index.js';

// GAP CTblLib 1.3.11 ctotwis2.tbl, MOT 2E6(2) and ARC projectives
// 3.2E6(2). Row starts 71 79 53 60 46 27 9 21 17 35 100 84 97 89
// and 3 84 43/201 20/021 14 70/201 37/201 29/021 8/021 33/021 75
// 48/021 64 56. After reordering by these permutations, each pure block
// has a common diagonal and off-diagonal. Fields are degree, eight such
// pairs, then six diagonal minus off-diagonal differences for the D rows.
const tables = [
  [
    '9311702400 2432 384 1408 -640 0 0 0 0 0 0 0 0 0 0 0 0 32 -4 -12 -4 0 4',
    '11918979072 12288 -4096 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -32 -32 0 0 0 4',
    '2036934900 2436 644 -28 228 -12 4 32 -16 -8 8 0 0 -2 2 2 -2 16 -8 0 8 -4 0',
    '2828429604 5940 -972 660 -108 36 -12 32 -16 -8 8 0 0 2 -2 -2 2 0 0 0 0 0 -4',
    '872972100 4596 -2316 532 -236 36 -12 -8 8 32 -16 0 0 -2 2 2 -2 0 0 0 0 0 -4',
    '145495350 1830 -218 70 70 22 -10 10 10 2 2 6 -2 0 0 0 0 -16 32 0 0 -4 4',
    '2909907 115 -141 179 -77 11 -5 11 -5 11 -5 -1 -1 3 -1 3 -1 16 4 12 4 4 4',
    '81477396 1092 -700 -156 100 -12 4 -8 8 32 -16 0 0 2 -2 -2 2 16 -8 0 8 -4 0',
    '56581525 1813 21 21 277 5 -11 -11 5 -11 5 5 -3 -3 1 -3 1 ',
    '452652200 2408 -1176 -280 232 -24 8 24 -8 24 -8 0 0 0 0 0 0 ',
    '28969740800 10752 -3584 -1536 512 0 0 0 0 0 0 0 0 0 0 0 0 ',
    '13749310575 3423 -1953 1151 -129 -33 15 19 3 11 -5 -1 -1 -3 1 -3 1 ',
    '27498621150 9198 -1554 78 -434 6 6 -22 10 -30 2 -6 2 0 0 0 0 ',
    '17677685025 6129 -783 465 -303 -39 9 -3 13 -11 5 5 -3 3 -1 3 -1 ',
  ],
  [
    '7194825 -39 -295 185 -71 9 -7 5 -11 13 -3 1 1 3 -1 3 -1 16 4 0 4 4 4',
    '29470003200 12288 -4096 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -32 -32 0 0 0 4',
    '3367178100 2916 -3996 516 -252 36 -12 -8 8 32 -16 0 0 -2 2 2 -2 0 0 0 0 0 -4',
    '374130900 1380 -412 -60 196 -12 4 32 -16 -8 8 0 0 -2 2 2 -2 16 -8 0 8 -4 0',
    '187065450 1626 -422 -6 -6 18 -14 -2 -2 6 6 6 -2 0 0 0 0 -16 32 0 0 -4 4',
    '11972188800 1920 -128 1408 -640 0 0 0 0 0 0 0 0 0 0 0 0 32 -4 0 -4 0 4',
    '2331123300 4212 -2700 468 -300 36 -12 32 -16 -8 8 0 0 2 -2 -2 2 0 0 0 0 0 -4',
    '1410185700 84 -1708 -12 244 -12 4 -8 8 32 -16 0 0 2 -2 -2 2 16 -8 0 8 -4 0',
    '34459425 1281 -511 -63 193 9 -7 -7 9 -7 9 5 -3 -3 1 -3 1 ',
    '1929727800 1848 -1736 -200 312 -24 8 24 -8 24 -8 0 0 0 0 0 0 ',
    '17643225600 10752 -3584 -1536 512 0 0 0 0 0 0 0 0 0 0 0 0 ',
    '4583103525 1925 -3451 837 -443 -35 13 13 -3 13 -3 1 1 -3 1 -3 1 ',
    '9166207050 6426 -4326 378 -134 -6 -6 -26 6 -18 14 -6 2 0 0 0 0 ',
    '7576150725 5589 -1323 693 -75 -27 21 -15 1 -7 9 5 -3 3 -1 3 -1 ',
  ],
] as const;
const pure = [7, 10, 19, 21, 22, 25, 26, 27]; // 11 16 39 46 43 88 94 91
const field = { form: 'twisted', qMod3: 2 } as const;
function mark(r: CubicE6Class | CubicE6Character) {
  for (const k of [[], [1], [0], [0, 0], [1, 0], [0, 1], [1, 1], [1, 2], [2, 1]]) {
    try {
      r.validate(2, k);
      return k;
    } catch (e) {
      if (!(e instanceof RangeError)) {
        throw e;
      }
    }
  }
  throw new Error(r.domain.id);
}

it.each([0, 1])(
  'matches all ordered pure triples and mixed D differences of CTblLib sector %i',
  (e) => {
    const g = cubicE6Catalog(field, (['simple', 'simply-connected'] as const)[e]);
    const rows = g.characters.filter(
      (r) =>
        r.constituent !== undefined &&
        r.centralExponent === e &&
        r.multiplicity.evaluate(2).numerator > 0n,
    );
    const cols = g.classes.filter(
      (c) =>
        c.translation !== undefined && c.lift === 0 && c.multiplicity.evaluate(2).numerator > 0n,
    );
    expect(rows).toHaveLength(42);
    for (const r of rows) {
      const slot = tables[e].findIndex((s) => s.split(' ')[0] === r.degree.evaluate(2).toString());
      expect(slot, r.label).toBeGreaterThanOrEqual(0);
      const [, ...entries] = tables[e][slot].trim().split(' ').map(Number);
      const x = mark(r);
      for (const c of cols.filter((c) => c.domain.type === 'E6')) {
        const i = pure.indexOf(c.projected.columns[0]);
        const value = r.expression(c).specialize(2, x).a;
        expect(
          value.equals(entries[2 * i + Number(r.constituent !== c.translation)]),
          [r.domain.id, slot, r.constituent, c.projected.label, c.translation, value].join(' '),
        ).toBe(true);
      }
      if (slot >= 8) {
        continue;
      }
      // Columns 64 67 75 78 114 117. Choose axis three as the
      // unused factor in the two-regular cases (chart 1).
      const mixed = ['33', ['111,3,3', '3,111,3'][e], '3,3,3@0', ['21,3,3', '3,21,3'][e], '6', '3'];
      for (const [i, name] of mixed.entries()) {
        const triple = cols.filter((c) => c.projected.label === name);
        expect(triple).toHaveLength(3);
        const values = triple.map(
          (c) =>
            r
              .expression(c, { classChart: Number(c.domain.type === 'A2+A2+A2') })
              .specialize(2, x, mark(c)).a,
        );
        for (const [j, value] of values.entries()) {
          const diff = values[r.constituent!].sub(value);
          expect(
            diff.equals(Number(j !== r.constituent) * entries[16 + i]),
            [slot, name, j, diff, entries[16 + i]].join(' '),
          ).toBe(true);
        }
      }
    }
  },
  60000,
);

it('retains the faithful phase when reversing both isolated Lang coordinates', () => {
  const g = cubicE6Catalog(field, 'simply-connected');
  for (const r of g.characters.filter(
    (r) =>
      r.constituent !== undefined &&
      r.centralExponent === 1 &&
      r.domain.type === 'D4' &&
      [0, 5].includes(r.indices[0]),
  )) {
    const j = r.constituent!;
    for (const d of [1, 2]) {
      // Columns 81,82. The ambient chart with 2e4/3 lifts to axis three.
      const col = g.classes.find((c) => c.projected.determinant === d && c.translation === 3 - d)!;
      // 70–72 are in order 201. In constituent order the two blocks have opposite signs.
      const w = Cyc.rootOfUnity(3, d * (2 - j));
      // The library projective section at 82 differs from the
      // opposition mate of 81 by z⁻¹. Carry the Lang mark with it.
      let chosen = col;
      if (d === 2) {
        chosen = translateE6Class(col, -1, 1);
      }
      expect(chosen.translation).toEqual(2);
      const value = r.expression(chosen, { classChart: 1 }).polynomialValue(2);
      expect(value, [j, d].join()).toEqual(
        Value.of(q.pow(2))
          .scale(w)
          .scale(1 - 2 * Number(r.indices[0] === 5)),
      );
    }
  }
});

it('fixes both signs of the residual D pair before specializing', () => {
  for (const f of [field, { form: 'split', qMod3: 1 } as const]) {
    const g = cubicE6Catalog(f, 'simply-connected');
    let size = 2;
    if (f.form === 'split') {
      size = 4;
    }
    for (const e of [0, 1, 2]) {
      const rows = g.characters.filter(
        (r) => r.domain.type === 'D4' && r.centralExponent === e && r.constituent === 0,
      );
      let pairs = [
        [2, 6],
        [3, 7],
      ];
      if (e === 0) {
        pairs = [
          [5, 9],
          [4, 13],
        ];
      }
      for (const [i, [x, y]] of pairs.entries()) {
        for (const [k, u] of [26, 27, 21, 22].entries()) {
          const c = g.classes.filter(
            (c) => c.domain.type === 'E6' && c.projected.columns[0] === u && c.lift === 1,
          );
          function fourier(index: number) {
            const r = rows.find((row) => row.indices[0] === index)!;
            return c.reduce(
              (v, col) =>
                v.add(
                  r
                    .expression(col)
                    .polynomialValue(size)
                    .scale(Cyc.rootOfUnity(3, -col.translation!)),
                ),
              new Value([]),
            );
          }
          let sign = (-1) ** k;
          if ((i === 0 && e !== 0) || (i === 1 && k < 2)) {
            sign = -sign;
          }
          expect(fourier(x).add(fourier(y).scale(-1))).toEqual(
            Value.of(q.pow([3, 3, 6, 6][k]))
              .scale(sign)
              .scale(Cyc.rootOfUnity(3, e)),
          );
        }
      }
    }
  }
});

it('returns the three central lifts including labels moved by the arm rotation', () => {
  const g = cubicE6Catalog(field, 'simply-connected');
  const w = Cyc.rootOfUnity(3, 1);
  for (const c of g.classes.filter(
    (c) => c.lift === 0 && c.multiplicity.evaluate(2).numerator > 0n,
  )) {
    const z = translateE6Class(c, 1);
    expect(translateE6Class(z, -1)).toBe(c);
    expect(translateE6Class(z, 2)).toBe(c);
    if (c === z || c.domain.componentOrder === 1) {
      continue;
    }
    const rows = g.characters.filter(
      (r) =>
        r.constituent === 0 &&
        r.centralExponent === 1 &&
        r.domain.type === c.domain.type &&
        r.multiplicity.evaluate(2).numerator > 0n,
    );
    for (const r of rows.slice(0, 3)) {
      const x = mark(r),
        y = mark(c);
      const value = r.expression(c).polynomialValue(2, x, y);
      expect(
        r.expression(z).polynomialValue(2, x, y),
        [c.domain.id, c.projected.label, z.projected.label, r.label].join(' '),
      ).toEqual(value.scale(w));
    }
  }
});

it('gives the split q=4 degree and exact Fourier row in all six supports', () => {
  const g = cubicE6Catalog({ form: 'split', qMod3: 1 }, 'simple');
  const r = g.characters.find(
    (r) => r.domain.type === 'D4' && r.indices[0] === 2 && r.constituent === 0,
  )!;
  expect(r.degree.evaluate(4).toBigInt()).toEqual(795207980356388831232n);
  for (const i of pure) {
    const triple = g.classes.filter((c) => c.domain.type === 'E6' && c.projected.columns[0] === i);
    const values = triple.map((c) => r.expression(c).polynomialValue(4));
    expect(values[1]).toEqual(values[2]);
    expect(values[0].add(values[1].scale(-1))).toEqual(Value.of(q.pow(11).mul(Number(i < 19))));
  }
});
