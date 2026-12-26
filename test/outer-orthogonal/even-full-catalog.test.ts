import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { goOuterDatum } from '../fixtures/OrthogonalSimilitudes.ts';
import { splitFusion, nonsplitFusion } from '../fixtures/ConnectedO12.ts';
import { splitOuter, nonsplitOuter } from '../fixtures/OuterO12.ts';

const { evenOrthogonalFullClassTypes: catalog, q, rootdatum } = a;
const forms = ['split', 'nonsplit'] as const;

it('recovers each full centralizer with its SO fusion multiplicity in both O12(2) tables', () => {
  for (const [i, form] of forms.entries()) {
    const classes = catalog(goOuterDatum(6, form));
    const expected = new Map(
      [splitFusion, nonsplitFusion][i].map(([order, single, pair]) => [
        order,
        [BigInt(single), BigInt(pair)],
      ]),
    );
    const observed = new Map<bigint, bigint[]>();
    const outer: bigint[] = [];
    for (const point of classes.specialize(2)) {
      const { family, centralizerOrder, classMultiplicity } = point;
      expect(point.classSize * centralizerOrder).toBe(classes.groupOrder.evaluate(2).toBigInt());
      if (family.component === 'outer') {
        for (let j = 0n; j < classMultiplicity; j++) {
          outer.push(centralizerOrder);
        }
        continue;
      }
      const count = observed.get(centralizerOrder) ?? [0n, 0n];
      const index = family.connectedClasses.length;
      expect(family.centralizerIndex * index).toBe(2);
      for (const source of family.connectedClasses) {
        const connected = source.centralizerOrderPolynomial.evaluate(2).toBigInt();
        expect(connected * BigInt(family.centralizerIndex)).toBe(centralizerOrder);
      }
      count[index - 1] += classMultiplicity;
      observed.set(centralizerOrder, count);
    }
    expect(observed).toEqual(expected);
    expect(outer.sort()).toEqual([splitOuter, nonsplitOuter][i].map(([order]) => order).sort());
    expect(classes.classCount(2)).toBe([392n, 375n][i]);
  }
});

it('keeps both regular marks on a large twisted fixed space with a unitary return', () => {
  const classes = catalog(rootdatum('so', 30), 'GO');
  const primary = [{ degree: 5, sign: -1, partition: [1] }] as const;
  const names = new Set<string>();
  for (const label of ['[18]2(11)', '[18]2(2)']) {
    const f = classes.classInfo({
      primary,
      plusOne: { rank: 10, form: 'nonsplit', unipotentLabel: label },
    });
    const expected = q.pow(10).mul(4).mul(q.pow(5).add(1)).mul(q.sub(1));
    expect(f.centralizerOrderPolynomial.equals(expected)).toBe(true);
    expect(f.centralizerIndex).toBe(2);
    expect(f.parameter.orthogonal.plusOne?.unipotentLabel).toBe(label);
    expect(
      f.classMultiplicity.equals(
        new a.RationalLaurentPolynomial(q.pow(5).sub(q).mul(q.sub(1)), 10),
      ),
    ).toBe(true);
    names.add(f.name);
  }
  expect(names.size).toBe(2);
});

