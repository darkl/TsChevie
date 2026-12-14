import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import type {
  SymbolRows,
  SymplecticCharacterFactor,
  SymplecticJordanCharacter,
  SymplecticSemisimpleCycleParameter,
} from '../src/index.js';

it('identifies even-field PSp with Sp without a parity cut on the dual exponents', () => {
  const sp = a.rootdatum('sp', 6);
  const pg = a.rootdatum('psp', 6);
  const row: SymplecticJordanCharacter = {
    residual: { rank: 2, characterIndex: 5 },
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
  };
  const root = a.CyclotomicNumber.rootOfUnity(5);
  for (const [label, s] of [
    ['4(11)', -1],
    ['4(2)', 1],
  ] as const) {
    const profile = {
      primary: [{ degree: 1, sign: -1 as const, partition: [1] }],
      selfDual: [{ root: 'unique' as const, rank: 2, unipotentLabel: label }],
    };
    const lift = a.symplecticClassTypes(sp, { characteristic: 2 }).classInfo(profile).parameter;
    const adjoint = a
      .projectiveSymplecticClassTypes(pg, { scope: 'all', characteristic: 2 })
      .classInfo({ ...profile, multiplierSquareClass: 'square', scalarOrder: 1 }).parameter;
    const fromSp = a.symplecticCharacterExpression(sp, { ...row, descent: 'psp' }, lift);
    expect(fromSp.characterConditions.some((c) => c.kind === 'scalar-trivial')).toBe(false);
    const fromGSp = a.symplecticCharacterExpression(pg, row, adjoint);
    // The residual B2 cuspidal has opposite regular marks. The two U1
    // orientations give the conjugate fifth roots and the fixed block gives 1.
    const expected = root
      .add(root.conjugate())
      .mul(2 * s)
      .add(1);
    const options = { fieldSize: 4, character: [1], eigenvalues: { x1: new a.Rational(1, 5) } };
    expect(fromSp.specialize(options).value.equals(expected)).toBe(true);
    expect(
      fromGSp
        .specialize({ ...options, eigenvalues: { mu: 0, rho: 0, ...options.eigenvalues } })
        .value.equals(expected),
    ).toBe(true);
  }
});
// Small independent inventories only. Representatives k for q-power and inversion
// on the characters of order dividing q^d - sign, excluding the fixed roots ±1.
// There is only one degree-one orbit, so two free blocks must have degrees 1 and 2.
type Orbit = readonly [degree: number, sign: 1 | -1, residue: number];
const orbits: Record<2 | 3, readonly Orbit[]> = {
  2: [
    [1, -1, 1],
    [2, -1, 1],
    [3, 1, 1],
    [3, -1, 1],
  ],
  3: [
    [1, -1, 1],
    [2, 1, 1],
    [2, -1, 1],
    [2, -1, 2],
    [3, 1, 1],
    [3, 1, 2],
    [3, 1, 4],
    [3, 1, 5],
    [3, -1, 1],
    [3, -1, 2],
    [3, -1, 4],
    [3, -1, 5],
  ],
};
const partitions = [[[]], [[1]], [[2], [1, 1]], [[3], [2, 1], [1, 1, 1]]];
interface FreeBlocks {
  remaining: number;
  factors: SymplecticCharacterFactor[];
  exponents: number[];
}
function* freeBlocks(n: number, field: 2 | 3): Generator<FreeBlocks> {
  yield { remaining: n, factors: [], exponents: [] };
  for (const [degree, sign, k] of orbits[field]) {
    for (let m = 1; degree * m <= n; m++)
      for (const partition of partitions[m]) {
        const factor = { degree, sign, partition, character: 'x' };
        yield { remaining: n - degree * m, factors: [factor], exponents: [k] };
        if (degree === 2 && n === 3) {
          yield {
            remaining: 0,
            factors: [factor, { degree: 1, sign: -1, partition: [1], character: 'y' }],
            exponents: [k, 1],
          };
        }
      }
  }
}

// Through rank three only defects 0 and ±2 occur. Order the rows even at
// defect zero. A degenerate pair occurs just once.
function* orderedSymbols(rank: number): Generator<SymbolRows> {
  for (const h of [0, 1]) {
    const rest = rank - h * h;
    for (let i = 0; i <= rest; i++)
      for (const x of partitions[i])
        for (const y of partitions[rest - i]) {
          const [top, bottom] = a.ClassicalSymbol.fromBipartition([x, y], 2 * h).rows;
          yield [top, bottom];
          if (h) yield [bottom, top];
        }
  }
}
function positive(rank: number, i: number) {
  if (!rank) return new a.ClassicalSymbol([[0], []]);
  if (rank === 1) return new a.ClassicalSymbol(i ? [[1], []] : [[0, 1], [1]]);
  const label = a.unipotentCharacters(a.rootdatum('sp', 2 * rank)).characters[i].parameter;
  if (label.kind !== 'symbol') throw new Error('Expected a symplectic symbol');
  return label.symbol;
}

function identity(rank: number, characteristic: 0 | 2): SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank,
        element: a.symbolicConstant(1),
        unipotentClass: { label: '1'.repeat(2 * rank), characteristic },
      },
    ],
  };
}

