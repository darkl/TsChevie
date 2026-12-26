import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, ClassicalSymbol, mixedSpinCharacter } = api;
type Sign = 1 | -1;
function series(
  omega: Sign,
  partition: readonly number[],
  symbol: api.SymbolRows,
): api.MixedSpinParameter {
  const multiplier = new Rational(1 - omega, 4);
  return {
    symbol,
    multiplier,
    exceptional: { phase: multiplier.div(2).add(new Rational(1, 4)), partition },
  };
}

function chain(n: number): api.MixedSpinPoint {
  return { primary: [{ eigenvalue: 1, partition: [n], signs: [1] }], spinor: 1, lift: 1 };
}

// CTblLib O7(3) and the diagonal fusion to O7(3).2, and the
// projective sector of 2.O7(3). The two regular classes 38,39
// have centralizer 27. The fusion fixes the pair, not its order.
it('recovers both diagonal pairs in both covering sectors on the regular classes of Spin7(3)', () => {
  for (const [omega, degrees] of [
    [1, [910n, 8190n]],
    [-1, [1456n, 13104n]],
  ] as const) {
    for (const [j, symbol] of (
      [
        [[1], []],
        [[0, 1], [1]],
      ] as const
    ).entries()) {
      const row = mixedSpinCharacter(3, series(omega, [1], symbol));
      if (row.kind !== 'spinor') {
        throw new Error('Odd symbols give a single pair');
      }
      expect(row.dimension).toBe(7);
      expect(row.coveringSign).toBe(omega);
      const identity: api.MixedSpinPoint = {
        ...chain(7),
        primary: [{ eigenvalue: 1, partition: Array<number>(7).fill(1), signs: [1] }],
      };
      const id = row.values(identity, { plusOne: '1111111' });
      expect(id.map((p) => p.evaluate(3).toBigInt())).toEqual([degrees[j], degrees[j]]);
      for (const spinor of [1, -1] as const) {
        const point = { ...chain(7), spinor };
        const trace = row.trace(point);
        const values = row.values(point, { plusOne: '7' });
        if (j === 0) {
          expect(trace.difference.toCanonical(1)).toEqual([[2, [String(-spinor)]]]);
          expect(values.map((p) => p.evaluate(3).toBigInt()).sort((a, b) => Number(a - b))).toEqual(
            [-2n, 1n],
          );
        } else {
          expect(trace.difference.isZero).toBe(true);
          expect(values.every((x) => x.isZero)).toBe(true);
        }
        const neg = row.values({ ...point, lift: -1 }, { plusOne: '7' });
        expect(neg.map((x) => x.toCanonical(4))).toEqual(
          values.map((x) => x.scale(omega).toCanonical(4)),
        );
      }
    }
  }
}, 30000);

it('combines both signed cycle lists on a single open chain with the normalized first runner', () => {
  for (const omega of [1, -1] as const) {
    for (const field of [3, 5, 9, 27]) {
      const multiplier = new Rational((1 - omega) / 2, field - 1);
      const row = mixedSpinCharacter(field, {
        symbol: [[2], []],
        multiplier,
        exceptional: { phase: multiplier.div(2).add(new Rational(1, 4)), partition: [5] },
      });
      if (row.kind !== 'spinor') {
        throw new Error('Expected an odd orthogonal group');
      }
      const trace = row.trace(chain(19));
      expect(trace.terms).toHaveLength(25);
      let phase = ['1', '0'];
      if (field % 4 === 3) {
        phase = ['0', '1'];
      }
      expect(trace.difference.toCanonical(4)).toEqual([[5, phase]]);
      expect(trace.terms.every((t) => t.c.flat().length > 0 && t.x.flat().length > 0)).toBe(true);
    }
  }
});

it('keeps the cyclic component and nonsquare pullback in either ambient D form', () => {
  for (const field of [3, 5, 7, 9]) {
    for (const symbol of [
      [[1], [0]],
      [[0, 1], []],
    ] as const) {
      const row = mixedSpinCharacter(field, series(1, [1], symbol));
      if (row.kind !== 'ordered') {
        throw new Error('The two nondegenerate SO rows are ordered');
      }
      let form = 'split';
      if (field % 4 === 3) {
        form = 'nonsplit';
      }
      expect(row.form).toBe(form);
      expect(row.sigma).toEqual([1, -1]);
      const point: api.MixedSpinPoint = {
        primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
        spinor: 1,
        lift: 1,
      };
      const direct = row.trace(point);
      expect(direct.differences[0].mul(direct.differences[0]).toCanonical(1)).toEqual([
        [6, [String((-1) ** ((field - 1) / 2))]],
      ]);
      const reflected = row.trace({
        ...point,
        primary: [{ eigenvalue: 1, partition: [5, 1], signs: [-1, -1] }],
      });
      expect(reflected.differences[1]).toEqual(direct.differences[0]);
      expect(reflected.differences[0].isZero).toBe(true);
      expect(direct.fourier?.scale(api.CyclotomicNumber.rootOfUnity(4))).toEqual(reflected.fourier);
      expect(
        row.trace({ ...point, primary: [{ eigenvalue: -1, partition: [5, 1], signs: [1, 1] }] })
          .differences[0],
      ).toEqual(direct.differences[0].scale(row.centralSign));
    }
  }
  expect(() => mixedSpinCharacter(3, series(1, [1], [[1], [1]]))).toThrow(/fork/);
  expect(() => mixedSpinCharacter(3, series(-1, [1], [[1], [0]]))).toThrow(/square/);
});

it('has the exterior primitive norms in odd total and in both even interchange spaces', () => {
  for (const [rank, defect] of [
    [2, 3],
    [6, 5],
    [9, 6],
    [12, 7],
  ] as const) {
    const row = mixedSpinCharacter(
      9,
      series(1, [1], ClassicalSymbol.fromBipartition([[], []], defect).rows),
    );
    expect(row.rank).toBe(rank);
    const word = row.weights.find((t) => t.index === defect);
    expect(word).toBeDefined();
    const exponent = defect - 1 - Number(defect % 2 === 0);
    expect(
      word?.coefficient
        .mul(word.coefficient)
        .mul(2 ** exponent)
        .toBigInt(),
    ).toBe(1n);
  }
});
