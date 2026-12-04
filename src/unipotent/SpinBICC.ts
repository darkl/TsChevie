// Spin B Springer conventions follow MIT Chevie.jl tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford cover and faithful partition correspondence: Lusztig,
// Character sheaves on disconnected groups, II, Sections 14.1-14.5.
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { FiniteField } from './FiniteField.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type { SpinValueFamily } from './SpinValues.js';
import type { SpinComponent } from './SpinComponents.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';
import type { WeylCharacterData } from './GreenKernel.js';
import { signedCharacterData } from './SignedCharacters.js';
import { signedICCNames, signedICCOrder, iccFieldBranch } from './ClassicalICC.js';
import { springerICCBlock } from './SpringerICC.js';

interface SpinICCSeries {
  readonly relativeRank: number;
  readonly relativeCartan: Matrix;
  readonly weyl: WeylCharacterData;
  readonly positiveRoots: number;
  readonly localSystems: readonly (readonly [number, number])[];
  readonly levi: readonly number[];
  readonly centralCharacter: readonly CentralCharacterValue[];
}
interface SpinICCCatalog {
  readonly components: readonly SpinComponent[];
  readonly series: readonly SpinICCSeries[];
}
const cache = new WeakMap<SpinValueFamily, SpinICCCatalog>();

function relativeCartan(type: 'B' | 'C', rank: number): Matrix {
  if (rank === 0) {
    return Object.freeze([]);
  }

  return freezeMatrix(cartanmat(type, rank));
}

function centralCharacter(faithful: boolean): readonly CentralCharacterValue[] {
  if (faithful) {
    return Object.freeze([Object.freeze({ order: 2, exponent: 1 })]);
  }

  return Object.freeze([Object.freeze({ order: 1, exponent: 0 })]);
}

function spinCatalog(group: RootDatum, family: SpinValueFamily): SpinICCCatalog {
  const prior = cache.get(family);

  if (prior !== undefined) {
    return prior;
  }

  const components = family.components(true);
  const base = family.base();
  const roots = group.components[0].indices;
  const series: SpinICCSeries[] = base.springer.series.map((s, i) => ({
    relativeRank: s.relativeRank,
    relativeCartan: relativeCartan('C', s.relativeRank),
    weyl: base.series[i].weyl,
    positiveRoots: base.series[i].positiveRoots,
    localSystems: s.localSystems,
    levi: Object.freeze(roots.slice(0, base.rank - s.relativeRank).sort((a, b) => a - b)),
    centralCharacter: centralCharacter(false),
  }));

  for (const s of family.extraSeries(components, true)) {
    series.push({
      relativeRank: s.relativeRank,
      relativeCartan: relativeCartan('B', s.relativeRank),
      weyl: signedCharacterData(s.relativeRank),
      positiveRoots: s.relativeRank ** 2,
      localSystems: s.localSystems,
      levi: Object.freeze(s.levi.map((i) => roots[i]).sort((a, b) => a - b)),
      centralCharacter: centralCharacter(true),
    });
  }

  const result = Object.freeze({
    components,
    series: Object.freeze(series.map((s) => Object.freeze(s))),
  });
  cache.set(family, result);

  return result;
}

/**
 * Odd-characteristic Spin_(2n+1) ICC series, including kernel-faithful local systems.
 * Nonfaithful indices are the inflated SO character rows. On a surviving Clifford
 * cover the unique faithful character is appended at index |A_SO(u)| and named
 * z=-1. This basis agrees with the component character expansion used by Green
 * tables while retaining the geometric Spin groups independently of source
 * element-order diagnostics. All odd fields fix the central C2 action.
 */
export function spinBICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
): ICCSeriesData {
  const catalog = spinCatalog(group, family);
  const series = catalog.series[index];

  if (series === undefined) {
    throw new RangeError(`Spin B ICC series range is 0 through ${catalog.series.length - 1}`);
  }

  const rank = group.semisimpleRank;
  const order = signedICCOrder(series.relativeRank);
  const block = springerICCBlock(
    {
      rank,
      positiveRoots: rank * rank,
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
  const validateField = (field: FiniteField): void => {
    family.faithfulFixed(field.q);
  };

  return iccFieldBranch(
    Object.freeze({
      ...block,
      seriesCount: catalog.series.length,
      centralCharacter: series.centralCharacter,
      localSystems,
      rowNames,
      columnNames: signedICCNames(series.relativeRank),
      classPartitions: Object.freeze(family.geometricClasses.map((c) => c.partition)),
      relativeRank: series.relativeRank,
      relativeCartan: series.relativeCartan,
      levi: series.levi,
      validateField,
    }),
    field,
  );
}
