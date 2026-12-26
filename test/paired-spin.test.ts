import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as signedWeyl from '../src/unipotent/classical/characters/SignedCharacters.js';

type Sign = 1 | -1;
const r = (n: number, d = 1): api.Rational => new api.Rational(n, d);
const positive = (partition: readonly number[], ...signs: Sign[]): api.SignedSpinFixed => ({
  eigenvalue: 1,
  partition,
  signs,
});
function reference(
  primary: readonly api.SignedSpinPrimary[],
  spinor: Sign = 1,
): api.PairedSpinClass {
  return {
    primary,
    spinor,
    lift: 1,
    cut: () => 1,
    transport: () => ({ sign: 1, positiveFamily: 1, negativeFamily: 1 }),
    complete: () => ({ spinor: 1, family: 1 }),
  };
}
function elliptic(q: number): api.PairedSpinCharacter {
  let multiplier = r(0),
    phase = r(1, q + 1);
  if (q === 3) {
    multiplier = r(1, 2);
    phase = r(1, 8);
  }
  return api.pairedSpinCharacter(q, {
    dimension: 5,
    multiplier,
    blocks: [{ degree: 1, sign: -1, phase, partition: [1] }],
  });
}

// CTblLib 1.3.9, 2.U4(2). The degree-20 pair with sum four at column 5.
// Cubing column 27 gives 5. The change of frame has spinor class κ(2).
it('retains the faithful sign and the geometric reversal at a Spin5 cube', () => {
  const pair = elliptic(3);
  expect(pair.coveringSign).toBe(-1);
  expect(pair.ordinary.kind).toBe('sum');
  expect(pair.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(20n);
  const regular = reference([positive([5], 1)]);
  const u = pair.trace(regular);
  const cube = pair.trace(reference([positive([2, 2, 1], 1)], -1));
  expect(u.difference.toCanonical(4)).toEqual([[1, ['0', '1']]]);
  expect(cube.difference.toCanonical(4)).toEqual([
    [3, ['0', '-1']],
    [5, ['0', '1']],
  ]);
  expect(cube.column(u).toCanonical(1)).toEqual([
    [4, ['-1']],
    [6, ['1']],
  ]);
  expect(cube.column(u).evaluate(3).toBigInt()).toBe(18n);
  const { columnNames, values } = pair.ordinary.unipotent;
  const ordinary = values[columnNames.indexOf('221(1)')];
  expect(ordinary.toCanonical(1)).toEqual([
    [0, ['1']],
    [2, ['-2']],
    [4, ['1']],
  ]);
  const [first, second] = cube.constituents(ordinary);
  expect(first.add(second.scale(-1)).toCanonical(4)).toEqual(cube.difference.toCanonical(4));
  expect(pair.trace({ ...regular, lift: -1 }).difference.toCanonical(4)).toEqual([
    [1, ['0', '-1']],
  ]);
});

it('tracks both centralizer embeddings and the mixed square in S4(5) and S4(9)', () => {
  // CTblLib 1.3.9, columns 17→9 and 16→4. The second lift
  // swaps the two A1 factors on the negative four-space.
  for (const [q, degree, kappa] of [
    [5, 208n, -1],
    [9, 2624n, 1],
  ] as const) {
    const pair = elliptic(q);
    expect(pair.coveringSign).toBe(1);
    expect(pair.ordinary.constituentDegree.evaluate(q).toBigInt()).toBe(degree);
    const mixed: api.PairedSpinClass = {
      ...reference([positive([1], 1), { eigenvalue: -1, partition: [2, 2], signs: [] }]),
      transport: ({ opposite }) => {
        if (opposite) {
          return { sign: 1, negativeFamily: -1 };
        }
        return { sign: 1, negativeFamily: 1 };
      },
    };
    const x = pair.trace(mixed);
    const square = pair.trace(reference([positive([2, 2, 1], 1)], kappa));
    expect(x.terms).toHaveLength(2);
    expect(x.terms[1].contribution.isZero).toBe(true);
    expect(x.difference.mul(api.q).scale(kappa).toCanonical(1)).toEqual(
      square.difference.toCanonical(1),
    );
    expect(pair.trace({ ...mixed, lift: -1 }).difference.toCanonical(1)).toEqual(
      x.difference.toCanonical(1),
    );
    if (q === 9) {
      const regular = pair.trace(reference([positive([5], 1)]));
      expect(square.difference.evaluate(q).toBigInt()).toBe(
        -72n * regular.difference.evaluate(q).toBigInt(),
      );
    }
  }
});

it('separates repeated unitary trivial and Steinberg partitions at the Spin8 cube', () => {
  // CTblLib 1.3.9, 2.O8+(3), all four regular columns and their cubes.
  // The power maps include 112→22. No absolute triality order is used.
  const row = (partition: readonly number[]): api.PairedSpinCharacter =>
    api.pairedSpinCharacter(3, {
      dimension: 8,
      form: 'split',
      end: 1,
      multiplier: r(1, 2),
      blocks: [{ degree: 1, sign: -1, phase: r(1, 8), partition }],
    });
  // e4+f in the seven-chain and e4−f at its cube belong to
  // the selected family. The opposite directions must be discarded.
  const marked = (partition: readonly number[], direction: Sign): api.PairedSpinClass => ({
    ...reference([positive(partition, 1, 1)]),
    complete: ({ columns }) => {
      const signs = columns.flatMap((c) => c.second.map((t) => t.direction)).filter((x) => x !== 0);
      expect(signs).toHaveLength(1);
      if (signs[0] === direction) {
        return { spinor: 1, family: 1 };
      }
      return { spinor: 1, family: -1 };
    },
  });
  const regular = marked([7, 1], 1);
  const cube = marked([3, 2, 2, 1], -1);
  const first = row([2]),
    second = row([1, 1]);
  expect(first.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(18200n);
  expect(second.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(163800n);
  const u = first.trace(regular),
    v = first.trace(cube);
  expect(u.difference.toCanonical(1)).toEqual([[2, ['1']]]);
  expect(v.difference.toCanonical(1)).toEqual([
    [6, ['1']],
    [8, ['-1']],
  ]);
  expect(v.difference.evaluate(3).toBigInt()).toBe(-54n);
  expect(second.trace(regular).difference.isZero).toBe(true);
  expect(second.trace(cube).difference.toCanonical(1)).toEqual([
    [8, ['-1']],
    [10, ['1']],
  ]);
});

it('transports the GU3 staircase on two negative two-cycles to Spin25 over F3', () => {
  // Each marked x has multiplicity three. The compressed GU3 row
  // has S3 character (2,0,−1) and the two surviving cycle weights
  // are ±1/3. The two regular terms cancel exactly.
  const pair = api.pairedSpinCharacter(3, {
    dimension: 25,
    multiplier: r(0),
    blocks: [{ degree: 2, sign: -1, phase: r(1, 10), partition: [2, 1] }],
  });
  const regular = pair.trace(reference([positive([25], 1)]));
  expect(regular.terms.map((t) => t.cycles)).toEqual([[[1, 1, 1]], [[3]]]);
  expect(regular.terms.map((t) => t.contribution.toCanonical(1))).toEqual([
    [[6, ['1/3']]],
    [[6, ['-1/3']]],
  ]);
  expect(regular.difference.isZero).toBe(true);

  // On the determinant support the first column of U is obtained
  // directly by dividing the corresponding pairing column by its
  // diagonal. The signed flag count is the product of
  // q^(2j−1) (q^(2j)−1)/(q−1) for j=1,...,6.
  const twos = Array<number>(12).fill(2);
  const v = pair.trace(reference([positive([...twos, 1], 1)]));
  let product = api.q.pow(39);
  for (let j = 1; j <= 6; j++) {
    product = product.mul(api.q.pow(2 * j).sub(1));
  }
  const expected = product
    .divExact(api.q.pow(2).add(1).pow(3))
    .sub(product.divExact(api.q.pow(6).add(1)));
  expect(v.difference.isZero).toBe(false);
  expect(v.difference.scale(3).toCanonical(1)).toEqual(
    api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
  );
});

it('computes the Spin41 determinant column without constructing the full B10 table', () => {
  // One negative 10-cycle h. On this support the two signs cancel in type B.
  // The split flag count times det(q−1)/det(q−h) cancels ten factors of q−1.
  const rank = 10;
  const pair = api.pairedSpinCharacter(3, {
    dimension: 4 * rank + 1,
    multiplier: r(0),
    blocks: [{ degree: rank, sign: -1, phase: r(1, 3 ** rank + 1), partition: [1] }],
  });
  const fullTable = vi.spyOn(signedWeyl, 'signedCharacterData').mockImplementation(() => {
    throw new Error('Unexpected full signed Weyl table');
  });
  try {
    const twos = Array<number>(2 * rank).fill(2);
    const trace = pair.trace(reference([positive([...twos, 1], 1)]));
    expect(trace.terms).toHaveLength(1);
    let order = api.q.pow(rank ** 2);
    for (let j = 1; j <= rank; j++) {
      order = order.mul(api.q.pow(2 * j).sub(1));
    }
    const expected = api.CyclotomicHalfPolynomial.of(order.divExact(api.q.pow(rank).add(1)));
    expect(trace.terms[0].local.toCanonical(1)).toEqual(expected.toCanonical(1));
  } finally {
    fullTable.mockRestore();
  }
});

it('matches the single split return with the rational signed induction including the Cayley scale', () => {
  for (const [q, multiplier, x, two] of [
    [5, r(1, 4), r(0), -1],
    [7, r(0), r(1, 6), 1],
    [9, r(0), r(1, 8), 1],
  ] as const) {
    const row = api.pairedSpinCharacter(q, {
      dimension: 5,
      multiplier,
      blocks: [{ degree: 1, sign: 1, phase: x, partition: [1] }],
    });
    const primary = [positive([5], 1)];
    const signed = api.signedSpinInduction(q, row.parabolic(), {
      primary,
      spinor: 1,
      lift: 1,
      complete: () => ({ spinor: 1, residualLift: 1 }),
    });
    const fromLevi = row.trace({ ...reference(primary), transport: () => ({ sign: two }) });
    expect(fromLevi.difference.toCanonical(4)).toEqual(signed.difference.toCanonical(4));
    expect(fromLevi.coveringSign).toBe(signed.coveringSign);
  }
});

it('keeps arbitrary full determinant phases and compensates a change of scalar extension', () => {
  // In GL2(11) the compressed determinant exponent is 5. The
  // scalar exponent is one, so the two inverse sides of a of
  // order five give i sqrt(q) times ζ5^±4 in the Jordan frames.
  const free = { degree: 1, sign: 1 as const, phase: r(1, 5), partition: [2] };
  const point = reference([positive([1], 1), free]);
  const i = api.CyclotomicNumber.rootOfUnity(4),
    z = api.CyclotomicNumber.rootOfUnity(5);
  const expected = new api.CyclotomicHalfPolynomial([i.mul(z.pow(4).add(z))], 0.5);
  for (const extension of [r(0), r(3, 10)]) {
    const row = api.pairedSpinCharacter(11, {
      dimension: 5,
      multiplier: r(1, 10),
      blocks: [{ degree: 1, sign: 1, phase: r(0), partition: [1], extension }],
    });
    const trace = row.trace(point);
    expect(trace.terms).toHaveLength(2);
    expect(trace.difference.toCanonical(20)).toEqual(expected.toCanonical(20));
    expect(row.trace({ ...point, lift: -1 }).difference.toCanonical(20)).toEqual(
      expected.scale(-1).toCanonical(20),
    );
  }
});

it('uses the unitary extension at a free primary of nontrivial compressed determinant', () => {
  // Q=7, μ has phase 1/6. The chosen lift x=1/48 yields β=0.
  // The scalar weight is one and the compressed exponent is four.
  // On the order-eight torus α times the compressed value is ζ8^5.
  const point = reference([
    positive([1], 1),
    { degree: 1, sign: -1, phase: r(1, 8), partition: [2] },
  ]);
  const z = api.CyclotomicNumber.rootOfUnity(8);
  const expected = new api.CyclotomicHalfPolynomial(
    [
      z
        .pow(2)
        .mul(z.pow(5).add(z.pow(-5)))
        .mul(-1),
    ],
    0.5,
  );
  for (const extension of [r(1, 48), r(7, 48)]) {
    const row = api.pairedSpinCharacter(7, {
      dimension: 5,
      multiplier: r(1, 6),
      blocks: [{ degree: 1, sign: -1, phase: r(1, 48), partition: [1], extension }],
    });
    expect(row.trace(point).difference.toCanonical(8)).toEqual(expected.toCanonical(8));
  }
});

it('uses all returns in one tensor product and rejects exceptional slots or impossible forms', () => {
  const blocks: api.PairedSpinBlock[] = [
    { degree: 1, sign: 1, phase: r(1, 12), partition: [1] },
    { degree: 1, sign: -1, phase: r(1, 14), partition: [1] },
  ];
  const parameter: api.PairedSpinParameter = { dimension: 9, multiplier: r(0), blocks };
  const row = api.pairedSpinCharacter(13, parameter);
  expect(row.trace(reference([positive([9], 1)])).difference.toCanonical(1)).toEqual([[2, ['1']]]);
  expect(() => row.parabolic()).toThrow(/single split/);
  for (const phase of [r(0), r(1, 4)]) {
    expect(() =>
      api.pairedSpinCharacter(13, { ...parameter, blocks: [{ ...blocks[0], phase }, blocks[1]] }),
    ).toThrow(/excludes/);
  }
  expect(() =>
    api.pairedSpinCharacter(13, { ...parameter, blocks: [blocks[0], blocks[0]] }),
  ).toThrow(/disjoint/);
  expect(() =>
    api.pairedSpinCharacter(13, { ...parameter, dimension: 8, form: 'nonsplit', end: 1 }),
  ).toThrow(/split even/);
  expect(() => api.pairedSpinCharacter(13, { ...parameter, dimension: 8, form: 'split' })).toThrow(
    /end node/,
  );
  expect(() =>
    api.pairedSpinCharacter(13, {
      ...parameter,
      blocks: [blocks[0], { ...blocks[1], extension: r(1, 3) }],
    }),
  ).toThrow(/scalar extension/);
  expect(() => api.pairedSpinCharacter(8, parameter)).toThrow(/odd field/);
});

it('includes noncentral Levi classes once and counts no odd primary multiplicity', () => {
  const row = api.pairedSpinCharacter(7, {
    dimension: 9,
    multiplier: r(0),
    blocks: [{ degree: 1, sign: 1, phase: r(1, 6), partition: [2] }],
  });
  const mixed: api.PairedSpinClass = {
    ...reference([positive([5], 1), { eigenvalue: -1, partition: [2, 2], signs: [] }]),
    transport: ({ opposite }) => {
      if (opposite) {
        return { sign: 1, negativeFamily: -1 };
      }
      return { sign: 1, negativeFamily: 1 };
    },
  };
  const x = row.trace(mixed);
  expect(x.terms.map((t) => t.primaries.map((f) => [f.primary, f.degree, f.size]))).toEqual([
    [
      [0, 1, 1],
      [1, 1, 1],
    ],
    [
      [0, 1, 1],
      [1, 1, 1],
    ],
  ]);
  // Two opposite fixed eigenvalues in one GL4. The compressed
  // determinant contributes −1 and G² = −q.
  expect(x.difference.toCanonical(1)).toEqual([
    [2, ['1']],
    [4, ['1']],
  ]);
  const free = { degree: 2, sign: 1 as const, phase: r(1, 16), partition: [2] };
  const y = row.trace(reference([positive([1], 1), free]));
  expect(y.terms.map((t) => t.primaries[0].degree)).toEqual([2, 2]);
  expect(y.difference.toCanonical(1)).toEqual([[2, ['-2']]]);
  const noSupport = reference([positive([1, 1, 1, 1, 1, 1, 1, 1, 1], 1)]);
  expect(
    row.trace({
      ...noSupport,
      cut: () => {
        throw new Error('Unreachable cut');
      },
    }).terms,
  ).toHaveLength(0);
});

it('uses the ground-field norm and the Clifford scalar on a unitary return over F9', () => {
  const x = reference([positive([1], 1), { degree: 2, sign: -1, phase: r(1, 10), partition: [2] }]);
  // The four choices ±1/10, ±3/10 give all primitive tenth roots
  // after the exponent 2·4−(1+3)+5 = 9. Their sum is one.
  for (const extension of [r(1, 20), r(3, 20)]) {
    const row = api.pairedSpinCharacter(3, {
      dimension: 9,
      multiplier: r(1, 2),
      blocks: [{ degree: 2, sign: -1, phase: r(1, 20), partition: [1], extension }],
    });
    const value = row.trace(x);
    expect(value.terms).toHaveLength(4);
    expect(value.difference.toCanonical(1)).toEqual([[2, ['-1']]]);
    expect(row.trace({ ...x, lift: -1 }).difference.toCanonical(1)).toEqual([[2, ['1']]]);
    expect(row.ordinary.kind).toBe('sum');
  }
});

it('separates both end nodes and the two possible inner Frobenius permutations', () => {
  const free = { degree: 1, sign: 1 as const, phase: r(1, 4), partition: [2] };
  for (const end of [1, -1] as const) {
    // Frobenius interchanges x and −x on the chosen side in GL2.
    const row = api.pairedSpinCharacter(5, {
      dimension: 4,
      form: 'split',
      end,
      multiplier: r(0),
      blocks: [{ degree: 1, sign: 1, phase: r(1, 8), partition: [1] }],
    });
    expect(row.parabolic().linear.factors.map((f) => f.degree)).toEqual([2]);
    expect(row.ordinary.kind).toBe('sum');
    for (const orientation of ['even', 'odd'] as const) {
      const terms = row.trace({ ...reference([free]), orientation }).terms;
      if ((orientation === 'even') === (end === 1)) {
        expect(terms).toHaveLength(2);
      } else {
        expect(terms).toHaveLength(0);
      }
    }
  }
  const unitary = api.pairedSpinCharacter(3, {
    dimension: 5,
    multiplier: r(0),
    blocks: [{ degree: 1, sign: -1, phase: r(1, 8), partition: [1] }],
  });
  expect(unitary.trace(reference([positive([5], 1)])).difference.toCanonical(4)).toEqual([
    [1, ['0', '-1']],
  ]);
});

it('feeds the elliptic pair into higher signed induction with one residual spinor transport', () => {
  const residual = elliptic(3);
  const value = api.signedSpinInduction(
    3,
    {
      group: 'GSpin',
      scalarExponent: 1,
      linear: { factors: [{ degree: 6, partition: [1], character: 'b' }] },
      character: [14],
      residualDimension: 5,
      residual: (primary, orientation) =>
        residual.trace({ ...reference(primary), orientation }).difference,
    },
    {
      primary: [positive([17], 1)],
      spinor: 1,
      lift: 1,
      complete: () => ({ spinor: 1, residualSpinor: -1, residualLift: 1 }),
    },
  );
  expect(value.difference.toCanonical(1)).toEqual([[4, ['1']]]);
});
