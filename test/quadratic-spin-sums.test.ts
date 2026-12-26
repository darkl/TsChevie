import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const { q, Rational, CyclotomicHalfPolynomial: Polynomial, CyclotomicNumber } = api;
const data = readFixture(
  'classical-bc.json',
  new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
);
const special: api.SymbolRows = [[0, 2], [1]];
const cuspidal: api.SymbolRows = [[0, 1, 2], []];
const zero = new Polynomial([]);

function oracle(dimension: number): (typeof data.cases)[number] {
  return requiredFixture(
    data.cases.find(
      (c) => c.family === 'pso' && c.dimension === dimension && c.fieldSize === 'symbolic',
    ),
  );
}

function green(dimension: number, row: number, column: string): api.CyclotomicHalfPolynomial {
  const table = oracle(dimension);
  const entries = requiredFixture(table.green[row][table.columnNames.indexOf(column)]);
  let polynomial = q.mul(0);
  for (const [degree, real, imaginary] of entries) {
    expect(imaginary).toBe('0');
    polynomial = polynomial.add(q.pow(Number(degree)).mul(BigInt(real)));
  }
  return Polynomial.of(polynomial);
}

function parameters(field: number, symbol: api.SymbolRows): api.QuadraticSpinParameter {
  return {
    dimension: 4 * new api.ClassicalSymbol(symbol).rank + 1,
    multiplier: new Rational(1, field - 1),
    symbol,
    blocks: [],
  };
}

function pure(field: number, symbol: api.SymbolRows): api.QuadraticSpinSum {
  return api.quadraticSpinSum(field, parameters(field, symbol));
}

// Coefficients from (22.1) in the four-member family over q².
const family: readonly [api.SymbolRows, number][] = [
  [special, 1],
  [cuspidal, 1],
  [[[0, 1], [2]], -1],
  [[[1, 2], [0]], -1],
];

it('recovers the pure source and the two nonuniform ordinary sums on every Julia B₄ column', () => {
  const rows = family.map(([u]) => pure(3, u));
  for (const name of oracle(9).columnNames) {
    // Torus types (2⁺,2⁺), (2⁻,2⁻), (4⁻) and the shifted defect-three row.
    const positive = green(9, 11, name);
    const negative = green(9, 13, name);
    const cycle = green(9, 19, name);
    const shifted = green(9, 20, name);
    const values = rows.map((row) => row.unipotent(name));
    const source = values.reduce((v, t, j) => v.add(t.scale(family[j][1])), zero);
    expect(source.toCanonical(1), name).toEqual(shifted.scale(2).toCanonical(1));
    expect(values[0].scale(4).toCanonical(1), name).toEqual(
      positive.add(cycle.scale(-1)).add(shifted.scale(2)).toCanonical(1),
    );
    expect(values[1].scale(4).toCanonical(1), name).toEqual(
      cycle.add(negative.scale(-1)).add(shifted.scale(2)).toCanonical(1),
    );
    expect(rows[0].unipotent(name, -1)).toEqual(values[0].scale(-1));
  }
});

// CTblLib 1.3.9, 2.O9(3), degree sums on lift 119 (Section 22.7).
it('reconstructs the special degree sum and the two marked rows at the first staircase', () => {
  const row = api.quadraticSpinCharacter(3, parameters(3, special));
  const column = '531(11,2)';
  const sum = row.ordinary.unipotent(column);
  expect(sum.scale(2).toCanonical(1)).toEqual(Polynomial.of(q.pow(4).sub(q.pow(2))).toCanonical(1));
  expect(sum.evaluate(3).toBigInt()).toBe(36n);
  for (const field of [5, 7, 9, 25]) {
    expect(pure(field, special).unipotent(column)).toEqual(sum);
  }
  expect(row.ordinary.unipotent('111111111').evaluate(3).toBigInt()).toBe(2n * 1310400n);
  const point: api.DominoSpinClass = {
    primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }],
    spinor: 1,
    lift: 1,
    complete: () => ({ spinor: 1 }),
  };
  const [a, b] = row.values(point, column);
  expect(a).toEqual(b);
  expect(a.add(b)).toEqual(sum);
  const marked: api.DominoSpinClass = {
    ...point,
    primary: [{ eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] }],
  };
  const values = row.values(marked, '22221');
  expect(values[0].add(values[1].scale(-1)).evaluate(3).toBigInt()).toBe(-7290n);
  expect(row.values({ ...marked, spinor: -1 }, '22221')).toEqual([values[1], values[0]]);
  expect(row.values({ ...marked, lift: -1 }, '22221')).toEqual(values.map((p) => p.scale(-1)));
});

