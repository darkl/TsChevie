import { expect, it, vi } from 'vitest';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyFactorCycleLeviCase,
  verifyFactorCycleLeviInventory,
} from './fixtures/verify-factor-cycle-levi.ts';

const fixture = readFixture(
  'factor-cycle-levi.json',
  new URL('./fixtures/oracles/factor-cycle-levi.json', import.meta.url),
);

it('pins whole rational groups and return-provider controls for exact cyclic Levi maps', () => {
  verifyFactorCycleLeviInventory(fixture);
});

for (const c of fixture.cases) {
  for (const direction of ['induction', 'restriction'] as const) {
    it(`${c.name}: exact ${direction}, labels, q-powers and full embedded Frobenius`, () => {
      verifyFactorCycleLeviCase(api, c, direction);
    });
  }
}

it('records the SL2(9), SL3(4) and SU3(4) Borel flag controls independently', () => {
  for (const [name, expected] of [
    ['sl2-pair-borel', '10'],
    ['sl3-pair-borel', '105'],
    ['sl3-return-flip-borel', '65'],
  ]) {
    expect(fixture.cases.find((c) => c.name === name)?.degreeIndexAtField).toBe(expected);
  }
});

it('retains an independent anisotropic central torus beside a cyclic A2 orbit', () => {
  const c = fixture.cases.find((entry) => entry.name === 'sl3-return-flip-rational-line');
  if (c === undefined) {
    throw new Error('Missing exact return-flip control');
  }
  const group = new api.RootDatum(
    c.simpleRoots.map((r) => [...r, 0]),
    c.simpleCoroots.map((r) => [...r, 0]),
    { rank: c.rank + 1 },
  );
  const F = [...c.F.map((r) => [...r, 0]), [...Array<number>(c.rank).fill(0), -1]];
  const input = new api.RootDatumCoset(group, F);
  const original = new api.RootDatumCoset(
    new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank }),
    c.F,
  );
  const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  const reference = api.lusztigInduction(original, c.leviSimpleRoots, c.twistWord);
  expect(table.scalar).toEqual(reference.scalar);
  expect(table.targetCharacters.map((r) => r.degree.toJSON())).toEqual(
    reference.targetCharacters.map((r) => r.degree.toJSON()),
  );
  expect(table.group).toBe(group);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(c.rank + 1);
  expect(table.leviCoset.F.at(-1)).toEqual(F.at(-1));
});

it('rejects a Levi selecting only one member of a nontrivial factor orbit', () => {
  const c = fixture.cases.find((entry) => entry.name === 'sl3-pair-borel');
  if (c === undefined) {
    throw new Error('Missing factor-orbit control');
  }
  const input = new api.RootDatumCoset(
    new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank }),
    c.F,
  );
  expect(() => api.harishChandraInduction(input, [0])).toThrow(/Frobenius.*roots/);
  expect(() => api.lusztigInduction(input, [0])).toThrow(/Frobenius.*roots/);
});

it('reduces character-only maps without weakening the factor-preserving value-table boundary', () => {
  const c = fixture.cases.find((entry) => entry.name === 'sl3-return-flip-borel');
  if (c === undefined) {
    throw new Error('Missing graph-return control');
  }
  const input = new api.RootDatumCoset(
    new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank }),
    c.F,
  );
  const blocked = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green construction blocked');
  });
  try {
    expect(api.harishChandraInduction(input).scalar).toEqual([[1n, 0n, 1n]]);
    expect(api.lusztigInduction(input, [], [0]).scalar).toEqual([[-1n, -1n, 1n]]);
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
  expect(() => api.greenTable(input)).toThrow(/factor-preserving Frobenius/);
});
