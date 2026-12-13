import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';

const mark = { fieldSize: 3, eigenvalues: { mu: new a.Rational(1, 2), rho: new a.Rational(1, 4) } };

function exchanged(rank: number, label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    multiplier: a.symbolicElement('mu', { fieldDegree: 1 }),
    selfDualBlocks: [
      {
        rank,
        element: a.symbolicElement('rho', { fieldDegree: 2 }),
        unipotentClass: { characteristic: 0, label },
      },
    ],
  };
}

function projective(rank: number, label: string) {
  const catalog = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4 * rank), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank, unipotentLabel: label }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  expect(info.classExists(3)).toBe(true);
  return a.unipotentCharacterValues(catalog.group, info.parameter);
}

// GAP3 U4(2).2, ordinary rows 8,13,25,1,9,5. The two mixed classes
// square to columns 6 and 5 (split and nonsplit multiplicity forms).
it('matches PGSp4(3) columns 16, 21 and 20, with one value per exchanged label', () => {
  const controls = [
    ['11', [-5n, 4n, -9n, 1n, 5n, -4n], a.q.mul(0)],
    ['2(11)', [-2n, 1n, 0n, 1n, -1n, 2n], a.q],
    ['2(2)', [1n, -2n, 0n, 1n, 2n, -1n], a.q.neg()],
  ] as const;
  for (const [label, expected, cusp] of controls) {
    const cover = a.unipotentCharacterValues(a.rootdatum('csp', 4), exchanged(1, label));
    const image = projective(1, label);
    expect(image.scalar.map(canonicalPolynomial)).toEqual(cover.scalar.map(canonicalPolynomial));
    expect(image.characters.map((c) => c.name)).toEqual(['11.', '1.1', '.11', '2.', '.2', 'B2']);
    expect(canonicalPolynomial(image.almost[5])).toEqual(canonicalPolynomial(cusp));
    expect(image.specialize(mark).scalar).toEqual(expected);
    expect(cover.specialize(mark).scalar).toEqual(expected);
    expect(
      image.specialize({
        fieldSize: 3,
        eigenvalues: { ...mark.eigenvalues, rho: new a.Rational(3, 4) },
      }).scalar,
    ).toEqual(expected);
    expect(() => cover.specialize({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } })).toThrow();
  }
  const first = projective(1, '2(11)');
  const second = projective(1, '2(2)');
  expect(first.uniform.map(canonicalPolynomial)).toEqual(second.uniform.map(canonicalPolynomial));
  expect(first.scalar.map(canonicalPolynomial)).not.toEqual(second.scalar.map(canonicalPolynomial));
});

function inQ(value: a.ValuePolynomial) {
  return new a.MultivariateLaurentPolynomial(
    value.coefficients.map((coefficient, i) => ({
      powers: [['q', i + value.valuation] as const],
      coefficient,
    })),
  );
}

it('checks both defect-five Hecke coefficients in the cuspidal Fourier column', () => {
  const table = a.heckeCharacterTable(new a.HeckeAlgebra(new a.Coxeter('B', 6)));
  const positive = ['221.1', '21.21', '111.3', '1.32'];
  const negative = ['211.2', '22.11', '222.', '2.22', '11.31', '.33'];
  for (const [name, expected] of [
    ['.42', a.q.pow(5)],
    ['.33', a.q.pow(6).mul(-2)],
  ] as const) {
    const column = table.columnLabels.indexOf(name);
    let total = a.MultivariateLaurentPolynomial.of(0);
    for (const row of [...positive, ...negative]) {
      const value = table.value(table.rowLabels.indexOf(row), column);
      total = total.add(value.mul(positive.includes(row) ? 1 : -1));
    }
    expect(total).toEqual(inQ(expected.mul(4)));
  }
});

