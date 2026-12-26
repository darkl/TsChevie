import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const { Rational, CyclotomicHalfPolynomial: Polynomial, q } = api;
type Sign = 1 | -1;

function label(
  field: number,
  omega: Sign,
  partition: readonly number[],
  end?: Sign,
): api.StaircaseSpinParameter {
  let multiplier = new Rational(0);
  if (omega === -1) {
    multiplier = new Rational(1, field - 1);
  }
  const phase = multiplier.div(2).add(new Rational(1, 4));
  const n = partition.reduce((a, b) => a + b, 0);
  const input = { multiplier, exceptional: { phase, partition }, blocks: [] };
  if (end === undefined) {
    return { ...input, dimension: 2 * n + 1 };
  }
  return { ...input, dimension: 2 * n, form: 'split', end };
}

function fixed(eigenvalue: Sign, partition: readonly number[], sign: Sign): api.SignedSpinFixed {
  const odd = new Set(partition.filter((x) => x % 2 !== 0));
  return { eigenvalue, partition, signs: [...odd].map(() => sign) };
}

function opposite(reference: api.QuadraticSpinReference): api.StaircaseSpinPoint {
  return {
    ...reference,
    primary: reference.primary.map((s) => fixed(s.eigenvalue, s.partition, -s.signs[0] as Sign)),
  };
}

// CTblLib 1.3.9, O7(3) columns 54–55, 2.O7(3) 84–85 above 56,
// and O7(5) 47–48. The tables fix the squares. The initial volume
// and the inversion rule fix the order independently of table numbers.
it('matches the three degree pairs and their mixed differences on both covering lifts', () => {
  for (const [field, omega, degree, square] of [
    [3, 1, 1560n, -108n],
    [3, -1, 6720n, 108n],
    [5, 1, 294840n, 500n],
  ] as const) {
    const r = api.staircaseSpinCharacter(field, label(field, omega, [2, 1]));
    expect(r.coveringSign).toBe(omega);
    expect(r.ordinary.constituentCount).toBe(2);
    expect(r.ordinary.constituentDegree.evaluate(field).toBigInt()).toBe(degree);
    const x = r.reference;
    expect(x.primary).toEqual([fixed(1, [1], 1), fixed(-1, [5, 1], omega)]);
    const a = r.trace(x);
    expect(a.difference.mul(a.difference).evaluate(field).toBigInt()).toBe(square);
    expect(a.column(a).toCanonical(1)).toEqual([[6, ['4']]]);
    expect(r.trace({ ...x, lift: -1 }).difference).toEqual(a.difference.scale(omega));
    expect(r.trace({ ...x, spinor: -1 }).difference).toEqual(a.difference.scale(-1));
    const reverse = api.staircaseSpinCharacter(field, {
      ...label(field, omega, [2, 1]),
      referenceLift: -1,
    });
    expect(reverse.trace(x).difference).toEqual(a.difference.scale(omega));
    expect(reverse.trace(reverse.reference).difference).toEqual(a.difference);
    if (omega === -1) {
      const [first, second] = r.values(x);
      expect(first.toCanonical(1)).toEqual([[3, ['1']]]);
      expect(second.toCanonical(1)).toEqual([[3, ['-1']]]);
    } else {
      expect(() => r.values(x)).toThrow(/ordinary/i);
    }
  }
});

// The semisimple image is −I on six coordinates. The exterior
// square sends the regular four-chain in A₃ to (5,1).
it('combines the mixed Spin column with both orders without assigning absolute table labels', () => {
  for (const field of [3, 5]) {
    const r = api.staircaseSpinCharacter(field, label(field, 1, [2, 1]));
    const group = r.ordinary.group;
    const s = api.ss(group, [new Rational(1, 4), 0, new Rational(1, 2)]);
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(group, s, field));
    const selected = requiredFixture(mixed.classes.find((c) => c.representative.name === '4(1)'));
    const [a, b] = r.values(r.reference, { mixed, selected });
    expect(a.add(b).isZero).toBe(true);
    expect(a.add(b.scale(-1))).toEqual(r.coefficient);
    expect(r.values({ ...r.reference, spinor: -1 }, { mixed, selected })).toEqual([b, a]);
    const identity = {
      primary: [fixed(1, Array<number>(7).fill(1), 1)],
      lift: 1,
      spinor: 1,
    } as const;
    const values = r.values(identity, '1111111');
    expect(values[0]).toEqual(values[1]);
    expect(values[0].toCanonical(1)).toEqual(
      Polynomial.of(r.ordinary.constituentDegree).toCanonical(1),
    );
  }
});

