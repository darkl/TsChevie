import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { goOuterDatum } from '../fixtures/OrthogonalSimilitudes.ts';
import { nonsplitOrder, nonsplitOuter, splitOrder, splitOuter } from '../fixtures/OuterO12.js';

const { evenOrthogonalOuterClassTypes: catalog, q, rootdatum, RationalLaurentPolynomial } = a;
const forms = ['split', 'nonsplit'] as const;

it('recovers both complete CTblLib outer centralizer multisets at q=2', () => {
  for (const [i, form] of forms.entries()) {
    const classes = catalog(goOuterDatum(6, form));
    const expected = [splitOuter, nonsplitOuter][i].map(([order]) => order);
    const observed: bigint[] = [];
    for (const family of classes.specialize(2)) {
      for (let j = 0n; j < family.classMultiplicity; j++) {
        observed.push(family.centralizerOrder);
      }
      // The fixture gives |SO| and full O centralizers. The outer coset has size |SO|.
      expect(family.centralizerOrder * family.classSize).toBe(2n * [splitOrder, nonsplitOrder][i]);
    }
    expect(observed.sort()).toEqual(expected.sort());
    expect(classes.classCount(2)).toBe(171n);
    expect(classes.classCountFormula.coefficients).toEqual([7n, 12n, 9n, 5n, 2n, 1n]);
  }
});

it('sums the class equation coefficient by coefficient in both forms', () => {
  for (const form of forms) {
    const classes = catalog(goOuterDatum(5, form));
    let total = new a.LaurentPolynomial([]);
    let count = new a.LaurentPolynomial([]);
    const names = new Set<string>();
    // Common denominator for the signed permutations of at most four free coordinates.
    const denominator = 384n;
    for (const info of classes.classTypes) {
      const size = info.classSizePolynomial;
      const mult = info.classMultiplicity;
      expect(denominator % (size.denominator * mult.denominator)).toBe(0n);
      const weighted = mult.numerator.mul(denominator / mult.denominator);
      count = count.add(weighted);
      total = total.add(size.numerator.mul(weighted).divExact(size.denominator));
      expect(names.has(info.name)).toBe(false);
      names.add(info.name);
      expect(classes.recognize(info.parameter).name).toBe(info.name);
      expect(classes.classInfo(info.profile).name).toBe(info.name);
    }
    expect(total.equals(classes.groupOrder.mul(denominator / 2n))).toBe(true);
    expect(count.equals(classes.classCountFormula.mul(denominator))).toBe(true);
  }
});

it('counts the first new Springer defect without opening a Springer table', () => {
  const classes = catalog(rootdatum('so-', 18));
  expect(classes.classCountFormula.coefficients).toEqual([
    23n,
    45n,
    47n,
    33n,
    20n,
    10n,
    5n,
    2n,
    1n,
  ]);
  const large = catalog(rootdatum('so', 60));
  expect(large.classCountFormula.degree).toBe(29);
  const profile = {
    fixed: 'regular',
    primary: [{ degree: 13, sign: -1, partition: [2] }],
  } as const;
  const info = large.classInfo(profile);
  expect(info.fixedRank).toBe(4);
  expect(info.classMultiplicity.equals(new RationalLaurentPolynomial(q.pow(13).sub(q), 26))).toBe(
    true,
  );
  expect(info.centralizerOrderPolynomial.equals(q.pow(16).mul(q.pow(13).add(1)).mul(2))).toBe(true);
  expect(() => classes.classCount(9)).toThrow();
});

it('uses unordered sets only within identical Jordan decorations', () => {
  const x = { degree: 1, sign: 1, partition: [1] } as const;
  const c = catalog(rootdatum('so', 8));
  const same = c.classInfo({ primary: [x, x], fixed: 'regular' });
  const different = c.classInfo({ primary: [x, { ...x, partition: [2] }], fixed: 'reflection' });
  const twice = q.sub(2).mul(q.sub(4));
  expect(same.classMultiplicity.equals(new RationalLaurentPolynomial(twice, 8))).toBe(true);
  expect(different.classMultiplicity.equals(new RationalLaurentPolynomial(twice, 4))).toBe(true);
  expect(same.conditions).toMatchObject([
    { kind: 'characteristic-is', prime: 2 },
    { kind: 'orbit-capacity', degree: 1, sign: 1, required: 2 },
  ]);
  expect(c.orbitCount(1, -1).equals(new RationalLaurentPolynomial(q, 2))).toBe(true);
  expect(same.classExists(2)).toBe(false);
  expect(same.classExists(4)).toBe(false);
  expect(same.classExists(8)).toBe(true);
  const x1 = new a.Rational(1, 7);
  same.validateRepresentative({ fieldSize: 8, eigenvalues: { x1, x2: new a.Rational(2, 7) } });
  expect(() =>
    same.validateRepresentative({ fieldSize: 8, eigenvalues: { x1, x2: new a.Rational(6, 7) } }),
  ).toThrow();
  expect(() => same.validateRepresentative({ fieldSize: 8, eigenvalues: { x1, x2: 0 } })).toThrow();
});

// O4+ has connected group SL2 × SL2 with the swap. The twisted
// centralizers in SL2(q²) for O4− give the same list by Shintani.
it('recovers the rank-two SL2 centralizers across extension fields', () => {
  for (const form of forms) {
    const classes = catalog(goOuterDatum(2, form, true), 'PGO');
    for (const size of [2n, 4n, 8n]) {
      const expected = new Map([
        [2n * size * (size ** 2n - 1n), 1n],
        [2n * size, 1n],
        [2n * (size + 1n), size / 2n],
      ]);
      if (size > 2n) {
        expected.set(2n * (size - 1n), size / 2n - 1n);
      }
      const counts = new Map(
        [...classes.specialize(size)].map((f) => [f.centralizerOrder, f.classMultiplicity]),
      );
      expect(counts).toEqual(expected);
      expect(classes.classCount(size)).toBe(size + 1n);
    }
  }
});

it('handles either torus frame on the orthogonal plane', () => {
  for (const group of [rootdatum('gl', 1), rootdatum('u', 1)]) {
    const classes = catalog(group);
    const [symmetry] = classes.classTypes;
    expect(classes.classCountFormula.equals(1)).toBe(true);
    expect(symmetry.centralizerOrderPolynomial.equals(2)).toBe(true);
    expect(classes.classInfo({ primary: [], fixed: 'regular' }).name).toBe(symmetry.name);
    const row = {
      characteristic: 2,
      factors: [],
      residual: { rank: 1, form: classes.form, characterIndex: 0 },
    } as const;
    expect(classes.expression(row, symmetry.parameter, -1).terms[0].coefficient.equals(-1)).toBe(
      true,
    );
  }
});
