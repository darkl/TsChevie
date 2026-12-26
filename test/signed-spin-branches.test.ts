import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { OrdinaryFlags } from '../src/unipotent/class-functions/irreducible/signed/OrdinaryFlags.js';
import { signedQuotients } from '../src/unipotent/class-functions/irreducible/signed/SignedQuotients.js';
import { signedDomain } from '../src/unipotent/class-functions/irreducible/signed/SignedSpinDomain.js';

const i = api.CyclotomicNumber.rootOfUnity(4);
const regular = (...partition: number[]): api.SignedSpinFixed => ({
  eigenvalue: 1,
  partition,
  signs: partition.filter((x) => x % 2 !== 0).map(() => 1),
});

function cuspidal(q: number, m: number): Pick<api.SignedSpinProduct, 'linear' | 'character'> {
  // The phase 1/(2(q^m−1)) of Corollary 16.7.
  return {
    linear: { factors: [{ degree: 2 * m, partition: [1], character: 'b' }] },
    character: [(BigInt(q) ** BigInt(m) + 1n) / 2n],
  };
}

it('uses the ordered flag matrix with rows indexed by the column shape, including extension fields', () => {
  const flags = new OrdinaryFlags();
  const shapes = [[3], [2, 1], [1, 1, 1]];
  expect(shapes.map((a) => shapes.map((b) => flags.value(a, b, 1).coefficients))).toEqual([
    [[1n], [1n, 2n], [1n, 2n, 2n, 1n]],
    [[], [1n], [1n, 1n, 1n]],
    [[], [], [1n]],
  ]);
  expect(flags.value([2], [1, 1], 3).coefficients).toEqual([1n, 0n, 0n, 1n]);
});

it('computes regular Spin products in unbounded B rank at the smallest odd field', () => {
  for (const [m, coefficient] of [
    [3, '1'],
    [5, '-1'],
  ] as const) {
    const value = api.signedSpinInduction(
      3,
      {
        group: 'GSpin',
        scalarExponent: 1,
        ...cuspidal(3, m),
        residualDimension: 1,
      },
      {
        primary: [regular(4 * m + 1)],
        spinor: 1,
        lift: 1,
        complete: () => ({ spinor: 1, residualLift: 1 }),
      },
    );
    // Only the one-row shape can fit. Its compressed cuspidal value is +1.
    expect(value.terms).toHaveLength(1);
    expect(value.terms[0].frame.columns.map((c) => c.quotient?.partition)).toEqual(
      Array.from({ length: m }, (_, k) => [4 * (m - k - 1) + 1]),
    );
    expect(value.difference.toCanonical(4)).toEqual([[m, ['0', coefficient]]]);
    expect(value.column(value).toCanonical(1)).toEqual([[2 * m, ['1']]]);
  }
});

