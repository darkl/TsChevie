import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { orthogonalContributionFixtures } from './orthogonal-mixed-classes.ts';

// Fulman–Guralnick, arXiv:0902.2238, proof of Theorem 3.17. Expand
// (sum_{j>=0} t^(j(j+1)))² / prod_{i>=1} ((1-t^i)² (1-q t^i)).
// Each row is [t^n] in ascending powers of q, independent of the profile algorithm.
export const oddJordanTotals = [
  [2, 1],
  [7, 3, 1],
  [14, 10, 3, 1],
  [31, 24, 11, 3, 1],
  [58, 55, 27, 11, 3, 1],
] as const;

/** Compare full count polynomials and the independent semisimple trace-polynomial count. */
export function verifyOddJordanTotals(api: FixtureAPI, rank: number): void {
  const group = api.rootdatum('so', 2 * rank + 1);
  for (const scope of ['all', 'semisimple'] as const) {
    const catalog = api.oddOrthogonalClassTypes(group, { scope });
    const total = Array.from({ length: rank + 1 }, () => new api.Rational(0));
    const names = new Set<string>();
    for (const info of catalog.classTypes) {
      assert(!names.has(info.name));
      names.add(info.name);
      if (scope === 'semisimple') {
        assert(info.isSemisimple);
      }
      const count = info.classMultiplicity;
      assert(count.valuation >= 0 && count.degree <= rank);
      for (let i = 0; i <= rank; i++) {
        total[i] = total[i].add(count.coefficient(i));
      }
    }
    // Every monic h of degree n occurs. Each divisible by y+2 contributes
    // a second form on the -1 space, independently of the multiplicity.
    let expected: readonly number[] = oddJordanTotals[rank - 1];
    if (scope === 'semisimple') {
      expected = [...Array<number>(rank - 1).fill(0), 1, 1];
    }
    assert.deepEqual(total.map(String), expected.map(String));
  }
}

// Gonshaw–Liebeck–O'Brien, Proposition 2.4. In O4 only the very-even
// partition 22 fuses two SO4 columns. The two forms of 31 stay distinct.
const splitFour = [['11,11'], ['11,2', '2,11'], ['2,2(11)'], ['2,2(2)']];
const nonsplitFour = [['11,11'], ['2,2(11)'], ['2,2(2)']];

/** Pin the actual connected labels and their joint determinant-one orbits in SO5 and SO7. */
export function verifyOddJordanLabels(api: FixtureAPI, rank: 2 | 3): void {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 2 * rank + 1), { scope: 'all' });
  const entries = [...catalog.classTypes].filter((c) => c.profile.primary.length === 0);
  const signs = ['split', 'nonsplit'] as const;
  const odd = [
    ['1'],
    ['11', '2'],
    ['11111', '311(11)', '311(2)', '221', '5'],
    [
      '1111111',
      '31111(11)',
      '31111(2)',
      '22111',
      '511(11)',
      '511(2)',
      '331(11)',
      '331(2)',
      '322',
      '7',
    ],
  ];
  assert.deepEqual(
    entries.filter((c) => c.minusOne === undefined).map((c) => c.plusOne.unipotentLabel),
    odd[rank],
  );
  for (const form of signs) {
    for (let m = 1; m <= rank; m++) {
      let formSign = 1;
      if (form === 'nonsplit') {
        formSign = -1;
      }
      const rows = entries.filter((c) => c.minusOne?.form === form && c.minusOne.rank === m);
      let orbits: readonly (readonly string[])[] = [['11']];
      if (m === 2) {
        orbits = splitFour;
        if (form === 'nonsplit') {
          orbits = nonsplitFour;
        }
      } else if (m === 3) {
        // D3=A3 on the exterior square. Both rational columns over each
        // of 22 and 4 in the A3 notation survive the full centralizer.
        orbits = ['1111', '211', '22(11)', '22(2)', '31', '4(11)', '4(2)'].map((x) => [x]);
      }
      const expected = odd[rank - m].flatMap((p) => orbits.map((o) => JSON.stringify([p, o])));
      assert.deepEqual(
        rows.map((r) => JSON.stringify([r.plusOne.unipotentLabel, r.minusOne?.labels])).sort(),
        expected.sort(),
      );
      for (const row of rows) {
        const block = row.minusOne;
        assert(block);
        assert.equal(row.componentGroupOrder, 2n);
        assert.equal(row.componentStabilizerOrder * BigInt(block.labels.length), 2n);
        assert.equal(row.plusOne.rank, rank - m);
        assert.equal(row.plusOne.discriminantSign, formSign);
        assert.equal(
          block.partition.reduce((a, b) => a + b, 0),
          2 * m,
        );
        for (const unipotentLabel of block.labels) {
          const alternate = catalog.classInfo({
            primary: [],
            plusOne: row.profile.plusOne,
            minusOne: { rank: m, form, unipotentLabel },
          });
          assert.equal(alternate.name, row.name);
          assert.deepEqual(alternate.parameter, row.parameter);
        }
      }
    }
  }
}

/** Read the independently signed SO5 torus coefficients through the symbolic catalog. */
export function verifyOddJordanExpressions(api: FixtureAPI): void {
  const g = api.rootdatum('so', 5);
  const catalog = api.oddOrthogonalClassTypes(g, { scope: 'all' });
  for (const fixture of orthogonalContributionFixtures) {
    const info = catalog.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: {
        rank: 2,
        form: (['split', 'nonsplit'] as const)[fixture.rationalIndex],
        unipotentLabel: fixture.label,
      },
    });
    const f = api.deligneLusztigExpression(g, fixture.word, info.parameter);
    if (fixture.total === undefined) {
      assert.deepEqual(f.terms, []);
      continue;
    }
    assert.equal(f.terms.length, 1);
    const expected = new api.LaurentPolynomial(fixture.total);
    assert(f.terms[0].coefficient.equals(expected));
    assert.deepEqual(
      f.terms[0].theta.argument,
      f.coordinates.map(() => ({ kind: 'constant', value: -1 })),
    );
    assert(
      f.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(expected.evaluate(3).toBigInt()),
    );
  }
}
