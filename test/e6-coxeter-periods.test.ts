import { expect, it } from 'vitest';
import {
  adjointE6JordanCatalog,
  CyclotomicNumber,
  ordinaryCharacterSelector,
  q,
  type OrdinaryPolynomial,
  type OrdinaryExpression,
} from '../src/index.js';

// Split E6 in the order 1-3-4-5-6, with 2 attached to 4.
// Multiply weight rows on the right by a simple reflection, without the
// catalog's torus or Weyl transport code.
const adjacent = [[2], [3], [0, 3], [1, 2, 4], [3, 5], [4]];
function act(m: number[][], word: readonly number[]): number[][] {
  for (const i of word) {
    m = m.map((r) => {
      const v = [...r];
      v[i] = adjacent[i].reduce((s, j) => s + r[j], -r[i]);
      return v;
    });
  }
  return m;
}

function integral(p: OrdinaryPolynomial) {
  return p.terms.reduce((sum, { twicePower, coefficient }) => {
    if (twicePower % 2 !== 0 || coefficient.order !== 1) {
      throw new Error('Expected an integral Coxeter polynomial');
    }
    return sum.add(q.pow(twicePower / 2).mul(BigInt(coefficient.coefficients[0])));
  }, q.sub(q));
}

function affine({ value }: OrdinaryExpression) {
  if (value.kind !== 'generic' || value.terms.nextOffset !== null) {
    throw new Error('Expected one complete normalizer sum');
  }
  return value.terms.items.map(({ phase, coefficient }) => {
    if (phase.kind !== 'affine') {
      throw new Error('Expected a full lattice pairing');
    }
    return {
      n: phase.numerator.map((r) => r.map(integral)),
      d: integral(phase.denominator),
      c: integral(coefficient),
    };
  });
}

// The row return is inverse transpose to the point return F. A is the
// longest element of A2+A1+A2, so AF=F⁻¹A. Deligne–Lusztig on the regular
// torus sums all twelve AF^j(qF-I)⁻¹. See evaluation.tex, equation (torus)
// in the adjoint E6 paper. Test the complete matrix, including translations.
function coxeter(entry: OrdinaryExpression) {
  const word = [0, 1, 2, 3, 4, 5];
  const id = word.map((i) => word.map((j) => Number(i === j)));
  const transport = [0, 2, 0, 1, 4, 5, 4];
  const a = act(id, transport);
  expect(act(a, word)).toEqual(act(act(id, word.slice().reverse()), transport));
  const frames = [a];
  for (let i = 1; i < 12; i++) {
    frames.push(act(frames[i - 1], word));
  }
  expect(act(frames[11], word)).toEqual(a);
  const seen = new Set<number>();
  for (const { n, d, c } of affine(entry)) {
    expect(d.equals(q.pow(12).sub(1))).toBe(true);
    expect(c.equals(1)).toBe(true);
    expect(n).toHaveLength(7);
    expect(n[0].every((x) => x.isZero) && n.every((r) => r[0].isZero)).toBe(true);
    const j = frames.findIndex((m) =>
      m.every((r, h) => r.every((x, i) => BigInt(x) === n[h + 1][i + 1].coefficient(0))),
    );
    expect(j).toBeGreaterThanOrEqual(0);
    expect(seen.has(j)).toBe(false);
    seen.add(j);
    for (const h of word) {
      for (const i of word) {
        const expected = frames.reduce(
          (p, _, t) => p.add(q.pow(t).mul(frames[(j + t) % 12][h][i])),
          q.sub(q),
        );
        expect(n[h + 1][i + 1].equals(expected)).toBe(true);
      }
    }
  }
  expect(seen.size).toBe(12);
}

// MOT("E6(2)") from CTblLib 1.3.11, ctoexce1.tbl, uses W. Unger's
// correction. Columns 163–168 are the six order-91 classes. The degree
// 34355564775 row 123 starts with the negative orbit, followed by successive
// third powers. Rows 124–128 are stored as GALOIS operations on 123.
const galois = [1, 19, 11, 17, 9, 3];
const period = [1, 2, 4, 8, 16, 23, 32, 37, 46, 57, 64, 74];
const powers = [1, 3, 9, 27, 81, 61];
const powerMaps = [
  [2, 163, 164, 165, 166, 167, 168],
  [3, 164, 165, 166, 167, 168, 163],
  [5, 164, 165, 166, 167, 168, 163],
  [7, 63, 63, 63, 63, 63, 63],
  [13, 30, 29, 30, 29, 30, 29],
  [17, 166, 167, 168, 163, 164, 165],
  [31, 168, 163, 164, 165, 166, 167],
  [73, 168, 163, 164, 165, 166, 167],
];

