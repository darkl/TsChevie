import { expect, it } from 'vitest';
import {
  CyclotomicNumber,
  rootdatum,
  symbolicElement,
  symplecticInvolutionSeriesExpression,
  type SymbolRows,
} from '../src/index.js';
import { identity, matrixPower, multiply, transpose } from '../src/algebra/Matrix.js';
import { symbolFourier } from '../src/unipotent/class-functions/irreducible/ClassicalSymbolExpansion.js';
import {
  bipartitions,
  type Bipartition,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { classicalSpringerData } from '../src/unipotent/classical/springer/ClassicalSpringer.js';

// Finite checks of the Sp18 proof. No IC matrices or large character tables.
const A: SymbolRows = [[0, 1, 2, 3, 4, 5], []];
const At: SymbolRows = [A[1], A[0]];

for (const negative of [A, At]) {
  it('checks Waldspurger §4.10(iii) on the Sp18 label ' + JSON.stringify(negative), () => {
    // Read the central character on the two field branches before any descent.
    const row = symplecticInvolutionSeriesExpression(
      rootdatum('sp', 18),
      { negative, factors: [] },
      {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [
          {
            length: 9,
            sign: 1,
            multiplicity: 1,
            element: symbolicElement('x', { fieldDegree: 9 }),
          },
        ],
      },
    );
    expect(row.branches.map((b) => [b.qMod4, b.coreCentralSign])).toEqual([
      [1, -1],
      [3, 1],
    ]);
  });
}

function key([x, y]: Bipartition): string {
  return x.join('') + '.' + y.join('');
}

function conjugate(row: readonly number[]): number[] {
  return Array.from({ length: row[0] ?? 0 }, (_, j) => row.filter((part) => part > j).length);
}

function block(h: 0 | 1) {
  const data = classicalSpringerData('C', 9, false, 0);
  const series = data.series.find((s) => s.relativeRank === 9 - h)!;
  const positions = new Map(bipartitions(9 - h).map((p, i) => [key(p), i]));
  return (name: string) => {
    const [c, k] = series.localSystems[positions.get(name)!];
    const orbit = data.classes[c];
    return {
      partition: orbit.partition,
      d: orbit.dimBu,
      labels: orbit.componentClassNames,
      signs: orbit.componentCharacters[k].map(Number),
    };
  };
}

// Use only the diagonal traces on the surviving orbit. Entries with d > 13
// have support of smaller dimension, disjoint from the affine slice.
function projection(label: SymbolRows, h: 0 | 1) {
  const lookup = block(h);
  const histogram: Record<number, number> = {};
  const survivors: [string, string, number, number, number, number][] = [];
  const totals = Array<number>(8).fill(0);
  for (const { pair, weight, h: defect } of symbolFourier(label, true, 64)) {
    if (defect !== -h) continue;
    const rho: Bipartition = h === 0 ? [pair[1], pair[0]] : pair;
    const hat = key([conjugate(rho[1]), conjugate(rho[0])]);
    const { partition, d, labels, signs } = lookup(hat);
    histogram[d] = (histogram[d] ?? 0) + 1;
    expect(d).toBeGreaterThanOrEqual(13);
    if (d > 13) continue;
    expect(partition).toEqual([6, 4, 4, 2, 2]);
    expect(labels).toEqual([
      '11,11,11',
      '11,11,2',
      '11,2,11',
      '11,2,2',
      '2,11,11',
      '2,11,2',
      '2,2,11',
      '2,2,2',
    ]);
    const numerator = Number(weight.mul(8).toBigInt());
    survivors.push([key(rho), hat, numerator, signs[1], signs[2], signs[4]]);
    for (const [i, sign] of signs.entries()) totals[i] += numerator * sign;
  }
  return { histogram, survivors, totals };
}

it('isolates the two ordered Fourier sums at 64422 via all 35 sign mates', () => {
  const ordinary = projection(A, 0);
  const twisted = projection(A, 1);
  expect(ordinary.histogram).toEqual({ 13: 4, 14: 6, 15: 3, 16: 3, 17: 2, 18: 1, 21: 1 });
  expect(twisted.histogram).toEqual({ 13: 4, 14: 6, 15: 3, 16: 2 });
  // rho, rho tensor sign, 8F and the character at the single flips 6,4,2.
  expect(ordinary.survivors).toEqual([
    ['21.321', '321.21', 1, 1, 1, 1],
    ['11.331', '322.2', -1, 1, 1, -1],
    ['2.322', '331.11', -1, 1, -1, 1],
    ['1.332', '332.1', 1, 1, -1, -1],
  ]);
  expect(twisted.survivors).toEqual([
    ['221.21', '21.32', -1, -1, -1, -1],
    ['211.31', '211.31', 1, -1, -1, 1],
    ['22.22', '22.22', 1, -1, 1, -1],
    ['21.32', '221.21', -1, -1, 1, 1],
  ]);
  expect(ordinary.totals).toEqual([0, 0, 0, 0, 0, 0, 4, 4]);
  expect(twisted.totals).toEqual([0, 0, 0, 0, 0, 0, -4, 4]);
  expect(projection(At, 0)).toEqual(ordinary);
  expect(projection(At, 1).totals).toEqual([0, 0, 0, 0, 0, 0, 4, -4]);
});

it('pins the two Fourier scalars at zero and on the rank-one orbit', () => {
  const principal = block(0);
  const twisted = block(1);
  expect(principal('.111111111')).toMatchObject({ d: 81, partition: Array<number>(18).fill(1) });
  expect(principal('9.')).toMatchObject({ d: 0, partition: [18], signs: [1, 1] });
  expect(twisted('.11111111')).toMatchObject({
    d: 72,
    partition: [2, ...Array<number>(16).fill(1)],
    signs: [1, -1],
  });
  expect(twisted('8.')).toMatchObject({ d: 0, partition: [18], signs: [1, -1] });
  for (const [p, nonsquare] of [
    [3, 2],
    [5, 2],
    [7, 3],
  ]) {
    const epsilon = p === 5 ? 1 : -1;
    function gauss(c: number) {
      let sum = CyclotomicNumber.of(0);
      for (let x = 0; x < p; x++) sum = sum.add(CyclotomicNumber.rootOfUnity(p, c * x * x));
      return sum;
    }
    for (const [gamma, sign] of [
      [1, 1],
      [nonsquare, -1],
    ]) {
      // B(v,Yv) has a radical line, eight hyperbolic pairs and middle
      // coefficient -gamma. Sum over both square classes of the shear.
      const twice = gauss(-gamma)
        .sub(gauss(-gamma * nonsquare))
        .mul(BigInt(p) ** 81n);
      expect(twice.equals(gauss(1).mul(BigInt(p) ** 81n * BigInt(2 * epsilon * sign)))).toBe(true);
    }
  }
});

it('keeps the additive scale, six-chain and two binary forms separate', () => {
  const E3 = CyclotomicNumber.rootOfUnity(3);
  const E5 = CyclotomicNumber.rootOfUnity(5);
  const fields = [
    { p: 3, f: 1, epsilon: -1, beta: -1, root: E3.mul(2).add(1), first: true },
    { p: 5, f: 1, epsilon: 1, beta: -1, root: E5.add(E5.pow(4)).mul(2).add(1), first: true },
    { p: 3, f: 2, epsilon: 1, beta: 1, root: CyclotomicNumber.of(3), first: false },
    { p: 5, f: 2, epsilon: 1, beta: 1, root: CyclotomicNumber.of(5), first: true },
  ];
  const rows = [A, At].map((label) => [projection(label, 0).totals, projection(label, 1).totals]);
  for (const { p, f, epsilon, beta, root, first } of fields) {
    // Absolute-trace Gauss sum, using t^2=2 for each quadratic extension.
    let G = CyclotomicNumber.of(0);
    for (let x = 0; x < p; x++) {
      for (let y = 0; y < (f === 1 ? 1 : p); y++) {
        G = G.add(CyclotomicNumber.rootOfUnity(p, f === 1 ? x * x : 2 * (x * x + 2 * y * y)));
      }
    }
    for (const delta2 of [1, -1]) {
      for (const delta4 of [1, -1]) {
        const bits = (epsilon * delta2 < 0 ? 4 : 0) + (epsilon * delta4 < 0 ? 2 : 0);
        for (const alpha of [1, -1]) {
          for (const a of [1, -1]) {
            const column = bits + Number(alpha * a < 0);
            const pickA = first === (alpha * a === 1);
            const expected = bits === 6 ? (pickA ? [1, 0] : [0, 1]) : [0, 0];
            for (const [j, [principal, twisted]] of rows.entries()) {
              // Clear the denominator 8G in the projector identity.
              const sum = G.mul(principal[column]).add(root.mul(beta * twisted[column]));
              expect(sum.equals(G.mul(8 * expected[j]))).toBe(true);
            }
          }
        }
      }
    }
  }
});

it('recovers the intrinsic signs from the matrix powers in characteristic three and five', () => {
  for (const p of [3, 5]) {
    // 2 is nonsquare in both prime fields.
    for (let bits = 0; bits < 8; bits++) {
      const [six, four, two] = [1, 2, 4].map((bit) => (bits & bit ? 2 : 1));
      let rank = 0;
      let det = 1;
      for (const [size, gamma] of [
        [6, six],
        [4, 1],
        [4, four],
        [2, 1],
        [2, two],
      ]) {
        const form = identity(size).map((row, i) =>
          row.map((_, j) => (i + j === size - 1 ? gamma * (-1) ** i : 0)),
        );
        const u = identity(size).map((row, i) => row.map((v, j) => (i < j ? 2 : v)));
        const N = matrixPower(u, p).map((row, i) => row.map((x, j) => (x - Number(i === j)) % p));
        expect(matrixPower(N, 2)).toEqual(identity(size).map((row) => row.map(() => 0)));
        const gram = multiply(transpose(N), form).map((row) => row.map((x) => ((x % p) + p) % p));
        // The nondegenerate quotient is the trailing antidiagonal block.
        const r = Math.max(0, size - p);
        for (const [i, row] of gram.entries()) {
          for (const [j, v] of row.entries()) {
            if (i + j === size + p - 1) {
              expect(v).not.toBe(0);
              det = (det * v) % p;
            } else expect(v).toBe(0);
          }
        }
        det *= (-1) ** ((r * (r - 1)) / 2);
        rank += r;
      }
      const eta = (x: number) => (((x ** ((p - 1) / 2) % p) + p) % p === 1 ? 1 : -1);
      expect(rank).toBe(p === 3 ? 5 : 1);
      expect(eta(det)).toBe(eta(2) * eta(six) * (p === 3 ? eta(four) : 1));
    }
  }
});
