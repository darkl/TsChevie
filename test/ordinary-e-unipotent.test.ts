import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';

// Korhonen, Jordan blocks of unipotent elements, characteristic two,
// https://korhonenmikko.github.io/tablechar2.html#typeE, ω₁ and ω₇.
const e6 = new Map<string, string>([
  ['u1', '1^15 2^6'],
  ['u2', '1^7 2^10'],
  ['u3', '1^3 2^12'],
  ['u4', '1^9 3^6'],
  ['u5', '1^9 3^6'],
  ['u12', '1^3 4^6'],
  ['u13', '1^3 4^6'],
  ['u14', '1^3 4^6'],
  ['u6', '1^3 2^4 3^4 4'],
  ['u7', '1 3^6 4^2'],
  ['u8', '1 2^6 3^2 4^2'],
  ['u9', '1^5 2 4^5'],
  ['u10', '1 2^2 3^2 4^4'],
  ['u11', '1 2^3 4^5'],
  ['u15', '1^2 3 5^3 7'],
  ['u16', '1^3 2^3 6^3'],
  ['u17', '1^3 2^3 6^3'],
  ['u21', '1 5^2 8^2'],
  ['u22', '1 5^2 8^2'],
  ['u24', '1 2 8^3'],
  ['u18', '2 3 4 5 6 7'],
  ['u19', '1 6^3 8'],
  ['u20', '1 4^3 6 8'],
  ['u23', '1 2 8^3'],
  ['u25', '5 9 13'],
  ['u26', '1 10 16'],
  ['u27', '1 10 16'],
]);
const e7 = new Map<string, string>([
  ['A1:1', '1^32 2^12'],
  ...['1', '(12)'].map((mark): [string, string] => ['A2:' + mark, '1^20 3^12']),
  ...['1', '(12)'].map((mark): [string, string] => ['A2+A1:' + mark, '1^8 2^8 3^8 4^2']),
  ...['1', '(12)'].map((mark): [string, string] => ['A4:' + mark, '1^6 3^2 5^6 7^2']),
  ...['1', '(12)'].map((mark): [string, string] => [
    'A4+A1:' + mark,
    '1^2 2^2 3^2 4^2 5^2 6^2 7^2',
  ]),
  ...['1', '(12)'].map((mark): [string, string] => ['A6:' + mark, '5^2 7^2 8^4']),
  ...['1', '(12)', '(123)'].map((mark): [string, string] => ['D4(a1):' + mark, '1^8 4^12']),
  ...['1', '(12)'].map((mark): [string, string] => ['D4(a1)+A1:' + mark, '2^4 4^12']),
  ...['1', '(12)'].map((mark): [string, string] => ['D5(a1):' + mark, '1^4 4^6 6^2 8^2']),
  ...['1', '(12)'].map((mark): [string, string] => ['E6(a1):' + mark, '1^2 5^2 9^2 13^2']),
  ['2A1:1', '1^16 2^20'],
  ["3A1':1", '1^8 2^24'],
  ["3A1'':1", '2^28'],
  ['4A1:1', '2^28'],
  ['A2+2A1:1', '1^4 2^12 3^4 4^4'],
  ['A2+3A1:1', '2^16 4^6'],
  ['2A2:1', '1^4 3^12 4^4'],
  ['A3:1', '1^12 2^2 4^10'],
  ["(A3+A1)':1", '1^4 2^6 4^10'],
  ["(A3+A1)'':1", '2^8 4^10'],
  ['2A2+A1:1', '1^4 2^4 3^4 4^8'],
  ['A3+2A1:1', '2^8 4^10'],
  ['(A3+A2)2:1', '2^4 4^12'],
  ['A3+A2:1', '2^2 3^4 4^10'],
  ['A3+A2+A1:1', '2^4 4^12'],
  ["A5'':1", '2^2 6^6 8^2'],
  ["A5':1", '1^4 6^6 8^2'],
  ['A4+A2:1', '3^4 4^4 7^4'],
  ['D5(a1)+A1:1', '2^2 4^6 6^2 8^2'],
  ['D6(a1)+A1:1', '4^2 8^6'],
  ['D6(a2):1', '2^2 6^6 8^2'],
  ["(A5+A1)'':1", '2^2 6^6 8^2'],
  ...[0, 1].map((j): [string, string] => ['D4:y85@' + j, '1^8 2^6 6^6']),
  ...[0, 1].map((j): [string, string] => ['D4+A1:y77@' + j, '2^10 6^6']),
  ...[0, 1].map((j): [string, string] => ['D5:y52@' + j, '1^4 2^2 8^6']),
  ...[0, 1].map((j): [string, string] => ['D5+A1:y38@' + j, '2^4 8^6']),
  ...[0, 1].map((j): [string, string] => ['D6(a1):y41@' + j, '4^2 8^6']),
  ...[0, 1].map((j): [string, string] => ['D6:y28@' + j, '2^3 6 10^3 14']),
  ...[0, 1].map((j): [string, string] => ['E6:y21@' + j, '1^4 10^2 16^2']),
  ...[0, 1].map((j): [string, string] => ['E7(a2):y13@' + j, '2^2 10^2 16^2']),
  ...[0, 1].map((j): [string, string] => ['E7(a1):y10@' + j, '10 14 16^2']),
  ...['1', '(12)'].map((mark): [string, string] => ["(A5+A1)':" + mark, '1^4 5^4 8^4']),
  ...['1', '(12)'].map((mark): [string, string] => ['D6+A1:' + mark, '6^2 8^2 14^2']),
  ...['1', '(12)', '(123)'].map((mark): [string, string] => [
    'D6(a2)+A1:' + mark,
    '2^2 4^2 6^2 8^4',
  ]),
  ...Array.from({ length: 4 }, (_, i): [string, string] => ['E7:y1@' + i, '2 10 18 26']),
]);
function check(u: Matrix, shape: string, twisted: boolean) {
  const b = fields(2, twisted).base;
  const a = matrices(b),
    n = u.length;
  const parts = shape.split(' ').flatMap((c) => {
    const [k, h = 1] = c.split('^').map(Number);
    return Array<number>(h).fill(k);
  });
  const z = u.map((row, i) => row.map((x, j) => x ^ Number(i === j)));
  let v: Matrix = identity(n);
  for (let k = 0; k <= Math.max(...parts); k++) {
    const rows = v.map((r) => r.slice());
    let rank = 0;
    for (let j = 0; j < n; j++) {
      const i = rows.findIndex((r, l) => l >= rank && r[j] !== 0);
      if (i === -1) {
        continue;
      }
      [rows[i], rows[rank]] = [rows[rank], rows[i]];
      for (let l = rank + 1; l < n; l++) {
        if (rows[l][j] !== 0) {
          const factor = b.mul(rows[l][j], b.inverse(rows[rank][j]));
          rows[l] = rows[l].map((x, c) => b.add(x, b.mul(factor, rows[rank][c])));
        }
      }
      rank++;
    }
    expect(rank, shape + ' at power ' + k).toBe(parts.reduce((s, j) => s + Math.max(0, j - k), 0));
    v = a.times(v, z);
  }
}