it('checks the two symbolic component masses and SO fusion counts over Q[q]', () => {
  for (const form of forms) {
    const classes = catalog(goOuterDatum(4, form));
    const special = a.evenOrthogonalClassTypes(classes.specialOrthogonal, {
      characteristic: 2,
      scope: 'all',
    });
    const keys = new Set<string>();
    const sources = new Set<string>();
    let count = q.mul(0);
    const mass = { connected: q.mul(0), outer: q.mul(0) };
    const denominator = 2n * 384n;
    for (const f of classes.classTypes) {
      expect(keys.has(f.name)).toBe(false);
      keys.add(f.name);
      const m = f.classMultiplicity;
      const s = f.classSizePolynomial;
      expect(denominator % (m.denominator * s.denominator)).toBe(0n);
      const weighted = m.numerator.mul(denominator / m.denominator);
      count = count.add(weighted);
      mass[f.component] = mass[f.component].add(s.numerator.mul(weighted).divExact(s.denominator));
      expect(classes.recognize(f.parameter).name).toBe(f.name);
      expect(classes.classInfo(f.profile).name).toBe(f.name);
      if (f.component === 'connected') {
        for (const c of f.connectedClasses) {
          expect(sources.has(c.name)).toBe(false);
          sources.add(c.name);
          expect(c.classMultiplicity.equals(m)).toBe(true);
          expect(classes.classInfo(c.profile).name).toBe(f.name);
        }
      }
    }
    expect(sources).toEqual(new Set([...special.classTypes].map((c) => c.name)));
    expect(
      classes.classCountFormula.equals(new a.RationalLaurentPolynomial(count, denominator)),
    ).toBe(true);
    for (const sum of Object.values(mass)) {
      expect(sum.equals(classes.groupOrder.mul(denominator / 2n))).toBe(true);
    }
  }
});

it('counts the split and twisted D2 groups, the plane and high ranks without streaming', () => {
  // SL2(q) wr S2 and SL2(q²).2, with q+1 outer classes by Shintani.
  for (const [i, form] of forms.entries()) {
    const classes = catalog(goOuterDatum(2, form));
    const numerator = [q.add(1).mul(q.add(4)), q.pow(2).add(q.mul(3)).add(4)][i];
    expect(classes.classCountFormula.equals(new a.RationalLaurentPolynomial(numerator, 2))).toBe(
      true,
    );
    expect(
      catalog(goOuterDatum(2, form), 'GO').classCountFormula.equals(
        new a.RationalLaurentPolynomial(numerator.mul(q.sub(1)), 2),
      ),
    ).toBe(true);
    const projective = catalog(goOuterDatum(2, form, true), 'PGO');
    expect(projective.classCountFormula.equals(classes.classCountFormula)).toBe(true);
    expect(catalog(goOuterDatum(18, form)).classCountFormula.degree).toBe(18);
    expect(() => classes.classCount(3)).toThrow();
  }
  for (const [i, group] of [rootdatum('gl', 1), rootdatum('u', 1)].entries()) {
    const classes = catalog(group);
    // Dihedral group of order 2(q±1).
    expect(
      classes.classCountFormula.equals(new a.RationalLaurentPolynomial(q.add(2 + 2 * i), 2)),
    ).toBe(true);
    expect([...classes.specialize(4)].reduce((n, c) => n + c.classMultiplicity, 0n)).toBe(
      classes.classCount(4),
    );
  }
});

it('keeps the primary ordering and the orbit capacity when no fixed space is present', () => {
  const classes = catalog(rootdatum('so', 8));
  const x = { degree: 1, sign: 1, partition: [1] } as const;
  const profile = { primary: [x, x, x, x] };
  const pair = classes.classInfo(profile);
  expect(pair.connectedClasses.map((c) => c.profile.orientation)).toEqual(['even', 'odd']);
  expect(pair.centralizerIndex).toBe(1);
  expect(pair.centralizerOrderPolynomial.equals(q.sub(1).pow(4))).toBe(true);
  expect(pair.classExists(8)).toBe(false);
  expect(pair.classExists(16)).toBe(true);
  expect(pair.conditions[1]).toMatchObject({ required: 4, degree: 1, sign: 1 });
  const odd = classes.classInfo({ ...profile, orientation: 'odd' });
  expect(odd.name).toBe(pair.name);
  expect(odd.parameter.orientation).toBe('odd');
  expect(classes.recognize(odd.parameter).name).toBe(pair.name);
  expect(() => classes.classInfo({ ...profile, orientation: 'unique' })).toThrow();
  expect(() => classes.classInfo({ primary: [x] })).toThrow();
});
