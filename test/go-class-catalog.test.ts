import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum } from './fixtures/OrthogonalSimilitudes.ts';

const forms = ['split', 'nonsplit'] as const;
const mu = new a.Rational(1, 2);
const c = new a.Rational(1, 4);

function counts(family: a.GOClassInfo): readonly a.RationalLaurentPolynomial[] {
  return family.classMultiplicity.branches.map((branch) => branch.polynomial);
}

it('counts both full rank-two groups symbolically on both odd field residues', () => {
  // PGO4+ is the wreath product PGL2(q) wr S2. In PGO4- the field
  // involution fixes q+2 of the q²+2 classes of PGL2(q²).
  // For GO, count signed degree-one and degree-two orbits at each µ.
  // The improper components have q+2 and q classes per square and nonsquare µ.
  for (const [index, form] of forms.entries()) {
    const go = a.goClassTypes(goOuterDatum(2, form));
    const pgo = a.pgoClassTypes(goOuterDatum(2, form, true));
    const expectedGO = new a.LaurentPolynomial([5, [5, 3][index], 1]).mul(a.q.sub(1));
    const expectedPGO = new a.LaurentPolynomial([[10, 8][index], [7, 3][index], 1]);
    for (const [catalog, expected] of [
      [go, expectedGO],
      [pgo, expectedPGO],
    ] as const) {
      expect(catalog.classCountFormula.branches.map((b) => b.residue)).toEqual([1, 3]);
      for (const { polynomial } of catalog.classCountFormula.branches) {
        expect(polynomial.equals(new a.RationalLaurentPolynomial(expected, 2))).toBe(true);
      }
      for (const q of [3, 5, 9]) {
        expect(catalog.classCount(q)).toBe(expected.evaluate(q).div(2).toBigInt());
      }
    }
  }
});

it('checks the quadratic norm and retains both proper orientations on a marked return', () => {
  const primary = [{ degree: 1, sign: -1, partition: [1] }] as const;
  const eigenvalues = { mu, c, x1: new a.Rational(1, 8) };
  for (const form of forms) {
    const go = a.goClassTypes(goOuterDatum(5, form));
    const profile = { kind: 'nonsquare', primary, scalarOrder: 1, returnLabel: '2,2(11)' } as const;
    const family = go.classInfo(profile);
    expect(go.classInfo({ ...profile, orientation: 'odd' }).name).toBe(family.name);
    expect(family.rationalMarks).toMatchObject([
      {
        kind: 'nonsquare',
        orientations: ['even', 'odd'],
        exchanged: { rank: 2, unipotentLabel: '2,2(11)' },
      },
    ]);
    family.validateRepresentative({ fieldSize: 3, eigenvalues });
    expect(() =>
      family.validateRepresentative({ fieldSize: 3, eigenvalues: { ...eigenvalues, x1: 0 } }),
    ).toThrow(/norm/);
    expect(() => go.classInfo({ ...profile, kind: 'nonsquare-outer' })).toThrow();
    expect(() =>
      a.goClassTypes(goOuterDatum(5, form), { scope: 'semisimple' }).classInfo(profile),
    ).toThrow(/scope/);
  }
});

