// Split F4 class data and Springer correspondence follow MIT Chevie.jl
// src/tbl/weylf4.jl and src/Ucl.jl: Meinolf Geck and Jean Michel.
// Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Character labels use the Alvis-Carter convention; see Geck-Hetz (2024), Example 5.1.
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { validateCharacteristic, type FiniteField } from './FiniteField.js';
import { F4GreenProvider } from './F4Green.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type {
  SpringerSeries,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
} from './UnipotentFamily.js';

type ComponentType = 'trivial' | 'C2' | 'C3' | 'C4' | 'S3' | 'S4' | 'D8';

interface ComponentData {
  readonly order: number;
  readonly abelian: boolean;
  readonly factors?: readonly number[];
  readonly centerFactors: readonly number[];
  readonly classNames: readonly string[];
  readonly characterNames: readonly string[];
}

const componentData: Readonly<Record<ComponentType, ComponentData>> = Object.freeze({
  trivial: Object.freeze({
    order: 1,
    abelian: true,
    factors: Object.freeze([]),
    centerFactors: Object.freeze([]),
    classNames: Object.freeze(['']),
    characterNames: Object.freeze(['Id']),
  }),
  C2: Object.freeze({
    order: 2,
    abelian: true,
    factors: Object.freeze([2]),
    centerFactors: Object.freeze([2]),
    classNames: Object.freeze(['11', '2']),
    characterNames: Object.freeze(['11', '2']),
  }),
  C3: Object.freeze({
    order: 3,
    abelian: true,
    factors: Object.freeze([3]),
    centerFactors: Object.freeze([3]),
    classNames: Object.freeze(['1', 'E3', 'E3^2']),
    characterNames: Object.freeze(['1', 'E3', 'E3^2']),
  }),
  C4: Object.freeze({
    order: 4,
    abelian: true,
    factors: Object.freeze([4]),
    centerFactors: Object.freeze([4]),
    classNames: Object.freeze(['1', 'E4', '-1', 'E4^3']),
    characterNames: Object.freeze(['1', 'E4', '-1', 'E4^3']),
  }),
  S3: Object.freeze({
    order: 6,
    abelian: false,
    centerFactors: Object.freeze([]),
    classNames: Object.freeze(['111', '21', '3']),
    characterNames: Object.freeze(['111', '21', '3']),
  }),
  D8: Object.freeze({
    order: 8,
    abelian: false,
    centerFactors: Object.freeze([2]),
    classNames: Object.freeze(['11.', '1.1', '.11', '2.', '.2']),
    characterNames: Object.freeze(['11.', '1.1', '.11', '2.', '.2']),
  }),
  S4: Object.freeze({
    order: 24,
    abelian: false,
    centerFactors: Object.freeze([]),
    classNames: Object.freeze(['1111', '211', '22', '31', '4']),
    characterNames: Object.freeze(['1111', '211', '22', '31', '4']),
  }),
});

// An array is a canonical weighted Dynkin diagram. A scalar is the explicit
// dimBu supplied for a characteristic-two class without a weighted diagram.
type SpringerFiber = readonly number[] | number;

type ClassDefinition = readonly [
  name: string,
  fiber: SpringerFiber,
  component: ComponentType,
  closureCovers: readonly number[],
];

// Weighted diagrams use long,long,short,short simple roots. The final column
// lists immediate larger closures, in the geometric order of this table.
const classDefinitions: readonly ClassDefinition[] = [
  ['1', [0, 0, 0, 0], 'trivial', [1]],
  ['A1', [1, 0, 0, 0], 'trivial', [2]],
  ['~A1', [0, 0, 0, 1], 'C2', [3]],
  ['A1+~A1', [0, 1, 0, 0], 'trivial', [4, 5]],
  ['~A2', [0, 0, 0, 2], 'trivial', [7]],
  ['A2', [2, 0, 0, 0], 'C2', [6]],
  ['A2+~A1', [0, 0, 1, 0], 'trivial', [7, 8]],
  ['~A2+A1', [0, 1, 0, 1], 'trivial', [9]],
  ['B2', [2, 0, 0, 1], 'C2', [9]],
  ['C3(a1)', [1, 0, 1, 0], 'C2', [10]],
  ['F4(a3)', [0, 2, 0, 0], 'S4', [11, 12]],
  ['C3', [1, 0, 1, 2], 'trivial', [13]],
  ['B3', [2, 2, 0, 0], 'trivial', [13]],
  ['F4(a2)', [0, 2, 0, 2], 'C2', [14]],
  ['F4(a1)', [2, 2, 0, 2], 'C2', [15]],
  ['F4', [2, 2, 2, 2], 'trivial', []],
];

