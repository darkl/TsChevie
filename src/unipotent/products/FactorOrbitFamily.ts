import { freezeMatrix } from '../../algebra/Matrix.js';
import {
  directFactorOrbits,
  factorOrbitWord,
  type DirectFactorOrbit,
} from '../../rootdata/DirectFactorOrbits.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import type {
  UnipotentClass,
  RootedTypeAClassParameters,
  UnipotentClassMetadata,
  UnipotentFamily,
} from '../UnipotentFamily.js';
import { familyClassMetadata, familySymbolicOrdinaryGreenRow } from '../green/ClassProviders.js';
import type { ExactICCSeriesData, ICCSeriesData } from '../green/ICCTypes.js';
import { factorOrbitGreenRows, ordinaryProductGreenRow } from './FactorOrbitGreen.js';
import { FactorOrbitGeometry } from './FactorOrbitGeometry.js';
import { factorOrbitField } from './FactorOrbitSubstitution.js';
import { returnClassAction } from './classes/ProductClassActions.js';
import { ProductUnipotentFamily } from './ProductFamily.js';
import { rationalProductICC } from './ProductCombinatorics.js';
import { productColumns, rationalSupportCounts, type Pairs } from './classes/ProductColumns.js';
import { ProductValues } from './ProductValues.js';

class OrbitValues extends ProductValues {
  override readonly rationalClasses: Pairs;
  override readonly columnNames: readonly string[];

  constructor(
    geometry: FactorOrbitGeometry,
    field: FiniteField | undefined,
    metadata: UnipotentClassMetadata,
  ) {
    super(
      geometry.returned,
      field,
      geometry.orbits.map((o) => o.extensionDegree),
    );
    if (metadata.rationalClasses === undefined || metadata.rationalClassNames === undefined) {
      throw new RangeError('Factor-orbit values require rational class metadata');
    }
    this.rationalClasses = metadata.rationalClasses;
    this.columnNames = metadata.rationalClassNames;
  }
}

/**
 * Shintani reduction on certified independent lattice factors. Rational tables
 * use one return provider over q^d; geometric supports, component groups,
 * closure covers and Springer indices remain on the entire input product.
 */
