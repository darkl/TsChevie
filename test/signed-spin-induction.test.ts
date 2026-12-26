import { expect, it } from 'vitest';
import * as api from '../src/index.js';

type Sign = 1 | -1;
const v = (power: number, ...coefficients: number[]): api.CyclotomicHalfPolynomial =>
  new api.CyclotomicHalfPolynomial(coefficients, power / 2);

function cusp(
  degree: number,
  exponent: number | bigint,
): Pick<api.SignedSpinProduct, 'linear' | 'character'> {
  return {
    linear: { factors: [{ degree, partition: [1], character: 'b' }] },
    character: [exponent],
  };
}

const negative: api.SignedSpinPrimary = { eigenvalue: -1, partition: [2, 2], signs: [] };
const positive = (partition: readonly number[], ...signs: Sign[]): api.SignedSpinPrimary => ({
  eigenvalue: 1,
  partition,
  signs,
});

// CTblLib 1.3.9. Power maps fix the two columns independently of the values.
// Align the tensor involution once, at the first column of each pair.
it('orders the two mixed O7(5) rows at columns 45 and 15 using both transported signs', () => {
  const product: api.SignedSpinProduct = {
    group: 'SO',
    ...cusp(2, 3),
    residualDimension: 3,
    residual: api.signedSpinStartingPair(5, {
      dimension: 3,
      coveringSign: 1,
      additiveCharacterSquareClass: -1,
    }),
  };
  const at = (primary: readonly api.SignedSpinPrimary[], sign: Sign): api.SignedSpinTrace =>
    api.signedSpinInduction(5, product, {
      primary,
      spinor: 1,
      complete: () => ({ spinor: sign, residualSpinor: sign }),
    });
  const x = at([positive([3], 1), negative], 1);
  const square = at([positive([3, 2, 2], 1)], -1);
  expect(x.difference.toCanonical(1)).toEqual([
    [2, ['-1']],
    [4, ['-1']],
  ]);
  expect(square.difference.toCanonical(1)).toEqual([
    [6, ['1']],
    [8, ['1']],
  ]);
  expect(x.column(square).toCanonical(1)).toEqual([
    [8, ['-1']],
    [10, ['-2']],
    [12, ['-1']],
  ]);
  expect(x.constituents(v(0, 2)).map((p) => p.evaluate(5).toBigInt())).toEqual([-14n, 16n]);
  expect(square.constituents(v(0, 94)).map((p) => p.evaluate(5).toBigInt())).toEqual([422n, -328n]);
});

it('recovers both S4(9) columns 16 and 4 with the absolute trace Gauss sign', () => {
  const at = (primary: readonly api.SignedSpinPrimary[]): api.SignedSpinTrace =>
    api.signedSpinInduction(
      9,
      { group: 'SO', ...cusp(2, 5), residualDimension: 1 },
      {
        primary,
        spinor: 1,
        complete: () => ({ spinor: 1 }),
      },
    );
  const x = at([positive([1], 1), negative]);
  const square = at([positive([2, 2, 1], 1)]);
  expect(x.difference.toCanonical(1)).toEqual([
    [1, ['-1']],
    [3, ['-1']],
  ]);
  expect(square.difference.toCanonical(1)).toEqual([
    [3, ['1']],
    [5, ['1']],
  ]);
  expect(x.constituents(v(0, 2)).map((p) => p.evaluate(9).toBigInt())).toEqual([-14n, 16n]);
  expect(square.constituents(v(0, -82)).map((p) => p.evaluate(9).toBigInt())).toEqual([94n, -176n]);
});

