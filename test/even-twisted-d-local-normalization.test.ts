import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyEllipticComparison } from './fixtures/verify-elliptic-comparison.ts';
import { canonicalHalfPolynomial } from './fixtures/canonical.ts';

const elliptic = readFixture(
  'twisted-d-elliptic.json',
  new URL('./fixtures/oracles/twisted-d-elliptic.json', import.meta.url),
).cases[0];

it('normalizes all thirty-six D9 coordinates and exposes the local unipotent input', () => {
  expect(verifyEllipticComparison(elliptic).normalization).toEqual(Array<number>(36).fill(1));
  const G = a.rootdatum('so-', 18);
  const classes = a.unipotentClasses(G, 2);
  const values = a.unipotentValues(classes);
  expect(values.rowSymbols?.map((s) => s.toJSON())).toEqual(
    a
      .unipotentCharacters(G)
      .characters.map((c) => (c.parameter.kind === 'symbol' ? c.parameter.symbol.toJSON() : [])),
  );
  expect(values.classes).toEqual(elliptic.rationalClasses);
  expect(values.scalar).toHaveLength(186);
  const ht = a.heckeCharacterTable(
    new a.HeckeAlgebra(
      new a.Coxeter('B', 8),
      Array.from(
        { length: 8 },
        (_, i) => [a.MultivariateLaurentPolynomial.variable('q').pow(i === 0 ? 2 : 1), -1] as const,
      ),
    ),
  );
  expect(ht.classWords).toEqual(elliptic.heckeWords);
  const traces = new Map<string, ReturnType<typeof canonicalHalfPolynomial>>();
  const actual = ht.rowParameters.map((p) => {
    if (p.family !== 'B') throw new Error('Expected B character labels');
    const symbol = a.ClassicalSymbol.fromBipartition(p.bipartition, 2);
    const i = values.rowSymbols?.findIndex((s) => s.equals(symbol)) ?? -1;
    expect(i).toBeGreaterThanOrEqual(0);
    return i;
  });
  for (const frame of Object.values(elliptic.frames)) {
    const sum = new Map<number, a.Rational>();
    for (const [h, i] of actual.entries()) {
      const trace = ht.values[h][frame.heckeClass];
      const value = values.scalar[i][frame.column];
      for (const t of trace.terms) {
        expect(t.powers.every(([name]) => name === 'q')).toBe(true);
        const offset = t.powers[0]?.[1] ?? 0;
        for (let k = value.valuation; k <= value.degree; k++) {
          const term = t.coefficient.mul(a.Rational.of(value.coefficient(k)));
          sum.set(k + offset, (sum.get(k + offset) ?? new a.Rational(0)).add(term));
        }
      }
    }
    const got = [...sum.entries()]
      .filter(([, c]) => !c.equals(0))
      .sort((a, b) => a[0] - b[0])
      .map(([k, c]) => [2 * k, c.toString(), '0']);
    const expected = new Map<number, a.Rational>();
    for (const p of [frame.base, ...frame.coefficients])
      for (const [k, n, b] of p) {
        expect(b).toBe('0');
        expected.set(k, (expected.get(k) ?? new a.Rational(0)).add(a.Rational.of(n)));
      }
    expect(got).toEqual(
      [...expected.entries()]
        .filter(([, c]) => !c.equals(0))
        .sort((a, b) => a[0] - b[0])
        .map(([k, c]) => [k, c.toString(), '0']),
    );
    traces.set(
      frame.heckeClass + ':' + frame.column,
      canonicalHalfPolynomial(values.scalar[0][frame.column]),
    );
  }
  expect(traces.size).toBe(Object.keys(elliptic.frames).length);
}, 120000);
