// Ordinary rational columns from the committed MIT Chevie.jl Sp oracles.
// Copyright (c) 2025 Jean Michel and contributors; Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// See LICENSES/Chevie.jl.txt and docs/oracles.md.
import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
  SymbolicUnipotentClass,
  SymplecticSelfDualBlock,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import { repeatedTorusWord } from './deligne-lusztig-repeated-cycles.ts';
import { symplecticIdentityOracles } from './deligne-lusztig-self-dual-cycles.ts';

export type SelectedBlock = SymplecticSelfDualBlock & {
  readonly unipotentClass: SymbolicUnipotentClass;
};

export interface SelfDualValueOracle {
  readonly rank: number;
  readonly characteristic: 0 | 2;
  readonly degree: 1 | 2;
  readonly form: 'sp' | 'csp';
}

/** The full ordinary rows and rational columns, in two characteristics and return fields. */
export const selfDualValueOracles: readonly SelfDualValueOracle[] = [
  ...([0, 2] as const).flatMap((characteristic) =>
    ([2, 3] as const).flatMap((rank) =>
      (['sp', 'csp'] as const).map((form) => ({ rank, characteristic, degree: 1 as const, form })),
    ),
  ),
  { rank: 2, characteristic: 0, degree: 2, form: 'csp' },
  { rank: 3, characteristic: 0, degree: 2, form: 'csp' },
];

const odd = readFixture(
  'classical-sp.json',
  new URL('./oracles/classical-sp.json', import.meta.url),
);
const even = readFixture(
  'classical-characteristic-two.json',
  new URL('./oracles/classical-characteristic-two.json', import.meta.url),
);

/** The existing labels refer to Sp over the return field, including its full component group. */
export function selectedSelfDualBlock(
  api: FixtureAPI,
  rank: number,
  degree: 1 | 2,
  label: string,
  characteristic: 0 | 2 = 0,
  negative: boolean = false,
): SelectedBlock {
  let element = api.symbolicElement('a', { fieldDegree: degree });
  if (negative) {
    element = {
      ...element,
      expression: {
        kind: 'product',
        factors: [{ kind: 'constant', value: -1 }, element.expression],
      },
    };
  }
  return { rank, element, unipotentClass: { label, characteristic } };
}

