import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
  type OrdinaryE7Group,
} from '../src/ordinary/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { reflectionWord } from '../src/rootdata/semisimple/geometric/SemisimpleWeyl.js';

const cases: [OrdinaryE6Group | OrdinaryE7Group, number][] = [
  [{ kind: 'e6', characteristic: 2, form: 'twisted', qMod3: 2, isogeny: 'adjoint' }, 2],
  [{ kind: 'e6', characteristic: 2, form: 'split', qMod3: 1, isogeny: 'regular' }, 4],
  [{ kind: 'e7', characteristic: 0, qMod12: 3, isogeny: 'regular' }, 3],
];
for (const [group, q] of cases) {
  it(
    'resolves cyclic stabilizers and obstructions in ' + JSON.stringify(group),
    async () => {
      const s = await open(group),
        W = new Coxeter('E', group.kind === 'e6' ? 6 : 7);
      const actual = new Map<string, string>();
      function rebuild(word: string) {
        const key = actual.get(word);
        if (key !== undefined) {
          return key;
        }
        const v = Array.from(word.matchAll(/([sr])(\d+)/g), (m) =>
          m[1] === 's' ? [Number(m[2])] : reflectionWord(W.datum, Number(m[2])),
        ).flat();
        const k = String(W.wordtomat(v));
        actual.set(word, k);
        return k;
      }
      for (const side of ['class', 'character'] as const) {
        let offset: number | null = 0,
          examples = 0;
        const seen = new Set<string>();
        while (offset !== null) {
          const page = (side === 'class' ? s.classes : s.characters)({ offset, limit: 256 });
          offset = page.nextOffset;
          for (const f of page.items) {
            const d = f.domain;
            if (d.kind !== 'exceptional-centre') {
              continue;
            }
            const body = format(s, f.id);
            expect(body).not.toMatch(/ #\d+/);
            expect(seen.has(body), body).toBe(false);
            seen.add(body);
            const term = /\b[TF]\(([sr0-9]+)\)/.exec(body);
            if (term && d.embedding) {
              expect(rebuild(term[1])).toBe(String(W.wordtomat(d.embedding.twist)));
            }
            if (d.cubic !== undefined && side === 'class' && d.cubic.residue !== 0) {
              expect(body).toContain('obs(' + d.cubic.residue + ')');
            }
            if (d.component === undefined) {
              continue;
            }
            const match = /C[23]\(([rs0-9]+)\)/.exec(body);
            expect(match, body).not.toBeNull();
            expect(rebuild(match![1])).toBe(String(d.component));
            expect(parse(s, side, body).family.id).toBe(f.id);
            if (examples < 4 && s.multiplicity(f.id, q) !== '0') {
              const p = s.points(f.id, q, { limit: 1 }).items[0];
              expect(parse(s, side, format(s, f.id, { point: p.point })).point?.key).toBe(p.key);
              expect(parse(s, side, format(s, f.id, { legacy: true })).family.id).toBe(f.id);
              examples++;
            }
          }
        }
        if (group.isogeny === 'regular' || side === 'class') {
          expect(examples).toBeGreaterThan(0);
        }
      }
    },
    240000,
  );
}
