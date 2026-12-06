import { expect, it } from 'vitest';
import {
  isFixture,
  oracleHeaders,
  oracleRecords,
  parseOracleItem,
  readFixture,
} from './fixtures/FixtureIO.ts';

it('keeps stream headers distinct from component and value records', () => {
  const fixture = readFixture(
    'half-spin-values.json',
    new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
  );
  const header = { revision: fixture.source.revision, schema: fixture.schema };
  const stream = [
    'SOURCE ' + JSON.stringify(header),
    'COMPONENT ' + JSON.stringify(fixture.componentCases[0]),
    'VALUES ' + JSON.stringify(fixture.cases[0]),
  ].join('\n');
  expect(oracleHeaders('half-spin-values.json', stream, 'SOURCE ')).toEqual([header]);
  expect(oracleRecords('half-spin-values.json', 'componentCases', stream, 'COMPONENT ')).toEqual([
    fixture.componentCases[0],
  ]);
  expect(oracleRecords('half-spin-values.json', 'cases', stream, 'VALUES ')).toEqual([
    fixture.cases[0],
  ]);
  expect(() => oracleRecords('half-spin-values.json', 'cases', stream, 'SOURCE ')).toThrow(
    /record/,
  );
});

it('normalizes declared stream defaults before checking the complete exact record', () => {
  const fixture = readFixture(
    'half-spin-values.json',
    new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
  );
  const { cyclotomicOrder, cyclotomicModulus, ...raw } = fixture.cases[0];
  const decoded = parseOracleItem('half-spin-values.json', 'cases', JSON.stringify(raw), {
    defaults: { cyclotomicOrder, cyclotomicModulus },
  });
  expect(decoded).toEqual(fixture.cases[0]);
  expect(raw).not.toHaveProperty('cyclotomicOrder');
  expect(() => parseOracleItem('half-spin-values.json', 'cases', JSON.stringify(raw))).toThrow(
    /record/,
  );
});

it('removes explicit null transport metadata without changing exact ICC coefficients', () => {
  const fixture = readFixture(
    'icc-d.json',
    new URL('./fixtures/oracles/icc-d.json', import.meta.url),
  );
  const entry = fixture.cases[0];
  const decoded = parseOracleItem(
    'icc-d.json',
    'cases',
    JSON.stringify({ ...entry, rootTransport: null }),
    {
      omitNull: ['rootTransport'],
    },
  );
  expect(decoded).toEqual(entry);
});

it('checks coefficient coordinate types and index tuple shapes before exposing typed data', () => {
  const fixture = readFixture(
    'rank-one-values.json',
    new URL('./fixtures/oracles/rank-one-values.json', import.meta.url),
  );
  expect(isFixture('rank-one-values.json', fixture)).toBe(true);
  const altered = structuredClone(fixture);
  const cell = altered.cases[0].green[0][0];
  expect(cell.length).toBeGreaterThan(0);
  const malformed = { ...altered, cases: [{ ...altered.cases[0], green: [[[[0, {}, '0']]]] }] };
  expect(isFixture('rank-one-values.json', malformed)).toBe(false);
  expect(
    isFixture('rank-one-values.json', {
      ...altered,
      cases: [{ ...altered.cases[0], rationalClasses: [[0]] }],
    }),
  ).toBe(false);
});
