import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicClassCondition,
  SymbolicElement,
  SymplecticSemisimpleCycleParameter,
} from '../../src/index.js';
import {
  selfDualCycleFixtures,
  symplecticIdentityOracles,
  type SelfDualCycleFixture,
} from './deligne-lusztig-self-dual-cycles.ts';
import {
  repeatedArguments,
  repeatedConditions,
  repeatedTorusWord,
} from './deligne-lusztig-repeated-cycles.ts';
import { mixedCycleParameter } from './verify-deligne-lusztig-mixed-cycles.ts';
import { selfDualCases } from './deligne-lusztig-self-dual.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';

type PublicAPI = Parameters<typeof mixedCycleParameter>[0];

export interface SelfDualCycleParameter extends SymplecticSemisimpleCycleParameter {
  readonly multiplier: SymbolicElement;
  readonly selfDualBlocks: readonly { readonly rank: number; readonly element: SymbolicElement }[];
}

/** Construct self-dual eigenvalue domains without selecting q, a generator or theta. */
export function selfDualCycleParameter(
  api: PublicAPI,
  fixture: SelfDualCycleFixture,
  similitude: boolean,
): SelfDualCycleParameter {
  const previous = mixedCycleParameter(
    api,
    { ...fixture, coefficient: [1], assignment: [] },
    similitude,
  );
  const selfDualBlocks = fixture.blocks.map((block) => {
    let element = api.symbolicElement('a', { fieldDegree: block.degree });
    if (block.negative === true) {
      element = {
        ...element,
        expression: {
          kind: 'product',
          factors: [{ kind: 'constant', value: -1 }, element.expression],
        },
      };
    }
    return { rank: block.rank, element };
  });
  return { ...previous, selfDualBlocks };
}

/** Independent literal class guards; self-dual blocks have no nonidentity unipotent selection. */
function expectedConditions(
  fixture: SelfDualCycleFixture,
  similitude: boolean,
): readonly SymbolicClassCondition[] {
  const previous = repeatedConditions({ ...fixture, coefficient: [1], assignment: [] }, similitude);
  let mu: EigenvalueExpression = { kind: 'constant', value: 1 };
  if (similitude) {
    mu = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  }
  const degree = fixture.blocks[0].degree;
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree };
  const result: SymbolicClassCondition[] = [...previous];
  if (fixture.blocks.reduce((sum, block) => sum + block.degree, 0) === 2) {
    result.push({ kind: 'characteristic-not', prime: 2 });
  }
  result.push({ kind: 'equal', left: { kind: 'power', value: a, exponent: 2 }, right: mu });
  if (degree === 2) {
    result.push(
      { kind: 'not-equal', left: a, right: { kind: 'frobenius', value: a, power: 1 } },
      {
        kind: 'equal',
        left: { kind: 'norm', value: a, fromDegree: 2, toDegree: 1 },
        right: { kind: 'product', factors: [{ kind: 'constant', value: -1 }, mu] },
      },
    );
  } else if (fixture.blocks.length === 2) {
    result.push({
      kind: 'not-equal',
      left: a,
      right: { kind: 'product', factors: [{ kind: 'constant', value: -1 }, a] },
    });
  }
  return result;
}

/** Each fixture gives allocations explicitly; this Cartesian expansion performs no matching. */
function expectedArguments(
  fixture: SelfDualCycleFixture,
  assignment: readonly number[],
  similitude: boolean,
): readonly (readonly EigenvalueExpression[])[] {
  const phases = fixture.cycles.map((cycle, index) =>
    repeatedArguments(
      { name: '', cycles: fixture.cycles, torus: [], coefficient: [1], assignment: [index] },
      false,
    ).map((point) => point[0]),
  );
  for (const block of fixture.blocks) {
    const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: block.degree };
    const minus: EigenvalueExpression = {
      kind: 'product',
      factors: [{ kind: 'constant', value: -1 }, a],
    };
    let variants: readonly EigenvalueExpression[] = [a];
    if (block.negative === true) {
      variants = [minus];
    }
    if (block.degree === 2) {
      variants = [a, minus];
    }
    phases.push([...variants]);
  }
  if (similitude) {
    // The existing independent GL/U phase fixture supplies the multiplier in reciprocals.
    for (let index = 0; index < fixture.cycles.length; index++) {
      phases[index] = repeatedArguments(
        { name: '', cycles: fixture.cycles, torus: [], coefficient: [1], assignment: [index] },
        true,
      ).map((point) => point[0]);
    }
  }
  let points: readonly (readonly EigenvalueExpression[])[] = [[]];
  for (const index of assignment) {
    points = points.flatMap((point) => phases[index].map((value) => [...point, value]));
  }
  if (similitude) {
    points = points.map((point) => [...point, { kind: 'eigenvalue', name: 'mu', degree: 1 }]);
  }
  return points;
}

