import {
  CyclotomicNumber as C,
  ordinaryCharacterTable as table,
  type OrdinaryCharacterTable,
  type OrdinaryCharacterTableInput,
} from '../../src/characters/index.js';

const z = C.rootOfUnity(3);
const z2 = C.rootOfUnity(3, 2);

/** Classes (g²,1,g), rows (lambda,1,lambda²). Neither trivial label comes first. */
export function cyclicThree(): OrdinaryCharacterTableInput {
  return {
    name: 'C3',
    order: 3,
    columns: [
      { label: 'g2', order: 3, centralizer: 3 },
      { label: '1', order: 1, classSize: 1 },
      { label: 'g', order: 3, classSize: 1, centralizer: 3 },
    ],
    rows: [
      { label: 'lambda', values: [z2, 1, C.rootOfUnity(6, 2)] },
      { label: 'one', values: [1, 1, 1] },
      { label: 'dual', values: [z, 1, z2] },
    ],
  };
}

/** A4 abelianizes onto C3. The 3-dimensional row comes from the natural
 * permutation action on four points with its constant summand removed. */
export function alternatingFour(): OrdinaryCharacterTableInput {
  return {
    name: 'A4',
    order: 12n,
    columns: [
      { label: '1A', order: 1, centralizer: 12 },
      { label: '2A', order: 2, centralizer: 4 },
      { label: '3A', order: 3, classSize: 4 },
      { label: '3B', order: 3, classSize: 4 },
    ],
    rows: [
      { label: '1', values: [1, 1, 1, 1] },
      { label: 'omega', values: [1, 1, z, z2] },
      { label: 'bar', values: [1, 1, z2, z] },
      { label: 'V', degree: 3, values: [3, -1, 0, 0] },
    ],
  };
}

// ATLAS A5, checked against GAP3 64365f3 tbl/ctoalter.tbl:2407–2415.
// Preserve its first 3-dimensional character and the ordering of 5A,5B.
const r = C.rootOfUnity(5);
const a = r.add(r.pow(4)).neg(),
  b = r.pow(2).add(r.pow(3)).neg();
export const atlas: OrdinaryCharacterTableInput = {
  name: 'A5',
  order: 60,
  columns: [
    { label: '1A', order: 1, centralizer: 60 },
    { label: '2A', order: 2, centralizer: 4 },
    { label: '3A', order: 3, centralizer: 3 },
    { label: '5A', order: 5, centralizer: 5 },
    { label: '5B', order: 5, centralizer: 5 },
  ],
  rows: [
    { label: '1', values: [1, 1, 1, 1, 1] },
    { label: '3a', values: [3, -1, 0, a, b] },
    { label: '3b', values: [3, -1, 0, b, a] },
    { label: '4', values: [4, 0, 1, -1, -1] },
    { label: '5', values: [5, 1, -1, 0, 0] },
  ],
  powerMaps: [
    { exponent: 2, images: [0, 0, 2, 4, 3] },
    { exponent: 3, images: [0, 1, 0, 4, 3] },
    { exponent: 5, images: [0, 1, 2, 0, 0] },
  ],
};

/** C12 ⋊ C2 with t g t = g^5. Rotation classes are orbits under 5,
 * and g^i t has class i mod 4 and square g^(6i). The row is induced
 * from the faithful linear character taking g to exp(2 pi i / 12). */
export function semidirect(): OrdinaryCharacterTable {
  const rotations = [7, 2, 6, 0, 1, 4, 9, 3];
  function label(i: number): string {
    return 'g' + Math.min(i % 12, (5 * i) % 12);
  }
  const offsets = [0, 1, 2, 3];
  return table({
    order: 24,
    columns: [
      ...rotations.map((i, j) => ({
        label: label(i),
        order: [12, 6, 2, 1, 12, 3, 4, 4][j],
        classSize: i % 3 === 0 ? 1 : 2,
      })),
      ...offsets.map((i) => ({ label: 't' + i, order: i % 2 === 0 ? 2 : 4, classSize: 3 })),
    ],
    rows: [
      {
        label: 'ind',
        values: [
          ...rotations.map((j) => C.rootOfUnity(12, j).add(C.rootOfUnity(12, 5 * j))),
          0,
          0,
          0,
          0,
        ],
      },
    ],
    powerMaps: [2, 3].map((p) => ({
      exponent: p,
      images: [
        ...rotations.map((i) => label(i * p)),
        ...offsets.map((i) => (p === 2 ? label(6 * i) : 't' + ((7 * i) % 4))),
      ],
    })),
  });
}

/** The degree-two dihedral row inflated to D8 × C2. */
export function dihedralProduct(): OrdinaryCharacterTableInput {
  return {
    order: 16,
    columns: [1, 2, 4, 2, 2, 2, 2, 4, 2, 2].map((order, i) => ({
      label: 'a' + i,
      order,
      classSize: [1, 1, 2, 2, 2][i % 5],
    })),
    rows: [{ label: 'rho', values: [2, -2, 0, 0, 0, 2, -2, 0, 0, 0] }],
  };
}

/** Characters of C2^3 in binary coordinates, paired by the standard dot product. */
export function elementaryEight(): OrdinaryCharacterTableInput {
  const v = Array.from({ length: 8 }, (_, i) => i);
  return {
    name: 'E8',
    order: 8,
    columns: v.map((i) => ({ label: String(i), order: i === 0 ? 1 : 2, classSize: 1 })),
    rows: v.map((i) => ({
      label: String(i),
      values: v.map((j) => (-1) ** ((i & j).toString(2).split('1').length - 1)),
    })),
  };
}

// Keep the opaque labels independent of both order and column index.
export const sixteenPositions = [7, 4, 6, 15, 1, 9, 12, 11, 0, 10, 8, 13, 5, 3, 14, 2];
export const sixteenNames = 'QBTYOSAGEINKJLRP';
/** C16 with known odd powers and fourth power, and one optional faithful row. */
export function sixteen(square: boolean, faithful: boolean): OrdinaryCharacterTable {
  const rows: OrdinaryCharacterTableInput['rows'][number][] = [0, 1, 2, 3].map((k) => ({
    label: 'i' + k,
    values: sixteenPositions.map((j) => C.rootOfUnity(4, k * j)),
  }));
  if (faithful) {
    rows.push({ label: 'faithful', values: sixteenPositions.map((j) => C.rootOfUnity(16, j)) });
  }
  const powers = [1, 3, 5, 7, 9, 11, 13, 15, 4];
  if (square) {
    powers.push(2);
  }
  return table({
    order: 16,
    columns: sixteenPositions.map((j) => ({
      label: sixteenNames[j],
      order: j === 0 ? 1 : 16 / (j & -j),
      centralizer: 16,
    })),
    rows,
    powerMaps: powers.map((k) => ({
      exponent: k,
      images: sixteenPositions.map((j) => sixteenNames[(k * j) % 16]),
    })),
  });
}