function replaceClasses(
  replacements: ReadonlyMap<number, ClassDefinition>,
  extra: readonly ClassDefinition[] = [],
): readonly ClassDefinition[] {
  return Object.freeze([
    ...classDefinitions.map((definition, index) => replacements.get(index) ?? definition),
    ...extra,
  ]);
}

const characteristicThreeClasses = replaceClasses(new Map([[15, ['F4', [2, 2, 2, 2], 'C3', []]]]));

// Bad-characteristic refinements retain native class order. In particular the
// four added classes follow the regular class, rather than being sorted by dimBu.
const characteristicTwoClasses = replaceClasses(
  new Map([
    [0, ['1', [0, 0, 0, 0], 'trivial', [1, 16]]],
    [2, ['~A1', 13, 'trivial', [3]]],
    [3, ['A1+~A1', [0, 1, 0, 0], 'trivial', [4, 5, 17]]],
    [4, ['~A2', 9, 'C2', [18]]],
    [7, ['~A2+A1', 6, 'trivial', [9]]],
    [8, ['B2', 6, 'trivial', [9]]],
    [9, ['C3(a1)', 5, 'trivial', [10]]],
    [10, ['F4(a3)', [0, 2, 0, 0], 'S3', [11, 12]]],
    [11, ['C3', [1, 0, 1, 2], 'C2', [13]]],
    [12, ['B3', [2, 2, 0, 0], 'C2', [13]]],
    [13, ['F4(a2)', [0, 2, 0, 2], 'D8', [14]]],
    [15, ['F4', [2, 2, 2, 2], 'C4', []]],
  ]),
  [
    ['(~A1)2', 16, 'trivial', [2]],
    ['(B2)2', 8, 'C2', [8, 19]],
    ['(~A2+A1)2', 7, 'trivial', [7, 19]],
    ['C3(a1)2', 6, 'trivial', [9]],
  ],
);

const principalCharacterNames = Object.freeze([
  '1_1',
  '1_2',
  '1_3',
  '1_4',
  '2_1',
  '2_2',
  '2_3',
  '2_4',
  '4_1',
  '9_1',
  '9_2',
  '9_3',
  '9_4',
  '6_1',
  '6_2',
  '12',
  '4_2',
  '4_3',
  '4_4',
  '4_5',
  '8_1',
  '8_2',
  '8_3',
  '8_4',
  '16',
]);

// Alvis-Carter rows retain the long/short orientation of the paired Cartan
// frame: 2_1 lies on F4(a2), 2_3 on F4(a1), both with the nontrivial C2 system.
// The missing S4 sign character (1111) on F4(a3) is the cuspidal singleton.
const goodPrincipalSystems: readonly (readonly [number, number])[] = Object.freeze(
  [
    [15, 0],
    [5, 0],
    [10, 1],
    [0, 0],
    [13, 0],
    [2, 0],
    [14, 0],
    [1, 0],
    [8, 0],
    [13, 1],
    [8, 1],
    [10, 3],
    [3, 0],
    [7, 0],
    [10, 2],
    [10, 4],
    [14, 1],
    [6, 0],
    [9, 0],
    [2, 1],
    [12, 0],
    [4, 0],
    [11, 0],
    [5, 1],
    [9, 1],
  ].map(([c, a]) => Object.freeze([c, a] as const)),
);

const characteristicTwoPrincipalSystems: SpringerSeries['localSystems'] = Object.freeze(
  [
    [15, 0],
    [5, 0],
    [4, 0],
    [0, 0],
    [13, 0],
    [16, 0],
    [13, 4],
    [1, 0],
    [17, 1],
    [13, 3],
    [8, 0],
    [19, 0],
    [3, 0],
    [7, 0],
    [10, 1],
    [10, 2],
    [14, 1],
    [6, 0],
    [18, 0],
    [2, 0],
    [12, 1],
    [4, 1],
    [11, 1],
    [5, 1],
    [9, 0],
  ].map(([c, a]) => Object.freeze([c, a] as const)),
);