/** Compare complete theta trees, exact Laurent coefficients and separate existence conditions. */
export function verifySelfDualCycleCase(
  api: PublicAPI,
  fixture: SelfDualCycleFixture,
  form: 'sp' | 'csp',
): ConstrainedDeligneLusztigExpression {
  const rank =
    fixture.cycles.reduce((sum, cycle) => sum + cycle.length * cycle.multiplicity, 0) +
    fixture.blocks.reduce((sum, block) => sum + block.degree * block.rank, 0);
  const parameter = selfDualCycleParameter(api, fixture, form === 'csp');
  const group = api.rootdatum(form, 2 * rank);
  const expression = api.deligneLusztigExpression(
    group,
    repeatedTorusWord(fixture.torus),
    parameter,
  );
  const expected = fixture.allocations
    .flatMap((allocation) => {
      const coefficient = api.CyclotomicHalfPolynomial.of(
        new api.LaurentPolynomial(allocation.coefficient),
      ).toCanonical(1);
      return expectedArguments(fixture, allocation.assignment, form === 'csp').map((argument) =>
        JSON.stringify({ coefficient, argument }),
      );
    })
    .sort();
  const actual = expression.terms
    .map((term) =>
      JSON.stringify({
        coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
        argument: term.theta.argument,
      }),
    )
    .sort();
  assert.deepEqual(actual, expected, `${form}: ${fixture.name}`);
  assert.deepEqual(expression.conditions, expectedConditions(fixture, form === 'csp'));
  assert.equal(
    new Set(expression.terms.map((term) => JSON.stringify(term.theta.argument))).size,
    expression.terms.length,
  );
  assert.equal(expression.group, group);
  assert.equal(expression.torus.parent.W, group);
  assert('selfDualBlocks' in expression.parameter);
  assert.deepEqual(expression.parameter.selfDualBlocks, parameter.selfDualBlocks);
  assert(Object.isFrozen(expression.parameter.selfDualBlocks));
  return expression;
}

/** Check each compact coefficient against its pinned original Julia identity column. */
export function verifySymplecticIdentityOracleSources(api: PublicAPI): number {
  const fixture = readFixture(
    'classical-sp.json',
    new URL('./oracles/classical-sp.json', import.meta.url),
  );
  assert.equal(fixture.source.revision, 'a0a6890387c924be4e12cf6857c9ede87456be10');
  assert.equal(fixture.source.license, 'MIT');
  for (const oracle of symplecticIdentityOracles) {
    const entry = requiredFixture(
      fixture.cases.find((c) => c.family === 'sp' && c.dimension === 2 * oracle.rank),
    );
    const row = entry.rowBipartitions.findIndex(
      ([positive, negative]) =>
        positive.join(',') === oracle.positive.join(',') &&
        negative.join(',') === oracle.negative.join(','),
    );
    const column = entry.columnNames.indexOf('1'.repeat(2 * oracle.rank));
    const terms = entry.green[row][column].map(
      ([exponent, a, b]): readonly [number, readonly string[]] => {
        assert.equal(b, '0');
        return [exponent, [a]];
      },
    );
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial(oracle.coefficient)).toCanonical(1),
      terms,
    );
  }
  return symplecticIdentityOracles.length;
}

/** Match all identity selections in the established C2 rational-class fixtures. */
export function verifySelfDualCycleRankTwo(api: PublicAPI): number {
  let count = 0;
  for (const previous of selfDualCases.filter((c) =>
    c.selection.regular.every((regular) => !regular),
  )) {
    const expected = selfDualCycleFixtures.find(
      (c) =>
        c.name.startsWith(`rank-two ${previous.exchanged}`) &&
        ((previous.torus === 'split' && c.name.endsWith(' split')) ||
          (previous.torus === 'mixed' && c.name.endsWith(' mixed')) ||
          (previous.torus === 'double-negative' && c.name.endsWith(' negative pair')) ||
          (previous.torus === 'quadratic' && c.name.endsWith(' positive two-cycle')) ||
          (previous.torus === 'quartic' && c.name.endsWith(' negative two-cycle'))),
    );
    const expression = verifySelfDualCycleCase(api, requiredFixture(expected), previous.form);
    const actual = expression.terms
      .map((term) =>
        JSON.stringify({
          coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
          argument: term.theta.argument,
        }),
      )
      .sort();
    const terms = previous.terms
      .map((term) => {
        let argument = term.argument;
        if (previous.form === 'csp' && previous.torus === 'mixed') {
          argument = [argument[2], argument[0], { kind: 'eigenvalue', name: 'mu', degree: 1 }];
        }
        return JSON.stringify({ coefficient: term.coefficient, argument });
      })
      .sort();
    assert.deepEqual(actual, terms, previous.name);
    count++;
  }
  return count;
}