export class FactorOrbitUnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly typeAClassParameters: RootedTypeAClassParameters | undefined;
  private readonly geometry: FactorOrbitGeometry;
  private readonly full: ProductUnipotentFamily;
  private readonly reduced: ProductUnipotentFamily;
  private readonly metadataCache = new Map<string, UnipotentClassMetadata>();
  private readonly values = new Map<string, OrbitValues>();

  /** Construct pure geometric data and leave all Green and ICC matrices lazy. */
  constructor(
    group: RootDatum,
    characteristic: number,
    private readonly coset: RootDatumCoset,
    orbits: readonly DirectFactorOrbit[],
  ) {
    this.geometry = new FactorOrbitGeometry(orbits, characteristic, coset);
    this.full = new ProductUnipotentFamily(group, characteristic, undefined, this.geometry.copies);
    this.typeAClassParameters = this.full.typeAClassParameters;
    this.reduced = new ProductUnipotentFamily(
      group,
      characteristic,
      undefined,
      orbits,
      orbits.map((o) => o.extensionDegree),
    );
    const bases = new Map<number, number>();
    for (const c of this.reduced.geometricClasses) {
      if (c.factorClassIndices === undefined) {
        throw new Error('A reduced product class must retain its factor indices');
      }
      const size = c.componentFrobenius?.twistedClassNames.length ?? c.componentClassNames?.length;
      if (size === undefined) {
        throw new RangeError('Factor-orbit rational columns require component class labels');
      }
      bases.set(this.geometry.support(c.factorClassIndices), size);
    }
    this.geometricClasses = Object.freeze(
      this.full.geometricClasses.map((c, i) =>
        Object.freeze({
          ...c,
          rationalComponentBasisSize: bases.get(i) ?? 0,
        }),
      ),
    );
  }

  private support(index: number): number {
    const tuple = this.reduced.geometricClasses[index].factorClassIndices;
    if (tuple === undefined) {
      throw new Error('A reduced class must retain its factor indices');
    }
    return this.geometry.support(tuple);
  }

  private metadata(field?: FiniteField): UnipotentClassMetadata {
    const key = field?.q.toString() ?? 'formal';
    const cached = this.metadataCache.get(key);
    if (cached !== undefined) {
      return cached;
    }
    let raw: UnipotentClassMetadata;
    if (field === undefined) {
      raw = this.reduced.classMetadata;
    } else {
      raw = this.reduced.classMetadataAt(field);
    }
    const records = this.geometry.returned.map((uc, i) => {
      const metadata = familyClassMetadata(
        uc,
        factorOrbitField(field, this.geometry.orbits[i].extensionDegree),
      );
      if (
        metadata?.springerSeries === undefined ||
        metadata.rationalClasses === undefined ||
        metadata.rationalClassNames === undefined
      ) {
        throw new RangeError(
          'Factor-orbit metadata requires a Springer catalog from each return provider',
        );
      }
      return metadata;
    });
    const catalogs = records.map((r) => r.springerSeries!);
    const series = raw.springerSeries?.map((s) => {
      if (s.factorSeriesIndices === undefined) {
        throw new Error('A reduced Springer series must retain its factor indices');
      }
      return this.geometry.series(
        s.factorSeriesIndices.map((v, i) => catalogs[i][v]),
        s,
        field,
      );
    });
    const pairs = raw.rationalClasses;
    const names = raw.rationalClassNames;
    if (pairs === undefined || names === undefined || series === undefined) {
      throw new RangeError(
        'Factor-orbit tables require exact rational classes and Springer metadata',
      );
    }
    const rationalClasses = Object.freeze(
      pairs.map(([c, a]) => Object.freeze([this.support(c), a] as const)),
    );
    const columns = productColumns(
      this.geometry.returned,
      records.map((r) => r.rationalClasses!),
    );
    const rationalClassNames = Object.freeze(
      columns.map((column) => {
        return this.geometry.copies
          .map((copy) => {
            const [support] = records[copy.orbit].rationalClasses![column.factors[copy.orbit]];
            const old = this.geometry.returned[copy.orbit].classes[support].name;
            let suffix = '';
            if (copy.step + 1 === this.geometry.orbits[copy.orbit].extensionDegree) {
              suffix = records[copy.orbit].rationalClassNames![column.factors[copy.orbit]].slice(
                old.length,
              );
            }
            return old + suffix;
          })
          .join(',');
      }),
    );
    const result = Object.freeze({
      closureCovers: this.full.classMetadata.closureCovers,
      springerSeries: Object.freeze(series),
      rationalClasses,
      rationalClassNames,
    });
    this.metadataCache.set(key, result);
    return result;
  }

  /**
   * Descend a component mapping whole orbits, including shifts between starting factors.
   * Commutation with Frobenius determines its action on all other copies.
   * Inflation in metadata() changes supports and names but preserves the
   * reduced rational column order, so the returned permutation acts directly.
   */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    const returned = returnClassAction(
      this.geometry.orbits,
      this.geometry.returned,
      this.coset,
      rootPermutation,
      field,
    );
    if (returned === undefined) {
      return undefined;
    }

    return this.reduced.rationalClassPermutation(returned, field, ambient);
  }

  /** Fold each ordinary word to its ordered return at q^d, using the existing tensor axis. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    const rows = factorOrbitGreenRows(
      this.geometry.orbits,
      this.geometry.returned,
      this.coset,
      word,
      field,
    );
    return ordinaryProductGreenRow(
      this.valueProvider(field),
      rows.map((r) => r.row),
    );
  }

  /** Classify each ordered return without choosing q when every native return row is symbolic. */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    const rows = this.geometry.orbits.map((orbit, i) =>
      familySymbolicOrdinaryGreenRow(
        this.geometry.returned[i],
        factorOrbitWord(orbit, word, this.coset),
      ),
    );
    return ordinaryProductGreenRow(this.valueProvider(), rows);
  }

  /** Formal q=1 stable series with full geometric product closure covers. */
  get classMetadata(): UnipotentClassMetadata {
    return this.metadata();
  }

  /** Descend central characters at q while selecting each return provider at q^d. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    return this.metadata(field);
  }

  /** Count rational classes on F-stable supports; nonstable geometric classes contribute zero. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    const pairs = this.metadata(field).rationalClasses!;
    return rationalSupportCounts(this.geometricClasses.length, pairs);
  }

  /** Select characteristic-dependent geometry in every return provider. */
  specializationCharacteristic(field: FiniteField): number {
    return field.characteristic;
  }

  /** Reuse the tensor table assembly with exact q^d substitutions and norm-component columns. */
  valueProvider(field?: FiniteField): ProductValues {
    const key = field?.q.toString() ?? 'formal';
    let result = this.values.get(key);
    if (result === undefined) {
      result = new OrbitValues(this.geometry, field, this.metadata(field));
      this.values.set(key, result);
    }
    return result;
  }

  /** Reuse cached return ICC factors, retaining full geometric indices and the cyclic relative action. */
  exactICCSeries(index: number, field?: FiniteField): ExactICCSeriesData {
    const raw = this.reduced.exactICCSeries(index, field);
    const metadata = this.metadata(field).springerSeries!;
    const selected = metadata[index];
    return Object.freeze({
      ...raw,
      ...selected,
      classPartitions: freezeMatrix(this.geometricClasses.map((c) => c.partition)),
      validateField: (other: FiniteField): void => {
        raw.validateField(other);
        const next = this.metadata(other).springerSeries?.[index];
        if (
          JSON.stringify(next?.localSystems) !== JSON.stringify(selected.localSystems) ||
          JSON.stringify(next?.centralCharacter) !== JSON.stringify(selected.centralCharacter)
        ) {
          throw new RangeError(
            'Field specialization changes the geometric factor-orbit descent branch',
          );
        }
      },
    });
  }

  /** Project cached exact factors to rational Laurent coefficients when their exponents are integral. */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    return rationalProductICC(this.exactICCSeries(index, field));
  }
}

/** Choose the cyclic adapter once; all fixed-factor products retain their established provider. */
export function factorOrbitFamily(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (coset === undefined) {
    return new ProductUnipotentFamily(group, characteristic);
  }
  const orbits = directFactorOrbits(group, coset);
  if (orbits.some((o) => o.extensionDegree > 1)) {
    return new FactorOrbitUnipotentFamily(group, characteristic, coset, orbits);
  }
  return new ProductUnipotentFamily(group, characteristic, coset);
}