it('separates the two maximal directions on the 2.O8+(3) classes 112 and 22', () => {
  const product: api.SignedSpinProduct = {
    group: 'SO',
    form: 'split',
    ...cusp(4, 5),
    residualDimension: 0,
    maximalFamily: 1,
  };
  const at = (partition: readonly number[], orientation: Sign): api.SignedSpinTrace =>
    api.signedSpinInduction(3, product, {
      primary: [positive(partition, 1, 1)],
      spinor: 1,
      complete: ({ columns }) => {
        const directions = columns
          .flatMap((c) => c.second.map((t) => t.direction))
          .filter((x) => x !== 0);
        expect(directions).toHaveLength(1);
        let family: Sign = -1;
        if (directions[0] === orientation) {
          family = 1;
        }
        return { spinor: 1, family };
      },
    });
  const x = at([7, 1], 1);
  const cube = at([3, 2, 2, 1], -1);
  expect(x.difference.toCanonical(1)).toEqual([[2, ['1']]]);
  expect(cube.difference.toCanonical(1)).toEqual([
    [6, ['1']],
    [10, ['-1']],
  ]);
  expect(cube.terms.map((t) => t.frame.columns.map((c) => c.width))).toEqual([[1, 1], [1, 1], [2]]);
  expect(
    cube.terms.map((t) => t.contribution.evaluate(3).toBigInt()).sort((a, b) => Number(a - b)),
  ).toEqual([-648n, 108n, 324n]);
  expect(x.constituents(v(0, -1)).map((p) => p.evaluate(3).toBigInt())).toEqual([1n, -2n]);
  expect(cube.constituents(v(0, 8)).map((p) => p.evaluate(3).toBigInt())).toEqual([-104n, 112n]);
});

// The complete possible nonzero support in dimension five. The residual line
// has square value. A plane in a nonzero flag has one eigenvalue and one
// length-two block. Its eigenvalue gives the free pair or a fixed four-space.
// On the latter the support test leaves (3,1) and (2,2), or, joined to
// the positive line, (5) and (2,2,1). Unitary returns have no assignment.
it('has residual Gram matrix I − J/2 on Ω5(9) and in the faithful Spin5(9) sector', () => {
  const q = 9n;
  const plane = q * q - 1n;
  const line = positive([1], 1);
  for (const group of ['SO', 'GSpin'] as const) {
    const product: api.SignedSpinProduct = {
      group,
      scalarExponent: 3,
      ...cusp(2, 5),
      residualDimension: 1,
    };
    let omega: Sign = 1;
    if (group === 'GSpin') {
      omega = -1;
    }
    function at(
      primary: readonly api.SignedSpinPrimary[],
      mark: Sign = 1,
      lift: Sign = 1,
    ): api.SignedSpinTrace {
      function complete(frame: api.SignedSpinFrame): api.SignedSpinCompletion {
        // Changing the final direction on the negative (3,1) space
        // reflects the primitive line and the residual positive line.
        // This changes spinor norm by omega and flips the spin lift.
        const opposite = frame.columns[0].second.some((t) => t.direction === -1);
        if (group === 'SO') {
          return { spinor: 1 };
        }
        if (opposite) {
          return { spinor: omega, residualLift: -1 };
        }
        return { spinor: 1, residualLift: 1 };
      }
      if (group === 'SO') {
        return api.signedSpinInduction(q, product, { primary, spinor: mark, complete });
      }
      return api.signedSpinInduction(q, product, { primary, spinor: mark, lift, complete });
    }
    // A positive line reflection times a negative primitive reflection
    // centralizes the vector projection and conjugates x to zx in Spin.
    const twoLines = (a: Sign): api.SignedSpinPrimary[] => [
      line,
      { eigenvalue: -1, partition: [3, 1], signs: [a, a] },
    ];
    if (group === 'GSpin') {
      expect(at(twoLines(1)).terms).toHaveLength(0);
      expect(at(twoLines(-1)).difference.toCanonical(1)).toEqual([[1, ['2']]]);
    }
    const paired = (a: number): api.SignedSpinPrimary[] => [
      line,
      { degree: 1, sign: 1, phase: new api.Rational(a, 8), partition: [2] },
    ];
    const values = [1, 2, 3].map((a) => at(paired(a)));
    expect(values.map((t) => t.terms.map((x) => x.frame.columns[0].inverse))).toEqual(
      Array<readonly boolean[]>(3).fill([false, true]),
    );
    const squared = values.map((t) => t.column(t).toCanonical(1));
    if (group === 'SO') {
      expect(squared).toEqual([[[2, ['2']]], [], [[2, ['2']]]]);
    } else {
      expect(squared).toEqual([[], [[2, ['4']]], []]);
    }

    const classes: Array<readonly [readonly api.SignedSpinPrimary[], bigint]> = [
      [[positive([5], 1)], q * q],
      [[positive([2, 2, 1], 1)], q ** 4n * plane],
      [[line, negative], q * q * plane],
      [twoLines(omega), 4n * q * q],
      ...[1, 2, 3].map((a) => [paired(a), q * (q - 1n)] as const),
    ];
    // Orders above are in SO. Each contributes two projective classes of
    // that centralizer order or a single class of half that order. Retain
    // one lift per class and divide by its projective centralizer.
    let norm = new api.Rational(0);
    for (const [primary, order] of classes) {
      const value = at(primary);
      expect(value.coveringSign).toBe(omega);
      expect(at(primary, -1).difference.toCanonical(8)).toEqual(
        value.difference.scale(-1).toCanonical(8),
      );
      expect(at(primary, 1, -1).difference.toCanonical(8)).toEqual(
        value.difference.scale(omega).toCanonical(8),
      );
      const weight = value.column(value).evaluate(q).toBigInt();
      norm = norm.add(new api.Rational(2n * weight, order));
    }
    const signs = [1, -1];
    const gram = signs.map((a) =>
      signs.map((b) =>
        norm
          .mul(a * b)
          .div(4)
          .toString(),
      ),
    );
    expect(gram).toEqual([
      ['1/2', '-1/2'],
      ['-1/2', '1/2'],
    ]);
  }
});

