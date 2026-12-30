import { it, expect } from 'vitest';
import {
  loadOrdinaryCharacterSelector as open,
  type OrdinaryE6Group,
} from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { action } from '../src/ordinary/representatives/minuscule/Roots.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices } from '../src/ordinary/representatives/Matrix.js';

for (const form of ['split', 'twisted'] as const) {
  it(
    'replays the A2 and D4(a1) component packets in ' + form + ' E6',
    async () => {
      for (const q of [2, 3, 4, 5] as const) {
        const g: OrdinaryE6Group = {
          kind: 'e6',
          isogeny: 'adjoint',
          form,
          ...(q === 2 || q === 4
            ? { characteristic: 2 as const, qMod3: q === 2 ? (2 as const) : (1 as const) }
            : { characteristic: 0 as const, qMod3: q === 3 ? (0 as const) : (2 as const) }),
        };
        const s = await open(g);
        const seen = new Set<string>();
        for (const f of s.classes({ limit: 1600 }).items) {
          if (!['u4', 'u5', 'u12', 'u13', 'u14'].includes(f.label)) {
            continue;
          }
          const r = matrix(s, f.id, q);
          const { word, rotation } = r.minuscule!.roots!;
          const b = fields(q, rotation !== undefined || form === 'twisted').base;
          const u = action(minuscule(6), b).word(word);
          if (rotation !== undefined) {
            expect(matrices(b).conjugate(rotation.conjugator, u)).toEqual(r.unipotent);
          } else {
            expect(u).toEqual(r.unipotent);
          }
          seen.add(JSON.stringify(r.matrix));
        }
        expect(seen.size).toBe(5);
      }
    },
    120000,
  );
}