it('uses the rank-one return over the extension in all odd field branches', () => {
  for (const field of [3, 5, 7, 9, 25]) {
    for (const [symbol, sign] of [
      [[[1], []], 1],
      [[[0, 1], [1]], -1],
    ] as const) {
      const row = pure(field, symbol);
      for (const name of oracle(5).columnNames) {
        const expected = green(5, 3, name)
          .scale(-1)
          .add(green(5, 4, name).scale(-sign));
        expect(row.unipotent(name).scale(2).toCanonical(1)).toEqual(expected.toCanonical(1));
      }
      for (const returnSign of [1, -1] as const) {
        const order = field - returnSign;
        if (order === 2) {
          continue;
        }
        const value = row.value(
          {
            primary: [
              { eigenvalue: 1, partition: [1], signs: [1] },
              { degree: 1, sign: returnSign, phase: new Rational(1, order), partition: [2] },
            ],
            lift: 1,
          },
          { plusOne: '1' },
        );
        expect(value.toCanonical(1)).toEqual([[0, ['1']]]);
      }
    }
  }
});

it('retains both half-determinant lifts at a very even negative primary', () => {
  for (const field of [3, 5, 7, 9]) {
    const row = pure(field, [[1], []]);
    const point = {
      primary: [
        { eigenvalue: 1, partition: [1], signs: [1] },
        { eigenvalue: -1, partition: [2, 2], signs: [] },
      ],
      lift: 1,
    } as const;
    const first = row.value(point, { plusOne: '1', minusOne: '2,11' });
    const second = row.value(point, { plusOne: '1', minusOne: '11,2' });
    // The two B₂ tori have words s₁ and s₀s₁. Compare in the
    // actual Spin weight lattice with ss = [0, 1/2].
    const group = api.rootdatum('spin', 5);
    const half = new Rational(1, 2);
    const tori = [[1], [0, 1]].map((word) => ({ word, normalizerOrder: 2n, multiplicities: [1n] }));
    const reference = api.faithfulSpinCharacter(group, field, { logarithm: [0, half], tori });
    const mixed = api.mixedClasses(
      api.rationalSemisimpleClasses(group, api.ss(group, [0, half]), field),
    );
    const selected = requiredFixture(
      mixed.classes.find((c) => c.representative.name === '2(11),11'),
    );
    expect(first).toEqual(reference.mixedValue(mixed, selected));
    const expected = Polynomial.of(q.mul((-1) ** ((field - 1) / 2)));
    expect(first).toEqual(expected);
    expect(first).toEqual(second.scale(-1));
    expect(row.value({ ...point, lift: -1 }, { plusOne: '1', minusOne: '2,11' })).toEqual(second);
    const fixed = {
      primary: [
        { eigenvalue: 1, partition: [1], signs: [1] },
        { eigenvalue: -1, partition: [1, 1, 1, 1], signs: [1] },
      ],
      lift: 1,
    } as const;
    expect(row.value(fixed, { plusOne: '1', minusOne: '11,11' })).toEqual(zero);
  }
});

function inducedSource(
  block: api.QuadraticSpinParameter['blocks'][number],
  point: api.QuadraticSpinPoint,
  plusOne: string,
): api.CyclotomicHalfPolynomial {
  return family.reduce((sum, [symbol, weight]) => {
    const row = api.quadraticSpinSum(7, {
      ...parameters(7, symbol),
      dimension: 13,
      blocks: [block],
    });
    return sum.add(row.value(point, { plusOne }).scale(new Rational(weight, 2)));
  }, zero);
}

it('transports the nonuniform source through an exchanged linear orbit at a mixed point', () => {
  // The two starts give ζ₃²+ζ₃ and the extra GL₁(q²) gives rank sign −1.
  const block = { degree: 1, sign: 1, phase: new Rational(1, 4), partition: [1] } as const;
  const point: api.QuadraticSpinPoint = {
    primary: [
      { eigenvalue: 1, partition: [5, 3, 1], signs: [1, 1, 1] },
      { degree: 1, sign: 1, phase: new Rational(1, 3), partition: [2] },
    ],
    lift: 1,
  };
  expect(inducedSource(block, point, '531(11,11)').toCanonical(1)).toEqual([[8, ['1']]]);
});

// The two unitary lines have normalized phases −1/16 and 7/16.
// Either can go to the free orbit. The other is a negative one-cycle
// on V₊, so ν(w₊) = −1 even though the quadratic return has no cycles.
it('includes the transported unitary sign in the shifted B₅ row', () => {
  const block = { degree: 1, sign: -1, phase: new Rational(1, 48), partition: [1] } as const;
  const z = CyclotomicNumber.rootOfUnity(8);
  const factor = z.add(z.conjugate()).mul(-2);
  for (const name of ['53111(11,11)', '53111(11,2)', '53111(2,11)']) {
    const point: api.QuadraticSpinPoint = {
      primary: [
        { eigenvalue: 1, partition: [5, 3, 1, 1, 1], signs: [1, 1, 1] },
        { degree: 1, sign: -1, phase: new Rational(1, 4), partition: [1] },
      ],
      lift: 1,
    };
    const expected = green(11, oracle(11).green.length - 1, name).scale(factor);
    expect(inducedSource(block, point, name).toCanonical(8)).toEqual(expected.toCanonical(8));
  }
});