it('validates self-twists, the scalar opposite and rational data before a support zero', () => {
  const point: api.SignedSpinClass = {
    primary: [{ eigenvalue: 1, partition: [3, 1, 1], signs: [1, 1] }],
    spinor: 1,
    complete: () => {
      throw new Error('A repeated odd length has no signed frame');
    },
  };
  const product: api.SignedSpinProduct = { group: 'SO', ...cusp(2, 5), residualDimension: 1 };
  expect(api.signedSpinInduction(9, product, point).difference.isZero).toBe(true);
  expect(() => api.signedSpinInduction(4, product, point)).toThrow(/odd/);
  expect(() => api.signedSpinInduction(9, { ...product, character: [1] }, point)).toThrow(
    /quadratic determinant/,
  );
  expect(() =>
    api.signedSpinInduction(
      9,
      { ...product, group: 'GSpin', scalarExponent: 1 },
      { ...point, lift: 1 },
    ),
  ).toThrow(/opposite/);
  expect(() =>
    api.signedSpinInduction(9, { ...product, group: 'GSpin', scalarExponent: 3 }, point),
  ).toThrow(/spin lift/);
  expect(() =>
    api.signedSpinInduction(9, product, {
      ...point,
      primary: [positive([1], 1), { eigenvalue: -1, partition: [3, 1], signs: [-1, 1] }],
    }),
  ).toThrow(/spinor kernel/);
  expect(() =>
    api.signedSpinInduction(9, product, {
      ...point,
      primary: [
        positive([1], 1),
        { degree: 1, sign: -1, phase: new api.Rational(1, 8), partition: [2] },
      ],
    }),
  ).toThrow(/return sign/);
  expect(() =>
    api.signedSpinInduction(9, product, {
      ...point,
      primary: [
        positive([1], 1),
        ...[1, 7].map((a) => ({
          degree: 1,
          sign: 1 as const,
          phase: new api.Rational(a, 8),
          partition: [1],
        })),
      ],
    }),
  ).toThrow(/disjoint/);
});

it('retains immutable quotient data and checks the lift removed with the residual scalar', () => {
  const partition = [1];
  const primary = [positive(partition, 1), negative];
  const product: api.SignedSpinProduct = {
    group: 'GSpin',
    scalarExponent: 3,
    ...cusp(2, 5),
    residualDimension: 1,
  };
  let lifts = 0;
  let spinors = 0;
  const point: api.SignedSpinClass = {
    primary,
    get lift(): Sign {
      lifts++;
      return 1;
    },
    get spinor(): Sign {
      spinors++;
      return 1;
    },
    complete: () => ({ spinor: 1, residualLift: 1 }),
  };
  const trace = api.signedSpinInduction(9, product, point);
  expect([lifts, spinors]).toEqual([1, 1]);
  const [term] = trace.terms;
  expect(term.frame.scalar).toEqual(new api.Rational(1, 2));
  expect(term.transported.toCanonical(1)).toEqual([[0, ['-1']]]);
  expect(() =>
    api.signedSpinInduction(9, product, { ...point, complete: () => ({ spinor: 1 }) }),
  ).toThrow(/Residual spin lift/);
  partition.push(1);
  expect(term.frame.residual).toEqual([positive([1], 1)]);
  expect(Object.isFrozen(term.frame.residual[0].partition)).toBe(true);
});