function degrees(n: number, field: 2 | 3, sim: boolean) {
  const group = a.rootdatum(sim ? 'csp' : 'sp', 2 * n);
  const quotient = sim ? a.rootdatum('psp', 2 * n) : group;
  const characteristic = field === 2 ? 2 : 0;
  const point = identity(n, characteristic);
  const all: bigint[] = [],
    descended: bigint[] = [];
  function record(
    input: SymplecticJordanCharacter | a.SymplecticInvolutionSeriesCharacter,
    character: number[],
    central: boolean,
  ) {
    const options = { fieldSize: field, eigenvalues: {}, character };
    function value(down: boolean) {
      const g = down ? quotient : group;
      const descent = down && !sim ? { descent: 'psp' as const } : {};
      if ('negative' in input)
        return a
          .symplecticInvolutionSeriesExpression(g, { ...input, ...descent }, point)
          .specialize(options)
          .value.toBigInt();
      return a
        .symplecticCharacterExpression(g, { ...input, ...descent }, point)
        .specialize(options)
        .value.toBigInt();
    }
    const degree = value(false);
    expect(degree).toBeGreaterThan(0n);
    all.push(degree);
    if (central) {
      expect(value(true)).toBe(degree);
      descended.push(degree);
    } else expect(() => value(true)).toThrow(/trivial/);
  }
  for (const { remaining, factors, exponents } of freeBlocks(n, field)) {
    const weight = factors.reduce(
      (s, f, i) => s + exponents[i] * f.partition.reduce((a, b) => a + b, 0),
      0,
    );
    for (let j = 0; j <= (field === 2 ? 0 : remaining); j++) {
      const rank = remaining - j;
      for (let i = 0; i < [1, 2, 6, 12][rank]; i++) {
        const residual = { rank, characterIndex: i };
        const base: SymplecticJordanCharacter = {
          characteristic,
          factors,
          residual,
          ...(sim ? { multiplierCharacter: 'omega' } : {}),
        };
        if (j === 0) {
          for (let b = 0; b < (sim ? field - 1 : 1); b++)
            record(base, sim ? [...exponents, b] : exponents, field === 2 || weight % 2 === 0);
        } else if (!sim) {
          for (const negative of orderedSymbols(j)) {
            const halfDefect = (negative[0].length - negative[1].length) / 2;
            record(
              { positive: positive(rank, i), negative, factors },
              exponents,
              (weight + j + halfDefect) % 2 === 0,
            );
          }
        } else
          for (const sign of [1, -1] as const) {
            const central = (weight + j + Number(sign === -1)) % 2 === 0;
            if (j === 1) {
              const plane: SymplecticCharacterFactor = {
                degree: 1,
                sign,
                partition: [1],
                character: 'plane',
              };
              record(
                { ...base, factors: [...factors, plane] },
                [...exponents, (field - sign) / 2, 0],
                central,
              );
            } else {
              // At q=3 the quadratic multiplier permutes the two split D2
              // degenerate rows, and fixes every other D2/D3 row.
              const size = j === 3 ? 5 : sign === 1 ? 4 : 2;
              for (let index = 0; index < size; index++) {
                record(
                  { ...base, orthogonal: { rank: j, sign, characterIndex: index } },
                  [...exponents, 0],
                  central,
                );
              }
            }
          }
      }
    }
  }
  return [all, descended];
}

it.each([
  [2, 2, [11, 11, 11, 11], [11, 0]],
  [2, 3, [30, 30, 30, 30], [30, 0]],
  [3, 2, [34, 20, 38, 25], [15, 10]],
  [3, 3, [141, 74, 138, 76], [50, 26]],
] as const)(
  'checks Jordan label inventories and degree squares at q=%i, rank %i',
  (q, n, counts, split) => {
    const ordinary = degrees(n, q, false);
    const similitude = degrees(n, q, true);
    const Q = BigInt(q);
    let order = Q ** BigInt(n * n);
    for (let i = 1; i <= n; i++) order *= Q ** BigInt(2 * i) - 1n;
    const rows = [...ordinary, ...similitude];
    expect(rows.map((r) => r.length)).toEqual(counts);
    expect(rows.map((r) => r.reduce((s, d) => s + d * d, 0n))).toEqual([
      order,
      order / (Q - 1n),
      order * (Q - 1n),
      order,
    ]);

    const characteristic = q === 2 ? 2 : 0;
    function count(form: 'sp' | 'csp', multiplierSquareClass: 'square' | 'nonsquare') {
      return [
        ...a
          .symplecticClassTypes(a.rootdatum(form, 2 * n), { characteristic, multiplierSquareClass })
          .specialize(q),
      ].reduce((s, c) => s + c.classMultiplicity, 0n);
    }
    const sp = count('sp', 'square');
    // Over F3, negation fixes the unique -1 and +2 signed primaries and
    // exchanges both -2 primaries and the degree-three orbits in pairs.
    // Fixed profiles use just the -1 partitions, a +2 and any leftover -1,
    // or matching labels on two planes (three choices), plus any leftover -1.
    const fixed = BigInt(partitions[n].length + 1 + 3);
    const psp = q === 2 ? sp : (sp + fixed) / 2n;
    const gsp = count('csp', 'square') + (q === 3 ? count('csp', 'nonsquare') : 0n);
    const pg = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 2 * n), {
      characteristic,
      scope: 'all',
    });
    const byMultiplier = [0n, 0n];
    for (const c of pg.specialize(q))
      byMultiplier[Number(c.profile.multiplierSquareClass === 'nonsquare')] += c.classMultiplicity;
    expect(byMultiplier.map(Number)).toEqual(split);
    expect([sp, psp, gsp, byMultiplier[0] + byMultiplier[1]].map(Number)).toEqual(counts);
  },
  30000,
);
