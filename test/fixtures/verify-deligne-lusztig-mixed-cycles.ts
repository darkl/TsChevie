import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  SymbolicElement,
  SymplecticSemisimpleCycle,
  SymplecticSemisimpleCycleParameter,
} from '../../src/index.js';
import {
  mixedCycleFixtures,
  mixedGreenOracles,
  type MixedCycleFixture,
} from './deligne-lusztig-mixed-cycles.ts';
import {
  repeatedArguments,
  repeatedConditions,
  repeatedTorusWord,
} from './deligne-lusztig-repeated-cycles.ts';
import { repeatedCycleParameter } from './verify-deligne-lusztig-repeated-cycles.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';

type PublicAPI = Parameters<typeof repeatedCycleParameter>[0];

export interface MixedCycleParameter extends SymplecticSemisimpleCycleParameter {
  readonly multiplier: SymbolicElement;
  readonly cycles: readonly (SymplecticSemisimpleCycle & {
    readonly unipotentPartition?: readonly number[];
  })[];
}

/** Add the independently specified Jordan partition to every repeated eigenvalue block. */
export function mixedCycleParameter(
  api: PublicAPI,
  fixture: MixedCycleFixture,
  similitude: boolean,
): MixedCycleParameter {
  const parameter = repeatedCycleParameter(api, fixture, similitude);
  return {
    ...parameter,
    cycles: parameter.cycles.map((cycle, index) => ({
      ...cycle,
      unipotentPartition: fixture.cycles[index].unipotentPartition,
    })),
  };
}

/** Check exact Laurent coefficients, every formal argument, and the unchanged class conditions. */
export function verifyMixedCycleCase(
  api: PublicAPI,
  fixture: MixedCycleFixture,
  form: 'sp' | 'csp',
): ConstrainedDeligneLusztigExpression {
  const rank = fixture.cycles.reduce((sum, cycle) => sum + cycle.length * cycle.multiplicity, 0);
  const parameter = mixedCycleParameter(api, fixture, form === 'csp');
  const expression = api.deligneLusztigExpression(
    api.rootdatum(form, 2 * rank),
    repeatedTorusWord(fixture.torus),
    parameter,
  );
  const alternatives = [
    { coefficient: fixture.coefficient, assignment: fixture.assignment },
    ...(fixture.alternatives ?? []),
  ];
  const expected = alternatives
    .flatMap((alternative) => {
      const coefficient = api.CyclotomicHalfPolynomial.of(
        new api.LaurentPolynomial(alternative.coefficient),
      ).toCanonical(1);
      return repeatedArguments({ ...fixture, ...alternative }, form === 'csp').map((argument) =>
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
  assert.deepEqual(actual, expected, `${form} ${fixture.name}`);
  assert.equal(
    new Set(expression.terms.map((term) => JSON.stringify(term.theta.argument))).size,
    expression.terms.length,
  );
  assert.deepEqual(expression.conditions, repeatedConditions(fixture, form === 'csp'));
  assert(Object.isFrozen(expression.parameter) && Object.isFrozen(expression.terms));
  return expression;
}

/** Verify the compact selections against the original pinned Julia coefficient files. */
export function verifyMixedGreenOracleSources(api: PublicAPI): number {
  const gl = readFixture('type-a.json', new URL('./oracles/type-a.json', import.meta.url));
  const unitary = readFixture(
    'unitary-values.json',
    new URL('./oracles/unitary-values.json', import.meta.url),
  );
  assert.equal(gl.source.revision, '00aacd4d90da277a3ea1567802c254d94c052cc9');
  assert.equal(unitary.source.revision, 'a0a6890387c924be4e12cf6857c9ede87456be10');
  assert.equal(gl.source.license, 'MIT');
  assert.equal(unitary.source.license, 'MIT');
  for (const oracle of mixedGreenOracles) {
    const dimension = oracle.partition.reduce((sum, part) => sum + part, 0);
    const terms: [number, string[]][] = [];
    if (oracle.sign === 1) {
      const entry = requiredFixture(
        gl.cases.find(
          (c) => c.family === 'gl' && c.dimension === dimension && c.fieldSize === 'symbolic',
        ),
      );
      const row = entry.torusPartitions.findIndex((p) => p.join(',') === oracle.torus.join(','));
      const column = entry.classPartitions.findIndex(
        (p) => p.join(',') === oracle.partition.join(','),
      );
      const value = entry.green[row][column];
      assert.notEqual(typeof value, 'string');
      if (typeof value === 'string') {
        throw new Error('Expected a symbolic GL oracle');
      }
      for (const [exponent, a, b] of value) {
        assert.equal(b, '0');
        terms.push([2 * exponent * oracle.length, [a]]);
      }
    } else {
      const entry = requiredFixture(
        unitary.cases.find((c) => c.family === 'u' && c.dimension === dimension),
      );
      const row = entry.greenPartitions.findIndex((p) => p.join(',') === oracle.torus.join(','));
      const column = entry.geometricClasses.findIndex(
        (c) => c.partition.join(',') === oracle.partition.join(','),
      );
      for (const [exponent, basis] of entry.green[row][column]) {
        assert(basis.slice(1).every((coordinate) => coordinate === '0'));
        terms.push([exponent * oracle.length, [basis[0]]]);
      }
    }
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial(oracle.coefficient)).toCanonical(1),
      terms,
    );
  }
  return mixedGreenOracles.length;
}

/** Compare all four C2 regular-unipotent charts without choosing q or theta. */
export function verifyMixedCycleRankTwo(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const fixture of mixedCycleFixtures.filter(
      (c) => c.cycles.length === 1 && c.cycles[0].multiplicity === 2,
    )) {
      const current = verifyMixedCycleCase(api, fixture, form);
      const parameter = mixedCycleParameter(api, fixture, form === 'csp');
      const previous = api.deligneLusztigExpression(
        api.rootdatum(form, 4),
        repeatedTorusWord(fixture.torus),
        {
          kind: 'symplectic',
          stratum: 'quadratic',
          element: parameter.cycles[0].element,
          multiplier: parameter.multiplier,
          unipotent: 'regular',
        },
      );
      const canonical = (expression: ConstrainedDeligneLusztigExpression): readonly string[] =>
        expression.terms
          .map((term) =>
            JSON.stringify({
              coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
              argument: term.theta.argument,
            }),
          )
          .sort();
      assert.deepEqual(canonical(current), canonical(previous));
      assert.deepEqual(current.conditions, previous.conditions);
      count++;
    }
  }
  return count;
}

/** Replay the same symbolic oracles through source and fresh installed public exports. */
export function verifyMixedCycleFixtures(api: PublicAPI): number {
  let count = verifyMixedGreenOracleSources(api);
  for (const form of ['sp', 'csp'] as const) {
    for (const fixture of mixedCycleFixtures) {
      verifyMixedCycleCase(api, fixture, form);
      count++;
    }
  }
  return count + verifyMixedCycleRankTwo(api);
}
