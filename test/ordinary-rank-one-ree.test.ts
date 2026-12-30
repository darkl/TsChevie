import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  parseOrdinaryLabel as parse,
  formatOrdinaryLabel as fmt,
} from '../src/ordinary/notation/index.js';
import { rootLabel } from '../src/unipotent/class-functions/irreducible/ree-g2/Marks.js';
import { reeSylow } from '../src/ordinary/representatives/SmallRee.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import {
  identity,
  matrices,
  reversal,
  type Matrix,
} from '../src/ordinary/representatives/Matrix.js';

function centralizer(q: number, label: string) {
  if (q === 3) {
    if (label === 'X') {
      return 27;
    }
    if (label === 'J') {
      return 24;
    }
    if (label.startsWith('JT')) {
      return 6;
    }
    if (label.startsWith('Y')) {
      return 9;
    }
    if (label.startsWith('T')) {
      return 18;
    }
    return 7;
  }
  switch (label) {
    case 'involution':
      return q * q;
    case '+':
    case '-':
      return 2 * q;
    case 'split':
      return q - 1;
    case 'minus':
      return q + 1 - Math.sqrt(2 * q);
    case 'plus':
      return q + 1 + Math.sqrt(2 * q);
  }
  throw new Error('Unknown class');
}

for (const q of [2, 3, 8]) {
  it(
    'enumerates disjoint rational conjugation orbits in the small fixed group at ' + q,
    async () => {
      const s = await open(q === 3 ? { kind: 'ree-g2', mParity: 0 } : { kind: 'suzuki' });
      const b = fields(q, false).base;
      const n = q === 3 ? 7 : 4;
      const order = q === 3 ? 1512 : q * q * (q * q + 1) * (q - 1);
      const a = matrices(b);
      const inputs = s.classes({ limit: 40 }).items.flatMap((f) =>
        s.points(f.id, q, { limit: 100 }).items.map((item) => {
          const x = matrix(s, f.id, q, { key: item.key });
          expect(x.matrix).toEqual(a.times(x.unipotent, x.semisimple));
          expect(x.determinant).toBe(1);
          expect(x.matrix.length).toBe(n);
          expect(parse(s, 'class', fmt(s, f.id, { point: item.point })).point?.key).toBe(item.key);
          return { label: f.label, g: x.matrix };
        }),
      );
      expect(inputs.length).toBe(q === 3 ? 11 : q + 3);
      const w = reversal(n);
      if (q === 3) {
        for (const i of [1, 3, 5]) {
          w[i][6 - i] = 2;
        }
      }
      const gens: Matrix[] = [
        w,
        ...inputs
          .filter(({ label }) => ['+', 'X', 'Y', 'T', 'J', 'split'].includes(label))
          .map((x) => x.g),
      ];
      const generators = gens.map((g) => ({ g, h: a.solve(g).inverse }));
      const seen = new Set<string>();
      for (const { g, label } of inputs) {
        expect(seen.has(g.join()), label).toBe(false);
        const orbit: Matrix[] = [g];
        seen.add(g.join());
        for (const y of orbit) {
          for (const { g, h } of generators) {
            const z = a.times(g, a.times(y, h)),
              key = z.join();
            if (!seen.has(key)) {
              orbit.push(z);
              seen.add(key);
            }
          }
        }
        expect(orbit.length, label).toBe(label === '1' ? 1 : order / centralizer(q, label));
      }
      expect(seen.size).toBe(order);
    },
    120000,
  );
}

it('keeps both order-four signs and every torus order over 32', async () => {
  const s = await open({ kind: 'suzuki' });
  const a = matrices(fields(32, false).base);
  const get = (name: string) => matrix(s, s.classes().items.find((f) => f.label === name)!.id, 32);
  expect(a.times(get('+').matrix, get('-').matrix)).toEqual(identity(4));
  for (const label of ['plus', 'minus', 'split']) {
    expect(a.power(get(label).matrix, BigInt(centralizer(32, label)))).toEqual(identity(4));
  }
}, 60000);

it('keeps the pinned T and all three trace classes at 27', async () => {
  const s = await open({ kind: 'ree-g2', mParity: 1 });
  const b = fields(27, false).base,
    a = matrices(b);
  const get = (name: string) => matrix(s, s.classes().items.find((f) => f.label === name)!.id, 27);
  expect(a.times(get('T').matrix, get('T^-1').matrix)).toEqual(identity(7));
  const names = ['Y', 'YT', 'YT^-1'];
  expect(new Set(names.map((n) => get(n).matrix.join())).size).toBe(3);
  const field = {
    zero: 0,
    one: 1,
    add: b.add,
    multiply: b.mul,
    equal: (x: number, y: number) => x === y,
  };
  for (const name of [...names, 'X', 'T', 'T^-1', 'JT', 'JT^-1']) {
    const { t, u, v, involution } = get(name).natural!.ree!;
    const type = rootLabel(
      27,
      1,
      field,
      involution ? { kind: 'involution', u } : { kind: 'unipotent', t, u, v },
    );
    expect(type).toBe(name);
  }
  // The commutator sign matches the pinned Ree coordinates.
  for (const t of [1, b.generator]) {
    const u = b.add(t, 1);
    expect(a.times(reeSylow(b, 0, u, 0), reeSylow(b, t, 0, 0))).toEqual(
      reeSylow(b, t, u, b.neg(b.mul(u, t))),
    );
  }
  for (const [label, t] of [
    ['R', 26],
    ['V', 19],
    ['W', 37],
    ['S', 28],
  ] as const) {
    expect(a.power(get(label).matrix, BigInt(t))).toEqual(identity(7));
  }
}, 120000);
