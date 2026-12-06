import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { rootdatum, unipotentClasses } from '../src/index.js';
import { forkRevision, forkUrl } from './fixtures/verify.ts';
const fixture = readFixture('twisted-spin-classes.json', new URL('./fixtures/oracles/twisted-spin-classes.json', import.meta.url));
it('records the native Spin-minus contrast separately from normalized geometric descent', () => {
  expect(fixture.schema).toBe('chevie-twisted-spin-class-contrast-v1');
  expect(fixture.status).toBe('reference-only');
  expect(fixture.source).toMatchObject({ revision: forkRevision, url: forkUrl, license: 'MIT' });
  expect(fixture.cases.map((c) => [c.family, c.dimension, c.characteristic, c.fieldSize])).toEqual([
    ['spin-', 10, 3, 3],
    ['spin-', 10, 3, 9],
  ]);
  const [q3, q9] = fixture.cases;
  expect(q3.classes.map((c) => [c.partition, c.name, c.dimBu, c.dimension])).toEqual(
    q9.classes.map((c) => [c.partition, c.name, c.dimBu, c.dimension]),
  );
  expect(q3.classes).toHaveLength(16);
  expect([q3.springerSeries.length, q9.springerSeries.length]).toEqual([6, 2]);
  expect([q3.rationalClasses.length, q9.rationalClasses.length]).toEqual([34, 28]);
  expect(q3.springerSeries.map((s) => s.centralCharacter)).toEqual([
    [{ order: 1, exponent: 0 }],
    [{ order: 2, exponent: 1 }],
    [{ order: 4, exponent: 1 }],
    [{ order: 4, exponent: 3 }],
    [{ order: 4, exponent: 1 }],
    [{ order: 4, exponent: 3 }],
  ]);
  expect(q9.springerSeries.map((s) => s.centralCharacter)).toEqual(
    q3.springerSeries.slice(0, 2).map((s) => s.centralCharacter),
  );
  for (const c of fixture.cases) {
    const regular = c.classes.findIndex((x) => x.name === '91');
    expect(c.classes[regular].componentGroupOrder).toBe(c.fieldSize === 3 ? 4 : 2);
    expect(
      c.rationalClasses.filter((x) => x.geometricClass === regular).map((x) => x.componentLabel),
    ).toEqual(c.fieldSize === 3 ? ['11,11', '11,2', '2,11', '2,2'] : ['11', '2']);
  }
  const uc = unipotentClasses(rootdatum('spin-', 10), 3);
  expect(uc.classes).toHaveLength(16);
  expect(uc.classes.find((c) => c.name === '91')?.componentGroupInvariantFactors).toEqual([4]);
  expect([uc.springerSeriesAt(3).length, uc.springerSeriesAt(9).length]).toEqual([6, 2]);
  expect(uc.rationalClassesAt(3)).toHaveLength(34);
  expect(uc.rationalClassesAt(9)).toHaveLength(28);
});
