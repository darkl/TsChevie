import { reeG2Catalog, type ReeG2ClassFamily } from '../../irreducible/ree-g2/Catalog.js';
import type { ReeG2ClassMark } from '../../irreducible/ree-g2/Marks.js';
import { reeF4Catalog } from '../../irreducible/ree-f4/Catalog.js';
import { reeOrbitActions } from '../../irreducible/ree-f4/Parameters.js';
import { inField } from '../../irreducible/ree-f4/Tori.js';
import { suzukiSign, unitaryExponent } from '../../irreducible/ree-f4/Green.js';
import { splitF4OrdinaryCatalog } from '../../irreducible/f4/Ordinary.js';
import type { F4JordanClass } from '../../irreducible/f4/Jordan.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryGroup, OrdinaryMark, OrdinaryReeField } from '../Types.js';
import {
  chart,
  fixedCentre,
  matrix,
  rationalMatrix,
  residues,
  torus,
  torusCatalog,
} from '../Tori.js';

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

/** Apply the first transport for regularity and retain the native
 * torus sum over all transports for ordinary values. */
export function reeF4(group: OrdinaryReeField) {
  return torusCatalog(
    group,
    () => reeF4Catalog(group),
    (entry, prefix) => {
      const d = entry.domain;
      const first = d.charts[0];
      const action = reeOrbitActions(d);
      const marks: OrdinaryMark[] = [];
      const direction = suzukiSign(entry);
      if (direction === 1 || direction === -1) {
        marks.push({ kind: 'suzuki', sign: direction });
      }
      const exponent = unitaryExponent(entry);
      if (exponent !== undefined) {
        marks.push({ kind: 'component', order: 3, exponent });
      }
      return {
        series: d.type + ':' + d.factor,
        inputs: residues(d, prefix),
        multiplicity: polynomial(d.multiplicity),
        marks,
        domain: {
          kind: 'root-torus',
          chart: chart({
            numerator: first.numerator.map((row) => row.map(inField)),
            denominator: inField(first.denominator),
          }),
          exclusions: rationalMatrix(d.exclusions),
          actions: action.matrices?.map(rationalMatrix) ?? [],
          ...(action.powers !== undefined && { powers: action.powers.map(polynomial) }),
        },
      };
    },
  );
}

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
