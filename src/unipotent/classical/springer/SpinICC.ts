// Spin Springer inputs follow MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { FiniteField } from '../../FiniteField.js';
import type { WeylCharacterData } from '../../green/GreenKernel.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import type { SpinValueFamily } from '../isogeny/SpinValues.js';
import { signedCharacterData } from '../characters/SignedCharacters.js';
import { iccFieldBranch, iccRelativeFrobenius } from './ClassicalICC.js';
import { springerICCBlock } from '../../green/SpringerICC.js';
import { spinSpringerCatalog, type SpinICCConventions } from './SpinSpringerCatalog.js';
export type { SpinICCLabels, SpinICCConventions } from './SpinSpringerCatalog.js';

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
  const catalog = spinSpringerCatalog(group, family, conventions, faithful);
  const series = catalog.series[index];

  if (series === undefined) {
    throw new RangeError(`Spin ICC series range is 0 through ${catalog.series.length - 1}`);
  }

  // The shared catalog is pure. Only an ICC request loads the cached Weyl
  // inputs needed by the factorization; class metadata never reaches this step.
  const base = family.base();
  let weyl: WeylCharacterData;
  let relativePositiveRoots = series.relativeRank ** 2;

  if (!series.faithful) {
    weyl = base.series[index].weyl;
    relativePositiveRoots = base.series[index].positiveRoots;
  } else {
    weyl = signedCharacterData(series.relativeRank);
  }

  const order = series.characters.order;
  const block = springerICCBlock(
    {
      rank: catalog.rank,
      positiveRoots: base.positiveRoots,
      relativeRank: series.relativeRank,
      relativePositiveRoots,
      weyl,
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
