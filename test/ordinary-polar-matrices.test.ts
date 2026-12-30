import { it, expect } from 'vitest';
import { classicalSpringerData } from '../src/unipotent/classical/springer/ClassicalSpringer.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices } from '../src/ordinary/representatives/Matrix.js';
import { symplecticTwo } from '../src/ordinary/representatives/Two.js';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { sp4CycleColumns, sp4CycleTypes, sp4Cycle } from './fixtures/sp4-two.js';

it('matches all six unipotent classes of Sp4(2) on the six odd forms', async () => {
  const s = await open({ kind: 'sp', rank: 2, characteristic: 2 });
  const order = [0, 1, 3, 2];
  for (const [i, label] of sp4CycleColumns.entries()) {
    const f = s.classes().items.find((c) => c.label === 'unique ' + label)!;
    const a = matrix(s, f.id, 2).matrix;
    const columns = order.map((j) => order.reduce((v, k, l) => v + (a[k][j] << l), 0));
    expect(sp4Cycle(columns), label).toEqual(sp4CycleTypes[i]);
  }
});

it('separates the two odd-pair twists in Sp6(2) by invariant quadratic refinements', async () => {
  const s = await open({ kind: 'sp', rank: 3, characteristic: 2 });
  for (const label of ['33(11)', '33(2)']) {
    const f = s.classes({ limit: 100 }).items.find((c) => c.label === 'unique ' + label)!;
    const a = matrix(s, f.id, 2).matrix;
    const vectors = Array.from({ length: 64 }, (_, i) =>
      Array.from({ length: 6 }, (_, j) => (i >> j) & 1),
    );
    function quadratic(x: number[]) {
      return (x[0] * x[5]) ^ (x[1] * x[4]) ^ (x[2] * x[3]);
    }
    const forms = vectors.filter((t) =>
      a.every((_, j) => {
        const y = a.map((row) => row[j]);
        return y.reduce((v, x, i) => v ^ (x * t[i]), quadratic(y)) === t[j];
      }),
    );
    expect(forms).toHaveLength(4);
    expect(forms.map(quadratic)).toEqual(Array(4).fill(Number(label === '33(2)')));
  }
});

it('uses precisely the proper characteristic-two Springer intervals through rank eight', () => {
  const b = fields(4, false).base,
    a = matrices(b);
  for (let rank = 1; rank <= 8; rank++) {
    for (const c of classicalSpringerData('C', rank, false, 2).classes) {
      const m = {
        kind: 'block',
        rank,
        sign: 1,
        label: c.name,
        partition: c.partition,
        epsilonZeroParts: c.epsilonZeroParts!,
      } as const;
      const signatures = new Set<string>();
      for (let i = 0; i < c.componentGroupOrder; i++) {
        const blocks = symplecticTwo(b, { ...m, componentIndex: i });
        signatures.add(JSON.stringify(blocks.map((x) => x.h)));
        expect(blocks.reduce((n, x) => n + x.h.length, 0)).toBe(2 * rank);
        for (const x of blocks) {
          a.solve(x.h);
          a.checkForm(x.u, x.h);
          expect(x.h.every((row, j) => row[j] === 0 && row.every((v, k) => v === x.h[k][j]))).toBe(
            true,
          );
        }
      }
      expect(signatures.size, c.name).toBe(c.componentGroupOrder);
      expect(
        () => symplecticTwo(b, { ...m, componentIndex: c.componentGroupOrder }),
        c.name,
      ).toThrow('Inconsistent');
    }
  }
}, 60000);

for (const kind of ['spin', 'omega', 'pomega', 'gspin'] as const) {
  it('transports ' + kind + '5 through its bijective characteristic-two isogeny', async () => {
    const target = await open({ kind, dimension: 5, form: 'split', characteristic: 2 });
    let group: 'GSO' | 'SO' = 'SO';
    if (kind === 'gspin') {
      group = 'GSO';
    }
    const vector = await open({
      kind: 'orthogonal',
      group,
      dimension: 5,
      form: 'split',
      characteristic: 2,
    });
    const columns = vector.classes({ limit: 100 }).items;
    for (const [i, f] of target.classes({ limit: 100 }).items.entries()) {
      expect(f.label).toBe(columns[i].label);
      const x = target.points(f.id, 4, { limit: 2 }).items.at(-1);
      if (x === undefined) {
        continue;
      }
      const a = matrix(target, f.id, 4, { key: x.key });
      const b = matrix(vector, columns[i].id, 4, { point: x.point });
      expect(a.matrix).toEqual(b.matrix);
      expect(a.point.key).toBe(x.key);
      expect(a.point.key).not.toBe(b.point.key);
    }
  });
}
for (const group of ['SO', 'GSO', 'O', 'GO', 'PGO', 'PSO', 'PO-image', 'PSO-image'] as const) {
  it(
    'lifts the radical and preserves Q on ' + group + '5(4)',
    async () => {
      const s = await open({
        kind: 'orthogonal',
        dimension: 5,
        form: 'split',
        characteristic: 2,
        group,
      });
      // Independent arithmetic with z²=z+1.
      function mul(x: number, y: number) {
        const z = x >> 1;
        return (x * (y & 1)) ^ ((((x & 1) * 2) ^ (z * 3)) * (y >> 1));
      }
      function Q(x: number[]) {
        return mul(x[0], x[4]) ^ mul(x[1], x[3]) ^ mul(x[2], x[2]);
      }
      for (const f of s.classes({ limit: 100 }).items) {
        if (s.multiplicity(f.id, 4) === '0') {
          continue;
        }
        const p = s.points(f.id, 4, { limit: 2 });
        const a = matrix(s, f.id, 4, { key: p.items.at(-1)!.key });
        if (group === 'GO' || group === 'GSO') {
          expect(a.multiplier).toBe(3);
          expect(a.matrix[2][2]).toBe(2);
        }
        expect(a.quadratic?.[2][2]).toBe(1);
        expect(a.gram?.[2]).toEqual([0, 0, 0, 0, 0]);
        expect(
          a.primary.reduce(
            (n, p) =>
              n +
              p.degree *
                p.partition.reduce((x, y) => x + y, 0) *
                (1 + Number(p.sign !== undefined)),
            0,
          ),
        ).toBe(5);
        for (let i = 0; i < 1024; i++) {
          const x = Array.from({ length: 5 }, (_, j) => (i >> (2 * j)) & 3);
          const y = a.matrix.map((row) => row.reduce((v, t, j) => v ^ mul(t, x[j]), 0));
          if (Q(y) !== mul(a.multiplier ?? 1, Q(x))) {
            throw new Error(f.label);
          }
        }
      }
    },
    60000,
  );
}
