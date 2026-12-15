import { expect, it } from 'vitest';
import { oddOrthogonalPolarClass, rootdatum, symbolicConstant } from '../src/index.js';

// Independent finite-field model. Column j is the bit word A(e_j).
type BinaryMatrix = readonly number[];
const Q = (w: number): number => ((w & 1) * ((w >> 2) & 1)) ^ (((w >> 1) & 1) * ((w >> 3) & 1));
const B = (v: number, w: number): number => Q(v ^ w) ^ Q(v) ^ Q(w);
const apply = (columns: BinaryMatrix, w: number): number =>
  columns.reduce((v, c, i) => v ^ (((w >> i) & 1) * c), 0);
const product = (a: BinaryMatrix, b: BinaryMatrix): BinaryMatrix => b.map((c) => apply(a, c));
const identity = (n: number): BinaryMatrix => Array.from({ length: n }, (_, i) => 1 << i);
const lift = (A: BinaryMatrix): BinaryMatrix => [1, ...A.map((c) => (c << 1) | Q(c))];
const quadratic = (w: number): number => (w & 1) ^ Q(w >> 1);
function kernelSizes(A: BinaryMatrix): readonly number[] {
  const N = A.map((c, i) => c ^ (1 << i));
  let power: BinaryMatrix = N;
  const sizes: number[] = [];
  for (let i = 0; i < A.length; i++) {
    sizes.push(
      Array.from({ length: 1 << A.length }, (_, w) => Number(apply(power, w) === 0)).reduce(
        (x, y) => x + y,
        0,
      ),
    );
    power = product(N, power);
  }
  return sizes;
}

it('checks the rational polar lift on every Sp4(2) matrix and every vector', () => {
  const generators = Array.from({ length: 15 }, (_, i) => {
    const v = i + 1;
    return identity(4).map((w) => w ^ (B(w, v) * v));
  });
  const matrices: BinaryMatrix[] = [identity(4)],
    seen = new Set([identity(4).join(',')]);
  for (let j = 0; j < matrices.length; j++)
    for (const g of generators) {
      const A = product(g, matrices[j]),
        key = A.join(',');
      if (!seen.has(key)) {
        seen.add(key);
        matrices.push(A);
      }
    }
  expect(matrices).toHaveLength(720);
  for (const A of matrices) {
    const lifted = lift(A);
    for (let w = 0; w < 32; w++) expect(quadratic(apply(lifted, w))).toBe(quadratic(w));
    const [first, ...columns] = lifted;
    expect(first).toBe(1);
    expect(columns.map((c) => c >> 1)).toEqual(A);
    // Appending a trivial Jordan block doubles every (A-I)^k kernel.
    const kernels = kernelSizes(A);
    expect(kernelSizes(lifted).slice(0, 4)).toEqual(kernels.map((x) => 2 * x));
    for (const g of generators) expect(lift(product(g, A))).toEqual(product(lift(g), lifted));
  }
});

it('marks the additional radical without fusing equal quotient partitions', () => {
  const G = rootdatum('so', 5);
  const points = ['22', '(22)'].map((label) =>
    oddOrthogonalPolarClass(G, {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      selfDualBlocks: [
        { rank: 2, element: symbolicConstant(1), unipotentClass: { label, characteristic: 2 } },
      ],
    }),
  );
  expect(points.map((p) => p.oneEigenspace.partition)).toEqual([
    [2, 2, 1],
    [2, 2, 1],
  ]);
  expect(points[0].oneEigenspace.geometricClassIndex).not.toBe(
    points[1].oneEigenspace.geometricClassIndex,
  );
  expect(points.map((p) => p.oneEigenspace.label)).toEqual(['22', '(22)']);
});