/** Replay all exact self-dual block fixtures through a source or installed public API. */
export function verifySelfDualCycleFixtures(api: PublicAPI): number {
  let count = verifySymplecticIdentityOracleSources(api);
  for (const form of ['sp', 'csp'] as const) {
    for (const fixture of selfDualCycleFixtures) {
      if (form === 'sp' && fixture.similitudeOnly === true) {
        continue;
      }
      verifySelfDualCycleCase(api, fixture, form);
      count++;
    }
  }
  return count + verifySelfDualCycleRankTwo(api) + verifySelfDualCycleSpecializations(api);
}

/** Separate valid classes, absent classes, empty intersections and nonempty theta cancellation. */
export function verifySelfDualCycleSpecializations(api: PublicAPI): number {
  const scalar = requiredFixture(
    selfDualCycleFixtures.find(
      (c) =>
        c.blocks.length === 1 &&
        c.blocks[0].rank === 3 &&
        c.blocks[0].degree === 1 &&
        c.torus.length === 3 &&
        c.torus.every((cycle) => cycle.sign === 1),
    ),
  );
  const split = verifySelfDualCycleCase(api, scalar, 'sp');
  assert(
    split
      .specialize({ fieldSize: 2, eigenvalues: { a: 0 }, character: [0, 0, 0] })
      .value.equals(2835),
  );

  const exchanged = requiredFixture(
    selfDualCycleFixtures.find(
      (c) =>
        c.blocks.length === 1 &&
        c.blocks[0].rank === 2 &&
        c.blocks[0].degree === 2 &&
        c.torus.length === 1 &&
        c.torus[0].sign === 1,
    ),
  );
  const expression = verifySelfDualCycleCase(api, exchanged, 'csp');
  const eigenvalues = { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) };
  assert.equal(expression.terms.length, 2);
  assert(
    expression.specialize({ fieldSize: 3, eigenvalues, character: [0, 0] }).value.equals(-13120),
  );
  assert(expression.specialize({ fieldSize: 3, eigenvalues, character: [1, 0] }).value.equals(0));
  assert(
    expression.specialize({ fieldSize: 3, eigenvalues, character: [0, 1] }).value.equals(13120),
  );
  const empty = api.deligneLusztigExpression(
    expression.group,
    [],
    selfDualCycleParameter(api, exchanged, true),
  );
  assert.equal(empty.terms.length, 0);
  assert(
    empty.specialize({ fieldSize: 3, eigenvalues, character: [0, 0, 0, 0, 0] }).value.equals(0),
  );
  assert.throws(
    () =>
      empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, mu: 0 }, character: [0, 0, 0, 0, 0] }),
    RangeError,
  );
  assert.throws(
    () =>
      empty.specialize({ fieldSize: 2, eigenvalues: { a: 0, mu: 0 }, character: [0, 0, 0, 0, 0] }),
    RangeError,
  );

  const asymmetric = selfDualCycleFixtures.filter((c) =>
    c.name.startsWith('independent eigenspace labels'),
  );
  const values = asymmetric.map((c) => {
    const result = verifySelfDualCycleCase(api, c, 'sp');
    assert(
      result
        .specialize({ fieldSize: 3, eigenvalues: { a: 0 }, character: [0, 0] })
        .value.equals(-320),
    );
    assert.throws(
      () => result.specialize({ fieldSize: 2, eigenvalues: { a: 0 }, character: [0, 0] }),
      RangeError,
    );
    return result.specialize({ fieldSize: 3, eigenvalues: { a: 0 }, character: [1, 0] }).value;
  });
  assert.equal(values.length, 2);
  assert(values[0].equals(320) && values[1].equals(-320));
  return 3;
}
