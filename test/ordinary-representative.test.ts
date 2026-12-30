import { expect, it } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryGroup,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';

type Matrix = readonly (readonly number[])[];
const primeProduct = (a: Matrix, b: Matrix, p: number) =>
  a.map((row) => row.map((_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0) % p));
function det2(a: Matrix, p: number) {
  return (((a[0][0] * a[1][1] - a[0][1] * a[1][0]) % p) + p) % p;
}

it('realizes both determinant cuts of SL2(5) as two different rational orbits', async () => {
  const s = await open({ kind: 'sl', dimension: 2, fieldIndex: 4 });
  const split = s.classes().items.filter((f) => f.label.startsWith('1:[2]'));
  const [a, b] = split.map((f) =>
    representative(s, f.id, 5, { parameters: { values: [], root: 0 } }),
  );
  expect(a.matrix).toEqual([
    [1, 1],
    [0, 1],
  ]);
  expect(b.matrix).toEqual([
    [1, 2],
    [0, 1],
  ]);
  const conjugators: Matrix[] = [];
  for (let i = 0; i < 625; i++) {
    const m = [
      [i % 5, Math.floor(i / 5) % 5],
      [Math.floor(i / 25) % 5, Math.floor(i / 125)],
    ];
    if (det2(m, 5) === 1) {
      conjugators.push(m);
    }
  }
  expect(conjugators).toHaveLength(120);
  for (const x of conjugators) {
    expect(primeProduct(x, a.matrix, 5)).not.toEqual(primeProduct(b.matrix, x, 5));
  }
  expect(representative(s, split[0].id, 5, { parameters: { values: [], root: 1 } }).matrix).toEqual(
    [
      [4, 4],
      [0, 4],
    ],
  );
  expect(() =>
    representative(s, split[0].id, 5, { point: { fieldSize: 5, classCoordinates: [1] } }),
  ).toThrow(/determinant/);
  expect(() => representative(s, s.characters().items[0].id, 5)).toThrow(/class/);
});

it('constructs all GL2(3) conjugacy classes independently of a character table', async () => {
  const s = await open({ kind: 'gl', dimension: 2 });
  const seen = new Set<string>();
  for (const f of s.classes().items) {
    for (const { key } of s.points(f.id, 3).items) {
      const a = representative(s, f.id, 3, { key });
      const orbit = new Set<string>();
      for (let i = 0; i < 81; i++) {
        const x = [
          [i % 3, Math.floor(i / 3) % 3],
          [Math.floor(i / 9) % 3, Math.floor(i / 27)],
        ];
        const d = det2(x, 3);
        if (d === 0) {
          continue;
        }
        const inverse = [
          [x[1][1], 3 - x[0][1]],
          [3 - x[1][0], x[0][0]],
        ].map((row) => row.map((v) => (v * d) % 3));
        const m = primeProduct(primeProduct(x, a.matrix, 3), inverse, 3);
        expect(det2(m, 3)).toBeGreaterThan(0);
        orbit.add(m.join());
      }
      for (const x of orbit) {
        expect(seen.has(x)).toBe(false);
        seen.add(x);
      }
    }
  }
  expect(seen.size).toBe(48);
});

