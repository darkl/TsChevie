// Split F4 class data and Springer correspondence follow MIT Chevie.jl
// src/tbl/weylf4.jl and src/Ucl.jl: Meinolf Geck and Jean Michel.
// Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Character labels use the Alvis-Carter convention; see Geck-Hetz (2024), Example 5.1.
import { freezeMatrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { FiniteField } from './FiniteField.js';
import type {
  SpringerSeries,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
} from './UnipotentFamily.js';

type ComponentType = 'trivial' | 'C2' | 'S4';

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
  S4: Object.freeze({
    order: 24,
    abelian: false,
    centerFactors: Object.freeze([]),
    classNames: Object.freeze(['1111', '211', '22', '31', '4']),
    characterNames: Object.freeze(['1111', '211', '22', '31', '4']),
  }),
});

type ClassDefinition = readonly [
  name: string,
  weightedDynkin: readonly number[],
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
const principalSystems: readonly (readonly [number, number])[] = Object.freeze(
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

function requireGoodCharacteristic(characteristic: number): void {
  if (characteristic === 2 || characteristic === 3) {
    throw new RangeError(
      'F4 class metadata is supported in good characteristic (p > 3) or characteristic zero',
    );
  }
}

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
  const [name, weights, kind] = definition;
  const component = componentData[kind];
  const dimBu = springerFiberDimension(group, weights);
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
 * Split F4 geometric classes and generalized Springer metadata for p > 3.
 * All split component actions are trivial in good characteristic, so every
 * field uses the same 26 rational representatives. Component labels use cycle
 * partitions for C2 and S4. The principal series is in the Alvis-Carter/Kondo
 * order; the singleton uses the S4 sign local system on F4(a3).
 */
export class F4UnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly classMetadata: UnipotentClassMetadata;
  readonly #counts: readonly number[];

  /**
   * Read the 16 class records in an integral paired F4 root frame.
   * Root and coroot reorderings are identified together; a central torus is
   * retained on the caller's datum while the unipotent metadata is unchanged.
   * @throws RangeError for another root system or a bad defining characteristic.
   */
  constructor(group: RootDatum, characteristic: number) {
    requireGoodCharacteristic(characteristic);
    const component = group.components[0];

    if (
      group.components.length !== 1 ||
      component?.type !== 'F' ||
      component.indices.length !== 4
    ) {
      throw new RangeError('F4 class metadata requires one F4 component');
    }

    this.geometricClasses = Object.freeze(classDefinitions.map((c) => geometricClass(group, c)));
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
    const series: readonly SpringerSeries[] = Object.freeze([
      Object.freeze({
        relativeRank: 4,
        relativeCartan: freezeMatrix(indices.map((i) => indices.map((j) => group.cartan[i][j]))),
        characterNames: principalCharacterNames,
        levi: Object.freeze([]),
        defect: 0,
        centralCharacter: Object.freeze([]),
        harishChandraSeries: 0,
        localSystems: principalSystems,
      }),
      Object.freeze({
        relativeRank: 0,
        relativeCartan: Object.freeze([]),
        characterNames: Object.freeze(['Id']),
        levi: Object.freeze([...indices].sort((a, b) => a - b)),
        defect: 0,
        centralCharacter: Object.freeze([]),
        harishChandraSeries: 8,
        localSystems: Object.freeze([Object.freeze([10, 0] as const)]),
      }),
    ]);

    this.classMetadata = Object.freeze({
      springerSeries: series,
      closureCovers: Object.freeze(
        classDefinitions.map(([, , , covers]) => Object.freeze([...covers])),
      ),
      rationalClasses: Object.freeze(rationalClasses),
      rationalClassNames: Object.freeze(rationalClassNames),
    });
    Object.freeze(this);
  }

  /** Return the same split component and Springer basis over any compatible good field. */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    requireGoodCharacteristic(field.characteristic);
    return this.classMetadata;
  }

  /** Count ordinary component classes over a good field, parallel to geometricClasses. */
  rationalClassCounts(field: FiniteField): readonly number[] {
    this.classMetadataAt(field);
    return this.#counts;
  }

  /**
   * Report the independent value-table capability at its provider boundary.
   * @throws RangeError because F4 Green and unipotent value tables are not implemented.
   */
  valueProvider(): never {
    throw new RangeError('F4 value tables are not yet available');
  }
}