function digit(k: number): number[] {
  return [k, 0, 0, 0, 0, 0];
}

function sum(order: number, exponents: readonly number[], power: number) {
  const v = Array<number>(order).fill(0);
  for (const e of exponents) {
    v[(((e * power) % order) + order) % order]++;
  }
  return new CyclotomicNumber(order, v);
}

it('matches the corrected E6(2) Coxeter periods, power maps and triality return', () => {
  const p = ordinaryCharacterSelector({
    kind: 'e6',
    isogeny: 'adjoint',
    form: 'split',
    characteristic: 2,
    qMod3: 2,
  });
  const rows = p.characters({ limit: 500 }).items;
  const classes = p.classes({ limit: 500 }).items;
  const order = q
    .pow(2)
    .add(q)
    .add(1)
    .mul(q.pow(4).sub(q.pow(2)).add(1));
  const c = classes.find((f) => integral(f.centralizerOrder!).equals(order))!;
  const r = rows.find((f) => f.series === c.series)!;
  const d = classes.find(
    (f) =>
      f.label === '11111111' &&
      integral(f.centralizerOrder!).evaluate(2).equals(1479389184n) &&
      p.multiplicity(f.id, 2) === '2',
  )!;
  const pair = { characterId: r.id, classId: c.id };
  const triality = { ...pair, classId: d.id };
  expect(p.multiplicity(c.id, 2)).toBe('7');
  expect(p.multiplicity(r.id, 2)).toBe('7');
  const torus = p.expression(pair);
  expect(integral(torus.degree).evaluate(2).toBigInt()).toBe(34355564775n);
  coxeter(torus);
  // Passing to ³D4 leaves three phases. The identity Green value is
  // (q⁸+q⁴+1)(q⁶−1)(q²−1)/Φ12(q)=(q⁶−1)².
  const phases = affine(p.expression(triality));
  expect(phases).toHaveLength(3);
  expect(
    phases
      .map(({ n, d, c }) => {
        expect(d.equals(q.pow(3).sub(1))).toBe(true);
        expect(c.equals(q.pow(6).sub(1).pow(2))).toBe(true);
        return String(n[1][1]);
      })
      .sort(),
  ).toEqual([q.sub(q.pow(2)), q.pow(2).sub(1), q.mul(-1).add(1)].map(String).sort());

  // Pin the column by e1 and the row by 29e1. The first pairing on
  // these axes is -22/91 before applying 29, with 22·29 ≡ 1 mod 91.
  for (const k of galois) {
    for (const j of powers) {
      const v = p.specialize(pair, {
        fieldSize: 2,
        character: digit(29 * k),
        classCoordinates: digit(j),
      });
      expect(v.a).toEqual(sum(91, period, -j * k).toJSON());
      expect(v.b.coefficients).toEqual(['0']);
    }
  }

  const native = adjointE6JordanCatalog({ form: 'split', qMod3: 2 });
  const t = native.classes.find((f) => f.domain.id === c.series)!.domain;
  const h = native.classes.find((f) => f.domain.id === d.series)!.domain;
  const x = t.point(2, digit(1));
  expect(x.order).toBe(91n);
  const w = [0, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2];
  expect(
    x
      .pow(13)
      .act(w)
      .equals(h.point(2, [1, 0])),
  ).toBe(true);
  expect(() => t.point(2, digit(13))).toThrow(/larger/);
  // Do not assign a regular-torus phase to the singular thirteenth power.
  for (const [power, ...map] of powerMaps) {
    for (const [i, target] of map.entries()) {
      const j = powers[i];
      if (power === 13) {
        const u = h.point(2, [j, 0]);
        expect(
          x
            .pow(13 * j)
            .act(w)
            .equals(u),
        ).toBe(true);
        const exponent = target === 30 ? -1 : 1;
        const v = p.specialize(triality, {
          fieldSize: 2,
          character: digit(29),
          classCoordinates: [j, 0],
        });
        expect(v.a).toEqual(sum(7, [1, 2, 4], exponent).mul(3969).toJSON());
      } else if (power === 7) {
        expect(target).toBe(63);
        expect(t.point(2, digit(7 * j)).order).toBe(13n);
        const v = p.specialize(pair, {
          fieldSize: 2,
          character: digit(29),
          classCoordinates: digit(7 * j),
        });
        expect(v.a.coefficients).toEqual(['-1']);
      } else {
        const representative = powers[target - 163];
        expect(period.some((m) => (j * power - m * representative) % 91 === 0)).toBe(true);
      }
    }
  }
}, 120000);
