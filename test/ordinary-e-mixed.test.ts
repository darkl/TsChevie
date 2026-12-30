import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { equal, identity, matrices } from '../src/ordinary/representatives/Matrix.js';
import { verifyChains } from './ordinary-e-strings.js';
import { marked } from '../src/ordinary/representatives/minuscule/Local.js';

const cases: [OrdinaryE6Group | OrdinaryE7Group, number][] = [
  [{ kind: 'e6', characteristic: 2, form: 'split', qMod3: 2, isogeny: 'adjoint' }, 2],
  [{ kind: 'e6', characteristic: 2, form: 'twisted', qMod3: 2, isogeny: 'adjoint' }, 2],
  [{ kind: 'e6', characteristic: 0, form: 'split', qMod3: 0, isogeny: 'adjoint' }, 3],
  [{ kind: 'e6', characteristic: 2, form: 'split', qMod3: 1, isogeny: 'simply-connected' }, 4],
  [{ kind: 'e6', characteristic: 0, form: 'twisted', qMod3: 2, isogeny: 'regular' }, 5],
  [{ kind: 'e7', characteristic: 2, qMod3: 2, isogeny: 'adjoint' }, 2],
];
for (const [g, q] of cases) {
  it(
    'constructs unmarked mixed type A returns in ' + JSON.stringify(g),
    async () => {
      const s = await open(g),
        b = fields(q, g.kind === 'e6' && g.form === 'twisted').base,
        a = matrices(b);
      let offset: number | null = 0,
        constructed = 0,
        checked = 0;
      const missing = new Set<string>();
      while (offset !== null) {
        const page = s.classes({ limit: 256, offset });
        offset = page.nextOffset;
        for (const f of page.items) {
          if (q > 2 && checked >= 8) {
            break;
          }
          const d = f.domain;
          if (
            d.kind !== 'exceptional-centre' ||
            !/^A[1-7](\+A[1-7])*$/.test(d.centralizerType) ||
            marked(g, f) ||
            !/[2-8]/.test(f.label) ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const parts = f.label.split(',').flatMap((name) => name.split('').map(Number));
          let x;
          try {
            x = matrix(s, f.id, q);
          } catch (err) {
            if (err instanceof RangeError && err.message.includes('Unsupported rational')) {
              missing.add(d.centralizerType + ' ' + f.label + ' ' + d.embedding!.twist.join(''));
              continue;
            }
            throw new Error(d.centralizerType + ' ' + f.label + ' ' + d.embedding!.twist.join(''), {
              cause: err,
            });
          }
          let order = 1;
          while (order < Math.max(...parts)) {
            order *= b.data.characteristic;
          }
          const one = identity(x.matrix.length);
          expect(equal(a.power(x.unipotent, BigInt(order)), one)).toBe(true);
          expect(equal(a.power(x.unipotent, BigInt(order / b.data.characteristic)), one)).toBe(
            false,
          );
          expect(equal(a.times(x.unipotent, x.semisimple), x.matrix)).toBe(true);
          expect(x.point.key).toBe(s.points(f.id, q, { limit: 1 }).items[0].key);
          checked += verifyChains(g, q, f, x);
          constructed++;
        }
      }
      expect([...missing]).toEqual([]);
      expect(checked).toBeGreaterThan(0);
      expect(constructed).toBeGreaterThan(0);
    },
    240000,
  );
}
