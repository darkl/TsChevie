import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  selectedSelfDualBlock,
  selfDualValueExpression,
  selfDualValueOracles,
  verifySelfDualValueOracle,
} from './fixtures/verify-deligne-lusztig-self-dual-values.ts';

for (const fixture of selfDualValueOracles) {
  it(`${fixture.form} rank ${fixture.rank}, p=${fixture.characteristic}, return ${fixture.degree}: complete ordinary Green columns`, () => {
    expect(verifySelfDualValueOracle(api, fixture)).toBeGreaterThan(0);
  });
}

it('quotients two fixed regular Sp2 labels by one simultaneous GSp action', () => {
  const blocks = [
    selectedSelfDualBlock(api, 1, 1, '2(11)'),
    selectedSelfDualBlock(api, 1, 1, '2(11)', 0, true),
  ];
  const same = selfDualValueExpression(api, 'csp', blocks, [
    { length: 1, sign: 1 },
    { length: 1, sign: -1 },
  ]);
  const opposite = selfDualValueExpression(
    api,
    'csp',
    [blocks[0], { ...blocks[1], unipotentClass: { label: '2(2)', characteristic: 0 } }],
    [
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
    ],
  );
  expect(same).toMatchObject({
    selfDualUnipotentOrbit: {
      characteristic: 0,
      representatives: [
        ['2(11)', '2(11)'],
        ['2(2)', '2(2)'],
      ],
    },
  });
  expect(opposite).toMatchObject({
    selfDualUnipotentOrbit: {
      characteristic: 0,
      representatives: [
        ['2(11)', '2(2)'],
        ['2(2)', '2(11)'],
      ],
    },
  });
  expect(same.terms).toEqual(opposite.terms);
});

it('keeps the two rational regular classes over the exchanged return field', () => {
  for (const label of ['2(11)', '2(2)']) {
    const result = selfDualValueExpression(
      api,
      'csp',
      [selectedSelfDualBlock(api, 1, 2, label)],
      [{ length: 2, sign: -1 }],
    );
    expect(result).toMatchObject({
      selfDualUnipotentOrbit: { characteristic: 0, representatives: [[label]] },
    });
    expect(result.terms).toHaveLength(2);
    expect(result.terms.map((term) => term.coefficient.toString())).toEqual(['1', '1']);
  }
});

it('distinguishes higher-rank rational labels with unequal exact Green coefficients', () => {
  const torus = [
    { length: 1, sign: 1 as const },
    { length: 1, sign: 1 as const },
    { length: 1, sign: -1 as const },
  ];
  const fixed = selectedSelfDualBlock(api, 1, 1, '2(11)', 0, true);
  const first = selfDualValueExpression(
    api,
    'csp',
    [selectedSelfDualBlock(api, 2, 1, '22(11)'), fixed],
    torus,
  );
  const second = selfDualValueExpression(
    api,
    'csp',
    [selectedSelfDualBlock(api, 2, 1, '22(2)'), fixed],
    torus,
  );
  expect(first).toMatchObject({
    selfDualUnipotentOrbit: {
      representatives: [
        ['22(11)', '2(11)'],
        ['22(11)', '2(2)'],
      ],
    },
  });
  expect(second).toMatchObject({
    selfDualUnipotentOrbit: {
      representatives: [
        ['22(2)', '2(11)'],
        ['22(2)', '2(2)'],
      ],
    },
  });
  expect(first.terms.map((term) => term.coefficient.toString())).not.toEqual(
    second.terms.map((term) => term.coefficient.toString()),
  );
});
