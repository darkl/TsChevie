import { it, expect } from 'vitest';
import { flags } from './ordinary-e7-flags.js';
import { evenE7Green } from '../src/unipotent/class-functions/irreducible/e7/Green.js';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';

// The split D₄ parabolic has one stable Borel over each
// regular projection. Harish-Chandra induction of q²Y therefore
// gives q² times the signed number. The first column of V_G is
// from papers/exceptional/e7-even/induction.tex, equation (vg).
it('recovers the rational E7 signs and tensor orbits from fixed chambers at two', async () => {
  const s = await open({ kind: 'e7', isogeny: 'adjoint', characteristic: 2, qMod3: 2 });
  const table = evenE7Green(),
    induction = [1, 2, 1, 3, 3, 3, 1, 3, 2, 1];
  const principal =
    table.green[table.torusOrders.findIndex((p) => p.evaluate(2).toBigInt() === 1n)];
  const labels = new Set<string>();
  const list: ReturnType<typeof s.classes>['items'][number][] = [];
  let offset: number | null = 0;
  while (offset !== null) {
    const page = s.classes({ limit: 256, offset });
    offset = page.nextOffset;
    for (const f of page.items) {
      if (f.domain.kind !== 'exceptional-centre' || f.domain.centralizerType !== 'E7') {
        continue;
      }
      const name = f.label.split(':')[0];
      if (!f.label.includes(':y') && !["(A5+A1)'", 'D6+A1', 'D6(a2)+A1'].includes(name)) {
        continue;
      }
      list.push(f);
    }
  }
  for (const f of list.reverse()) {
    const i = table.marks.findIndex((t) => t.label === f.label);
    const { total, signed } = flags(matrix(s, f.id, 2).unipotent);
    const predicted = table.intermediate.reduce(
      (r, v, j) => r + BigInt(induction[j]) * v[i].evaluate(2).toBigInt(),
      0n,
    );
    expect(BigInt(total), f.label + ' Borel count').toBe(principal[i].evaluate(2).toBigInt());
    expect(4n * BigInt(signed), f.label + ' signed projection').toBe(predicted);
    labels.add(f.label);
  }
  expect(labels.size).toBe(29);
}, 360000);
