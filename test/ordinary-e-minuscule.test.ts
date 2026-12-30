import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { equal, identity, matrices } from '../src/ordinary/representatives/Matrix.js';

type Group = OrdinaryE6Group | OrdinaryE7Group;
const examples: [Group, number][] = [
  [{ kind: 'e6', characteristic: 2, form: 'split', qMod3: 2, isogeny: 'adjoint' }, 2],
  [{ kind: 'e6', characteristic: 2, form: 'twisted', qMod3: 2, isogeny: 'regular' }, 2],
  [{ kind: 'e6', characteristic: 0, form: 'split', qMod3: 0, isogeny: 'simply-connected' }, 3],
  [{ kind: 'e6', form: 'split', characteristic: 2, qMod3: 1, isogeny: 'simply-connected' }, 4],
  [{ kind: 'e6', form: 'twisted', characteristic: 0, qMod3: 2, isogeny: 'adjoint' }, 5],
  [{ kind: 'e7', characteristic: 2, qMod3: 2, isogeny: 'simple' }, 2],
  [{ kind: 'e7', characteristic: 0, qMod12: 3, isogeny: 'regular' }, 3],
];
for (const [group, q] of examples) {
  it(
    'recovers the regular semisimple spectrum in ' + JSON.stringify(group),
    async () => {
      const s = await open(group),
        twisted = group.kind === 'e6' && group.form === 'twisted',
        b = fields(q, twisted).base;
      const a = matrices(b, twisted ? q : 1);
      const sectors = new Set<string>();
      let count = 0;
      for (const f of s.classes({ limit: 1000 }).items) {
        const d = f.domain;
        if (
          d.kind !== 'exceptional-centre' ||
          d.centralizerType !== 'T' ||
          s.multiplicity(f.id, q) === '0'
        ) {
          continue;
        }
        const p = s.points(f.id, q, { limit: 1 }).items[0];
        const r = matrix(s, f.id, q, { key: p.key });
        expect(r.point).toEqual(p);
        expect(r.field.order).toBe(b.size);
        expect(r.matrix.length).toBe(group.kind === 'e6' ? 27 : 56);
        expect(equal(r.semisimple, r.matrix)).toBe(true);
        expect(equal(r.unipotent, identity(r.matrix.length))).toBe(true);
        expect(equal(a.power(r.matrix, BigInt(r.minuscule!.order)), r.unipotent)).toBe(true);
        if (twisted || group.kind === 'e7') {
          a.checkForm(r.matrix, r.gram!, r.multiplier);
        }
        sectors.add(r.minuscule!.scalar);
        if (++count >= 5 && sectors.size >= (group.isogeny === 'regular' ? 2 : 1)) {
          break;
        }
      }
      expect(count).toBeGreaterThan(2);
      let rankOne = 0;
      const centres = new Set<number>();
      for (const f of s.classes({ limit: 1500 }).items) {
        const d = f.domain;
        if (
          d.kind !== 'exceptional-centre' ||
          s.multiplicity(f.id, q) === '0' ||
          d.centralizerType === 'T'
        ) {
          continue;
        }
        const central = d.centralizerType.toLowerCase() === group.kind;
        const simple = d.centralizerType === 'A1' && f.label === '2';
        const semisimple = f.label.split(',').every((name) => /^(1+|u0|A0:[01])$/.test(name));
        if (!simple && !semisimple) {
          continue;
        }
        if (!central && rankOne >= 2 && q > 2) {
          continue;
        }
        const r = matrix(s, f.id, q);
        expect(equal(r.matrix, a.times(r.semisimple, r.unipotent))).toBe(true);
        expect(equal(r.matrix, a.times(r.unipotent, r.semisimple))).toBe(true);
        if (central) {
          centres.add(r.matrix[0][0]);
          expect(
            r.matrix.every((row, i) => row.every((x, j) => x === Number(i === j) * r.matrix[0][0])),
          ).toBe(true);
        }
        if (simple) {
          rankOne++;
          expect(equal(r.unipotent, identity(r.matrix.length))).toBe(false);
          expect(
            equal(a.power(r.unipotent, BigInt(b.data.characteristic)), identity(r.matrix.length)),
          ).toBe(true);
        } else {
          expect(equal(r.matrix, r.semisimple)).toBe(true);
        }
      }
      expect(rankOne).toBeGreaterThan(0);
      if (group.kind === 'e6' && q === 4) {
        expect(centres.size).toBe(3);
      }
      if (group.isogeny === 'regular') {
        expect(sectors.size).toBeGreaterThan(1);
      }
    },
    180000,
  );
}
