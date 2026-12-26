import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const {
  mixedSpinCharacter,
  CyclotomicNumber,
  CyclotomicHalfPolynomial: Polynomial,
  Rational,
} = api;
type Sign = 1 | -1;

// A pure reciprocal linear pair at a primitive scalar. Scaling
// the first isotropic space commutes with this representative.
// With a=2 the order-four slot pairs negatively with ∂h₀.
it('pairs the exchange on the whole dual point with the diagonal class before taking forks', () => {
  for (const field of [7, 9]) {
    for (const matching of [1, -1] as const) {
      const row = mixedSpinCharacter(field, {
        symbol: [[1], [1]],
        multiplier: new Rational(0),
        exceptional: { phase: new Rational(1, 4), partition: [2] },
        matching,
      });
      if (row.kind !== 'forks') {
        throw new Error('Expected relative forks');
      }
      const point: api.MixedSpinPoint = {
        primary: [{ degree: 1, sign: 1, phase: new Rational(1, field - 1), partition: [6] }],
        orientation: 'even',
        spinor: 1,
        lift: 1,
        conjugateSpinor: 1,
        transport: 1,
      };
      const idx = Number(matching === 1);
      expect(row.matchingSign).toBe(-matching);
      const trace = row.trace(point);
      expect(trace.differences[1 - idx].isZero).toBe(true);
      const square = trace.differences[idx].mul(trace.differences[idx]);
      expect(square.toCanonical(1)).toEqual([[6, [String((-1) ** ((field - 1) / 2))]]]);
      const values = row.values(point, {});
      expect(values[1 - idx][0]).toEqual(values[1 - idx][1]);
      const sum = row.sums(point, {});
      expect(sum[idx].evaluate(field).toBigInt() % 2n).not.toBe(0n);
      expect(sum[1 - idx].evaluate(field).toBigInt() % 2n).toBe(0n);
    }
  }
}, 20000);

// The GL₂(11) return contributes i√q(ζ₅+ζ₅⁻¹), the two
// signed cycles contribute −q and the three-chain gives i√q.
// Both inverse scalar placements cancel each z_(1) independently.
it('uses the two colours and an exchanged GL₂ factor on one rational primary', () => {
  const z = CyclotomicNumber.rootOfUnity(5);
  const theta = z.add(z.conjugate());
  const expected = new Polynomial([theta], 2);
  const ordinary = new Polynomial([theta.mul(5).add(2)]);
  for (const extension of [new Rational(0), new Rational(3, 10)]) {
    const row = mixedSpinCharacter(11, {
      symbol: [[1], []],
      multiplier: new Rational(1, 10),
      exceptional: { phase: new Rational(3, 10), partition: [3] },
      blocks: [{ degree: 1, sign: 1, phase: new Rational(0), partition: [1], extension }],
    });
    if (row.kind !== 'spinor') {
      throw new Error('Expected a B pair');
    }
    const seen = new Set<string>();
    const point: api.MixedSpinPoint = {
      primary: [
        { eigenvalue: 1, partition: [3], signs: [1] },
        { degree: 1, sign: 1, phase: new Rational(1, 5), partition: [6] },
      ],
      spinor: 1,
      lift: 1,
      cut({ block, partitions }: api.PairedSpinCut): Sign {
        expect(block).toBe(0);
        expect(partitions).toEqual([[2]]);
        return 1;
      },
      transportTuple({
        primaries,
        sourceCycles,
        c,
        x,
      }: api.MixedSpinPosition): api.PairedSpinTransport {
        expect(primaries.map((p) => p.block)).toEqual([0, 1, 2]);
        expect(sourceCycles).toEqual([[1], [1], [1]]);
        expect([c, x]).toEqual([
          [[1], []],
          [[1], []],
        ]);
        seen.add(primaries.map((p) => p.phase.toString()).join(','));
        return { sign: 1 };
      },
    };
    expect(row.trace(point).difference.toCanonical(20)).toEqual(expected.toCanonical(20));
    expect(seen.size).toBe(8);
    expect(row.sum(point, { plusOne: '2' }).toCanonical(20)).toEqual(ordinary.toCanonical(20));
    expect(row.trace({ ...point, cut: () => -1 }).difference.toCanonical(20)).toEqual(
      expected.scale(-1).toCanonical(20),
    );
    expect(row.trace({ ...point, lift: -1 }).difference.toCanonical(20)).toEqual(
      expected.scale(-1).toCanonical(20),
    );
    const { cut, ...uncut } = point;
    expect(() => row.trace(uncut)).toThrow(/cut/);
  }
});