it('transports the SU4 order-four starting pair to the nonsplit D9 form at q = 3', () => {
  // The SU4 regular coefficient for row 0 minus row 2 is −q G(κ).
  // Choose the image of the regular reference point under the exterior square.
  const G = api.rootdatum('su', 4);
  const row = api.specialUnitaryCharacterExpression(
    G,
    {
      factors: ['a', 'b', 'c', 'd'].map((character) => ({ degree: 1, partition: [1], character })),
    },
    api.determinantOneJordanClass(
      G,
      {
        kind: 'special-unitary',
        primary: [
          {
            degree: 1,
            partition: [4],
            element: api.symbolicElement('x', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
          },
        ],
      },
      0,
    ),
  );
  const get = (index: number): api.CyclotomicNumber =>
    row
      .orderedConstituent({
        order: 4,
        index,
        originPower: 0,
        determinantPermutation: [1, 2, 3, 0],
      })
      .specialize({ fieldSize: 3, character: [0, 1, 2, 3], eigenvalues: { x: 0 } }).value;
  const z = api.CyclotomicNumber.rootOfUnity(3);
  expect(
    get(0)
      .sub(get(2))
      .equals(z.sub(z.pow(2)).mul(-3)),
  ).toBe(true);
  const input: api.SignedSpinProduct = {
    group: 'SO',
    form: 'nonsplit',
    ...cuspidal(3, 3),
    residualDimension: 6,
    residual: (primary) => {
      expect(primary).toEqual([regular(5, 1)]);
      return new api.CyclotomicHalfPolynomial([i.mul(-1)], 1.5);
    },
  };
  const point: api.SignedSpinClass = {
    primary: [regular(17, 1)],
    spinor: 1,
    complete: () => ({ spinor: 1, residualSpinor: 1 }),
  };
  expect(api.signedSpinInduction(3, input, point).difference.toCanonical(1)).toEqual([[6, ['1']]]);
  expect(() => api.signedSpinInduction(3, { ...input, form: 'split' }, point)).toThrow(
    /square determinant/,
  );
});

it('uses one Hermitian orbit of true degree two and the signed field-basis correction', () => {
  // The compressed GL2 cuspidal residue is 13 modulo 24. At an eigenvalue
  // of order six the ordinary value is −(ζ₆ + ζ₆⁻¹) = −1.
  for (const partition of [[4], [2, 2]]) {
    const primary = [
      regular(1),
      { degree: 1, sign: -1 as const, partition, phase: new api.Rational(1, 6) },
    ];
    const result = api.signedSpinInduction(
      5,
      { group: 'SO', ...cuspidal(5, 2), residualDimension: 1 },
      {
        primary,
        spinor: 1,
        complete: () => ({ spinor: 1 }),
      },
    );
    expect(result.terms).toHaveLength(1);
    const [term] = result.terms;
    expect(term.frame.columns[0].degree).toBe(2);
    expect(term.frame.residual).toEqual([regular(1)]);
    expect(term.linear.toCanonical(1)).toEqual([[2, ['1']]]);
    if (partition.length === 1) {
      expect(result.difference.toCanonical(1)).toEqual([[2, ['1']]]);
    } else {
      expect(result.difference.toCanonical(1)).toEqual([
        [4, ['1']],
        [6, ['1']],
      ]);
    }
  }
});

// These tests exercise local coefficients before any residual character or
// frame completion is supplied. No choice of a cuspidal trace is needed.
function local(
  block: api.SignedSpinPrimary,
  width: number,
): readonly {
  column: api.SignedSpinColumn;
  weight: api.CyclotomicHalfPolynomial;
}[] {
  const primary = [regular(1), block];
  if ('eigenvalue' in block) {
    primary.splice(0, 1);
  }
  const n = block.partition.reduce((a, b) => a + b, 0);
  let e = 1,
    dimension = n;
  if ('degree' in block) {
    dimension = 1 + 2 * block.degree * n;
    e = block.degree;
    if (block.sign === -1) {
      e *= 2;
    }
  }
  const residualDimension = dimension - 4 * e * width;
  const domain = signedDomain(
    5,
    {
      group: 'SO',
      ...cuspidal(5, e * width),
      residualDimension,
      residual: () => {
        throw new Error('A local flag count has no residual character');
      },
    },
    {
      primary,
      spinor: 1,
      complete: () => {
        throw new Error('Unexpected completion');
      },
    },
  );
  return [...signedQuotients(domain, { ...domain.orbits.at(-1)!, width }, block)];
}

it('includes the signed alternating and unitary graph complements, independent of regular-row tests', () => {
  const alternating = local(regular(4, 4, 2, 2, 1), 2).find(
    (t) => t.column.first[0].selected === 2,
  )!;
  expect(alternating.weight.toCanonical(1)).toEqual([[4, ['1']]]);
  expect(alternating.column.quotient).toEqual(regular(2, 2, 1));
  for (const p of [1, 2]) {
    const block: api.SignedSpinFree = {
      degree: 1,
      sign: -1,
      partition: [...Array<number>(p).fill(4), 2],
      phase: new api.Rational(1, 6),
    };
    const [term] = local(block, p);
    expect(term.weight.toCanonical(1)).toEqual([[2 * p, [String((-1) ** p)]]]);
    expect(term.column.quotient?.partition).toEqual([2]);
  }
});

it('keeps rank-one square classes and both allowed directions before transport', () => {
  const odd = local(regular(5, 4, 4, 3, 1), 2).filter(
    (t) => t.column.first[0].selected === 1 && t.column.first[1].selected === 1,
  );
  const third = odd.map((t) => t.column.second.find((s) => s.length === 3)!);
  expect(third.map((t) => [t.direction, t.diagonal])).toEqual([
    [1, 0],
    [-1, 0],
  ]);
  // Length one already occurs. Any rank-one choice would repeat that length.
  const a = local(regular(4, 4, 1), 1);
  expect(a.every((x) => x.column.second[0].diagonal === 0)).toBe(true);
  const rankOne = local(regular(7, 4, 4), 1).filter((t) => t.column.first[1].selected === 1);
  expect(rankOne.map((t) => t.column.second.find((s) => s.length === 3)!.diagonal)).toEqual([
    0, 1, -1,
  ]);
  expect(rankOne[1].column.quotient).toEqual(regular(7, 3, 1));
  expect(rankOne[2].column.quotient).toEqual({
    eigenvalue: 1,
    partition: [7, 3, 1],
    signs: [1, -1, -1],
  });
  expect(rankOne[1].weight.toCanonical(1)).toEqual([
    [4, ['-1/2']],
    [8, ['1/2']],
  ]);
});

it('compresses a stabilizer of order four by its quadratic subgroup and keeps both primary factors', () => {
  // In SO8+(17) the exponents 1+4j in the linear block avoid ±1
  // and are disjoint from their reciprocals. Proposition 16.6 applies.
  const product: api.SignedSpinProduct = {
    group: 'SO',
    form: 'split',
    residualDimension: 0,
    maximalFamily: 1,
    linear: {
      factors: ['a', 'b', 'c', 'd'].map((character) => ({ degree: 1, partition: [1], character })),
    },
    character: [1, 5, 9, 13],
    irreducibility: 'certified',
  };
  const point: api.SignedSpinClass = {
    primary: [regular(2, 2), { eigenvalue: -1, partition: [2, 2], signs: [] }],
    orientation: 'even',
    spinor: 1,
    complete: () => ({ spinor: 1, family: 1 }),
  };
  expect(() => api.signedSpinInduction(17, product, { ...point, orientation: 'unique' })).toThrow(
    /orientation/,
  );
  const trace = api.signedSpinInduction(17, product, point);
  expect(trace.terms[0].frame.orientation).toBe('even');
  expect(trace.terms).toHaveLength(1);
  const [term] = trace.terms;
  expect(term.frame.columns.map((c) => [c.primary, c.width])).toEqual([
    [0, 1],
    [1, 1],
  ]);
  expect(term.frame.scalar).toEqual(new api.Rational(1, 2));
  expect(trace.difference.toCanonical(1)).toEqual([
    [2, ['2']],
    [4, ['4']],
    [6, ['2']],
  ]);
  expect(api.signedSpinInduction(17, { ...product, maximalFamily: -1 }, point).terms).toHaveLength(
    0,
  );
  expect(() =>
    api.signedSpinInduction(17, { ...product, irreducibility: 'cuspidal' }, point),
  ).toThrow(/certify irreducibility/);
});

it('uses a smaller signed product as the residual input with exactly one transport sign', () => {
  const trace = api.signedSpinInduction(
    9,
    {
      group: 'GSpin',
      scalarExponent: 3,
      ...cuspidal(9, 3),
      residualDimension: 5,
      residual: (primary) =>
        api.signedSpinInduction(
          9,
          {
            group: 'GSpin',
            scalarExponent: 3,
            ...cuspidal(9, 1),
            residualDimension: 1,
          },
          { primary, lift: 1, spinor: 1, complete: () => ({ spinor: 1, residualLift: 1 }) },
        ).difference,
    },
    {
      primary: [regular(17)],
      spinor: 1,
      lift: -1,
      complete: () => ({ spinor: -1, residualSpinor: -1, residualLift: 1 }),
    },
  );
  expect(trace.terms[0].frame.residual).toEqual([regular(5)]);
  expect(trace.terms[0].transported.toCanonical(1)).toEqual([[1, ['-1']]]);
  expect(trace.difference.toCanonical(1)).toEqual([[4, ['-1']]]);
});

it('retains the SO4 orientation of a very-even quotient after the two distinct directions', () => {
  // The dimension-four starting pair of Corollary 16.8 is nontrivial
  // on the first SL2 and trivial on the second. At type (2,2) one
  // orientation is regular on the first SL2, the other on the second.
  const product: api.SignedSpinProduct = {
    group: 'SO',
    form: 'split',
    ...cuspidal(5, 2),
    residualDimension: 4,
    residual: (primary, orientation) => {
      if (orientation === 'odd') {
        return new api.CyclotomicHalfPolynomial([]);
      }
      if (orientation === 'even') {
        expect(primary).toEqual([regular(2, 2)]);
      }
      return new api.CyclotomicHalfPolynomial([1], 0.5);
    },
  };
  const point: api.SignedSpinClass = {
    primary: [regular(7, 2, 2, 1)],
    spinor: 1,
    complete: ({ columns, residual }) => {
      const marks = { spinor: 1, residualSpinor: 1 } as const;
      if (residual[0].partition[0] !== 2) {
        return marks;
      }
      // Reflection on the fixed line swaps directions. The determinant
      // correction in the quotient interchanges its two SO orientations.
      const positive = columns[1].second.some((s) => s.direction === 1);
      if (positive) {
        return { ...marks, residualOrientation: 'even' };
      }
      return { ...marks, residualOrientation: 'odd' };
    },
  };
  const pair = api
    .signedSpinInduction(5, product, point)
    .terms.filter((t) => t.frame.residual[0].partition[0] === 2);
  expect(pair.map((t) => t.completion.residualOrientation)).toEqual(['even', 'odd']);
  expect(pair.map((t) => t.contribution.toCanonical(1))).toEqual([[[7, ['-1']]], []]);
  expect(() =>
    api.signedSpinInduction(5, product, {
      ...point,
      complete: () => ({ spinor: 1, residualSpinor: 1 }),
    }),
  ).toThrow(/orientation/);
});
