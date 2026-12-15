import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { twistedDCharacterData } from '../src/unipotent/type-d/TwistedDCharacters.js';
import { twistedDSymbols } from '../src/unipotent/type-d/TwistedDSymbols.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import {
  twistedDGroup,
  verifyTwistedDCase,
  verifyTwistedDInventory,
  verifyTwistedDLiterature,
} from './fixtures/verify-twisted-d-values.ts';

const fixture = readFixture(
  'twisted-d-values.json',
  new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
);

it('pins full labeled twisted-D tables and separate characteristic-two API results', () => {
  verifyTwistedDInventory(fixture);
}, 120000);

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    if (kind === 'unipotent' && entry.characteristic === 2) {
      it(`${entry.family}${entry.dimension} distinguishes the Julia diagnostic from independently verified support`, () => {
        const coset = twistedDGroup(api, entry);
        expect(entry.unipotentErrors).toEqual(
          Array<string>(2).fill('unipotent values for 2D require odd characteristic'),
        );

        if (entry.rank < 16) {
          expect(api.unipotentValues(api.unipotentClasses(coset, 2)).rowNames).toEqual(
            entry.unipotentRowNames,
          );
        } else {
          expect(() => api.unipotentValues(api.unipotentClasses(coset, 2))).toThrow(
            /normalized cuspidal source of rank 16/,
          );
          expect(() => api.unipotentValues(coset, 4)).toThrow(
            /normalized cuspidal source of rank 16/,
          );
        }
      });
    } else {
      it(`${entry.family}${entry.dimension} p=${entry.characteristic} ${kind}: exact full tables in both column conventions`, () => {
        verifyTwistedDCase(api, entry, kind);
      }, 120000);
    }
  }
}

for (const entry of fixture.symbolCases) {
  it(`matches exact preferred extensions and actual/almost Fourier bases in rank ${entry.rank}`, () => {
    const weyl = twistedDCharacterData(entry.rank);
    const symbols = twistedDSymbols(entry.rank);
    expect(weyl.classParameters).toEqual(entry.weylClassParameters);
    expect(weyl.characterParameters).toEqual(entry.weylCharacterParameters);
    expect(weyl.characters.map((row) => row.map(String))).toEqual(entry.weylCharacters);
    expect(weyl.classSizes.map(String)).toEqual(entry.weylClassSizes);
    expect(symbols.symbols.map((s) => s.toJSON())).toEqual(entry.symbols);
    expect(symbols.almostSymbols).toEqual(entry.almostSymbols);
    expect(symbols.almostSeries).toEqual(entry.almostSeries);
    expect(symbols.fourier.map((row) => row.map(String))).toEqual(entry.fourier);
    expect(weyl.classSizes.reduce((a, b) => a + b, 0n)).toBe(weyl.order);
  });
}

// Shoji II, Theorem 4.3 and Corollary 4.4 fix the preferred-extension
// normalization. The identity Green value is the number of rational Borel
// subgroups: |G^F|_(p') / ((q-1)^(rank-1)*(q+1)).
for (const rank of [4, 5, 6]) {
  for (const q of [2n, 4n, 7n, 11n]) {
    it(`checks independent twisted flag and unipotent counts at rank ${rank}, q=${q}`, () => {
      const table = api.greenTable(api.rootdatum('pso-', 2 * rank), q);
      let flags = q ** BigInt(rank) + 1n;

      for (let i = 2; i < rank; i++) {
        flags *= (q ** BigInt(2 * i) - 1n) / (q - 1n);
      }

      expect(table.scalar[0][0]).toBe(flags);
      expect(table.cardClass.reduce((sum, n) => sum + n, 0n)).toBe(
        q ** BigInt(2 * rank * (rank - 1)),
      );
    });
  }
}

it('retains the normalized characteristic-two D4 cuspidal Green block', () => {
  const table = api.greenTable(api.unipotentClasses(api.rootdatum('pso-', 8), 2));
  const row = table.rowNames.indexOf('B0:|');
  const columns = ['62(11)', '62(2)'].map((name) => table.columnNames.indexOf(name));
  expect(columns.map((j) => canonicalHalfPolynomial(table.scalar[row][j]))).toEqual([
    [[4, '1', '0']],
    [[4, '-1', '0']],
  ]);
});

it('requires an integral half-spin action and retains the full regular Spin component', () => {
  expect(() => api.spets(api.rootdatum('halfspin', 8), [1, 0, 2, 3])).toThrow(/integer/);

  for (const q of [3, 9]) {
    const group = api.rootdatum('spin-', 10);
    const classes = api.unipotentClasses(group, 3);
    const regular = classes.classes.findIndex((c) => c.dimBu === 0);
    const values = api.unipotentValues(classes, q);
    expect(classes.classes[regular].componentGroupInvariantFactors).toEqual([4]);
    expect(values.classes.filter(([c]) => c === regular)).toHaveLength(
      classes.rationalClassCounts(q)[regular],
    );
  }
});

it('checks independent characteristic-two D4/D5 nonuniform functions from the literature', () => {
  verifyTwistedDLiterature(api);
});
