// Spin Springer inputs follow MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { FiniteField } from './FiniteField.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type { SpinValueFamily } from './SpinValues.js';
import type { SpinComponent } from './SpinComponents.js';
import type { SpinSpringerSeries } from './SpinSpringer.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';
import type { WeylCharacterData } from './GreenKernel.js';
import type { ClassicalFamilyData } from './ClassicalFamily.js';
import { signedCharacterData } from './SignedCharacters.js';
import { iccFieldBranch, iccRelativeFrobenius, type ICCCharacterLabels } from './ClassicalICC.js';
import { springerICCBlock } from './SpringerICC.js';

/** Relative character conventions and central phases for one geometric Spin series. */
export interface SpinICCLabels {
  readonly relativeCartan: Matrix;
  /** Nonidentity relative simple-root action; omission denotes the identity. */
  readonly relativeFrobenius?: readonly number[];
  readonly characters: ICCCharacterLabels;
  readonly centralCharacter: readonly CentralCharacterValue[];
}

/** Family operations selecting quotient and faithful relative-character conventions. */
export interface SpinICCConventions {
  readonly base: (data: ClassicalFamilyData, index: number) => SpinICCLabels;
  readonly faithful: (rank: number, series: SpinSpringerSeries) => SpinICCLabels;
}

interface SpinICCSeries extends SpinICCLabels {
  readonly faithful: boolean;
  readonly relativeRank: number;
  readonly weyl: WeylCharacterData;
  readonly positiveRoots: number;
  readonly localSystems: readonly (readonly [number, number])[];
  readonly levi: readonly number[];
}

interface SpinICCCatalog {
  readonly rank: number;
  readonly positiveRoots: number;
  readonly components: readonly SpinComponent[];
  readonly series: readonly SpinICCSeries[];
}
const cache = new WeakMap<SpinValueFamily, Map<boolean, SpinICCCatalog>>();

function spinCatalog(
  group: RootDatum,
  family: SpinValueFamily,
  conventions: SpinICCConventions,
  faithful: boolean,
): SpinICCCatalog {
  let catalogs = cache.get(family);

  if (catalogs === undefined) {
    catalogs = new Map<boolean, SpinICCCatalog>();
    cache.set(family, catalogs);
  }

  const prior = catalogs.get(faithful);

  if (prior !== undefined) {
    return prior;
  }

  // Component indices always address the full geometry. Field descent removes
  // nonfixed Springer series, without replacing their groups by effective quotients.
  const components = family.components(true);
  const base = family.base();
  const roots = group.components[0].indices;
  const series: SpinICCSeries[] = base.springer.series.map((s, i) => ({
    ...conventions.base(base, i),
    faithful: false,
    relativeRank: s.relativeRank,
    weyl: base.series[i].weyl,
    positiveRoots: base.series[i].positiveRoots,
    localSystems: s.localSystems,
    levi: Object.freeze(roots.slice(0, base.rank - s.relativeRank).sort((a, b) => a - b)),
  }));

  for (const s of family.extraSeries(components, faithful)) {
    series.push({
      ...conventions.faithful(base.rank, s),
      faithful: true,
      relativeRank: s.relativeRank,
      weyl: signedCharacterData(s.relativeRank),
      positiveRoots: s.relativeRank ** 2,
      localSystems: s.localSystems,
      levi: Object.freeze(s.levi.map((i) => roots[i]).sort((a, b) => a - b)),
    });
  }

  const result = Object.freeze({
    rank: base.rank,
    positiveRoots: base.positiveRoots,
    components,
    series: Object.freeze(series.map((s) => Object.freeze(s))),
  });
  catalogs.set(faithful, result);

  return result;
}

/**
 * Normalize one Frobenius-stable Spin or half-spin ICC series using cached Green factors.
 * Quotient character rows inflate first; faithful rows use the full geometric
 * Clifford component basis. The formal q=1 catalog selects the characters fixed by the graph action.
 * A constructor field fixes the stable catalog; specialization checks both central
 * stability and that explicit branch. The original class record is attached at
 * the public boundary, including its integral datum and ambient Frobenius.
 * @throws RangeError for an invalid series or a specialization changing central stability/catalog.
 */
export function spinICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  conventions: SpinICCConventions,
  index: number,
  field?: FiniteField,
): ICCSeriesData {
  const faithful = family.faithfulFixed(field?.q ?? 1n);
  const catalog = spinCatalog(group, family, conventions, faithful);
  const series = catalog.series[index];

  if (series === undefined) {
    throw new RangeError(`Spin ICC series range is 0 through ${catalog.series.length - 1}`);
  }

  const order = series.characters.order;
  const block = springerICCBlock(
    {
      rank: catalog.rank,
      positiveRoots: catalog.positiveRoots,
      relativeRank: series.relativeRank,
      relativePositiveRoots: series.positiveRoots,
      weyl: series.weyl,
      dimensions: series.localSystems.map(([c]) => family.geometricClasses[c].dimBu),
    },
    order,
  );
  const localSystems = Object.freeze(order.map((i) => series.localSystems[i]));
  const rowNames = Object.freeze(
    localSystems.map(([c, a]) => {
      const support = family.geometricClasses[c];
      const model = catalog.components[c];

      if (model.characters[a].every((x) => x.equals(1))) {
        return support.name;
      }

      return `${support.name}^(${model.characterNames[a]})`;
    }),
  );
  const validateField = (sample: FiniteField): void => {
    const fixed = family.faithfulFixed(sample.q);

    if (series.faithful && !fixed) {
      throw new RangeError('The ICC central character must be Frobenius-stable at this field');
    }

    if (field !== undefined && fixed !== faithful) {
      throw new RangeError('Field size changes the selected ICC Springer-series catalog branch');
    }
  };

  return iccFieldBranch(
    Object.freeze({
      ...block,
      seriesCount: catalog.series.length,
      centralCharacter: series.centralCharacter,
      localSystems,
      rowNames,
      columnNames: series.characters.names,
      classPartitions: Object.freeze(family.geometricClasses.map((c) => c.partition)),
      relativeRank: series.relativeRank,
      relativeCartan: series.relativeCartan,
      ...iccRelativeFrobenius(series.relativeFrobenius),
      levi: series.levi,
      validateField,
    }),
    field,
  );
}
