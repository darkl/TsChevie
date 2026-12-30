import { turn } from '../src/unipotent/class-functions/selection/Exact.js';
import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';

for (const form of ['split', 'nonsplit'] as const) {
  it(
    'retains both regular Spin central axes at two in ' + form + ' type',
    async () => {
      const s = await open({ kind: 'regular-spin', dimension: 4, form, characteristic: 2 });
      const split = form === 'split';
      for (const family of [
        ...s.characters({ limit: 100 }).items,
        ...s.classes({ limit: 100 }).items,
      ]) {
        const d = s.parameters(family.id);
        if (d.kind !== 'orthogonal-orbits' && d.kind !== 'reciprocal-dual') {
          throw new Error('Expected the regular product');
        }
        expect(d.centralFrobenius).toEqual(
          split
            ? [
                [1, 0],
                [0, 1],
              ]
            : [
                [1, -1],
                [0, -1],
              ],
        );
        const a = s.points(family.id, 4, { limit: 2 });
        const b = s.points(family.id, 4, { offset: 2, limit: 500 });
        const list = [...a.items, ...b.items];
        expect(new Set(list.map((x) => x.key)).size).toBe(Number(s.multiplicity(family.id, 4)));
        for (const p of list) {
          expect(s.replay(p.key)).toEqual(p);
          expect(s.fromParameters(family.id, 4, p.parameters)).toEqual(p);
        }
        const last = list.at(-1);
        if (!last) {
          continue;
        }
        const text = format(s, family.id, { point: last.point });
        expect(parse(s, family.side, text).point?.key).toBe(last.key);
        const scalar = last.parameters.values.slice(0, -2);
        expect(() => s.fromParameters(family.id, 4, { values: [...scalar, 3, 0] })).toThrow();
        expect(() =>
          s.fromParameters(family.id, 4, { values: [...scalar, 0, split ? 3 : 5] }),
        ).toThrow();
        if (family.side === 'class') {
          const x = matrix(s, family.id, 4, { point: last.point });
          expect(x.matrix).toHaveLength(4);
          expect(x.centralFactor?.matrix).toHaveLength(split ? 2 : 4);
          expect(x.point.key).toBe(last.key);
        }
      }
    },
    60000,
  );

  it(
    'separates the entire ' + form + ' central torus by its matrix action',
    async () => {
      const s = await open({ kind: 'regular-spin', dimension: 6, form, characteristic: 2 });
      const f = s
        .classes({ limit: 100 })
        .items.find(
          (x) => x.domain.kind === 'orthogonal-class' && x.domain.plusOne?.partition.length === 6,
        )!;
      for (const q of [2, 4, 8]) {
        const classes = s.points(f.id, q, { limit: 100 }).items;
        const seen = new Set<string>();
        for (const { key } of classes) {
          const x = matrix(s, f.id, q, { key });
          expect(x.matrix).toEqual(
            Array.from({ length: 6 }, (_, i) =>
              Array.from({ length: 6 }, (_, j) => Number(i === j)),
            ),
          );
          const factor = x.centralFactor!;
          seen.add(JSON.stringify(factor.matrix));
          // Check qF(t)=t in the original lattice without a second torus call.
          const [a, b] = factor.turns.map(turn);
          const h = Number(form === 'nonsplit');
          expect(a.mul(q - 1).sub(b.mul(q * h)).denominator).toBe(1n);
          expect(b.mul(q * (1 - 2 * h) - 1).denominator).toBe(1n);
        }
        expect(seen.size).toBe((q - 1) * (q - 1 + 2 * Number(form === 'nonsplit')));
      }
    },
    60000,
  );
}
