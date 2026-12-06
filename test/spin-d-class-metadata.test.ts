import { expect, it, vi } from 'vitest';
import { IntegerLattice } from '../src/algebra/IntegerLattice.js';
import { fractions, inverse, transpose } from '../src/algebra/Matrix.js';
import { cartanmat } from '../src/coxeter/CartanFamilies.js';
import * as api from '../src/index.js';
import * as weyl from '../src/unipotent/classical/characters/SignedCharacters.js';
import { SpinUnipotentFamily } from '../src/unipotent/classical/isogeny/SpinProvider.js';
import * as icc from '../src/unipotent/classical/springer/SpinICC.js';
import * as green from '../src/unipotent/green/SpringerGreen.js';
import * as data from '../src/unipotent/type-d/TypeDData.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { halfSpinGroup } from './fixtures/verify-half-spin-values.ts';
import {
  spinDClassInput,
  verifySpinDClassCase,
  verifySpinDClassInventory,
} from './fixtures/verify-spin-d-class-metadata.ts';

const fixture = readFixture(
  'spin-d-class-metadata.json',
  new URL('./fixtures/oracles/spin-d-class-metadata.json', import.meta.url),
);

it('pins exact full geometric and field-selected Spin D/half-spin metadata with separate source diagnostics', () =>
  verifySpinDClassInventory(fixture));
for (const entry of fixture.cases) {
  it(`${entry.family} D${entry.rank} o=${entry.orientation} p=${entry.characteristic}: exact Springer, closure and rational labels`, () =>
    verifySpinDClassCase(api, entry));
}

