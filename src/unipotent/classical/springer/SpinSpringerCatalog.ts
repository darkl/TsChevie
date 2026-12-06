// Spin Springer inputs follow MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { ClassicalSpringerData } from './ClassicalSpringer.js';
import type { SpinValueFamily } from '../isogeny/SpinValues.js';
import type { SpinComponent } from '../isogeny/SpinComponents.js';
import type { SpinSpringerSeries } from './SpinSpringer.js';
import type { CentralCharacterValue } from '../../UnipotentFamily.js';
import type { ICCCharacterLabels } from './ClassicalICC.js';

/** Pure quotient Springer inputs used to choose relative-character conventions. */
export interface SpinSpringerInput {
  readonly rank: number;
  readonly springer: ClassicalSpringerData;
}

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
  readonly base: (data: SpinSpringerInput, index: number) => SpinICCLabels;
  readonly faithful: (rank: number, series: SpinSpringerSeries) => SpinICCLabels;
}

/** One pure geometric Spin series in shared class/ICC indexing. */
export interface SpinCatalogSeries extends SpinICCLabels {
  readonly faithful: boolean;
  readonly relativeRank: number;
  /** Zero where the faithful correspondence has no attached symbol defect. */
  readonly defect: number;
  readonly localSystems: readonly (readonly [number, number])[];
  readonly levi: readonly number[];
}

/** Full geometric component basis and stable series, with no polynomial or character-table factors. */
export interface SpinSpringerCatalog {
  readonly rank: number;
  readonly components: readonly SpinComponent[];
  readonly series: readonly SpinCatalogSeries[];
}
const cache = new WeakMap<SpinValueFamily, Map<boolean, SpinSpringerCatalog>>();

/**
 * Enumerate stable Spin series in the input root frame without Weyl tables or Green factors.
 * Local systems retain kernel signed-character order; characters.order gives the
 * preferred public order, including the relative A1 reversal. Component indices
 * always address full geometric groups even when Frobenius removes faithful series.
 */
export function spinSpringerCatalog(
  group: RootDatum,
  family: SpinValueFamily,
  conventions: SpinICCConventions,
  faithful: boolean,
): SpinSpringerCatalog {
  let catalogs = cache.get(family);

  if (catalogs === undefined) {
    catalogs = new Map<boolean, SpinSpringerCatalog>();
    cache.set(family, catalogs);
  }

  const prior = catalogs.get(faithful);

  if (prior !== undefined) {
    return prior;
  }

  // Component indices always address the full geometry. Field descent removes
  // nonfixed Springer series, without replacing their groups by effective quotients.
  const components = family.components(true);
  const base: SpinSpringerInput = { rank: group.semisimpleRank, springer: family.springer };
  const roots = group.components[0].indices;
  const series: SpinCatalogSeries[] = base.springer.series.map((s, i) => ({
    ...conventions.base(base, i),
    faithful: false,
    relativeRank: s.relativeRank,
    defect: s.defect,
    localSystems: s.localSystems,
    levi: Object.freeze(roots.slice(0, base.rank - s.relativeRank).sort((a, b) => a - b)),
  }));

  for (const s of family.extraSeries(components, faithful)) {
    series.push({
      ...conventions.faithful(base.rank, s),
      faithful: true,
      relativeRank: s.relativeRank,
      defect: s.defect ?? 0,
      localSystems: s.localSystems,
      levi: Object.freeze(s.levi.map((i) => roots[i]).sort((a, b) => a - b)),
    });
  }

  const result = Object.freeze({
    rank: base.rank,
    components,
    series: Object.freeze(series.map((s) => Object.freeze(s))),
  });
  catalogs.set(faithful, result);

  return result;
}
