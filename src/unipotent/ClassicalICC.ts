// Springer-series conventions follow MIT Chevie.jl Ucl.jl and tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ClassicalFamilyData } from './ClassicalFamily.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type { FiniteField } from './FiniteField.js';
import type { ClassicalClass } from './ClassicalSpringer.js';
import type { SpringerSeries } from './UnipotentFamily.js';
import { bipartitions } from './ClassicalSymbols.js';
import { partitionName } from './PartitionNames.js';
import { springerICCBlock } from './SpringerICC.js';

/** Permutation from kernel axes to public relative-character axes and their labels. */
export interface ICCCharacterLabels {
  readonly order: readonly number[];
  readonly names: readonly string[];
}

/** Source A1 order is sign, trivial, opposite to the signed-B1 order. */
export function signedICCOrder(rank: number): readonly number[] {
  const order = bipartitions(rank).map((_, i) => i);

  if (rank === 1) {
    order.reverse();
  }

  return Object.freeze(order);
}

/** Relative character labels in the source A1 or bipartition convention. */
export function signedICCNames(rank: number): readonly string[] {
  if (rank === 0) {
    return Object.freeze(['Id']);
  }

  if (rank === 1) {
    return Object.freeze(['11', '2']);
  }

  return Object.freeze(
    bipartitions(rank).map((pair) => `${partitionName(pair[0])}.${partitionName(pair[1])}`),
  );
}

/** Add an optional constructor field to an immutable, branch-independent catalog. */
export function iccFieldBranch(data: ICCSeriesData, field?: FiniteField): ICCSeriesData {
  if (field === undefined) {
    return data;
  }

  data.validateField(field);

  return Object.freeze({ ...data, fieldBranch: field.q });
}

/**
 * Retain a nonidentity relative simple-root action; identity is represented by omission.
 * The returned property and permutation are immutable, matching ICCIndexing conventions.
 */
export function iccRelativeFrobenius(
  action?: readonly number[],
): Pick<ICCSeriesData, 'relativeFrobenius'> {
  if (action === undefined || action.every((image, i) => image === i)) {
    return Object.freeze({});
  }

  return Object.freeze({ relativeFrobenius: Object.freeze([...action]) });
}

/**
 * Supply one classical Springer series to the common cached ICC normalization.
 * The metadata uses public relative-character order while raw Springer dimensions
 * use the kernel order. characters supplies both axes and labels for a D principal
 * series; omission uses signed B/C order, including source A1 conventions.
 * Component characters retain their geometric class indices. geometricClasses
 * supplies their full character tables when Frobenius has reduced the kernel
 * input to effective components; its support order and dimensions are unchanged.
 */
export function classicalICCSeries(
  data: ClassicalFamilyData,
  metadata: readonly SpringerSeries[],
  index: number,
  validateField: (field: FiniteField) => void,
  field?: FiniteField,
  characters?: ICCCharacterLabels,
  geometricClasses: readonly ClassicalClass[] = data.springer.classes,
): ICCSeriesData {
  const series = data.springer.series[index];
  const labels = metadata[index];

  if (series === undefined || labels === undefined) {
    throw new RangeError(
      `Classical ICC series range is 0 through ${data.springer.series.length - 1}`,
    );
  }

  const relative = data.series[index];
  const order = characters?.order ?? signedICCOrder(series.relativeRank);
  const block = springerICCBlock(
    {
      rank: data.rank,
      positiveRoots: data.positiveRoots,
      relativeRank: series.relativeRank,
      relativePositiveRoots: relative.positiveRoots,
      weyl: relative.weyl,
      dimensions: series.localSystems.map(([c]) => data.springer.classes[c].dimBu),
    },
    order,
  );
  const rowNames = Object.freeze(
    labels.localSystems.map(([c, a]) => {
      const support = geometricClasses[c];
      const character = support.componentCharacters[a];

      if (character.every((x) => x === 1n)) {
        return support.name;
      }

      return `${support.name}^(${support.componentCharacterNames[a]})`;
    }),
  );

  return iccFieldBranch(
    Object.freeze({
      ...block,
      seriesCount: data.springer.series.length,
      centralCharacter: labels.centralCharacter,
      localSystems: labels.localSystems,
      rowNames,
      columnNames: characters?.names ?? signedICCNames(series.relativeRank),
      classPartitions: Object.freeze(geometricClasses.map((c) => c.partition)),
      relativeRank: series.relativeRank,
      relativeCartan: labels.relativeCartan,
      ...iccRelativeFrobenius(labels.relativeFrobenius),
      levi: Object.freeze([...labels.levi].sort((a, b) => a - b)),
      validateField,
    }),
    field,
  );
}
