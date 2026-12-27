import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as P,
  Rational,
  splitG2Catalog,
  type G2CharacterExpression,
} from '../src/index.js';
import {
  g2FamilyLabels,
  g2FourierColumns,
  g2FourierNumerators,
} from './fixtures/G2FourierColumns.ts';
import { g2Branches } from './fixtures/G2Literature.ts';

const zero = new P([]);
function coefficient(expression: G2CharacterExpression) {
  const { terms } = expression;
  if (terms.length === 0) {
    return zero;
  }
  if (terms.length !== 1 || terms[0].theta.numerator.some((row) => row.some((x) => !x.isZero))) {
    throw new Error('Unipotent rows must have a single constant phase');
  }
  return terms[0].coefficient;
}

function transform(column: readonly P[]) {
  return g2FourierNumerators.map((row) =>
    row.reduce((sum, n, i) => sum.add(column[i].scale(new Rational(n, 6))), zero),
  );
}
const exact = (p: P) => p.toCanonical(3);

// 234 generic class types, 936 nonprincipal entries. Transform actual
// and projected character values independently to check the support,
// including the nontrivial marks on the bad-prime unipotent classes.
for (const [suffix, field] of g2Branches) {
  it('recovers all eight Fourier columns in G2.' + suffix, () => {
    const g = splitG2Catalog(field);
    const columns = g2FourierColumns(field);
    const rows = g2FamilyLabels.map((label) => g.characterFamily('G2', label));
    expect(Object.keys(columns).length).toBe(g.classes.length);

    for (const c of g.classes) {
      const key = c.series + '/' + c.label;
      const expected = columns[key];
      const full = transform(rows.map((r) => coefficient(r.expression(c))));
      const principal = transform(rows.map((r) => coefficient(r.uniformExpression(c))));
      expect(full.map(exact), key).toEqual(expected.map(exact));
      expect(principal.map(exact), key).toEqual(
        [...expected.slice(0, 4), zero, zero, zero, zero].map(exact),
      );
    }
  });
  it('returns individual ordinary values on every family in G2.' + suffix, () => {
    const g = splitG2Catalog(field);
    for (const row of g.characters) {
      for (const c of g.classes) {
        const value = row.expression(c);
        expect(value.kind, row.label + ' on ' + c.label).toEqual('irreducible');
        expect(value.characterDomain).toBe(row.domain);
        expect(value.column).toBe(c);
      }
    }
  });
}
