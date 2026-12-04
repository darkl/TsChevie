// Odd-characteristic Spin B Springer conventions follow MIT Chevie.jl weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
import type { RootDatum } from '../rootdata/RootDatum.js';
import { classicalClosureCovers } from './ClassicalClassParameters.js';
import { iccRelativeFrobenius } from './ClassicalICC.js';
import { spinBConventions } from './SpinBConventions.js';
import { spinRationalColumns } from './SpinComponents.js';
import { spinSpringerCatalog } from './SpinSpringerCatalog.js';
import type { SpinClassData, SpinValueFamily } from './SpinValues.js';
import type { SpringerSeries } from './UnipotentFamily.js';

/**
 * Odd-characteristic Spin_(2n+1) class metadata in the shared ICC component basis.
 * Kernel-trivial series inflate from SO; the faithful character is appended as
 * z=-1 on every surviving Clifford cover. The preferred relative A1 order is
 * sign, trivial. All odd-field component actions are inner, so the same full
 * ordinary-class representatives and all central C2 characters are fixed.
 * This operation constructs neither Weyl character tables nor Green/ICC matrices.
 */
export function spinBClassData(group: RootDatum, family: SpinValueFamily): SpinClassData {
  const catalog = spinSpringerCatalog(group, family, spinBConventions, true);
  const { rationalClasses, columnNames } = spinRationalColumns(
    family.geometricClasses,
    catalog.components,
  );
  const springerSeries: readonly SpringerSeries[] = Object.freeze(
    catalog.series.map((s, index) => {
      let harishChandraSeries: number | null = null;

      if (index === 0) {
        harishChandraSeries = 0;
      }

      return Object.freeze({
        relativeRank: s.relativeRank,
        relativeCartan: s.relativeCartan,
        ...iccRelativeFrobenius(s.relativeFrobenius),
        levi: s.levi,
        defect: s.defect,
        centralCharacter: s.centralCharacter,
        harishChandraSeries,
        localSystems: Object.freeze(s.characters.order.map((i) => s.localSystems[i])),
      });
    }),
  );

  return Object.freeze({
    components: catalog.components,
    metadata: Object.freeze({
      springerSeries,
      closureCovers: classicalClosureCovers(family.geometricClasses),
      rationalClasses,
      rationalClassNames: columnNames,
    }),
  });
}