it('fuses the two tensor axes and preserves their SO marks and scalar fibre', () => {
  const go = a.goClassTypes(a.rootdatum('so', 4));
  const pgo = a.pgoClassTypes(a.rootdatum('pso', 4));
  const axis = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  const profile = { kind: 'square', primary: [], plusOne: axis, scalarOrder: 1 } as const;
  const lifted = go.classInfo(profile);
  const projected = pgo.classInfo(profile);
  expect(lifted.name).toBe(projected.name);
  expect(lifted.name).toBe(
    go.classInfo({
      kind: 'square',
      primary: [],
      minusOne: { ...axis, unipotentLabel: '2,11' },
      scalarOrder: 1,
    }).name,
  );
  expect(lifted.rationalMarks).toMatchObject([
    {
      kind: 'square',
      plusOne: { labels: ['11,2', '2,11'] },
      orientations: ['even', 'odd'],
    },
  ]);
  expect(lifted.selfDualFixed).toBe(false);
  expect(lifted.scalarFiber.equals(a.q.sub(1))).toBe(true);
  expect(counts(lifted).every((f) => f.equals(a.q.sub(1)))).toBe(true);
  expect(counts(projected).every((f) => f.equals(1))).toBe(true);
  const [row] = a
    .goCharacterParameters(
      a.rootdatum('so', 4),
      { factors: [], residual: { rank: 2, characterIndex: 1 } },
      'omega',
    )
    .projectiveCharacters(3);
  const f = a.pgoCharacterExpression(a.rootdatum('pso', 4), row.character, projected.parameter);
  expect(f.terms[0].coefficient.equals(a.q)).toBe(true);
  expect(
    f
      .specialize({ fieldSize: 3, character: row.exponents, eigenvalues: { mu: 0, c: 0 } })
      .value.equals(3),
  ).toBe(true);
});

it('acts by one diagonal similitude on both even spaces, including across an exchange', () => {
  const pgo = a.pgoClassTypes(a.rootdatum('pso', 8));
  const block = (unipotentLabel: string) => ({ rank: 2, form: 'split' as const, unipotentLabel });
  const first = block('2,2(11)');
  const second = block('2,2(2)');
  const pair = (plusOne: a.EvenOrthogonalJordanBlock, minusOne: a.EvenOrthogonalJordanBlock) =>
    pgo.classInfo({ kind: 'square', plusOne, minusOne, primary: [], scalarOrder: 2 });
  const equal = pair(first, first);
  const unequal = pair(first, second);
  expect(equal.name).toBe(pair(second, second).name);
  expect(unequal.name).toBe(pair(second, first).name);
  expect(equal.name).not.toBe(unequal.name);
  for (const info of [equal, unequal]) {
    expect(info.rationalMarks).toHaveLength(2);
    expect(info.selfDualFixed).toBe(true);
    expect(info.scalarFiber.equals(new a.RationalLaurentPolynomial(a.q.sub(1), 2))).toBe(true);
    expect(counts(info).every((f) => f.equals(1))).toBe(true);
  }
});

it('retains both odd discriminants and tests the trace-zero correction before evaluation', () => {
  const primary = [{ degree: 1, sign: 1, partition: [1] }] as const;
  const line = { rank: 0 };
  const profile = { kind: 'square-outer', primary, plusOne: line, minusOne: line } as const;
  for (const form of forms) {
    const pgo = a.pgoClassTypes(goOuterDatum(2, form, true));
    const fixed = pgo.classInfo({ ...profile, scalarOrder: 2 });
    const free = pgo.classInfo({ ...profile, scalarOrder: 1 });
    expect(fixed.rationalMarks).toMatchObject([
      { minusDiscriminant: 1 },
      { minusDiscriminant: -1 },
    ]);
    expect(fixed.name).toBe(
      pgo.classInfo({ ...profile, minusDiscriminant: -1, scalarOrder: 2 }).name,
    );
    expect(counts(fixed).map(String)).toEqual(['1', '0']);
    expect(counts(free)).toEqual([5, 3].map((n) => new a.RationalLaurentPolynomial(a.q.sub(n), 4)));
    expect(free.classExists(3)).toBe(false);
    expect(free.classExists(5)).toBe(false);
    expect(free.classExists(7)).toBe(true);
    expect(fixed.classExists(5)).toBe(true);
    const values = { fieldSize: 5, eigenvalues: { mu: 0, c: 0, x1: c } };
    fixed.validateRepresentative(values);
    expect(() => free.validateRepresentative(values)).toThrow(/scalar/);
    expect(() =>
      fixed.validateRepresentative({ ...values, eigenvalues: { mu, c: 0, x1: c } }),
    ).toThrow();
    expect(() => fixed.classExists(4)).toThrow();
  }
});

