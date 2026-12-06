// Split F4 class data and Springer correspondence follow MIT Chevie.jl
// src/tbl/weylf4.jl and src/Ucl.jl: Meinolf Geck and Jean Michel.
// Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Character labels use the Alvis-Carter convention; see Geck-Hetz (2024), Example 5.1.
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { validateCharacteristic, type FiniteField } from '../FiniteField.js';
import { f4RationalClassData } from './F4Components.js';
import { f4ClassData, f4ComponentData, type F4ClassDefinition } from './F4ClassData.js';
import { F4GreenProvider } from './F4Green.js';
import type { ICCSeriesData } from '../green/ICCTypes.js';
import type {
  SpringerSeries,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
} from '../UnipotentFamily.js';

/**
 * A weighted Dynkin diagram grades the positive roots. The Springer fiber
 * dimension is the number of weight-zero roots plus half the weight-one roots.
 * Transport both diagram and Cartan frame together: reversing just the diagram
 * would exchange the two unequal root lengths and their Springer assignments.
 */
function springerFiberDimension(group: RootDatum, canonicalWeights: readonly number[]): number {
  const weights = Array<number>(group.semisimpleRank).fill(0);

  for (const [i, root] of group.components[0].indices.entries()) {
    weights[root] = canonicalWeights[i];
  }

  let zero = 0;
  let one = 0;

  for (const root of group.rootdec.slice(0, group.N)) {
    const weight = root.reduce((sum, x, i) => sum + x * weights[i], 0);

    if (weight === 0) {
      zero++;
    } else if (weight === 1) {
      one++;
    }
  }

  return zero + one / 2;
}

function geometricClass(group: RootDatum, definition: F4ClassDefinition): UnipotentClass {
  const [name, fiber, kind] = definition;
  const component = f4ComponentData[kind];
  let dimBu: number;

  if (typeof fiber === 'number') {
    dimBu = fiber;
  } else {
    dimBu = springerFiberDimension(group, fiber);
  }

  const record: UnipotentClass = {
    partition: Object.freeze([]),
    name,
    dimension: 2 * (group.N - dimBu),
    dimBu,
    componentGroupOrder: component.order,
    componentGroupIsAbelian: component.abelian,
    componentGroupCenterInvariantFactors: component.centerFactors,
    componentClassNames: component.classNames,
    componentCharacterNames: component.characterNames,
  };

  if (component.factors !== undefined) {
    return Object.freeze({ ...record, componentGroupInvariantFactors: component.factors });
  }

  return Object.freeze(record);
}

/**
 * Split F4 geometric classes and generalized Springer metadata in every characteristic.
 * Characteristic 0 selects generic good data. Explicit p=3 and p=2 select the
 * regular C3/C4 components and their cuspidal systems; p=2 also retains the
 * refined classes, relative B2 series, S3 component on F4(a3) and D8 on F4(a2).
 * Split fields fix the chosen component basis. Principal rows retain the
 * Alvis-Carter/Kondo order, independently of the defining characteristic.
 */
export class F4UnipotentFamily implements UnipotentFamily {
  /** Named geometric classes in native CHEVIE order, including characteristic-two refinements. */
  readonly geometricClasses: readonly UnipotentClass[];
  /** Frozen component labels, geometric closure covers and generalized Springer correspondence. */
  readonly classMetadata: UnipotentClassMetadata;
  readonly #counts: readonly number[];
  readonly #characteristic: number;
  readonly #group: RootDatum;
  #tables: F4GreenProvider | undefined;

  /**
   * Read 16 class records, or 20 in characteristic two, in an integral paired F4 root frame.
   * Root and coroot reorderings are identified together; a central torus is
   * retained on the caller's datum while the unipotent metadata is unchanged.
   * @throws RangeError for another root system or a characteristic other than zero or a prime.
   */
  constructor(group: RootDatum, characteristic: number) {
    validateCharacteristic(characteristic);
    this.#characteristic = characteristic;
    this.#group = group;

    const component = group.components[0];

    if (
      group.components.length !== 1 ||
      component?.type !== 'F' ||
      component.indices.length !== 4
    ) {
      throw new RangeError('F4 class metadata requires one F4 component');
    }

    const data = f4ClassData(characteristic);

    this.geometricClasses = Object.freeze(data.classes.map((c) => geometricClass(group, c)));
    const rational = f4RationalClassData(this.geometricClasses);
    this.#counts = rational.counts;

    const indices = component.indices;
    const series: readonly SpringerSeries[] = Object.freeze(
      data.series.map((definition) =>
        Object.freeze({
          relativeRank: definition.relativeCartan.length,
          relativeCartan: definition.relativeCartan,
          characterNames: definition.characterNames,
          levi: Object.freeze(definition.levi.map((root) => indices[root]).sort((a, b) => a - b)),
          defect: 0,
          centralCharacter: Object.freeze([]),
          harishChandraSeries: definition.harishChandraSeries,
          localSystems: definition.localSystems,
        }),
      ),
    );

    this.classMetadata = Object.freeze({
      springerSeries: series,
      closureCovers: Object.freeze(
        data.classes.map(([, , , covers]) => Object.freeze([...covers])),
      ),
      rationalClasses: rational.rationalClasses,
      rationalClassNames: rational.rationalClassNames,
    });
    Object.freeze(this);
  }

  /**
   * Return the split component and Springer basis over a compatible finite field.
   * A generic record uses good characteristic; explicit p=2 or p=3 selects its
   * characteristic-specific geometry before any field-aware query.
   * @throws RangeError when a field requires another characteristic branch.
   */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    if (this.#characteristic === 0 && (field.characteristic === 2 || field.characteristic === 3)) {
      throw new RangeError(
        'F4 generic metadata uses good characteristic; specify the defining prime for characteristic-specific classes',
      );
    }

    if (this.#characteristic !== 0 && field.characteristic !== this.#characteristic) {
      throw new RangeError('Field size conflicts with the recorded characteristic');
    }

    return this.classMetadata;
  }

  /**
   * Count ordinary component classes over a compatible field, parallel to geometricClasses.
   * Split Frobenius fixes the declared component basis, including C3/C4 in bad characteristic.
   * @throws RangeError when the field conflicts with this record's characteristic branch.
   */
  rationalClassCounts(field: FiniteField): readonly number[] {
    this.classMetadataAt(field);
    return this.#counts;
  }

  /** Select characteristic-specific geometry for direct numeric Green requests. */
  specializationCharacteristic(field: FiniteField): number | undefined {
    if (field.characteristic === 2 || field.characteristic === 3) {
      return field.characteristic;
    }

    return undefined;
  }

  private tables(field?: FiniteField): F4GreenProvider {
    if (field !== undefined) {
      this.classMetadataAt(field);
    }

    this.#tables ??= new F4GreenProvider(
      this.#group,
      this.geometricClasses,
      this.classMetadata,
      this.#characteristic,
      (value) => {
        this.classMetadataAt(value);
      },
    );

    return this.#tables;
  }

  /**
   * Select split Green and actual-value operations on the original geometric indices.
   * Characteristic2/3 uses exact:true for primitive C4/C3 component phases.
   * Polynomial factors and row transforms remain lazy until requested.
   * @throws RangeError for an incompatible constructor field.
   */
  valueProvider(field?: FiniteField): F4GreenProvider {
    return this.tables(field);
  }

  /**
   * Return any recorded Springer ICC series from the shared cached factors.
   * Levi indices retain the caller frame; relative Weyl-character order stays canonical.
   * @throws RangeError for an invalid series or an incompatible field.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    return this.tables(field).iccSeries(index, field);
  }
}
