// Spin Springer conventions follow MIT Chevie.jl weylbc.jl/weyld.jl/weyl2d.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, §14.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { FiniteField } from '../../FiniteField.js';
import { classicalClosureCovers } from '../springer/ClassicalClassParameters.js';
import { iccRelativeFrobenius } from '../springer/ClassicalICC.js';
import { spinRationalColumns } from './SpinComponents.js';
import { spinSpringerCatalog, type SpinICCConventions } from '../springer/SpinSpringerCatalog.js';
import type { SpinClassData, SpinValueFamily } from './SpinValues.js';
import type { SpringerSeries, UnipotentClassMetadata } from '../../UnipotentFamily.js';

const cache = new WeakMap<SpinValueFamily, Map<boolean, SpinClassData>>();
const closures = new WeakMap<SpinValueFamily, UnipotentClassMetadata['closureCovers']>();

/**
 * Assemble class metadata from the pure Spin catalog shared with ICC.
 * The formal catalog uses q=1. A field selects stable central characters and
 * F-twisted component representatives; indices always refer to full geometric
 * character/class lists, including C4 and nonabelian Clifford components.
 * Preferred relative-character order, cuspidal Levi roots and central phases
 * agree with ICC. The geometry and its closure covers are shared across fields.
 * Partition and component data supply this operation independently of Weyl
 * character tables, polynomial factors and value-table construction.
 * @throws RangeError when the field is even or its component descent is unsupported.
 */
export function spinClassData(
  group: RootDatum,
  family: SpinValueFamily,
  conventions: SpinICCConventions,
  field?: FiniteField,
): SpinClassData {
  const faithful = family.faithfulFixed(field?.q ?? 1n);
  let branches = cache.get(family);

  if (branches === undefined) {
    branches = new Map<boolean, SpinClassData>();
    cache.set(family, branches);
  }

  const prior = branches.get(faithful);

  if (prior !== undefined) {
    return prior;
  }

  const catalog = spinSpringerCatalog(group, family, conventions, faithful);
  let effectiveComponents = catalog.components;

  if (!faithful) {
    effectiveComponents = family.components(false);
  }

  const { rationalClasses, columnNames } = spinRationalColumns(
    family.geometricClasses,
    effectiveComponents,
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
  let closureCovers = closures.get(family);

  if (closureCovers === undefined) {
    closureCovers = classicalClosureCovers(family.geometricClasses);
    closures.set(family, closureCovers);
  }

  const result: SpinClassData = Object.freeze({
    components: catalog.components,
    metadata: Object.freeze({
      springerSeries,
      closureCovers,
      rationalClasses,
      rationalClassNames: columnNames,
    }),
  });
  branches.set(faithful, result);

  return result;
}
