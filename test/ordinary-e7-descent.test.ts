import { it, expect } from 'vitest';
import { fields } from '../src/ordinary/representatives/Field.js';
import { matrices } from '../src/ordinary/representatives/Matrix.js';
import { minuscule, form } from '../src/ordinary/representatives/minuscule/Module.js';
import { seventh } from '../src/ordinary/representatives/minuscule/Graded.js';
import { action } from '../src/ordinary/representatives/minuscule/Roots.js';
import { translate } from '../src/ordinary/representatives/minuscule/Diagonal.js';
import { oddE7Green } from '../src/unipotent/class-functions/irreducible/e7/odd/Green.js';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as representative } from '../src/ordinary/representatives/index.js';
import {
  formatOrdinaryLabel as format,
  parseOrdinaryLabel as parse,
} from '../src/ordinary/notation/index.js';
import { fixedBorels } from './ordinary-e6-flags.js';

it('has a rank-one faithful IC reference constant on each distinguished component packet', () => {
  for (const qMod12 of [3, 5, 7, 9] as const) {
    const t = oddE7Green({ qMod12 });
    for (const [name, row] of [
      ['E7(a1)', 4],
      ['E7(a2)', 16],
      ['E7(a3)', 1],
      ['E7(a4)', 17],
      ['E7(a5)', 15],
    ] as const) {
      const marks = t.marks.flatMap((m, i) => (m.name === name ? [i] : []));
      const first = t.faithful[row][marks[0]];
      expect(marks.length).toBe(
        name === 'E7(a5)' ? 3 : ['E7(a3)', 'E7(a4)'].includes(name) ? 2 : 1,
      );
      expect(first.coefficients).toHaveLength(1);
      expect(first.evaluate(1).toString()).toBe('1');
      for (const i of marks) {
        expect(t.faithful[row][i].toString()).toBe(first.toString());
      }
    }
  }
}, 90000);

it('checks the even field-extension sign by an independent signed flag sum on F9', () => {
  const m = minuscule(7),
    b = fields(9, false).base,
    g = { kind: 'e7', characteristic: 0, qMod12: 9, isogeny: 'adjoint' } as const;
  const t = oddE7Green(g);
  for (const label of ['E7(a1):0', 'E7(a2):0', 'E7(a3):0']) {
    let u;
    if (label.startsWith('E7(a3)')) {
      u = action(m, b).word(seventh(m, b, 9, g, label)!);
    } else {
      const roots = label.startsWith('E7(a1)') ? [1, 3, 9, 10, 5, 6, 7] : [1, 2, 3, 9, 11, 12, 13];
      u = action(m, b).word(roots.map((r) => ({ root: r - 1, parameter: 1 })));
    }
    let signed = 0;
    const total = fixedBorels(9, 'split', u, (v) => {
      let c = 1;
      for (const i of [1, 4, 6]) {
        const { high, low } = m.pairs[i][0];
        c = b.mul(c, v[high][low]);
      }
      signed += c === 0 ? 0 : b.pow(c, 4) === 1 ? 1 : -1;
    });
    const j = t.marks.findIndex((c) => c.label === label);
    const principal = t.torusOrders.findIndex((p) => p.evaluate(2).toBigInt() === 1n);
    expect(BigInt(total)).toBe(t.green[principal][j].evaluate(9).toBigInt());
    expect(BigInt(signed)).toBe(t.triples[0][j].evaluate(9).toBigInt());
  }
}, 180000);

for (const q of [9, 25] as const) {
  it(
    'constructs prime-defined distinguished lifts at ' + q + ' with no flag traversal',
    async () => {
      const s = await open({
        kind: 'e7',
        characteristic: 0,
        qMod12: (q % 12) as 1 | 9,
        isogeny: 'simply-connected',
      });
      const b = fields(q, false).base,
        a = matrices(b),
        m = minuscule(7),
        seen = new Set<string>();
      let offset: number | null = 0;
      while (offset !== null) {
        const page = s.classes({ offset, limit: 256 });
        offset = page.nextOffset;
        for (const f of page.items) {
          if (
            f.domain.kind !== 'exceptional-centre' ||
            f.domain.centralizerType !== 'E7' ||
            !/^E7\(a[1-5]\):0$/.test(f.label)
          ) {
            continue;
          }
          const mark = f.marks.find((c) => c.kind === 'e7-column')!;
          const p = s.points(f.id, q, { limit: 1 }).items[0],
            text = format(s, f.id, { point: p.point });
          expect(parse(s, 'class', text).point!.key).toBe(p.key);
          const x = representative(s, f.id, q, { key: p.key }, { maxFixedBorels: 0 });
          expect(x.minuscule!.roots!.translation).toBe(mark.lift);
          a.checkForm(x.unipotent, form(m, b));
          expect(a.solve(x.unipotent).determinant).toBe(1);
          const original = action(m, b).word(x.minuscule!.roots!.word);
          expect(x.unipotent).toEqual(mark.lift === 0 ? original : translate(m, b, original));
          expect(original.every((r) => r.every((v) => v < b.data.characteristic))).toBe(true);
          seen.add(f.label + '/' + mark.lift);
        }
      }
      expect(seen.size).toBe(10);
    },
    240000,
  );
}
