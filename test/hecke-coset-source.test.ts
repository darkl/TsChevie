import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { heckeCosetE6Source } from './fixtures/HeckeCosetSource.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { verifyHeckeBInventory } from './fixtures/verify-hecke-type-b-characters.ts';
import { oraclePolynomial } from './fixtures/HeckeSourceReference.ts';
import { checkHeckeCosetRelations } from './fixtures/HeckeCosetRelations.ts';

const P = api.MultivariateLaurentPolynomial,
  v = P.variable('v');
it('compares all preferred 2E6 entries with the independently stored pinned literal table', async () => {
  const fixture = heckeCosetE6Source();
  expect(fixture.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  expect(fixture.source.sourceFiles.every((s) => /^[0-9a-f]{64}$/.test(s.sha256))).toBe(true);
  const W = new api.Coxeter('E', 6),
    w0 = api.longestperm(W),
    F = api.spets(
      W.datum,
      w0.slice(0, 6).map((r) => r - W.N),
    );
  const H = new api.HeckeAlgebra(W, v.pow(2)),
    T = await api.heckeCosetTable(H, F, { rootParameter: v });
  const negative = await api.heckeCosetTable(H, F, { rootParameter: v.neg() });
  expect([...T.columns()].map((c) => c.word)).toEqual(fixture.classWords);
  expect([...T.columns()].map((c) => c.label)).toEqual(fixture.columnLabels);
  for (const row of T.rows()) {
    const i = Number(row.index),
      p = row.parameter;
    if (p.family !== '2E6' || p.parameter.family !== 'E6' || p.parameter.kind !== 'character') {
      throw Error('2E6');
    }
    expect([p.parameter.degree, p.parameter.bInvariant]).toEqual(fixture.rowParameters[i]);
    expect(T.extension(i).normalizations[0].preferredSign).toBe(
      fixture.aValues[i] % 2 === 0 ? 1 : -1,
    );
    for (const column of T.columns()) {
      const polynomial = fixture.normalized[i][Number(column.index)];
      let expected = P.of(0),
        other = P.of(0);
      for (const [k, c] of polynomial.coefficients.entries()) {
        expected = expected.add(v.pow(k + polynomial.valuation).mul(BigInt(c)));
        other = other.add(
          v
            .neg()
            .pow(k + polynomial.valuation)
            .mul(BigInt(c)),
        );
      }
      expect(T.value(i, column.index).equals(expected)).toBe(true);
      if (Number(column.index) === 7) {
        expect(negative.value(i, column.index).equals(other)).toBe(true);
      }
    }
  }
  for (const i of [3, 10]) {
    const E = T.extension(i),
      M = await E.model();
    if (i === 3) {
      checkHeckeCosetRelations(M, T.ordinary.characters.diagram, 2);
    }
    for (const j of [1, 7, 16]) {
      expect(M.traceCoset(T.column(j).word).equals(T.value(i, j))).toBe(true);
    }
  }
}, 30000);

it('restricts the existing independent Julia B4 oracle at the exact special parameter Q=1', async () => {
  const fixture = readFixture(
    'hecke-type-b-characters.json',
    new URL('./fixtures/oracles/hecke-type-b-characters.json', import.meta.url),
  );
  verifyHeckeBInventory(fixture);
  const reference = requiredFixture(fixture.cases.find((c) => c.name === 'B4-unequal'));
  const W = new api.Coxeter('D', 4),
    T = await api.heckeCosetTable(new api.HeckeAlgebra(W), api.spets(W.datum, [1, 0, 2, 3]));
  for (const row of T.rows()) {
    if (row.parameter.family !== '2D') {
      throw Error('2D');
    }
    const i = reference.rowBipartitions.findIndex(
      (p) =>
        JSON.stringify(p) ===
        JSON.stringify(row.parameter.family === '2D' && row.parameter.bipartition),
    );
    expect(i).toBeGreaterThanOrEqual(0);
    for (const column of T.columns()) {
      if (column.parameter.family !== '2D') {
        throw Error('2D');
      }
      const j = reference.columnBipartitions.findIndex(
        (p) =>
          JSON.stringify(p) ===
          JSON.stringify(column.parameter.family === '2D' && column.parameter.bipartition),
      );
      expect(j).toBeGreaterThanOrEqual(0);
      const raw = oraclePolynomial(api, reference.variables, reference.values[i][j]);
      // Q is the special-node parameter; q remains an exact indeterminate.
      const expected = new P(
        raw.terms.map((t) => ({
          coefficient: t.coefficient,
          powers: t.powers.filter(([name]) => name !== 'Q'),
        })),
      );
      expect(T.value(row.index, column.index).equals(expected)).toBe(true);
    }
  }
});

it('uses standard-lift traces rather than ordinary group-class invariance', async () => {
  const W = new api.Coxeter('B', 2),
    u = P.variable('u'),
    q = P.variable('q');
  const H = new api.HeckeAlgebra(W, [
      [u, -1],
      [q, -1],
    ]),
    T = await api.heckeCosetTable(H, api.spets(W.datum));
  const row = T.rowIndex({ family: 'split', parameter: { family: 'B', bipartition: [[1], [1]] } });
  expect(T.ordinary.classOf([0, 1, 0])).toBe(T.ordinary.classOf([1]));
  expect(T.trace(row, [1]).equals(q.sub(1))).toBe(true);
  expect(T.trace(row, [0, 1, 0]).equals(u.mul(q.sub(1)))).toBe(true);
  const bounded = await api.heckeCosetTable(H, T.coset, { maxTraceStates: 0 });
  expect(bounded.trace(row, [1]).equals(q.sub(1))).toBe(true);
  expect(() => bounded.trace(row, [0, 1, 0])).toThrow(/maxTraceStates/);
});