it('retains the projected end on lengthening and marks both returning D patterns separately', () => {
  for (const end of [1, -1] as const) {
    for (const omega of [1, -1] as const) {
      const row = api.staircaseSpinCharacter(9, label(9, omega, [5, 2, 1], end));
      expect(row.volumeSign).toBe(end);
      expect(row.reference.primary[0].partition).toEqual([9, 1]);
      expect(row.trace(opposite(row.reference)).difference).toEqual(row.coefficient.scale(end));
      const patterns: Sign[] = [];
      for (const sigma of [1, -1] as const) {
        const x: api.StaircaseSpinPoint = {
          primary: [fixed(-1, [5, 1], (sigma * omega) as Sign), fixed(1, [5, 2, 2, 1], sigma)],
          lift: 1,
          spinor: 1,
          transportTuple({ primitive, primaries }: api.StaircaseSpinTuple): Sign {
            expect(primaries[0].primary).toBe(1);
            patterns.push(primitive);
            return 1;
          },
          complete({ residual, index }: api.QuadraticSpinFlag): Sign {
            expect(index).toBe(3);
            expect(residual.signs).toEqual([sigma, sigma]);
            return 1;
          },
        };
        let expected = row.coefficient.shift(3);
        if (sigma === -1) {
          expected = expected.scale(end);
        }
        expect(row.trace(x).difference.toCanonical(4)).toEqual(expected.toCanonical(4));
      }
      expect(patterns).toEqual([1, 1, -1, -1]);
    }
  }
});

it('fixes the positive square root at nonprime fields and removes the connected scalar on dual cycles', () => {
  for (const [field, omega, phase] of [
    [3, 1, 3],
    [5, 1, 0],
    [7, -1, 2],
    [9, -1, 1],
    [27, 1, 3],
  ] as const) {
    const row = api.staircaseSpinCharacter(field, label(field, omega, [6, 1]));
    const expected = new Polynomial([api.CyclotomicNumber.rootOfUnity(4, phase).mul(2)], 2.5);
    expect(row.coefficient.toCanonical(4)).toEqual(expected.toCanonical(4));
    const core = api.staircaseSpinCharacter(field, label(field, omega, [2, 1]));
    for (const sign of [1, -1] as const) {
      const free = { degree: 2, sign, phase: new Rational(1, field ** 2 - sign), partition: [2] };
      const point = {
        ...core.reference,
        primary: [...core.reference.primary, free],
        transport: 1,
      } as const;
      const nonzero = row.trace(point).terms.filter((t) => !t.normalized.isZero);
      expect(nonzero).toHaveLength(1);
      // Four scalar positions. The signed two-cycle at T₃ has
      // correction −1 for a split and +1 for a dual return.
      expect(nonzero[0].normalized.toCanonical(4)).toEqual(
        expected.scale(-4 * sign).toCanonical(4),
      );
    }
  }
});

it('combines a split exchanged pair and the staircase scalar on one rational primary', () => {
  // Two inverse placements of the staircase cycle cancel z_w=2.
  // For GL₂(11) the two exchanged placements have phases ζ₅^±4.
  const z = api.CyclotomicNumber.rootOfUnity(5);
  const i = api.CyclotomicNumber.rootOfUnity(4);
  const extra = new Polynomial([i.mul(z.add(z.pow(4)))], 0.5);
  const free = { degree: 1, sign: 1, phase: new Rational(1, 5), partition: [4] } as const;
  const seed = api.staircaseSpinCharacter(11, label(11, -1, [2, 1]));
  for (const extension of [new Rational(0), new Rational(3, 10)]) {
    const row = api.staircaseSpinCharacter(11, {
      ...label(11, -1, [4, 1]),
      dimension: 15,
      blocks: [{ degree: 1, sign: 1, phase: new Rational(0), partition: [1], extension }],
    });
    const tuples: string[] = [];
    const point: api.StaircaseSpinPoint = {
      ...seed.reference,
      primary: [...seed.reference.primary, free],
      cut({ block, partitions }: api.PairedSpinCut): Sign {
        expect(block).toBe(0);
        expect(partitions).toEqual([[2]]);
        return 1;
      },
      transportTuple({ primaries, sourceCycles }: api.StaircaseSpinTuple): Sign {
        expect(primaries.map((p) => p.block)).toEqual([0, 1]);
        expect(sourceCycles).toEqual([[1], [1]]);
        tuples.push(primaries.map((p) => p.phase.toString()).join(','));
        return 1;
      },
    };
    const expected = row.coefficient.mul(extra);
    expect(row.trace(point).difference.toCanonical(20)).toEqual(expected.toCanonical(20));
    expect(new Set(tuples).size).toBe(4);
    expect(row.trace({ ...point, cut: () => -1 }).difference.toCanonical(20)).toEqual(
      expected.scale(-1).toCanonical(20),
    );
    expect(row.trace({ ...point, lift: -1 }).difference.toCanonical(20)).toEqual(
      expected.scale(-1).toCanonical(20),
    );
  }
});

