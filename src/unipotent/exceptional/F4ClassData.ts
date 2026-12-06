// Split F4 class data and Springer correspondence follow MIT Chevie.jl
// src/tbl/weylf4.jl and src/Ucl.jl: Meinolf Geck and Jean Michel.
// Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Character labels use the Alvis-Carter convention; see Geck-Hetz (2024), Example 5.1.
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import type { SpringerSeries } from '../UnipotentFamily.js';

type ComponentType = 'trivial' | 'C2' | 'C3' | 'C4' | 'S3' | 'S4' | 'D8';

interface ComponentData {
  readonly order: number;
  readonly abelian: boolean;
  readonly factors?: readonly number[];
  readonly centerFactors: readonly number[];
  readonly classNames: readonly string[];
  readonly characterNames: readonly string[];
}

/** Declared component orders, centers and class/character labels in native order. */
export const f4ComponentData: Readonly<Record<ComponentType, ComponentData>> = Object.freeze({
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

/** Native geometric class label, Springer fiber data, component kind and immediate larger closures. */
export type F4ClassDefinition = readonly [
  name: string,
  fiber: SpringerFiber,
  component: ComponentType,
  closureCovers: readonly number[],
];

// Weighted diagrams use long,long,short,short simple roots. The final column
// lists immediate larger closures, in the geometric order of this table.
const classDefinitions: readonly F4ClassDefinition[] = [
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
  replacements: ReadonlyMap<number, F4ClassDefinition>,
  extra: readonly F4ClassDefinition[] = [],
): readonly F4ClassDefinition[] {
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

/** Characteristic-specific geometry and Springer series in their shared canonical order. */
export interface F4CharacteristicData {
  readonly classes: readonly F4ClassDefinition[];
  readonly series: readonly SeriesDefinition[];
}

const goodData: F4CharacteristicData = Object.freeze({
  classes: classDefinitions,
  series: Object.freeze([goodPrincipal, f4a3SignSeries]),
});

const characteristicData: ReadonlyMap<number, F4CharacteristicData> = new Map([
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
 * Select native-order class, closure and Springer definitions for characteristic p.
 * p=2 and p=3 carry their refinements; other branches use the good-characteristic
 * profile. The family validates p before selection and transports canonical Levi
 * indices from the long,long,short,short frame to the caller's paired root frame.
 */
export function f4ClassData(characteristic: number): F4CharacteristicData {
  return characteristicData.get(characteristic) ?? goodData;
}