// Shoji §6.5, T_s has roots (q,-1). Independently count flags over F3
// in relative positions (-4,-2) and (-3,-3) for i times a (4,2) unipotent
// on F9^6. The two signs refer to the size-2 and size-4 blocks, in order.
it('recovers signed rank-six bitraces from ordinary rows on all return labels', () => {
  const table = a.heckeCharacterTable(new a.HeckeAlgebra(new a.Coxeter('B', 6)));
  const controls = [
    ['42(11,11)', 1, 1, 236196n, 472392n],
    ['42(11,2)', 1, -1, 0n, 0n],
    ['42(2,11)', -1, 1, 0n, 0n],
    ['42(2,2)', -1, -1, 0n, 1889568n],
  ] as const;
  for (const [label, x, y, count42, count33] of controls) {
    const values = projective(3, label);
    expect(values.characters.slice(0, table.rowLabels.length).map((c) => c.name)).toEqual(
      table.rowLabels,
    );
    const cusp = values.characters.findIndex((c) => c.name === 'B6');
    expect(canonicalPolynomial(values.almost[cusp])).toEqual(
      canonicalPolynomial(a.q.pow(5).mul(x)),
    );
    const regular = a.q.pow(10).mul(1 + x * y);
    const trace42 = regular.add(a.q.pow(10).mul(x + y));
    const trace33 = regular.mul(a.q.pow(2).add(1)).sub(a.q.pow(11).mul(2 * (x + y)));
    const specialized = values.specialize(mark).scalar;
    for (const [name, expected, count] of [
      ['.42', trace42, count42],
      ['.33', trace33, count33],
    ] as const) {
      const column = table.columnLabels.indexOf(name);
      let total = a.MultivariateLaurentPolynomial.of(0);
      let actual = 0n;
      for (const i of table.rowLabels.keys()) {
        const value = table.value(i, column);
        total = total.add(value.mul(inQ(values.scalar[i])));
        actual += value.evaluate({ q: 3 }).toBigInt() * specialized[i];
      }
      expect(total).toEqual(inQ(expected));
      expect(actual).toBe(count);
    }
  }
});

// In the relative B1 induction the preferred pair exchanges its two
// alphabets for defect three. A unitary singleton changes just the first sign.
it('retains the exchanged factor when removing a linear or unitary primary', () => {
  const group = a.rootdatum('csp', 6);
  const mu = a.symbolicElement('mu', { fieldDegree: 1 });
  for (const sign of [1, -1] as const) {
    const element =
      sign === 1
        ? a.symbolicElement('z', { fieldDegree: 1 })
        : a.symbolicElement('z', { fieldDegree: 2, norm: mu });
    for (const [label, phase] of [
      ['2(11)', 1],
      ['2(2)', -1],
    ] as const) {
      const values = a.unipotentCharacterValues(group, {
        ...exchanged(1, label),
        cycles: [{ length: 1, multiplicity: 1, sign, element }],
      });
      expect(values.selfDualUnipotentOrbit?.representatives).toEqual([[label]]);
      for (const [name, value] of [
        ['B2:2', sign * phase],
        ['B2:11', phase],
      ] as const) {
        const row = values.characters.findIndex((c) => c.name === name);
        expect(canonicalPolynomial(values.almost[row])).toEqual([[1, String(value), '0']]);
      }
      const z = sign === 1 ? 0 : new a.Rational(1, 8);
      expect(
        values.specialize({ fieldSize: 3, eigenvalues: { ...mark.eigenvalues, z } }).scalar,
      ).toHaveLength(12);
    }
  }
});

it('has the signed Steinberg degree of a single return group at identity unipotence', () => {
  for (const rank of [1, 2, 3]) {
    const values = projective(rank, '1'.repeat(2 * rank));
    const steinberg = values.characters.findIndex((c) => c.degree.equals(a.q.pow((2 * rank) ** 2)));
    expect(canonicalPolynomial(values.scalar[steinberg])).toEqual([
      [2 * rank ** 2, String((-1) ** rank), '0'],
    ]);
  }
});

it('rejects impossible return fields even when a valid odd label is supplied', () => {
  const point = exchanged(1, '2(11)');
  expect(() =>
    a.unipotentCharacterValues(a.rootdatum('sp', 4), {
      ...point,
      multiplier: a.symbolicConstant(1),
    }),
  ).toThrow(/nonsquare/);
  expect(() =>
    a.unipotentCharacterValues(a.rootdatum('csp', 4), {
      ...point,
      selfDualBlocks: (point.selfDualBlocks ?? []).map((b) => ({
        ...b,
        unipotentClass: { characteristic: 2 as const, label: '2' },
      })),
    }),
  ).toThrow(/odd characteristic/);
});