it('agrees with the independent Spin₉ torus calculation on a free orbit of degree two', () => {
  // In the vector half-spectrum take (x,x⁷,1,1) with x of order 12.
  // The two dual returns have lengths two and simple transpositions 1,3.
  const phase = new Rational(1, 12);
  const group = api.rootdatum('spin', 9);
  const semisimple = api.ss(group, [phase.mul(-4), phase.mul(-7), 0, 0]);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(group, semisimple, 7));
  const reference = api.faithfulSpinCharacter(group, 7, {
    logarithm: [0, new Rational(1, 2), new Rational(1, 6), new Rational(2, 3)],
    tori: [
      [1, 3],
      [0, 1, 3],
    ].map((word) => ({ word, normalizerOrder: 2n, multiplicities: [1n] })),
  });
  const selected = requiredFixture(mixed.classes.find((c) => c.representative.name === '211'));
  const row = api.quadraticSpinCharacter(7, {
    ...parameters(7, [[1], []]),
    dimension: 9,
    blocks: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [1] }],
  });
  const point: api.DominoSpinClass = {
    primary: [
      { eigenvalue: 1, partition: [2, 2, 1], signs: [1] },
      { degree: 2, sign: 1, phase, partition: [1] },
    ],
    lift: 1,
    spinor: 1,
    complete: () => {
      throw new Error('Odd free multiplicity excludes every signed flag');
    },
  };
  const column = { plusOne: '221' };
  const value = row.ordinary.value(point, column);
  expect(value).toEqual(reference.mixedValue(mixed, selected));
  expect(value.toCanonical(1)).toEqual([[4, ['2']]]);
  const common = Polynomial.of(q.pow(2));
  expect(row.values(point, column)).toEqual([common, common]);
  expect(row.values({ ...point, lift: -1 }, column)).toEqual([common.scale(-1), common.scale(-1)]);
});

// The unit vector N₂ has 16 signed summands. All lower monomials
// must cancel, including the cohooks through the other defects.
it('isolates the height-two ordinary source at rank six over q²', () => {
  const weights = new Map<string, api.Rational>();
  for (let mask = 0; mask < 16; mask++) {
    const rows: [number[], number[]] = [[], []];
    let parity = 0;
    for (let i = 0; i < 5; i++) {
      const row = (mask >> i) & 1;
      rows[row].push(i);
      parity += row * i;
    }
    const weight = new Rational((-1) ** parity, 4);
    for (const { height, cycles, coefficient } of pure(9, rows).sources) {
      const key = JSON.stringify([height, cycles]);
      const prior = weights.get(key) ?? new Rational(0);
      weights.set(key, prior.add(coefficient.mul(weight)));
    }
  }
  expect([...weights.entries()].filter(([, c]) => c.numerator !== 0n)).toEqual([
    [JSON.stringify([2, [[], []]]), new Rational(1)],
  ]);
});

it('checks the Jordan degree with two nontrivial unitary returns at ambient rank fourteen', () => {
  const input = {
    ...parameters(7, [[4], []]),
    dimension: 29,
    blocks: [{ degree: 1, sign: -1, phase: new Rational(1, 48), partition: [2, 1] }],
  } as const;
  const row = api.quadraticSpinCharacter(7, input);
  const degree = row.ordinary.unipotent('1'.repeat(29));
  let numerator = q.pow(2).mul(q.sub(1).pow(2));
  for (let i = 1; i <= 14; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }
  const unitary = q.add(1).mul(q.pow(2).sub(1)).mul(q.pow(3).add(1));
  let denominator = unitary.pow(2);
  for (let j = 1; j <= 4; j++) {
    denominator = denominator.mul(q.pow(4 * j).sub(1));
  }
  expect(degree.mul(denominator)).toEqual(Polynomial.of(numerator));
});

it('rejects inconsistent ordinary columns and distinguishes the domain of the sum', () => {
  const row = pure(3, cuspidal);
  const point = { primary: [{ eigenvalue: 1, partition: [9], signs: [1] }], lift: 1 } as const;
  expect(() => row.value(point, '531(11,2)')).toThrow(/partition/);
  expect(() => row.value(point, { plusOne: '9', minusOne: '1' })).toThrow(/fixed spaces/);
  expect(() => pure(3, [[1], [0]])).toThrow(/odd-defect/);
  expect(
    () => api.quadraticSpinSum(3, { ...parameters(3, special), maximumTerms: 1 }).sources,
  ).toThrow(/maximumTerms/);
});