const groups: (OrdinaryE6Group | OrdinaryE7Group)[] = [
  { kind: 'e6', form: 'split', isogeny: 'adjoint', characteristic: 2, qMod3: 2 },
  { kind: 'e6', form: 'twisted', isogeny: 'adjoint', characteristic: 2, qMod3: 2 },
  { kind: 'e7', isogeny: 'adjoint', characteristic: 2, qMod3: 2 },
];
for (const g of groups) {
  it(
    'matches the characteristic-two Jordan table in ' + JSON.stringify(g),
    async () => {
      const s = await open(g);
      const cases = new Map(g.kind === 'e6' ? e6 : e7);

      let offset: number | null = 0;
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          const d = f.domain;
          if (d.kind !== 'exceptional-centre' || d.centralizerType.toLowerCase() !== g.kind) {
            continue;
          }
          const shape = cases.get(f.label);
          if (shape === undefined) {
            continue;
          }
          const x = matrix(s, f.id, 2);
          expect(x.matrix).toEqual(x.unipotent);
          expect(x.semisimple).toEqual(identity(x.matrix.length));
          check(x.unipotent, shape, x.field.order !== 2);
          cases.delete(f.label);
        }
      }
      expect([...cases.keys()]).toEqual([]);
    },
    180000,
  );
}

it('separates the three inverse-stable and translated regular labels at three', async () => {
  for (const form of ['split', 'twisted'] as const) {
    const s = await open({ kind: 'e6', form, characteristic: 0, qMod3: 0, isogeny: 'adjoint' });
    const signs = new Set<string>();
    for (const f of s.classes({ limit: 1000 }).items) {
      const t = f.marks.find((m) => m.kind === 'e6-column');
      if (t?.regular === undefined) {
        continue;
      }
      const x = matrix(s, f.id, 3);
      expect(x.minuscule?.roots?.descent?.power ?? 0).toBe(t.regular);
      signs.add(JSON.stringify(x.matrix));
    }
    expect(signs.size).toBe(3);
  }
}, 120000);

it('keeps the scalar and diagonal translation independent on a cubic cover over four', async () => {
  const s = await open({
    kind: 'e6',
    form: 'split',
    characteristic: 2,
    qMod3: 1,
    isogeny: 'simply-connected',
  });
  const seen = new Set<string>();
  let offset: number | null = 0;
  while (offset !== null) {
    const page = s.classes({ offset, limit: 256 });
    offset = page.nextOffset;
    for (const f of page.items) {
      if (f.label !== 'u27') {
        continue;
      }
      const t = f.marks.find((m) => m.kind === 'e6-column')!;
      const x = matrix(s, f.id, 4);
      expect(x.semisimple[0][0]).toBe([1, 2, 3][t.lift!]);
      expect(x.minuscule!.roots!.translation).toBe(t.translation);
      seen.add(JSON.stringify(x.matrix));
    }
  }
  expect(seen.size).toBe(9);
}, 120000);
it('keeps all even E7 unipotent marks distinct under extension to four', async () => {
  const s = await open({ kind: 'e7', isogeny: 'simply-connected', characteristic: 2, qMod3: 1 });
  const labels = new Set<string>(),
    seen = new Set<string>();
  let offset: number | null = 0;
  while (offset !== null) {
    const page = s.classes({ limit: 256, offset });
    offset = page.nextOffset;
    for (const f of page.items) {
      if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E7') {
        continue;
      }
      const x = matrix(s, f.id, 4);
      if (f.label.includes(':y')) {
        expect(x.minuscule?.roots?.descent?.power ?? 0).toBe(Number(f.label.split('@')[1]));
      }
      labels.add(f.label);
      seen.add(JSON.stringify(x.matrix));
    }
  }
  expect(seen.size).toBe(72);
  expect(labels.size).toBe(72);
}, 240000);
