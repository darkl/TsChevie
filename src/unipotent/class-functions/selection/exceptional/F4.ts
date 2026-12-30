import { ambientModel } from './AmbientPoints.js';
import { splitF4OrdinaryCatalog } from '../../irreducible/f4/Ordinary.js';
import type { F4JordanClass } from '../../irreducible/f4/Jordan.js';
import type { OrdinaryGroup, OrdinaryMark } from '../Types.js';
import { chart, fixedCentre, torus, torusCatalog } from '../Tori.js';

function splitMarks({ mark, splitFlag, transpositionSign }: F4JordanClass) {
  const marks: OrdinaryMark[] = [];
  if (mark?.kind === 'dihedral' && mark.centralClass === undefined) {
    marks.push({ kind: mark.kind, central: mark.central, rotation: mark.rotation });
  } else if (mark !== undefined) {
    marks.push(mark);
  }
  if (splitFlag !== undefined) {
    marks.push({ kind: 'split-flag', sign: splitFlag });
  }
  if (transpositionSign !== undefined) {
    marks.push({ kind: 'transposition', sign: transpositionSign });
  }
  return marks;
}

/** Smith marks need not be consecutive. Resolve both chart indices
 * in their own pinning before requesting the signed ordinary sum. */
export function splitF4(group: Extract<OrdinaryGroup, { kind: 'f4' }>) {
  return torusCatalog(
    group,
    () => splitF4OrdinaryCatalog(group),
    (entry) => {
      const d = entry.domain;
      const base = fixedCentre(d, d.actions.length, () => d.actions);
      let marks: OrdinaryMark[] = [];
      if ('centralizerOrder' in entry) {
        marks = splitMarks(entry);
      }
      return {
        ...base,
        marks,
        model: ambientModel(d),
        domain: {
          ...base.domain,
          kind: 'smith',
          componentOrder: d.componentOrder,
          charts: d.charts.map((c) => ({ ...chart(c), mark: c.mark })),
        },
      };
    },
    (r, c, { characterChart = 0, classChart = 0 }) =>
      torus(
        r.degree,
        r.expression(c, {
          characterMark: r.domain.charts[characterChart].mark,
          classMark: c.domain.charts[classChart].mark,
        }),
        'affine',
      ),
  );
}