it('induces the repeated unitary staircase on the one-space seed using its actual reversal', () => {
  // The two negative two-cycle types from GU₃(9) have weights
  // 1/3 and −1/3. On the determinant support only their denominators differ.
  const row = api.staircaseSpinCharacter(3, {
    ...label(3, 1, [2, 1]),
    dimension: 31,
    blocks: [{ degree: 2, sign: -1, phase: new Rational(1, 10), partition: [2, 1] }],
  });
  const twos = Array<number>(12).fill(2);
  const point: api.StaircaseSpinPoint = {
    lift: 1,
    spinor: 1,
    primary: [fixed(1, [...twos, 1], 1), fixed(-1, [5, 1], 1)],
    transport: 1,
  };
  expect(() => row.trace(point)).toThrow(/cut/);
  const trace = row.trace({ ...point, cut: () => 1 });
  let numerator = q.pow(39);
  for (let j = 1; j <= 6; j++) {
    numerator = numerator.mul(q.pow(2 * j).sub(1));
  }
  const local = numerator.divExact(q.pow(2).add(1).pow(3)).sub(numerator.divExact(q.pow(6).add(1)));
  expect(trace.difference.scale(3).toCanonical(4)).toEqual(
    row.coefficient.mul(local).toCanonical(4),
  );
});

it('checks the marked domain before support and requests only surviving transport data', () => {
  const base = label(5, -1, [2, 1]);
  expect(() => api.staircaseSpinCharacter(5, label(5, 1, [3]))).toThrow(/domino/i);
  expect(() => api.staircaseSpinCharacter(2, base)).toThrow(/odd field/i);
  expect(() => api.staircaseSpinCharacter(5, { ...base, referenceLift: 0 as Sign })).toThrow(
    /lift/i,
  );
  expect(() => api.staircaseSpinCharacter(5, { ...base, multiplier: new Rational(0) })).toThrow(
    /self-opposite/i,
  );
  const r = api.staircaseSpinCharacter(5, base);
  const x = r.reference;
  expect(r.trace({ ...x, primary: [fixed(1, [1], 1), fixed(-1, [5, 1], 1)] }).terms).toHaveLength(
    0,
  );
  expect(() =>
    r.trace({ ...x, primary: [x.primary[0], { ...x.primary[1], signs: [1, -1] }] }),
  ).toThrow(/spinor kernel/i);
  const higher = api.staircaseSpinCharacter(5, label(5, -1, [4, 1]));
  const point = { ...x, primary: [fixed(1, [2, 2, 1], 1), x.primary[1]] };
  expect(() => higher.trace(point)).toThrow(/transport/i);
  expect(() => higher.trace({ ...point, transport: 0 as Sign })).toThrow(/transport/i);
  expect(() =>
    api.staircaseSpinCharacter(5, { ...label(5, -1, [4, 1]), maximumTerms: 1 }).trace(point),
  ).toThrow(/maximumTerms/);
});

it('separates the two primitive patterns, the actual fork, and the central sign in split type D', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    for (const omega of [1, -1] as const) {
      for (const end of [1, -1] as const) {
        const r = api.staircaseSpinCharacter(field, label(field, omega, [3, 2, 1], end));
        expect(r.reference.primary).toEqual([fixed(1, [5, 1], 1), fixed(-1, [5, 1], omega)]);
        expect(r.volumeSign).toBe(-end);
        expect(r.inversionSign).toBe(omega);
        const a = r.trace(r.reference);
        expect(a.column(a).toCanonical(1)).toEqual([[12, ['4']]]);
        expect(a.difference.mul(a.difference).toCanonical(1)).toEqual([[12, [String(4 * omega)]]]);
        const b = opposite(r.reference);
        expect(r.trace(b).difference).toEqual(r.coefficient.scale(-end));
        expect(r.trace({ ...b, spinor: -1, lift: -1 }).difference).toEqual(
          r.coefficient.scale(end * omega),
        );
      }
    }
  }
});