const cases: readonly [OrdinaryGroup, number][] = [
  [{ kind: 'gl', dimension: 4 }, 4],
  [{ kind: 'gu', dimension: 4 }, 2],
  [{ kind: 'sl', dimension: 4, fieldIndex: 2 }, 3],
  [{ kind: 'su', dimension: 3, fieldIndex: 3 }, 2],
  [{ kind: 'psl', dimension: 3, fieldIndex: 3 }, 4],
  [{ kind: 'psu', dimension: 3, fieldIndex: 6 }, 5],
  [{ kind: 'pgl', dimension: 3, fieldIndex: 3 }, 4],
  [{ kind: 'pgu', dimension: 3, fieldIndex: 6 }, 5],
  [{ kind: 'type-a', dimension: 4, form: 'linear', kernelOrder: 2, fieldIndex: 2 }, 3],
  [
    {
      kind: 'type-a',
      dimension: 2,
      form: 'unitary',
      kernelOrder: 2,
      fieldIndex: 4,
      kernelCoordinates: [1],
      frobenius: [[-1]],
    },
    3,
  ],
];
for (const [group, q] of cases) {
  it(
    'constructs and validates every nonempty ' + group.kind + ' family at ' + q,
    async () => {
      const s = await open(group);
      let checked = 0;
      for (const f of s.classes({ limit: 256 }).items) {
        if (s.multiplicity(f.id, q) === '0') {
          continue;
        }
        const result = representative(s, f.id, q);
        expect(result.matrix.length).toBe('dimension' in group && group.dimension);
        expect(representative(s, f.id, q, { point: result.point.point })).toEqual(result);
        expect(result.point.id).toBe(f.id);
        expect(JSON.parse(JSON.stringify(result))).toEqual(result);
        const mark = f.marks.find((m) => m.kind === 'determinant-class');
        if (mark?.kind === 'determinant-class') {
          expect(result.lift).toMatchObject({
            labelPower: mark.labelPower,
            obstruction: mark.obstruction,
            determinantExponent: mark.determinantExponent,
          });
          if (mark.determinantExponent === 0) {
            expect(result.determinant).toBe(1);
          }
        }
        checked++;
      }
      expect(checked).toBeGreaterThan(0);
    },
    30000,
  );
}
it('recovers every rational SU2(3) orbit in the anti-diagonal Hermitian model', async () => {
  const s = await open({ kind: 'su', dimension: 2, fieldIndex: 4 });
  // Direct F9 arithmetic for z²+z+2=0. Conjugation sends z to 2−z.
  const lo = (x: number) => x % 3;
  const hi = (x: number) => Math.floor(x / 3);
  const code = (x: number, y: number) => ((x + 90) % 3) + 3 * ((y + 90) % 3);
  const add = (x: number, y: number) => code(lo(x) + lo(y), hi(x) + hi(y));
  const mul = (x: number, y: number) =>
    code(lo(x) * lo(y) + hi(x) * hi(y), lo(x) * hi(y) + lo(y) * hi(x) - hi(x) * hi(y));
  const bar = (x: number) => code(lo(x) - hi(x), -hi(x));
  const product = (a: Matrix, b: Matrix) =>
    a.map((row) => row.map((_, i) => add(mul(row[0], b[0][i]), mul(row[1], b[1][i]))));
  const inverse = (a: Matrix) => [
    [bar(a[1][1]), bar(a[0][1])],
    [bar(a[1][0]), bar(a[0][0])],
  ];
  const group: Matrix[] = [];
  for (let i = 0; i < 6561; i++) {
    const m = [
      [i % 9, Math.floor(i / 9) % 9],
      [Math.floor(i / 81) % 9, Math.floor(i / 729)],
    ];
    if (
      add(mul(m[0][0], m[1][1]), mul(2, mul(m[0][1], m[1][0]))) === 1 &&
      product(inverse(m), m).join() === '1,0,0,1'
    ) {
      group.push(m);
    }
  }
  expect(group.length).toBe(24);
  const elements = new Set(group.map((m) => m.join()));
  let classes = 0;
  for (const f of s.classes().items) {
    for (const { key } of s.points(f.id, 3).items) {
      const g = representative(s, f.id, 3, { key });
      expect(g.field.tower[0].polynomial).toEqual([2, 1, 1]);
      expect(elements.has(g.matrix.join())).toBe(true);
      for (const x of group) {
        elements.delete(product(product(x, g.matrix), inverse(x)).join());
      }
      classes++;
    }
  }
  expect(classes).toBe(7);
  expect(elements.size).toBe(0);
});

it('preserves Jordan lengths on a mixed degree-two primary, including in characteristic two', async () => {
  const s = await open({ kind: 'gl', dimension: 4 });
  const f = s.classes().items.find((x) => x.label === '2:[2]')!;
  const a = representative(s, f.id, 2, { parameters: { values: [1] } });
  expect(a.unipotent).toEqual([
    [1, 1, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 1],
    [0, 0, 0, 1],
  ]);
  const square = primeProduct(a.semisimple, a.semisimple, 2);
  expect(primeProduct(square, a.semisimple, 2)).toEqual([
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]);
  expect(primeProduct(a.matrix, primeProduct(a.matrix, a.matrix, 2), 2)).toEqual(a.unipotent);
});
