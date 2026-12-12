import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as tables from '../src/unipotent/green/ValueTables.js';
import { so5ContributionFixtures } from './fixtures/deligne-lusztig-contributions.ts';
import {
  so5ContributionInput,
  verifySO5ContributionCase,
  verifyPGL4ContributionFixtures,
} from './fixtures/verify-deligne-lusztig-contributions.ts';

for (const q of [3, 5, 7, 9]) {
  for (const fixture of so5ContributionFixtures) {
    it(`SO5 q=${q} rational ${fixture.rationalIndex} ${fixture.label}: exact component contribution formula`, () => {
      verifySO5ContributionCase(api, fixture, q);
    });
  }
}

it('enumerates the complete SO5 mixed catalog alongside contribution expressions', () => {
  const { splitting } = so5ContributionInput(api, 3, 0);
  expect(api.mixedClasses(splitting, 0).classes).toHaveLength(4);
});

it('reuses all stored labeled PGL4 components and agrees with the exact evaluator', () => {
  expect(verifyPGL4ContributionFixtures(api)).toBe(14);
});

it('constructs SO5 contributions without evaluating a Green polynomial at the reference q', () => {
  const spy = vi
    .spyOn(api.CyclotomicHalfPolynomial.prototype, 'evaluate')
    .mockImplementation(() => {
      throw new Error('Evaluated q during symbolic assembly');
    });
  try {
    verifySO5ContributionCase(api, so5ContributionFixtures[0], 3);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('keeps distinct connected regular-pair labels after orthogonal component descent', () => {
  const { intersection, uc } = so5ContributionInput(api, 3, 0);
  const points = intersection.points.map((point) => ({
    point,
    argument: [api.symbolicConstant(-1)],
  }));
  const first = api.deligneLusztigContributionExpression(intersection, uc, '2,2(11)', points);
  const second = api.deligneLusztigContributionExpression(intersection, uc, '2,2(2)', points);
  expect(first.unipotentClass.geometricIndex).toBe(second.unipotentClass.geometricIndex);
  expect(first.unipotentClass.componentIndex).not.toBe(second.unipotentClass.componentIndex);
  expect(first.terms).toEqual(second.terms);
  expect(first.terms[0].coefficient.equals(2)).toBe(true);
});

it('validates owner, full Frobenius, and an exact label even for an empty intersection', () => {
  const { intersection, uc, splitting } = so5ContributionInput(api, 3, 0);
  const points = intersection.points.map((point) => ({
    point,
    argument: [api.symbolicConstant(-1)],
  }));
  expect(() =>
    api.deligneLusztigContributionExpression(
      intersection,
      api.unipotentClasses(api.rootdatum('so', 4), 0),
      '11,11',
      points,
    ),
  ).toThrow(/owner/);
  const twisted = api.unipotentClasses(splitting.classes[1].connectedFrobenius, 0);
  expect(() =>
    api.deligneLusztigContributionExpression(intersection, twisted, '11,11', points),
  ).toThrow(/Frobenius/);
  expect(() =>
    api.deligneLusztigContributionExpression(intersection, uc, 'missing', points),
  ).toThrow(/exact connected/);
  const empty = so5ContributionInput(api, 3, 1);
  expect(() =>
    api.deligneLusztigContributionExpression(empty.intersection, empty.uc, 'missing', []),
  ).toThrow(/exact connected/);
  expect(() => api.deligneLusztigContributionExpression(intersection, uc, '11,11', [])).toThrow(
    /every distinct/,
  );
  const foreign = so5ContributionInput(api, 3, 0).intersection.points[0];
  expect(() =>
    api.deligneLusztigContributionExpression(intersection, uc, '11,11', [
      { point: foreign, argument: [api.symbolicConstant(-1)] },
    ]),
  ).toThrow(/owned torus point/);
});

it('preserves each actual PGL4 point when chart arguments coincide and checks duplicates', () => {
  const group = api.rootdatum('pgl', 4);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(group, [0, new api.Rational(1, 2), 0]),
    3,
  );
  const intersection = api.semisimpleTorusIntersection(splitting, api.subspets(group, []));
  const uc = api.unipotentClasses(splitting.classes[0].connectedFrobenius, 0);
  expect(intersection.points.length).toBeGreaterThan(1);
  const points = intersection.points.map((point) => ({
    point,
    argument: [api.symbolicConstant(1)],
  }));
  const selected = uc.rationalClassNamesAt(3)[0];
  const expression = api.deligneLusztigContributionExpression(
    intersection,
    uc,
    selected,
    [...points].reverse(),
  );
  expect(expression.terms).toHaveLength(intersection.points.length);
  expect(expression.pointArguments.map((record) => record.point)).toEqual(intersection.points);
  expect(expression.terms.map((term) => term.theta.argument)).toEqual(
    points.map((record) => record.argument.map((element) => element.expression)),
  );
  expect(() =>
    api.deligneLusztigContributionExpression(
      intersection,
      uc,
      selected,
      points.map(() => points[0]),
    ),
  ).toThrow(/exactly once/);
  expect(() =>
    api.deligneLusztigContributionExpression(
      intersection,
      uc,
      selected,
      points.map((record, i) => {
        if (i === 0) {
          return { ...record, argument: [api.symbolicConstant(1), api.symbolicConstant(1)] };
        }
        return record;
      }),
    ),
  ).toThrow(/consistent chart width/);
  // The right numeric index alone cannot certify a point from this intersection.
  expect(() =>
    api.deligneLusztigContributionExpression(
      intersection,
      uc,
      selected,
      points.map(({ point, argument }) => ({ point: { ...point }, argument })),
    ),
  ).toThrow(/owned torus point/);

  for (const contribution of expression.contributions) {
    const term = expression.terms[contribution.point.index];
    expect(contribution.theta).toBe(term.theta);
    expect(Object.isFrozen(term)).toBe(true);
  }
  expect(Object.isFrozen(expression.pointArguments)).toBe(true);
  expect(
    expression.pointArguments.every(
      (record) => Object.isFrozen(record) && Object.isFrozen(record.argument),
    ),
  ).toBe(true);
  expect(
    expression.contributions.every(
      (term) =>
        Object.isFrozen(term) &&
        Object.isFrozen(term.theta) &&
        Object.isFrozen(term.theta.argument),
    ),
  ).toBe(true);
});

it('keeps a genuine missed rational class independent of Green table construction', () => {
  const { intersection, uc } = so5ContributionInput(api, 5, 1);
  const spy = vi.spyOn(tables, 'greenTable').mockImplementation(() => {
    throw new Error('Constructed Green data for an empty intersection');
  });
  try {
    const expression = api.deligneLusztigContributionExpression(intersection, uc, '11,11', []);
    expect(expression.terms).toEqual([]);
    expect(expression.unipotentClass.label).toBe('11,11');
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('checks full Frobenius for a one-factor explicit product with the same owner', () => {
  const { intersection, uc, splitting } = so5ContributionInput(api, 3, 0);
  const points = intersection.points.map((point) => ({
    point,
    argument: [api.symbolicConstant(-1)],
  }));
  const valid = api.unipotentClasses(
    new api.RootDatumProduct([splitting.classes[0].connectedFrobenius]),
    0,
  );
  const wrong = api.unipotentClasses(
    new api.RootDatumProduct([splitting.classes[1].connectedFrobenius]),
    0,
  );
  expect(valid.group).toBe(uc.group);
  expect(wrong.group).toBe(uc.group);
  expect(wrong.coset).toBeUndefined();
  expect(() =>
    api.deligneLusztigContributionExpression(intersection, wrong, '11,11', points),
  ).toThrow(/Frobenius/);
  expect(
    api.deligneLusztigContributionExpression(intersection, valid, '11,11', points).terms,
  ).toEqual(api.deligneLusztigContributionExpression(intersection, uc, '11,11', points).terms);
});