it('distinguishes the two returns, both quadratic-plane forms and absent return', () => {
  for (const form of forms) {
    const pgo = a.pgoClassTypes(goOuterDatum(4, form, true));
    const primary = [{ degree: 2, sign: 1, partition: [1] }] as const;
    const even = pgo.classInfo({ kind: 'nonsquare', primary, scalarOrder: 2 });
    expect(even.rationalMarks).toMatchObject([{ exchanged: { rank: 1, form } }]);
    expect(counts(even)).toEqual([1, 3].map(() => new a.RationalLaurentPolynomial(a.q.sub(3), 2)));
    expect(even.classExists(3)).toBe(false);
    expect(even.classExists(5)).toBe(true);
    const odd = pgo.classInfo({
      kind: 'nonsquare-outer',
      primary: [{ degree: 1, sign: 1, partition: [1] }],
      returnLabel: '2',
      scalarOrder: 2,
    });
    expect(odd.parameter).toMatchObject({
      kind: 'nonsquare-outer',
      exchanged: { rank: 1, unipotentLabel: '2' },
    });
    expect(counts(odd).map(String)).toEqual(['0', '1']);
    odd.validateRepresentative({ fieldSize: 3, eigenvalues: { mu, c, x1: 0 } });
    expect(() =>
      odd.validateRepresentative({ fieldSize: 3, eigenvalues: { mu: 0, c: 0, x1: 0 } }),
    ).toThrow();
    expect(() =>
      pgo.classInfo({ kind: 'nonsquare', primary: [], scalarOrder: 1, returnLabel: 'bad' }),
    ).toThrow();
    expect(() =>
      pgo.classInfo({ kind: 'nonsquare', primary, scalarOrder: 1, returnLabel: '2' }),
    ).toThrow();
    expect(() => pgo.classInfo({ kind: 'nonsquare-outer', primary, scalarOrder: 1 })).toThrow();
  }
});

it('includes both rank-one GO tori and the improper cosets', () => {
  // The split torus has (q−1)² points and the nonsplit torus q²−1.
  // The reflection fixes q−1 of them and has q−1 classes on its coset.
  for (const [datum, offset] of [
    [a.rootdatum('gl', 1), 2],
    [a.rootdatum('u', 1), 4],
  ] as const) {
    const go = a.goClassTypes(datum);
    const expected = new a.RationalLaurentPolynomial(a.q.sub(1).mul(a.q.add(offset)), 2);
    expect(go.classCountFormula.branches.every((b) => b.polynomial.equals(expected))).toBe(true);
    for (const info of go.classTypes) {
      expect(info.parameter).toBeDefined();
    }
  }
});

it('keeps the linear component marking on repeated and singleton odd chain sizes', () => {
  for (const form of forms) {
    // At 5311 the multiplicity of size one is even. At 7531 the
    // defect-two masks are a, ad, abd, ab in the native linear frame.
    for (const [rank, origin, partner] of [
      [5, '5311(11,11)', '5311(11,2)'],
      [8, '7531(11,11,11)', '7531(2,11,11)'],
    ] as const) {
      const pgo = a.pgoClassTypes(goOuterDatum(rank, form, true));
      const profile = { kind: 'square', scalarOrder: 1, primary: [] } as const;
      const info = pgo.classInfo({ ...profile, plusOne: { rank, form, unipotentLabel: origin } });
      expect(info.rationalMarks).toMatchObject([
        { plusOne: { unipotentLabel: origin } },
        { plusOne: { unipotentLabel: partner } },
      ]);
      const ret = a.goClassTypes(goOuterDatum(2 * rank, form));
      const atRoot = (returnLabel: string) =>
        ret.classInfo({
          kind: 'nonsquare',
          scalarOrder: 2,
          primary: [],
          returnLabel,
        });
      expect(atRoot(origin).name).not.toBe(atRoot(partner).name);
      expect(atRoot(origin).rationalMarks).toHaveLength(1);
    }
  }
});

