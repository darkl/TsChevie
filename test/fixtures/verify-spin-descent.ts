import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

// Literal supports with cyclic center C4, independently checked in the natural
// Clifford algebra. The oracle models each of these centers as C2 x C2.
const cyclicCenterSupports = new Map([
  [10, ['5221', '91', '73']],
  [14, ['522221', '9221', '5441', '(13,1)', '7322', '(11,3)', '95']],
  [
    18,
    [
      '52222221',
      '9531',
      '922221',
      '544221',
      '(13,2,2,1)',
      '6651',
      '9441',
      '(17,1)',
      '732222',
      '7443',
      '(11,3,2,2)',
      '9522',
      '(15,3)',
      '(13,5)',
      '(11,7)',
    ],
  ],
]);

export function verifySpinDescentInventory(fixture: OracleFixtureMap['spin-descent.json']) {
  assert.equal(fixture.schema, 'chevie-spin-descent-v1');
  assert.equal(fixture.status, 'field-parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  const expected = [];

  for (const [family, dimensions] of [
    ['spin', [7, 9, 10, 12, 14, 16, 18]],
    ['halfspin', [8, 12, 16]],
    ['spin-', [8, 10, 12, 14, 16, 18]],
  ] as const) {
    for (const dimension of dimensions) {
      for (const [p, q] of [
        [3, 3],
        [3, 9],
        [5, 5],
        [5, 25],
      ] as const) {
        expected.push(`${family}:${dimension}:${p}:${q}`);
      }
    }
  }

  assert.deepEqual(
    fixture.cases.map((e) => `${e.family}:${e.dimension}:${e.characteristic}:${e.fieldSize}`),
    expected,
  );
}

function gcd(a: number, b: number) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }

  return a;
}

function elementOrderHistogram(factors: readonly number[] | undefined) {
  let orders = [1];

  for (const n of requiredFixture(factors)) {
    orders = orders.flatMap((order) =>
      Array.from({ length: n }, (_, i) => {
        const next = n / gcd(n, i);
        return (order * next) / gcd(order, next);
      }),
    );
  }

  const tally = new Map<number, number>();

  for (const order of orders) {
    tally.set(order, (tally.get(order) ?? 0) + 1);
  }

  return [...tally].sort(([a], [b]) => a - b);
}

export function verifySpinDescentCase(
  api: FixtureAPI,
  e: OracleFixtureMap['spin-descent.json']['cases'][number],
) {
  const input = api.rootdatum(e.family, e.dimension);
  const uc = api.unipotentClasses(input, e.characteristic);
  const counts = uc.rationalClassCounts(e.fieldSize);
  assert.deepEqual(uc.group.simpleroots, e.simpleRoots);
  assert.deepEqual(uc.group.simplecoroots, e.simpleCoroots);
  assert.deepEqual(uc.coset?.F, e.frobenius);
  assert.equal(counts.length, e.classes.length);
  assert(Object.isFrozen(counts));
  let centerContrasts = 0;
  let countContrasts = 0;

  for (let i = 0; i < e.classes.length; i++) {
    const c = uc.classes[i];
    const source = e.classes[i];
    assert.equal(c.name, source.name);
    assert.deepEqual(c.partition, source.partition);
    assert.equal(c.componentGroupOrder, source.geometricComponent.order);
    assert(Object.isFrozen(c.componentGroupCenterInvariantFactors));
    const cyclic =
      (e.family === 'spin' || e.family === 'spin-') &&
      (cyclicCenterSupports.get(e.dimension) ?? []).includes(c.name);

    if (cyclic) {
      centerContrasts++;
      assert.deepEqual(c.componentGroupCenterInvariantFactors, [4]);
      assert.deepEqual(source.geometricComponent.centerElementOrders, [
        [1, 1],
        [2, 3],
      ]);
    } else {
      assert.deepEqual(
        elementOrderHistogram(c.componentGroupCenterInvariantFactors),
        source.geometricComponent.centerElementOrders,
      );
    }

    if (cyclic && e.family === 'spin' && e.fieldSize === 3) {
      countContrasts++;

      if (e.dimension === 18 && c.name === '9531') {
        assert.equal(counts[i], 8);
        assert.equal(source.rationalClassCount, 10);
      } else {
        assert.equal(counts[i], 2);
        assert.equal(source.rationalClassCount, 4);
      }
    } else {
      assert.equal(
        counts[i],
        source.rationalClassCount,
        `${e.family}${e.dimension} q=${e.fieldSize} ${c.name}`,
      );
    }

    // Raw rational labels remain reference data; count agreement gives no label correspondence.
    assert.equal(source.rationalClassNames.length, source.rationalClassCount);
  }

  return { classes: e.classes.length, centerContrasts, countContrasts };
}