/** Construct one public formula without choosing a field, eigenvalue or theta. */
export function selfDualValueExpression(
  api: FixtureAPI,
  form: 'sp' | 'csp',
  blocks: readonly SelectedBlock[],
  torus: readonly { readonly length: number; readonly sign: 1 | -1 }[],
): ConstrainedDeligneLusztigExpression {
  let multiplier: SymbolicElement = api.symbolicConstant(1);
  if (form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  const rank = blocks.reduce((sum, block) => sum + block.rank * block.element.field.degree, 0);
  return api.deligneLusztigExpression(api.rootdatum(form, 2 * rank), repeatedTorusWord(torus), {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: blocks,
    multiplier,
  });
}

/** Compare every coefficient and every distinct formal point with the stored reference. */
export function verifySelfDualValueOracle(api: FixtureAPI, fixture: SelfDualValueOracle): number {
  const source = (() => {
    if (fixture.characteristic === 2) {
      return even;
    }
    return odd;
  })();
  assert.equal(source.source.revision, 'a0a6890387c924be4e12cf6857c9ede87456be10');
  assert.equal(source.source.license, 'MIT');
  const entry = requiredFixture(
    source.cases.find(
      (c) =>
        c.family === 'sp' &&
        c.dimension === 2 * fixture.rank &&
        c.characteristic === fixture.characteristic,
    ),
  );
  let count = 0;
  for (const row of symplecticIdentityOracles.filter((r) => r.rank === fixture.rank)) {
    const rowName = `C${fixture.rank}:${row.positive.join(',')}|${row.negative.join(',')}`;
    const rowIndex = entry.greenRowNames.indexOf(rowName);
    assert.notEqual(rowIndex, -1, rowName);
    const torus = [
      ...row.positive.map((length) => ({ length: fixture.degree * length, sign: 1 as const })),
      ...row.negative.map((length) => ({ length: fixture.degree * length, sign: -1 as const })),
    ];
    for (const [column, label] of entry.columnNames.entries()) {
      const expression = selfDualValueExpression(
        api,
        fixture.form,
        [selectedSelfDualBlock(api, fixture.rank, fixture.degree, label, fixture.characteristic)],
        torus,
      );
      const a = api.symbolicElement('a', { fieldDegree: fixture.degree }).expression;
      const phases: EigenvalueExpression[] = [a];
      if (fixture.degree === 2) {
        phases.push({ kind: 'product', factors: [{ kind: 'constant', value: -1 }, a] });
      }
      let points: readonly (readonly EigenvalueExpression[])[] = [[]];
      for (const _ of torus) {
        points = points.flatMap((point) => phases.map((phase) => [...point, phase]));
      }
      if (fixture.form === 'csp') {
        points = points.map((point) => [...point, { kind: 'eigenvalue', name: 'mu', degree: 1 }]);
      }
      const coefficients = entry.green[rowIndex][column].map(
        ([exponent, coefficient, imaginary]): readonly [number, readonly string[]] => {
          assert.equal(imaginary, '0');
          return [exponent * fixture.degree, [coefficient]];
        },
      );
      const actual = expression.terms.map((term) => ({
        coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
        argument: term.theta.argument,
      }));
      const expected = points.map((argument) => ({ coefficient: coefficients, argument }));
      assert.deepEqual(actual, expected, `${fixture.form} ${rowName} ${label} q^${fixture.degree}`);
      let guard: 'characteristic-is' | 'characteristic-not' = 'characteristic-not';
      if (fixture.characteristic === 2) {
        guard = 'characteristic-is';
      }
      assert.ok(expression.conditions.some((c) => c.kind === guard && c.prime === 2));
      count++;
    }
  }
  return count;
}

/**
 * Independent coupled rank-one controls: one common similitude fuses both
 * labels together, while Sp and the q^2 return-field classes stay separate.
 * The literal orbit lists agree with the established embedded C2 class catalog.
 */
export function verifySelfDualRationalOrbits(api: FixtureAPI): number {
  const labels = ['2(11)', '2(2)'] as const;
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const first of labels) {
      for (const second of labels) {
        const blocks = [
          selectedSelfDualBlock(api, 1, 1, first),
          selectedSelfDualBlock(api, 1, 1, second, 0, true),
        ];
        const expression = selfDualValueExpression(api, form, blocks, [
          { length: 1, sign: 1 },
          { length: 1, sign: -1 },
        ]);
        let expected: readonly (readonly string[])[] = [[first, second]];
        if (form === 'csp') {
          if (first === second) {
            expected = [
              ['2(11)', '2(11)'],
              ['2(2)', '2(2)'],
            ];
          } else {
            expected = [
              ['2(11)', '2(2)'],
              ['2(2)', '2(11)'],
            ];
          }
        }
        assert.deepEqual(expression.selfDualUnipotentOrbit, {
          characteristic: 0,
          representatives: expected,
        });
        assert.equal(expression.terms.length, 2);
        assert(expression.terms.every((term) => term.coefficient.equals(1)));
        count++;
      }
    }
  }
  for (const label of labels) {
    const expression = selfDualValueExpression(
      api,
      'csp',
      [selectedSelfDualBlock(api, 1, 2, label)],
      [{ length: 2, sign: -1 }],
    );
    assert.deepEqual(expression.selfDualUnipotentOrbit, {
      characteristic: 0,
      representatives: [[label]],
    });
    assert.equal(expression.terms.length, 2);
    assert(expression.terms.every((term) => term.coefficient.equals(1)));
    count++;
  }
  for (const label of ['4(11)', '4(2)']) {
    const expression = selfDualValueExpression(
      api,
      'csp',
      [selectedSelfDualBlock(api, 2, 1, label, 2)],
      [{ length: 2, sign: -1 }],
    );
    assert.deepEqual(expression.selfDualUnipotentOrbit, {
      characteristic: 2,
      representatives: [[label]],
    });
    count++;
  }
  return count;
}

/** Complete installed-package coefficient checks in the existing canonical exact schema. */
export function verifySelfDualValueFixtures(api: FixtureAPI): number {
  return selfDualValueOracles.reduce(
    (count, fixture) => count + verifySelfDualValueOracle(api, fixture),
    verifySelfDualRationalOrbits(api),
  );
}
