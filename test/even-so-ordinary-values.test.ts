import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/even-so-ordinary.json' with { type: 'json' };

const fixed = (
  form: 'split' | 'nonsplit',
  rank: number,
  unipotentLabel: string,
): a.EvenOrthogonalCharacteristicTwoProfile => ({
  primary: [],
  plusOne: { rank, form, unipotentLabel },
});
it('evaluates the two SO4 character orientations on their connected unipotent labels', () => {
  const G = a.rootdatum('so', 4),
    C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const rows = a.unipotentCharacters(G).characters;
  const first = rows.findIndex((c) => c.name === String.raw`11\otimes 2`),
    second = rows.findIndex((c) => c.name === String.raw`2\otimes 11`);
  expect(first).toBeGreaterThanOrEqual(0);
  expect(second).toBeGreaterThanOrEqual(0);
  const values = [first, second].map((characterIndex) =>
    ['11,2', '2,11'].map((label) =>
      a.orthogonalCharacterExpression(
        G,
        { characteristic: 2, factors: [], residual: { rank: 2, characterIndex } },
        C.classInfo(fixed('split', 2, label)).parameter,
      ),
    ),
  );
  expect(values.map((v) => v.map((f) => f.terms[0]?.coefficient.toString() ?? '0'))).toEqual([
    ['q', '0'],
    ['0', 'q'],
  ]);
});

it('evaluates all unipotent rows directly on either SO8 characteristic-two class basis', () => {
  for (const kind of ['so', 'so-'] as const) {
    const G = kind === 'so' ? a.rootdatum('so', 8) : a.rootdatum('so-', 8),
      C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' }),
      U = a.unipotentClasses(G, 2),
      V = a.unipotentValues(U);
    const form = kind === 'so' ? 'split' : 'nonsplit';
    for (const [column, label] of V.columnNames.entries())
      for (let characterIndex = 0; characterIndex < V.scalar.length; characterIndex++) {
        const f = a.orthogonalCharacterExpression(
          G,
          { characteristic: 2, factors: [], residual: { rank: 4, form, characterIndex } },
          C.classInfo(fixed(form, 4, label)).parameter,
        );
        expect(f.degree.toString()).toBe(
          a.unipotentCharacters(G).characters[characterIndex].degree.toString(),
        );
        expect(f.terms[0]?.coefficient.toString() ?? '0').toBe(
          V.scalar[characterIndex][column].toString(),
        );
        expect(
          f
            .specialize({ fieldSize: 2, eigenvalues: {} })
            .value.equals(V.scalar[characterIndex][column].evaluate(2)),
        ).toBe(true);
      }
  }
});

// Independently expand 1_U2 = (R_(1,1) + R_(2))/2. On this mixed
// class the two ambient tori give determinant arguments (x^2,1,1,x^-2)
// and (x^2,x^-2), all Green values 1, with induction sign -1.
it('preserves formal determinants in even SO6 Levi series', () => {
  const G = a.rootdatum('so', 6),
    C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const info = C.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    plusOne: { rank: 1, form: 'split' },
  });
  const f = a.orthogonalCharacterExpression(
    G,
    {
      characteristic: 2,
      residual: { rank: 1, characterIndex: 0 },
      factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
    },
    info.parameter,
  );
  expect(f.characterCoordinates[0].modulus.equals(a.q.add(1))).toBe(true);
  expect(f.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
  expect(f.terms).toHaveLength(3);
  expect(f.terms).toContainEqual({
    coefficient: new a.RationalLaurentPolynomial(a.q.pow(0).neg()),
    theta: { kind: 'theta', argument: [{ kind: 'constant', value: 1 }] },
  });
  expect(
    f
      .specialize({
        fieldSize: 2,
        eigenvalues: { x1: new a.Rational(1, 3) },
        character: [1],
      })
      .value.equals(oracle.so6Plus.value),
  ).toBe(true);
  expect(f.degree.evaluate(2).toBigInt()).toBe(BigInt(oracle.so6Plus.degree));
  expect(info.centralizerOrderPolynomial.evaluate(2).toBigInt()).toBe(
    BigInt(oracle.so6Plus.centralizerOrder),
  );
  for (const exponent of [-2, 2]) {
    expect(f.terms).toContainEqual({
      coefficient: new a.RationalLaurentPolynomial(a.q.pow(0).neg()),
      theta: {
        kind: 'theta',
        argument: [
          { kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent },
        ],
      },
    });
  }
});

// The last two planes are F4, coded by x+y*w -> x+2y, w^2+w+1=0.
// The root product x1(1)x2(1)x3(1)x4(1) on the first eight coordinates
// represents the 11 mark (Geck, Prop. 3.9). The order-three part dies
// at the sixth power and u^6 and u^2 have identical fixed spaces.
function pinnedSixthPowerPoints(): number {
  const act = ([a, b, c, d, e, f, z]: readonly number[]) => {
    c ^= (z >> 1) ^ f;
    z ^= f;
    b ^= c;
    a ^= b;
    return [a, b, c, d, e ^ d, f ^ e, z];
  };
  let points = 0;
  for (let word = 1; word < 1024; word++) {
    const bits = Array.from({ length: 6 }, (_, i) => (word >> i) & 1);
    const z = (word >> 6) & 3,
      w = word >> 8;
    const [a, b, c, d, e, f] = bits;
    const vector = [...bits, z];
    if (
      ((a & d) ^ (b & e) ^ (c & f) ^ Number(z !== 0) ^ Number(w !== 0)) === 0 &&
      act(act(vector)).every((v, i) => v === vector[i])
    )
      points++;
  }
  return points;
}

