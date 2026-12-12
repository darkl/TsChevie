import assert from 'node:assert/strict';
import type { RootDatum, RootDatumCoset } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

// Fulman–Guralnick, arXiv:1209.3345, §5.1, pp. 12–13. In ascending
// powers of q these are the coefficients of u^n in
// (1-qu²)/(1+u)² * ((1+2u+2u²)/(1-qu) ± 1/(1-u)), for n >= 1.
// Read the two Witt forms separately, including the rank-one tori.
export const evenRegularPolynomials = [
  [
    [-1, 1],
    [1, 1],
  ],
  [
    [3, -2, 1],
    [-1, 0, 1],
  ],
  [
    [-4, 2, -1, 1],
    [0, 0, -1, 1],
  ],
  [
    [6, -5, 1, -1, 1],
    [0, -1, 1, -1, 1],
  ],
  [
    [-7, 7, -3, 1, -1, 1],
    [-1, 3, -3, 1, -1, 1],
  ],
  [
    [9, -10, 5, -3, 1, -1, 1],
    [1, -4, 5, -3, 1, -1, 1],
  ],
  [
    [-10, 12, -7, 5, -3, 1, -1, 1],
    [-2, 6, -7, 5, -3, 1, -1, 1],
  ],
  [
    [12, -15, 9, -7, 5, -3, 1, -1, 1],
    [2, -7, 9, -7, 5, -3, 1, -1, 1],
  ],
] as const;

/** Sum the exact coefficient of each power, before choosing q. */
export function verifyEvenRegularCounts(api: FixtureAPI, rank: number): void {
  for (const [formIndex, form] of (['split', 'nonsplit'] as const).entries()) {
    let input: RootDatum | RootDatumCoset;
    if (rank === 1) {
      input = api.rootdatum('gl', 1);
      if (form === 'nonsplit') {
        input = api.rootdatum('u', 1);
      }
    } else if (form === 'nonsplit') {
      input = api.rootdatum('so-', 2 * rank);
    } else {
      input = api.rootdatum('so', 2 * rank);
    }
    const catalog = api.evenOrthogonalClassTypes(input);
    assert.equal(catalog.form, form);
    assert.equal(catalog.rank, rank);
    const total = Array.from({ length: rank + 1 }, () => new api.Rational(0));
    const names = new Set<string>();
    for (const info of catalog.classTypes) {
      const p = info.classMultiplicity;
      assert(!names.has(info.name));
      names.add(info.name);
      assert(p.valuation >= 0 && p.degree <= rank);
      for (let j = 0; j <= rank; j++) {
        total[j] = total[j].add(p.coefficient(j));
      }
    }
    assert.deepEqual(total.map(String), evenRegularPolynomials[rank - 1][formIndex].map(String));
  }
}

/**
 * W(D2) swaps coordinates and inverts both together. Thus (x,x^q)
 * and (x^-1,x^q) have disjoint orbits with one characteristic polynomial.
 * For the positive two-cycle the two fork words select opposite orbits.
 * For a negative two-cycle replacing x by x^q also reverses orientation.
 */
export function verifyEvenRegularLabels(api: FixtureAPI): void {
  for (const sign of [1, -1] as const) {
    let group: RootDatum | RootDatumCoset = api.rootdatum('so', 4);
    if (sign === -1) {
      group = api.rootdatum('so-', 4);
    }
    const catalog = api.evenOrthogonalClassTypes(group);
    const primary = [{ degree: 2, sign }];
    const profile = { primary, plusOne: 'absent', minusOne: 'absent' } as const;
    const even = catalog.classInfo({ ...profile, orientation: 'even' });
    const odd = catalog.classInfo({ ...profile, orientation: 'odd' });
    assert.notEqual(even.name, odd.name);
    assert.equal(even.orthogonalName, odd.orthogonalName);
    assert.deepEqual(even.traceOrbits, odd.traceOrbits);
    assert.deepEqual(even.classMultiplicity.toJSON(), odd.classMultiplicity.toJSON());
    assert.equal(even.componentGroupOrder, 1n);
    let degree = 2;
    if (sign === -1) {
      degree = 4;
    }
    const x = { kind: 'eigenvalue', name: 'x1', degree } as const;
    const f = { kind: 'frobenius', value: x, power: 1 } as const;
    const phase0 = [[x], [{ kind: 'power', value: x, exponent: -1 }]];
    const phase1 = [[f], [{ kind: 'power', value: f, exponent: -1 }]];
    const phases = [...phase0, ...phase1];
    const split = [
      [[], phases],
      [phases, []],
    ];
    const twisted = [
      [phase0, phase1],
      [phase1, phase0],
    ];
    let expected = split;
    if (sign === -1) {
      expected = twisted;
    }
    for (const [i, info] of [even, odd].entries()) {
      for (const s of [0, 1]) {
        const formula = api.deligneLusztigExpression(group, [s], info.parameter, 4);
        assert.deepEqual(
          formula.terms.map((t) => t.theta.argument),
          expected[i][s],
        );
        assert(formula.terms.every((t) => t.coefficient.equals(1)));
        assert.equal(formula.parameter.orientation, info.profile.orientation);
      }
    }
  }
}
