import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { orthogonalSpinReturn, orthogonalReturnSum, Rational } = api;
const pure = { symbol: [[1], [0]] } as const;
const mixed = { symbol: [[0, 1], []], exceptional: [1] } as const;
type Sign = 1 | -1;

function quadraticTwo(q: number): Sign {
  if (q % 8 === 1 || q % 8 === 7) {
    return 1;
  }
  return -1;
}

function regular(n: number, sign: Sign = 1): api.OrthogonalReturnPoint {
  return {
    primary: [{ eigenvalue: 1, partition: [n - 1, 1], signs: [sign, sign] }],
    lift: 1,
    spinor: 1,
  };
}

it('evaluates the two ordinary components on both regular classes in dimensions four and six', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    const two = quadraticTwo(q);
    for (const parameter of [pure, mixed]) {
      const row = orthogonalReturnSum(q, parameter);
      for (const sign of [1, -1] as const) {
        const p = regular(row.dimension, sign);
        const { total, graph } = row.value(p);
        expect(total.toCanonical(1)).toEqual([[0, ['-1']]]);
        expect(graph.toCanonical(1)).toEqual([[2, [String(sign * two)]]]);
        const opposite = row.value({ ...p, lift: -1 });
        expect(opposite.total).toEqual(total.scale(-1));
        expect(opposite.graph).toEqual(graph.scale(-1));
      }
    }
  }
});

it('pairs the two rational x lines with the actual lift in the nonsplit mixed calculation of §33.7', () => {
  for (const q of [7, 11, 27]) {
    const row = orthogonalReturnSum(q, mixed);
    for (const sign of [1, -1] as const) {
      const p: api.OrthogonalReturnPoint = {
        primary: [
          { degree: 1, sign: 1, phase: new Rational(2, q - 1), partition: [1] },
          { eigenvalue: 1, partition: [3, 1], signs: [sign, -sign as Sign] },
        ],
        lift: 1,
        spinor: 1,
      };
      const { total, graph } = row.value(p);
      const epsilon = -sign * quadraticTwo(q);
      expect(total.toCanonical(1)).toEqual([[0, ['2']]]);
      expect(graph.toCanonical(1)).toEqual([[2, [String(-2 * epsilon)]]]);
      expect(orthogonalReturnSum(q, { ...mixed, orientation: -1 }).value(p)).toEqual({
        total,
        graph,
      });
    }
  }
});

// Spin₄⁺ = SL₂ × SL₂. The tensor factors at a noncentral torus
// generator and its two regular translates have trace −κ(generator).
it('selects the proper frame on split and unitary free primaries', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    const row = orthogonalReturnSum(q, pure);
    for (const sign of [1, -1] as const) {
      if (q - sign < 4) {
        continue;
      }
      const primary = [
        { degree: 1, sign, phase: new Rational(1, q - sign), partition: [2] },
      ] as const;
      for (const orientation of ['even', 'odd'] as const) {
        const { total, graph } = row.value({ primary, lift: 1, orientation });
        expect(graph.isZero).toBe(true);
        if ((orientation === 'even') === (sign === 1)) {
          expect(total.toCanonical(1)).toEqual([[0, ['2']]]);
        } else {
          expect(total.isZero).toBe(true);
        }
      }
    }
  }
});

it('uses both lower heights in the sign test on split and nonsplit 7531', () => {
  for (const q of [3, 5, 9]) {
    for (const symbol of [
      [
        [2, 3],
        [0, 1],
      ],
      [[1, 2, 3], [0]],
    ] as const) {
      const row = orthogonalReturnSum(q, { symbol });
      const first = row.unipotent('7531(11,11,11)');
      const second = row.unipotent('7531(11,11,2)');
      expect(row.sources.some((s) => s.height === 2)).toBe(true);
      const split = row.form === 'split';
      const leading = [
        [12, ['1/2']],
        [20, ['-1/2']],
      ];
      expect(first.graph.isZero).toBe(true);
      if (split) {
        expect(first.total.toCanonical(1)).toEqual(leading);
        expect(second.total.toCanonical(1)).toEqual([
          [12, ['3/2']],
          [20, ['1/2']],
        ]);
        expect(second.graph.toCanonical(1)).toEqual([[14, ['-2']]]);
      } else {
        expect(first.total.scale(-1).toCanonical(1)).toEqual(leading);
        expect(second.total.toCanonical(1)).toEqual(leading);
        expect(second.graph.isZero).toBe(true);
      }
      for (const { total, graph } of [first, second]) {
        for (const e of [1, -1]) {
          expect(total.add(graph.scale(e)).evaluate(q).toBigInt() % 2n).toBe(0n);
        }
      }
    }
  }
}, 60000);

it('recovers the CTblLib 4.U4(3) degree-224 sums and attaches the odd one to the active difference', () => {
  const row = orthogonalSpinReturn(3, mixed);
  if (row.kind !== 'ordered') {
    throw new Error('Expected four constituents');
  }
  const degree = row.ordinary.unipotent();
  expect(degree.total.evaluate(3).toBigInt()).toBe(896n);
  expect(degree.graph.isZero).toBe(true);
  for (const sign of [1, -1] as const) {
    const p = regular(6, sign);
    const sums = row.pairSums(p);
    const active = Number(sign === -1);
    expect(sums[active].evaluate(3).toBigInt()).toBe(1n);
    expect(sums[1 - active].evaluate(3).toBigInt()).toBe(-2n);
    const values = row.values(p);
    expect(values).toEqual(row.trace(p).constituents(sums));
    expect(values[1 - active][0]).toEqual(values[1 - active][1]);
    expect(values[active][0].toCanonical(4)).toEqual([
      [0, ['-1/4', '0']],
      [2, ['1/4', '0']],
      [3, ['0', '1/2']],
    ]);
  }
});