it('identifies the pinned regular SO8-minus mark from singular points before comparing rows', () => {
  const gap = oracle.so10Plus;
  expect(
    gap.smallDegrees.flatMap((x) =>
      gap.smallDegrees.filter((y) => x <= y && 1 + x + y === 527).map((y) => [x, y]),
    ),
  ).toEqual([[186, 340]]);
  expect(gap.sixthPowerColumns).toEqual([10, 11]);
  expect(pinnedSixthPowerPoints()).toBe(39);
  expect(gap.columns[gap.fixedSingularPointsAtSixthPower.indexOf(pinnedSixthPowerPoints())]).toBe(
    75,
  );
});

const halfSquare = (sign: number) => new a.RationalLaurentPolynomial(a.q.pow(2).mul(sign), 2n);
it('orders both D4-series rows on the mixed SO10+ classes by the pinned regular mark', () => {
  const G = a.rootdatum('so', 10),
    C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const gap = oracle.so10Plus;
  const positive = gap.fixedSingularPointsAtSixthPower.indexOf(pinnedSixthPowerPoints());
  for (const [j, unipotentLabel] of ['62(11)', '62(2)'].entries()) {
    const info = C.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 4, form: 'nonsplit', unipotentLabel },
    });
    expect(info.plusOne?.partition).toEqual([6, 2]);
    expect(info.plusOne?.componentRepresentative).toBe(j);
    expect(info.classMultiplicity.evaluate(2).toBigInt()).toBe(1n);
    expect(info.centralizerOrderPolynomial.evaluate(2).toBigInt()).toBe(
      BigInt(gap.centralizerOrder),
    );
    for (const [i, name] of ['D4:2', 'D4:11'].entries()) {
      const characterIndex = a.unipotentCharacters(G).characters.findIndex((c) => c.name === name);
      const f = a.orthogonalCharacterExpression(
        G,
        { characteristic: 2, factors: [], residual: { rank: 5, characterIndex } },
        info.parameter,
      );
      expect(f.terms).toEqual([
        { coefficient: halfSquare(i === j ? -1 : 1), theta: { kind: 'theta', argument: [] } },
      ]);
      const sp = f.specialize({ fieldSize: 2, eigenvalues: { x1: new a.Rational(1, 3) } });
      expect(sp.degree).toBe(BigInt(gap.degrees[i]));
      expect(sp.value.equals(gap.values[i][j === 0 ? positive : 1 - positive])).toBe(true);
    }
  }
});

// Asai restriction to one signed cycle, followed by Geck's regular column.
// D4:2. has beta sets (0,1,2,5 | ). Its negative two-cycle gives
// -(0,4 | )+(0,1,2 | 3), including the negative trivial character.
it.each([
  ['split', 'split', 1, 'D4:2', 1, 0],
  ['nonsplit', 'split', 1, '.4', 1, 0],
  ['nonsplit', 'nonsplit', 1, '.4', -1, 0],
  ['split', 'split', 2, 'D4:2.', 1, 0],
  ['split', 'nonsplit', 2, 'D4:2.', -1, -1],
  ['nonsplit', 'split', 2, '.5', 1, -1],
  ['nonsplit', 'nonsplit', 2, '.5', -1, 0],
] as const)(
  'restricts %s to %s across a degree-%i primary (%s)',
  (form, local, degree, name, m, constant) => {
    const rank = degree + 4;
    const G = form === 'split' ? a.rootdatum('so', 2 * rank) : a.rootdatum('so-', 2 * rank);
    const characterIndex = a.unipotentCharacters(G).characters.findIndex((c) => c.name === name);
    expect(characterIndex).toBeGreaterThanOrEqual(0);
    const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
    for (const [j, unipotentLabel] of ['62(11)', '62(2)'].entries()) {
      const info = C.classInfo({
        primary: [{ degree, sign: form === local ? 1 : -1, partition: [1] }],
        plusOne: { rank: 4, form: local, unipotentLabel },
      });
      const f = a.orthogonalCharacterExpression(
        G,
        { characteristic: 2, factors: [], residual: { rank, form, characterIndex } },
        info.parameter,
      );
      expect(f.terms).toEqual([
        {
          coefficient: new a.RationalLaurentPolynomial(
            a.q
              .pow(2)
              .mul(j ? -m : m)
              .add(2 * constant),
            2n,
          ),
          theta: { kind: 'theta', argument: [] },
        },
      ]);
    }
  },
);

// The free negative slot must meet the nonfixed pair for a nonuniform
// contribution. Its two choices give inverse arguments, each with the
// D4 cuspidal value. A third, uniform argument at 1 is allowed.
it('retains two determinant arguments on a nonsplit ambient mixed Levi series', () => {
  const D = a.rootdatum('so', 8),
    G = a.rootdatum('so-', 10);
  const characterIndex = a.unipotentCharacters(D).characters.findIndex((c) => c.name === 'D4');
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  for (const [i, unipotentLabel] of ['62(11)', '62(2)'].entries()) {
    const info = C.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 4, form: 'split', unipotentLabel },
    });
    const f = a.orthogonalCharacterExpression(
      G,
      {
        characteristic: 2,
        residual: { rank: 4, characterIndex },
        factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
      },
      info.parameter,
    );
    for (const arg of [x, { kind: 'power', value: x, exponent: -1 }]) {
      expect(f.terms).toContainEqual({
        coefficient: halfSquare(i === 0 ? 1 : -1),
        theta: { kind: 'theta', argument: [arg] },
      });
    }
  }
});
