import { cyclicModel } from '../CyclicPoints.js';
import { reeG2Catalog, type ReeG2ClassFamily } from '../../irreducible/ree-g2/Catalog.js';
import type { ReeG2ClassMark } from '../../irreducible/ree-g2/Marks.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryMark, OrdinaryReeField } from '../Types.js';
import { matrix, residues, torusCatalog } from '../Tori.js';

/** Derive labels from the pinned B(1) frame on the selected parity branch. */
export function reeG2(group: OrdinaryReeField) {
  const marks = new Map<ReeG2ClassFamily, ReeG2ClassMark>();
  function source() {
    const catalog = reeG2Catalog(group);
    function index(mark: ReeG2ClassMark) {
      marks.set(catalog.markedClass(mark), mark);
    }
    for (const sign of [1, -1] as const) {
      index({ kind: 'T', sign });
      index({ kind: 'JT', sign });
    }
    for (const exponent of [0, 1, 2] as const) {
      index({ kind: 'Y', exponent });
    }
    return catalog;
  }
  return torusCatalog(group, source, (entry, prefix) => {
    const d = entry.domain;
    const selected: OrdinaryMark[] = [];
    if ('kind' in entry) {
      const mark = marks.get(entry);
      if (mark !== undefined) {
        selected.push(mark);
      }
    }
    return {
      model: cyclicModel(prefix === 'k', d),
      series: d?.name ?? group.kind,
      inputs: residues(d ?? { moduli: [] }, prefix),
      multiplicity: polynomial(entry.multiplicity),
      marks: selected,
      domain: {
        kind: 'cyclic',
        actions: d?.actions.map((a) => matrix(a.residues)) ?? [],
        ...(d !== undefined && { excludedStep: polynomial(d.excludedStep) }),
      },
    };
  });
}
