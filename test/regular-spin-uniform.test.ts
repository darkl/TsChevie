import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { q, rootdatum, CyclotomicHalfPolynomial: Polynomial, regularSpinExpression } = api;
const split = rootdatum('gpin', 8);
const one = [{ word: [], normalizerOrder: 1n, multiplicities: [1n] }];
const row = [1, 2, 1, 2, 3, 4];
const point = [0, 0, 1, 2, 2, 3];

it('contracts the full two-centre weight with every embedded split A1 position', () => {
  const mark = { kind: 'uniform', group: split, dualRoots: [], tori: one } as const;
  const mixed = regularSpinExpression({ ...mark, column: { roots: [2], unipotent: '2' } });
  const semi = regularSpinExpression({ ...mark, column: { roots: [2], unipotent: '11' } });
  // 2³·4! / 2 positions. Q_split^A1 is 1 at regular u and q+1 at 1.
  expect(mixed.terms).toHaveLength(96);
  expect(mixed.terms.map((t) => t.coefficient)).toEqual(
    Array.from({ length: 96 }, () => new Polynomial([1])),
  );
  expect(semi.terms.map((t) => t.coefficient)).toEqual(
    mixed.terms.map(() => Polynomial.of(q.add(1))),
  );
  expect(mixed.terms[0].theta.denominator).toEqual(q.sub(1));
  expect(mixed.terms[0].theta.numerator).toEqual(
    Array.from({ length: 6 }, (_, i) =>
      Array.from({ length: 6 }, (_, j) => api.LaurentPolynomial.of(Number(i === j))),
    ),
  );
  const x = mixed.polynomialValue({ fieldSize: 13, character: row, digits: point });
  const translate = [6, ...point.slice(1)];
  expect(mixed.polynomialValue({ fieldSize: 13, character: row, digits: translate })).toEqual(
    x.scale(-1),
  );
  expect(() =>
    mixed.specialize({ fieldSize: 13, character: [2, 2, 1, 2, 3, 4], digits: point }),
  ).toThrow(/faithful|nonsquare|kernel/);
  expect(() =>
    mixed.specialize({ fieldSize: 13, character: row, digits: [0, 0, 1, 2, 3, 4] }),
  ).toThrow(/root|centralizer/);
  expect(() => mixed.specialize({ fieldSize: 8, character: row, digits: point })).toThrow(/odd/);
});

it('agrees with rational torus intersections on mixed columns of both forms', () => {
  for (const group of [split, rootdatum('gpin-', 8)]) {
    const input = {
      kind: 'uniform',
      group,
      dualRoots: [],
      tori: one,
      column: { roots: [2], unipotent: '2' },
    } as const;
    const expression = regularSpinExpression(input);
    const W = group instanceof api.RootDatum ? group : group.W;
    const logarithm = expression.dual.point(13, row);
    const actual = api.faithfulSpinCharacter(group, 13, { logarithm, tori: one });
    const s = api.ss(W, expression.point.point(13, point));
    const classes = api.rationalSemisimpleClasses(group, s, 13);
    const expected = actual.connectedValue(classes, 0, '2');
    expect(expected.isZero).toBe(false);
    expect(expression.polynomialValue({ fieldSize: 13, character: row, digits: point })).toEqual(
      expected,
    );
    expect(expression.degree).toEqual(actual.degree);
  }
}, 30000);

it('uses the five split GL4 torus classes before selecting the multiplier or central lift', () => {
  const tori = [[], [1], [1, 3], [2, 1], [3, 2, 1]].map((word, i) => ({
    word,
    normalizerOrder: [24n, 4n, 8n, 3n, 4n][i],
    multiplicities: [1n],
  }));
  const label = {
    kind: 'uniform',
    group: split,
    dualRoots: [1, 2, 3],
    tori,
    column: { roots: [0, 1, 2, 3], unipotent: '11111111' },
  } as const;
  const expression = regularSpinExpression(label);
  expect(expression.degree.toString()).toBe('q^6 + q^5 + q^4 + 2q^3 + q^2 + q + 1');
  for (const fieldSize of [3, 5, 9]) {
    const character = [1, 1, 0, 0, 0, 0];
    const source = api.faithfulSpinCharacter(split, fieldSize, {
      logarithm: expression.dual.point(fieldSize, character),
    });
    const digits = [0, 0, 0, 0, 0, 0];
    expect(expression.polynomialValue({ fieldSize, character, digits })).toEqual(
      api.regularSpinValue({ kind: 'uniform', row: source, column: 0 }),
    );
  }
  expect(() => regularSpinExpression({ ...label, tori: tori.slice(1) })).toThrow(/mass/);
  // At the lifting identity t² still has the volume parity. The
  // uniform central character is read from the first integral weight.
  const stable = api.stableHalfSpinExpression(expression, { volume: 0, quotient: 0, rootSign: -1 });
  const options = { fieldSize: 5, character: [1, 1, 0, 0, 0, 0], digits: [0, 0, 0, 0, 0, 0] };
  const identity = expression.polynomialValue(options);
  expect(stable.polynomialValues(options, { digits: [0, 1], weight: [1, 2] })).toEqual([
    identity,
    identity,
  ]);
  expect(() => stable.polynomialValues(options, { digits: [0, 1], weight: [1, 0] })).toThrow(
    /weight/,
  );
  const projection = tori.map((t, i) => ({ ...t, multiplicities: [BigInt(Number(i === 0))] }));
  expect(() => regularSpinExpression({ ...label, tori: projection })).toThrow(/individual/);
  expect(() =>
    regularSpinExpression({ ...label, column: { roots: [0, 1, 2, 3], unipotent: 'absent' } }),
  ).toThrow(/label/);
});