it('tests stability of Jordan partitions even when the semisimple spectrum is fixed', () => {
  const pgo = a.pgoClassTypes(a.rootdatum('pso', 8));
  const block = { degree: 1, sign: 1, partition: [2] } as const;
  const different = [{ ...block, partition: [1, 1] }, block];
  const point = {
    fieldSize: 7,
    eigenvalues: { mu: 0, c: 0, x1: new a.Rational(1, 6), x2: new a.Rational(1, 3) },
  };
  const broken = pgo.classInfo({ kind: 'square', scalarOrder: 1, primary: different });
  broken.validateRepresentative(point);
  expect(broken.classMultiplicity.evaluate(7).toBigInt()).toBe(1n);
  expect(broken.conditions).toContainEqual({
    kind: 'orbit-capacity',
    required: 2,
    degree: 1,
    sign: 1,
    available: new a.RationalLaurentPolynomial(a.q.sub(3), 2),
  });
  expect(pgo.classInfo({ ...broken.profile, scalarOrder: 2 }).classExists(7)).toBe(false);
  const same = pgo.classInfo({ kind: 'square', scalarOrder: 2, primary: [block, block] });
  same.validateRepresentative(point);
  expect(() =>
    same.validateRepresentative({
      ...point,
      eigenvalues: { ...point.eigenvalues, x2: point.eigenvalues.x1 },
    }),
  ).toThrow();
  expect(() =>
    pgo.classInfo({ ...same.profile, scalarOrder: 1 }).validateRepresentative(point),
  ).toThrow(/scalar/);
});

it('looks up large signed primary families directly and enforces filters and frames', () => {
  const oddPrimePool = a.q.pow(17).sub(a.q);
  for (const [form, sign] of [
    ['split', 1],
    ['nonsplit', -1],
  ] as const) {
    const primary = [{ degree: 17, sign, partition: [1] }];
    const plane = { rank: 1, form: 'split' } as const;
    const pgo = a.pgoClassTypes(goOuterDatum(19, form, true), { scope: 'semisimple' });
    const profile = {
      kind: 'square',
      primary,
      scalarOrder: 1,
      plusOne: plane,
      minusOne: plane,
    } as const;
    const proper = pgo.classInfo(profile);
    const outer = pgo.classInfo({
      kind: 'square-outer',
      primary,
      scalarOrder: 1,
      plusOne: { rank: 1 },
      minusOne: { rank: 0 },
    });
    const quadratic = pgo.classInfo({ kind: 'nonsquare', primary, scalarOrder: 1 });
    const oddReturn = a.pgoClassTypes(goOuterDatum(20, form, true)).classInfo({
      kind: 'nonsquare-outer',
      primary,
      scalarOrder: 1,
      returnLabel: '2',
    });
    for (const family of [proper, outer, quadratic, oddReturn]) {
      let denominator = 68;
      if (family === outer) {
        denominator = 34;
      }
      const expected = new a.RationalLaurentPolynomial(oddPrimePool, denominator);
      expect(counts(family).every((f) => f.equals(expected))).toBe(true);
      expect(family.traceOrbits[0].degree).toBe(17);
      expect(family.classExists(3)).toBe(true);
      expect(family.parameter).toBeDefined();
    }
    expect(() =>
      pgo.classInfo({ ...profile, primary: [{ degree: 17, sign, partition: [2] }] }),
    ).toThrow();
    expect(() => pgo.classInfo({ ...profile, plusOne: { ...plane, form: 'nonsplit' } })).toThrow();
    const subset = a.goClassTypes(goOuterDatum(19, form), {
      multiplierSquareClass: 'nonsquare',
      determinantSign: 1,
    });
    expect(() => subset.classInfo(profile)).toThrow(/scope/);
    expect(() =>
      subset.classInfo({ kind: 'nonsquare-outer', primary: [], scalarOrder: 2 }),
    ).toThrow(/scope/);
    expect(() => subset.specialize(15)).toThrow();
    expect(() => a.goClassTypes(goOuterDatum(4, form, true))).toThrow();
    expect(() => a.pgoClassTypes(goOuterDatum(4, form))).toThrow();
  }
});