it('computes class metadata independently of Weyl tables, Green/ICC factors and value construction', () => {
  const blocked = (): never => {
    throw new Error('Table computation blocked');
  };
  const boundaries = [
    vi.spyOn(data, 'typeDFamilyData').mockImplementation(blocked),
    vi.spyOn(weyl, 'signedCharacterData').mockImplementation(blocked),
    vi.spyOn(green, 'springerGreenBlock').mockImplementation(blocked),
    vi.spyOn(icc, 'spinICCSeries').mockImplementation(blocked),
    vi.spyOn(SpinUnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked),
  ];
  try {
    for (const entry of fixture.cases.filter(
      (c) => c.characteristic === 0 && (c.rank === 9 || c.family.startsWith('halfspin')),
    )) {
      verifySpinDClassCase(api, entry);
    }
    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

// Graham–Precup–Russell, arXiv:2611.05629v2, Example 5.38:
// (7,3) has d=-2 and Levi D5=G for each kernel-faithful central character.
// The Clifford volume in dimension ten squares to -1, so these are the two
// primitive C4 characters; q and graph inversion determine which are fixed.
it('retains the Spin10 (7,3) singleton faithful series at split q=9 and nonsplit q=3', () => {
  for (const [family, fixed, exchanged] of [
    ['spin', 9, 3],
    ['spin-', 3, 9],
  ] as const) {
    const uc = api.unipotentClasses(api.rootdatum(family, 10), 3);
    const c = uc.classes.findIndex((cl) => cl.partition.join(',') === '7,3');
    expect(uc.classes[c].componentGroupInvariantFactors).toEqual([4]);
    const faithful = uc.springerSeriesAt(fixed).filter((s) => s.relativeRank === 0);
    expect(faithful.map((s) => s.centralCharacter)).toEqual([
      [{ order: 4, exponent: 1 }],
      [{ order: 4, exponent: 3 }],
    ]);
    expect(faithful.map((s) => s.localSystems)).toEqual([[[c, 2]], [[c, 3]]]);
    expect(faithful.map((s) => s.levi)).toEqual([
      [0, 1, 2, 3, 4],
      [0, 1, 2, 3, 4],
    ]);
    expect(faithful.every((s) => s.relativeCartan.length === 0)).toBe(true);
    expect(uc.springerSeriesAt(exchanged).every((s) => s.centralCharacter[0].order <= 2)).toBe(
      true,
    );
    expect(uc.rationalClassesAt(fixed).filter(([i]) => i === c)).toEqual([
      [c, 0],
      [c, 1],
      [c, 2],
      [c, 3],
    ]);
    expect(uc.rationalClassesAt(exchanged).filter(([i]) => i === c)).toEqual([
      [c, 0],
      [c, 2],
    ]);
    expect(
      uc
        .rationalClassNamesAt(exchanged)
        .filter((_, j) => uc.rationalClassesAt(exchanged)[j][0] === c),
    ).toEqual(['73(1)', '73(omega)']);
  }
});

function centralPhase(pairing: api.Rational): api.CentralCharacterValue {
  const n = pairing.denominator;
  return { order: Number(n), exponent: Number(((pairing.numerator % n) + n) % n) };
}

// The two eight-dimensional half-spin representations have weights
// (±e1±e2±e3±e4)/2, with even/odd minus-sign parity. Recover their Jordan
// blocks from the sl2 spectrum independently of the Springer/component code.
function spin8Jordan(
  partition: readonly number[],
  negative: boolean,
  orientation: number,
): number[] {
  const spectrum = partition.flatMap((part) =>
    Array.from({ length: part }, (_, i) => 1 - part + 2 * i),
  );
  spectrum.sort((a, b) => a - b);
  const x = spectrum.slice(4);
  if (negative) {
    x[0] = -x[0];
  }
  const weights = new Map<number, number>();
  for (let mask = 0; mask < 16; mask++) {
    let parity = 0;
    let weight = 0;
    for (let i = 0; i < 4; i++) {
      let sign = 1;
      if ((mask & (1 << i)) !== 0) {
        sign = -1;
        parity++;
      }
      weight += sign * x[i];
    }
    if (parity % 2 === orientation) {
      weights.set(weight / 2, (weights.get(weight / 2) ?? 0) + 1);
    }
  }
  const result: number[] = [];
  while (weights.size !== 0) {
    const highest = Math.max(...weights.keys());
    result.push(highest + 1);
    for (let h = highest; h >= -highest; h -= 2) {
      const count = weights.get(h)!;
      expect(count).toBeGreaterThan(0);
      if (count === 1) {
        weights.delete(h);
      } else {
        weights.set(h, count - 1);
      }
    }
  }
  return result;
}

// Table 3 of Graham–Precup–Russell uses Bourbaki chi_3 and chi_4.
// Reversing the natural coordinates sends CHEVIE roots (0,1,2,3) to
// Bourbaki (4,3,2,1). Pair fundamental weights with omega=lambda_2 and
// z=lambda_4; the resulting exact phases fix the correspondence between
// the paper's signs and the package's weighted-Dynkin signs.
it('checks both Spin8 very-even half-spin orientations by fundamental-weight central characters', () => {
  const C = cartanmat('D', 4);
  const dual = inverse(fractions(C));
  const chi3 = [centralPhase(dual[1][1]), centralPhase(dual[1][3])];
  const chi4 = [centralPhase(dual[0][1]), centralPhase(dual[0][3])];
  expect(chi3).toEqual([
    { order: 1, exponent: 0 },
    { order: 2, exponent: 1 },
  ]);
  expect(chi4).toEqual([
    { order: 2, exponent: 1 },
    { order: 2, exponent: 1 },
  ]);
  const spin = api.unipotentClasses(api.rootdatum('spin', 8), 3);
  const series3 = spin.springerSeries.find(
    (s) => JSON.stringify(s.centralCharacter) === JSON.stringify(chi3),
  )!;
  const series4 = spin.springerSeries.find(
    (s) => JSON.stringify(s.centralCharacter) === JSON.stringify(chi4),
  )!;
  for (const orientation of [0, 1] as const) {
    const group = halfSpinGroup(api, { dimension: 8, rank: 4, orientation });
    const X = new IntegerLattice(transpose(group.simplecoroots), 4);
    const contains3 = X.contains([0, 1, 0, 0]);
    const contains4 = X.contains([1, 0, 0, 0]);
    expect(contains3).toBe(orientation === 1);
    expect(contains4).toBe(orientation === 0);
    const half = api.unipotentClasses(group, 3);
    let retainedCharacter = chi4;
    if (contains3) {
      retainedCharacter = chi3;
    }
    expect(half.springerSeries[1].centralCharacter).toEqual(retainedCharacter);
    for (const partition of ['4,4', '2,2,2,2'] as const) {
      const plus = spin.classes.findIndex(
        (c) => c.partition.join(',') === partition && c.name.endsWith('+'),
      );
      const minus = spin.classes.findIndex(
        (c) => c.partition.join(',') === partition && c.name.endsWith('-'),
      );
      expect(series3.localSystems).toContainEqual([minus, 1]);
      expect(series4.localSystems).toContainEqual([plus, 1]);
      let plusCount = 1;
      let minusCount = 1;
      if (contains4) {
        plusCount = 2;
      }
      if (contains3) {
        minusCount = 2;
      }
      expect(half.rationalClassCounts(3)[plus]).toBe(plusCount);
      expect(half.rationalClassCounts(3)[minus]).toBe(minusCount);
      for (const [index, negative] of [
        [plus, false],
        [minus, true],
      ] as const) {
        const jordan = spin8Jordan(spin.classes[index].partition, negative, orientation);
        const distinctOdd = new Set(jordan.filter((part) => part % 2 !== 0)).size;
        let orthogonalComponentOrder = 1;
        if (distinctOdd !== 0) {
          orthogonalComponentOrder = 2 ** (distinctOdd - 1);
        }
        expect(half.classes[index].componentGroupOrder).toBe(orthogonalComponentOrder);
      }
      expect(half.springerSeries[1].localSystems.some(([c]) => c === plus)).toBe(contains4);
      expect(half.springerSeries[1].localSystems.some(([c]) => c === minus)).toBe(contains3);
    }
  }
});

it('distinguishes kernel-preserving half-spin twists from the nonintegral kernel swap', () => {
  for (const entry of fixture.cases.filter(
    (c) => c.family === 'halfspin-twist' && c.characteristic === 0,
  )) {
    const input = spinDClassInput(api, entry);
    const uc = api.unipotentClasses(input, 3);
    expect(uc.springerSeries[0].relativeFrobenius).toEqual([1, 0, 2, 3]);
    expect(uc.springerSeries[1].relativeCartan).toEqual([
      [2, -2],
      [-1, 2],
    ]);
    expect(uc.springerSeries[1].defect).toBe(2);
    expect(uc.springerSeriesAt(3)).toEqual(uc.springerSeriesAt(9));
    expect(() => api.spets('W' in input ? input.W : input, [1, 0, 2, 3])).toThrow(
      /integer|integral|lattice/,
    );
  }
});