interface SeriesDefinition {
  readonly relativeCartan: Matrix;
  readonly characterNames: readonly string[];
  // Canonical F4 simple-root indices; transport to the caller frame once in the provider.
  readonly levi: readonly number[];
  readonly harishChandraSeries: number;
  readonly localSystems: SpringerSeries['localSystems'];
}

function principalSeries(localSystems: SpringerSeries['localSystems']): SeriesDefinition {
  return Object.freeze({
    relativeCartan: freezeMatrix(cartanmat('F', 4)),
    characterNames: principalCharacterNames,
    levi: Object.freeze([]),
    harishChandraSeries: 0,
    localSystems,
  });
}

function cuspidalSeries(
  classIndex: number,
  componentCharacter: number,
  harishChandraSeries: number,
): SeriesDefinition {
  return Object.freeze({
    relativeCartan: Object.freeze([]),
    characterNames: Object.freeze(['Id']),
    levi: Object.freeze([0, 1, 2, 3]),
    harishChandraSeries,
    localSystems: Object.freeze([Object.freeze([classIndex, componentCharacter] as const)]),
  });
}

const goodPrincipal = principalSeries(goodPrincipalSystems);
const f4a3SignSeries = cuspidalSeries(10, 0, 8);
const characteristicTwoB2Series: SeriesDefinition = Object.freeze({
  relativeCartan: freezeMatrix(cartanmat('B', 2)),
  characterNames: Object.freeze(['11.', '1.1', '.11', '2.', '.2']),
  levi: Object.freeze([1, 2]),
  harishChandraSeries: 1,
  localSystems: Object.freeze(
    [
      [11, 0],
      [13, 1],
      [17, 0],
      [15, 2],
      [12, 0],
    ].map(([c, a]) => Object.freeze([c, a] as const)),
  ),
});

interface CharacteristicData {
  readonly classes: readonly ClassDefinition[];
  readonly series: readonly SeriesDefinition[];
}

const goodData: CharacteristicData = Object.freeze({
  classes: classDefinitions,
  series: Object.freeze([goodPrincipal, f4a3SignSeries]),
});

const characteristicData: ReadonlyMap<number, CharacteristicData> = new Map([
  [
    3,
    Object.freeze({
      classes: characteristicThreeClasses,
      series: Object.freeze([
        goodPrincipal,
        f4a3SignSeries,
        cuspidalSeries(15, 1, 5),
        cuspidalSeries(15, 2, 6),
      ]),
    }),
  ],
  [
    2,
    Object.freeze({
      classes: characteristicTwoClasses,
      // The F4(a3) sign remains a singleton when S4 becomes S3. Retaining it
      // gives all 35 local systems and rational columns (Geck 2023, section 4.1).
      series: Object.freeze([
        principalSeries(characteristicTwoPrincipalSystems),
        f4a3SignSeries,
        characteristicTwoB2Series,
        cuspidalSeries(15, 1, 4),
        cuspidalSeries(15, 3, 3),
        cuspidalSeries(14, 0, 2),
        cuspidalSeries(13, 2, 7),
      ]),
    }),
  ],
]);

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

function geometricClass(group: RootDatum, definition: ClassDefinition): UnipotentClass {
  const [name, fiber, kind] = definition;
  const component = componentData[kind];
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

    const data = characteristicData.get(characteristic) ?? goodData;

    this.geometricClasses = Object.freeze(data.classes.map((c) => geometricClass(group, c)));
    this.#counts = Object.freeze(this.geometricClasses.map((c) => c.componentClassNames!.length));

    const rationalClasses: (readonly [number, number])[] = [];
    const rationalClassNames: string[] = [];

    for (const [c, record] of this.geometricClasses.entries()) {
      for (const [a, label] of record.componentClassNames!.entries()) {
        rationalClasses.push(Object.freeze([c, a] as const));
        let name = record.name;

        if (a !== 0) {
          name += `_(${label})`;
        }

        rationalClassNames.push(name);
      }
    }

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
      rationalClasses: Object.freeze(rationalClasses),
      rationalClassNames: Object.freeze(rationalClassNames),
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
   * Select split Green operations and good-characteristic actual values on the original geometric indices.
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
