// F4 unipotent data follow MIT Chevie.jl Uch.jl, Families.jl and tbl/weylf4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO } from '../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../algebra/Matrix.js';
import { Rational } from '../../algebra/Rational.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import {
  fourierFamilyDegrees,
  mapSeriesLevi,
} from '../classical/characters/ClassicalCharacterData.js';
import { f4FakeDegrees, f4WeylCharacterNames } from './F4Characters.js';
import type {
  HarishChandraCharacterParameter,
  HarishChandraBipartitionCharacterParameter,
  RootOfUnity,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../UnipotentCharacterTypes.js';

type F4Parameter = HarishChandraCharacterParameter | HarishChandraBipartitionCharacterParameter;
interface FamilyInput {
  readonly name: string;
  readonly members: readonly number[];
  readonly labels: readonly string[];
  readonly numerator: readonly (readonly number[])[];
  readonly denominator: number;
}

// Literal D(S4) Fourier numerator: the row/column order is the paired
// (component element, centralizer character) order declared by s4Labels.
const s4Numerator = [
  [1, 1, 2, 3, 3, 6, 6, 6, 6, 3, 3, 3, 3, 6, 8, 8, 8, 6, 6, 6, 6],
  [1, 1, 2, 3, 3, -6, -6, -6, -6, 3, 3, 3, 3, 6, 8, 8, 8, -6, -6, -6, -6],
  [2, 2, 4, 6, 6, 0, 0, 0, 0, 6, 6, 6, 6, 12, -8, -8, -8, 0, 0, 0, 0],
  [3, 3, 6, 9, 9, -6, -6, -6, -6, -3, -3, -3, -3, -6, 0, 0, 0, 6, 6, 6, 6],
  [3, 3, 6, 9, 9, 6, 6, 6, 6, -3, -3, -3, -3, -6, 0, 0, 0, -6, -6, -6, -6],
  [6, -6, 0, -6, 6, 12, 0, 0, -12, 6, -6, -6, 6, 0, 0, 0, 0, 0, 0, 0, 0],
  [6, -6, 0, -6, 6, 0, 12, -12, 0, -6, 6, 6, -6, 0, 0, 0, 0, 0, 0, 0, 0],
  [6, -6, 0, -6, 6, 0, -12, 12, 0, -6, 6, 6, -6, 0, 0, 0, 0, 0, 0, 0, 0],
  [6, -6, 0, -6, 6, -12, 0, 0, 12, 6, -6, -6, 6, 0, 0, 0, 0, 0, 0, 0, 0],
  [3, 3, 6, -3, -3, 6, -6, -6, 6, 9, -3, 9, -3, -6, 0, 0, 0, 6, 6, -6, -6],
  [3, 3, 6, -3, -3, -6, 6, 6, -6, -3, 9, -3, 9, -6, 0, 0, 0, 6, 6, -6, -6],
  [3, 3, 6, -3, -3, -6, 6, 6, -6, 9, -3, 9, -3, -6, 0, 0, 0, -6, -6, 6, 6],
  [3, 3, 6, -3, -3, 6, -6, -6, 6, -3, 9, -3, 9, -6, 0, 0, 0, -6, -6, 6, 6],
  [6, 6, 12, -6, -6, 0, 0, 0, 0, -6, -6, -6, -6, 12, 0, 0, 0, 0, 0, 0, 0],
  [8, 8, -8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16, -8, -8, 0, 0, 0, 0],
  [8, 8, -8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -8, 16, -8, 0, 0, 0, 0],
  [8, 8, -8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -8, -8, 16, 0, 0, 0, 0],
  [6, -6, 0, 6, -6, 0, 0, 0, 0, 6, 6, -6, -6, 0, 0, 0, 0, 12, -12, 0, 0],
  [6, -6, 0, 6, -6, 0, 0, 0, 0, 6, 6, -6, -6, 0, 0, 0, 0, -12, 12, 0, 0],
  [6, -6, 0, 6, -6, 0, 0, 0, 0, -6, -6, 6, 6, 0, 0, 0, 0, 0, 0, 12, -12],
  [6, -6, 0, 6, -6, 0, 0, 0, 0, -6, -6, 6, 6, 0, 0, 0, 0, 0, 0, -12, 12],
];
const s4Members = [15, 36, 14, 1, 10, 24, 27, 17, 30, 11, 35, 2, 8, 26, 13, 33, 34, 18, 28, 32, 31];
const s4Labels = [
  '(1,1)',
  '(1,\\lambda^{\\wedge3})',
  '(1,\\sigma)',
  '(1,\\lambda^{\\wedge2})',
  '(1,\\lambda)',
  '(g_2,1)',
  "(g_2,\\varepsilon')",
  "(g_2,\\varepsilon'')",
  '(g_2,\\varepsilon)',
  "(g'_2,1)",
  "(g'_2,\\varepsilon)",
  "(g'_2,\\varepsilon')",
  "(g'_2,\\varepsilon'')",
  "(g'_2,r)",
  '(g_3,1)',
  '(g_3,\\zeta_3)',
  '(g_3,\\zeta_3^2)',
  '(g_4,1)',
  '(g_4,-1)',
  '(g_4,i)',
  '(g_4,-i)',
];
const c2Numerator = [
  [1, 1, 1, 1],
  [1, 1, -1, -1],
  [1, -1, 1, -1],
  [1, -1, -1, 1],
];
const c2Labels = ['(1,1)', '(g_2,1)', '(1,\\varepsilon)', '(g_2,\\varepsilon)'];
const principalParameters: readonly (readonly number[])[] = [
  [1, 0],
  [1, 12, 2],
  [1, 12, 1],
  [1, 24],
  [2, 4, 2],
  [2, 16, 1],
  [2, 4, 1],
  [2, 16, 2],
  [4, 8],
  [9, 2],
  [9, 6, 2],
  [9, 6, 1],
  [9, 10],
  [6, 6, 1],
  [6, 6, 2],
  [12, 4],
  [4, 1],
  [4, 7, 2],
  [4, 7, 1],
  [4, 13],
  [8, 3, 2],
  [8, 9, 1],
  [8, 3, 1],
  [8, 9, 2],
  [16, 5],
];
const relativeBipartitions: readonly (readonly [readonly number[], readonly number[]])[] = [
  [[], [1, 1]],
  [[1], [1]],
  [[], [2]],
  [[1, 1], []],
  [[2], []],
];
const cuspidalNames = [
  'F_4[-1]',
  'F_4[-i]',
  'F_4[i]',
  'F_4[\\zeta_3]',
  'F_4[\\zeta_3^2]',
  'F_4[1]',
  'F_4^2[1]',
];
const names: readonly string[] = Object.freeze([
  ...f4WeylCharacterNames,
  'B2:.11',
  'B2:1.1',
  'B2:.2',
  'B2:11.',
  'B2:2.',
  'F4[-1]',
  'F4[-I]',
  'F4[I]',
  'F4[E3]',
  'F4[E3^2]',
  'F4[1]',
  'F4^2[1]',
]);
const positive: RootOfUnity = Object.freeze({ order: 1, exponent: 0 });
const negative: RootOfUnity = Object.freeze({ order: 2, exponent: 1 });
const cuspidalPhases: readonly RootOfUnity[] = Object.freeze([
  negative,
  Object.freeze({ order: 4, exponent: 3 }),
  Object.freeze({ order: 4, exponent: 1 }),
  Object.freeze({ order: 3, exponent: 1 }),
  Object.freeze({ order: 3, exponent: 2 }),
  positive,
  positive,
]);
let cache: UnipotentCharacterProvider<F4Parameter> | undefined;

/**
 * Exact F4 catalog of 37 characters from coinvariant fake degrees and the literal
 * C1, C2 and D(S4) Fourier blocks. D=S^T f computes the generic degrees;
 * the 12 nonprincipal fake-degree slots are zero. No class, Green or ICC
 * factors are requested. Indices and relative Cartan matrices are canonical.
 */
export function f4UnipotentCharacterData(): UnipotentCharacterProvider<F4Parameter> {
  if (cache !== undefined) {
    return cache;
  }

  const blocks: FamilyInput[] = [
    ...[0, 3, 9, 12, 20, 21, 22, 23].map((i) => ({
      name: 'C_1',
      members: [i],
      labels: [''],
      numerator: [[1]],
      denominator: 1,
    })),
    {
      name: 'C_2',
      members: [16, 6, 4, 29],
      labels: c2Labels,
      numerator: c2Numerator,
      denominator: 2,
    },
    {
      name: 'C_2',
      members: [19, 7, 5, 25],
      labels: c2Labels,
      numerator: c2Numerator,
      denominator: 2,
    },
    {
      name: 'D(S_4)',
      members: s4Members,
      labels: s4Labels,
      numerator: s4Numerator,
      denominator: 24,
    },
  ];
  blocks.sort((a, b) => Math.min(...a.members) - Math.min(...b.members));
  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    blocks.map((f) =>
      Object.freeze({
        name: f.name,
        characterIndices: Object.freeze([...f.members]),
        labels: Object.freeze([...f.labels]),
        fourier: Object.freeze(
          f.numerator.map((row) => Object.freeze(row.map((n) => new Rational(n, f.denominator)))),
        ),
        specialCharacter: f.members[0],
        cospecialCharacter: f.members[0],
      }),
    ),
  );
  const actual: readonly UnipotentHarishChandraSeries[] = Object.freeze([
    Object.freeze({
      relativeRank: 4,
      relativeCartan: freezeMatrix(cartanmat('F', 4)),
      levi: Object.freeze([] as number[]),
      characterIndices: Object.freeze(Array.from({ length: 25 }, (_, i) => i)),
      parameterExponents: Object.freeze([1, 1, 1, 1]),
      cuspidalName: 'Id',
      frobeniusEigenvalue: positive,
    }),
    Object.freeze({
      relativeRank: 2,
      relativeCartan: freezeMatrix(cartanmat('B', 2)),
      levi: Object.freeze([1, 2]),
      characterIndices: Object.freeze([28, 26, 25, 29, 27]),
      parameterExponents: Object.freeze([3, 3]),
      cuspidalName: 'B_2',
      frobeniusEigenvalue: negative,
    }),
    ...cuspidalNames.map((cuspidalName, i) =>
      Object.freeze({
        relativeRank: 0,
        relativeCartan: freezeMatrix([]),
        levi: Object.freeze([0, 1, 2, 3]),
        characterIndices: Object.freeze([30 + i]),
        parameterExponents: Object.freeze([] as number[]),
        cuspidalName,
        frobeniusEigenvalue: cuspidalPhases[i],
      }),
    ),
  ]);
  // Actual induction retains Hecke exponents. The almost series have the same
  // members in split F4, but their source records have no Hecke parameters.
  const almost: readonly UnipotentHarishChandraSeries[] = Object.freeze(
    actual.map((s) =>
      Object.freeze({
        ...s,
        parameterExponents: Object.freeze([] as number[]),
      }),
    ),
  );
  const fake = Object.freeze([...f4FakeDegrees(), ...Array.from({ length: 12 }, () => ZERO)]);
  const degrees = fourierFamilyDegrees(families, fake, names.length);
  const characters: readonly UnipotentCharacter<F4Parameter>[] = Object.freeze(
    names.map((name, i) => {
      const series = actual.find((s) => s.characterIndices.includes(i))!;
      let parameter: F4Parameter;

      if (i >= 25 && i < 30) {
        const pair = relativeBipartitions[i - 25];
        parameter = Object.freeze({
          kind: 'harishChandraBipartition',
          cuspidalName: 'B_2',
          relativeParameter: Object.freeze([
            Object.freeze([...pair[0]]),
            Object.freeze([...pair[1]]),
          ] as const),
        });
      } else {
        let relative: readonly number[] = [1];

        if (i < 25) {
          relative = principalParameters[i];
        }

        parameter = Object.freeze({
          kind: 'harishChandra',
          cuspidalName: series.cuspidalName,
          relativeParameter: Object.freeze([...relative]),
        });
      }

      return Object.freeze({
        name,
        parameter,
        degree: degrees[i],
        fakeDegree: fake[i],
        a: degrees[i].valuation,
        A: degrees[i].degree,
        frobeniusEigenvalue: series.frobeniusEigenvalue,
      });
    }),
  );
  cache = Object.freeze({
    characters,
    harishChandraSeries: actual,
    almostHarishChandraSeries: almost,
    families,
  });
  return cache;
}

/** Standalone split F4 character records with cuspidal Levis in the caller's paired-root frame. */
export class F4UnipotentCharacterProvider implements UnipotentCharacterProvider<F4Parameter> {
  readonly characters: readonly UnipotentCharacter<F4Parameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Preserve the full input datum while transporting canonical Levi indices through its oriented F4 roots. */
  constructor(group: RootDatum) {
    const data = f4UnipotentCharacterData();
    this.characters = data.characters;
    this.harishChandraSeries = mapSeriesLevi(data.harishChandraSeries, group);
    this.almostHarishChandraSeries = mapSeriesLevi(data.almostHarishChandraSeries, group);
    this.families = data.families;
    Object.freeze(this);
  }
}

/** Select split F4 character metadata once; central-torus Frobenius is retained on the public input. */
export function f4UnipotentCharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): F4UnipotentCharacterProvider {
  const component = group.components[0];
  if (
    group.components.length !== 1 ||
    component?.type !== 'F' ||
    component.indices.length !== 4 ||
    (coset !== undefined && component.indices.some((i) => coset.phi[i] !== i))
  ) {
    throw new RangeError('F4 unipotent characters require one split F4 component');
  }

  return new F4UnipotentCharacterProvider(group);
}