it('normalizes all core heights by their two centralizers and the number of rational patterns', () => {
  for (let k = 2; k <= 9; k++) {
    const partition = Array.from({ length: k }, (_, i) => k - i);
    for (const end of [undefined, 1] as const) {
      if (end !== undefined && (k * (k + 1)) % 4 !== 0) {
        continue;
      }
      const r = api.staircaseSpinCharacter(9, label(9, -1, partition, end));
      expect(r.core).toBe(k);
      let chains = 0,
        dimension = 0;
      for (const s of r.reference.primary) {
        // dim C_O = (sum of squared column lengths minus number of odd rows)/2.
        chains += s.partition.length;
        for (let j = 1; j <= s.partition[0]; j++) {
          dimension += s.partition.filter((n) => n >= j).length ** 2;
        }
      }
      dimension = (dimension - chains) / 2;
      let patterns = 1;
      if (end !== undefined) {
        patterns = 2;
      }
      const a = r.trace(r.reference);
      expect(a.column(a).scale(patterns).toCanonical(1)).toEqual([
        [2 * dimension, [String(2 ** (chains - 1))]],
      ]);
    }
  }
});

it('uses the staircase runner first and computes both rank-one Green columns with trivial scalars', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    for (const omega of [1, -1] as const) {
      const first = api.staircaseSpinCharacter(field, label(field, omega, [4, 1]));
      const second = api.staircaseSpinCharacter(field, label(field, omega, [2, 1, 1, 1]));
      expect(first.quotient).toEqual([[1], []]);
      expect(second.quotient).toEqual([[], [1]]);
      expect(first.reference.primary[1].partition).toEqual([9, 1]);
      expect(first.trace(first.reference).difference).toEqual(first.coefficient);
      expect(second.trace(second.reference).difference.isZero).toBe(true);
      for (const index of [1, 3]) {
        let primary: api.SignedSpinPrimary[] = [fixed(1, [1], 1), fixed(-1, [5, 2, 2, 1], omega)];
        if (index === 1) {
          primary = [fixed(1, [2, 2, 1], 1), fixed(-1, [5, 1], omega)];
        }
        const point = { primary, spinor: 1, lift: 1, transport: 1 } as const;
        const a = first.trace(point);
        expect(a.terms).toHaveLength(2);
        for (const { cycles, normalized } of a.terms) {
          const expected = first.coefficient
            .shift(index)
            .mul(q.mul((-1) ** cycles[1].length).add(1));
          expect(normalized.toCanonical(4)).toEqual(expected.toCanonical(4));
        }
        expect(a.difference.toCanonical(4)).toEqual(first.coefficient.shift(index).toCanonical(4));
        expect(second.trace(point).difference.toCanonical(4)).toEqual(
          first.coefficient.shift(index + 1).toCanonical(4),
        );
      }
    }
  }
});

it('recovers all five B₂ ratios from the Julia Spin₁₄ rows with both faithful systems', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  for (const field of [3, 9]) {
    const c = requiredFixture(
      cases.find((t) => t.dimension === 14 && t.fieldBranch === field && t.faithfulRetained),
    );
    const r = api.staircaseSpinCharacter(field, label(field, -1, [6, 1]));
    const x = {
      primary: [fixed(1, [1], 1), fixed(-1, [5, 2, 2, 2, 2, 1], -1)],
      spinor: 1,
      lift: 1,
      transport: 1,
    } as const;
    const trace = r.trace(x);
    expect(trace.terms).toHaveLength(5);
    for (const {
      cycles: [p, n],
      normalized,
    } of trace.terms) {
      for (const system of ['i', '-i']) {
        const name = 'spin[' + system + ']:B2:' + p.join(',') + '|' + n.join(',');
        const green = requiredFixture(c.green[c.greenRowNames.indexOf(name)]);
        const a = polynomial(api, requiredFixture(green[c.columnNames.indexOf('(13,1)(1)')]));
        const b = polynomial(api, requiredFixture(green[c.columnNames.indexOf('522221(1)')]));
        expect(a.isZero).toBe(false);
        expect(normalized.mul(a).toCanonical(4)).toEqual(r.coefficient.mul(b).toCanonical(4));
      }
    }
  }
});
