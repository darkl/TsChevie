import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { sum, scale, product } from './fixtures/affine-traces.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import type { CanonicalTerm } from './fixtures/canonical.ts';
import { verifyEllipticComparison } from './fixtures/verify-elliptic-comparison.ts';

const fraction = (text: string) => {
  const [n, d = '1'] = text.split('/');
  return new a.Rational(BigInt(n), BigInt(d));
};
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
  for (const family of ['pso-', 'spin-'] as const) {
    const input = a.rootdatum(family, 18),
      uc = a.unipotentClasses(input, 2),
      other = a.unipotentValues(uc);
    expect(other.uc).toBe(uc);
    expect(other.classes).toEqual(values.classes);
    expect(other.scalar).toEqual(values.scalar);
  }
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
  const source = readFixture(
    'twisted-d-reduction.json',
    new URL('./fixtures/oracles/twisted-d-reduction.json', import.meta.url),
  ).cases[0];
  const traces = new Set<string>();
  const actual = ht.rowParameters.map((p) => {
    if (p.family !== 'B') throw new Error('Expected B character labels');
    const symbol = a.ClassicalSymbol.fromBipartition(p.bipartition, 2);
    const i = values.rowSymbols?.findIndex((s) => s.equals(symbol)) ?? -1;
    expect(i).toBeGreaterThanOrEqual(0);
    return i;
  });
  const sparse = source.nonuniformDecomposition.map((row) =>
    row.flatMap((x, i) => (x === '0' ? [] : [[i, x] as const])),
  );
  const columnCache = new Map<number, CanonicalTerm[][]>();
  const weightCache = new Map<number, CanonicalTerm[][]>();
  const seen = new Set<number>();
  const correction = (column: number) => {
    let x = columnCache.get(column);
    if (!x) {
      x = sparse.map((row) =>
        sum(row.map(([i, c]) => scale(canonicalHalfPolynomial(values.scalar[i][column]), c))),
      );
      columnCache.set(column, x);
    }
    return x;
  };
  const weights = (h: number) => {
    let x = weightCache.get(h);
    if (!x) {
      const H = ht.values.map((row) =>
        canonicalHalfPolynomial(
          row[h].terms.map((t) => [2 * (t.powers[0]?.[1] ?? 0), t.coefficient.toString(), '0']),
        ),
      );
      x = sparse.map((row) =>
        sum(
          actual.flatMap((i, j) => {
            const c = row.find(([at]) => at === i)?.[1];
            return c ? [scale(H[j], c)] : [];
          }),
        ),
      );
      weightCache.set(h, x);
    }
    return x;
  };
  function traceAt(h: number, column: number) {
    return sum(
      actual.map((i, j) =>
        product(
          canonicalHalfPolynomial(
            ht.values[j][h].terms.map((t) => [
              2 * (t.powers[0]?.[1] ?? 0),
              t.coefficient.toString(),
              '0',
            ]),
          ),
          canonicalHalfPolynomial(values.scalar[i][column]),
        ),
      ),
    );
  }
  for (const frame of Object.values(elliptic.frames)) {
    const got = traceAt(frame.heckeClass, frame.column);
    for (const [k, x] of correction(frame.column).entries()) {
      expect(product(weights(frame.heckeClass)[k], x)).toEqual(frame.coefficients[k]);
      if (frame.coefficients[k].length) seen.add(k);
    }
    const expected = new Map<number, a.Rational>();
    for (const p of [frame.base, ...frame.coefficients])
      for (const [k, n, b] of p) {
        expect(b).toBe('0');
        expected.set(k, (expected.get(k) ?? new a.Rational(0)).add(fraction(n)));
      }
    expect(got).toEqual(
      [...expected.entries()]
        .filter(([, c]) => !c.equals(0))
        .sort((a, b) => a[0] - b[0])
        .map(([k, c]) => [k, c.toString(), '0']),
    );
    traces.add(frame.heckeClass + ':' + frame.column);
  }
  expect(traces.size).toBe(Object.keys(elliptic.frames).length);
  expect(seen.size).toBe(36);
  const anchor = elliptic.regularAnchor;
  expect(traceAt(anchor.heckeClass, anchor.positiveColumn)).toEqual(anchor.positive);
  expect(traceAt(anchor.heckeClass, anchor.negativeColumn)).toEqual(anchor.negative);
  // B_-1(0129|) = (18|) - (019|1) + (012|8).
  // None is the trivial rank-nine symbol (09|), so on regular
  // unipotence the uniform contribution is zero.
  const trivial = a.unipotentCharacters(G).characters.find((c) => c.degree.equals(1))!;
  expect(trivial.parameter.kind === 'symbol' && trivial.parameter.symbol.toJSON()).toEqual([
    [0, 9],
    [],
  ]);
  const mixed = a.rootdatum('so', 20);
  const selected = a.unipotentCharacters(mixed).characters.findIndex((c) => c.name === 'D4:6.');
  const C = a.evenOrthogonalClassTypes(mixed, { characteristic: 2, scope: 'all' });
  for (const [j, unipotentLabel] of ['[16]2(11)', '[16]2(2)'].entries()) {
    const { parameter } = C.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 9, form: 'nonsplit', unipotentLabel },
    });
    const f = a.orthogonalCharacterExpression(
      mixed,
      {
        characteristic: 2,
        factors: [],
        residual: { rank: 10, characterIndex: selected },
      },
      parameter,
    );
    expect(f.terms).toEqual([
      {
        coefficient: new a.RationalLaurentPolynomial(a.q.pow(2).mul(j ? 1 : -1), 2),
        theta: { kind: 'theta', argument: [] },
      },
    ]);
  }
}, 240000);
