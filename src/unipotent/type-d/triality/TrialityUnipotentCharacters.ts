// Triality character metadata follows MIT Chevie.jl Uch.jl, Families.jl and tbl/weyl3d4.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO } from '../../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../../algebra/Matrix.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import {
  fourierFamilyDegrees,
  mapSeriesLevi,
} from '../../classical/characters/ClassicalCharacterData.js';
import {
  trialityFakeDegrees,
  trialityFourier,
  trialityUnipotentNames,
} from './TrialityCharacters.js';
import type {
  HarishChandraCharacterParameter,
  RootOfUnity,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../../UnipotentCharacterTypes.js';

let cache: UnipotentCharacterProvider<HarishChandraCharacterParameter> | undefined;
const positive: RootOfUnity = Object.freeze({ order: 1, exponent: 0 });
const negative: RootOfUnity = Object.freeze({ order: 2, exponent: 1 });

function characterData(): UnipotentCharacterProvider<HarishChandraCharacterParameter> {
  if (cache !== undefined) {
    return cache;
  }

  const principal: UnipotentHarishChandraSeries = Object.freeze({
    relativeRank: 2,
    relativeCartan: freezeMatrix(cartanmat('G', 2)),
    levi: Object.freeze([] as number[]),
    characterIndices: Object.freeze([0, 1, 4, 5, 6, 2]),
    parameterExponents: Object.freeze([1, 3]),
    cuspidalName: 'Id',
    frobeniusEigenvalue: positive,
  });
  const cuspidal = Object.freeze({
    relativeRank: 0,
    relativeCartan: freezeMatrix([]),
    levi: Object.freeze([0, 1, 2, 3]),
    parameterExponents: Object.freeze([] as number[]),
  });
  const actual: readonly UnipotentHarishChandraSeries[] = Object.freeze([
    principal,
    Object.freeze({
      ...cuspidal,
      characterIndices: Object.freeze([3]),
      cuspidalName: '{}^3D_4[1]',
      frobeniusEigenvalue: positive,
    }),
    Object.freeze({
      ...cuspidal,
      characterIndices: Object.freeze([7]),
      cuspidalName: '{}^3D_4[-1]',
      frobeniusEigenvalue: negative,
    }),
  ]);
  const almost: readonly UnipotentHarishChandraSeries[] = Object.freeze([
    Object.freeze({
      relativeRank: 4,
      relativeCartan: freezeMatrix(cartanmat('D', 4)),
      // The relative group's canonical orientation is retained even when the
      // input ambient triality is inverse; only its Levi embedding changes.
      relativeFrobenius: Object.freeze([1, 3, 2, 0]),
      levi: Object.freeze([] as number[]),
      characterIndices: Object.freeze([0, 1, 2, 3, 4, 5, 6]),
      parameterExponents: Object.freeze([] as number[]),
      cuspidalName: 'Id',
      frobeniusEigenvalue: positive,
    }),
    Object.freeze({
      ...cuspidal,
      characterIndices: Object.freeze([7]),
      cuspidalName: 'D_4',
      frobeniusEigenvalue: negative,
    }),
  ]);

  // Preserve the local C2 order from the value provider. Block ordering uses
  // the least global member, so [6,3,2,7] is placed before singleton [4].
  const globalFourier = trialityFourier();
  const blocks = [
    ...[0, 1, 4, 5].map((i) => ({ name: 'C_1', members: [i], labels: [''] })),
    {
      name: 'C_2',
      members: [6, 3, 2, 7],
      labels: ['(1,1)', '(g_2,1)', '(1,\\varepsilon)', '(g_2,\\varepsilon)'],
    },
  ];
  blocks.sort((a, b) => Math.min(...a.members) - Math.min(...b.members));
  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    blocks.map(({ name, members, labels }) =>
      Object.freeze({
        name,
        characterIndices: Object.freeze(members),
        labels: Object.freeze(labels),
        fourier: Object.freeze(
          members.map((row) => Object.freeze(members.map((column) => globalFourier[row][column]))),
        ),
        specialCharacter: members[0],
        cospecialCharacter: members[0],
      }),
    ),
  );

  // Actual induction has six principal characters; the preferred almost
  // basis has seven. In particular ^3D4[1] keeps its signed fake polynomial.
  const fake = Object.freeze([...trialityFakeDegrees(), ZERO]);
  const degrees = fourierFamilyDegrees(families, fake, trialityUnipotentNames.length);
  const relativeParameters = [[1, 0], [1, 6], [2, 2], [1], [1, 3, 1], [1, 3, 2], [2, 1], [1]];
  const characters: readonly UnipotentCharacter<HarishChandraCharacterParameter>[] = Object.freeze(
    trialityUnipotentNames.map((name, i) => {
      const series = actual.find((s) => s.characterIndices.includes(i))!;

      return Object.freeze({
        name,
        parameter: Object.freeze({
          kind: 'harishChandra' as const,
          cuspidalName: series.cuspidalName,
          relativeParameter: Object.freeze(relativeParameters[i]),
        }),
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

/** Standalone triality records from preferred fake degrees and the existing exact Fourier pairing. */
export class TrialityUnipotentCharacterProvider
  implements UnipotentCharacterProvider<HarishChandraCharacterParameter>
{
  readonly characters: readonly UnipotentCharacter<HarishChandraCharacterParameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Transport cuspidal Levis through the input's oriented D4 roots, preserving its central isogeny. */
  constructor(group: RootDatum, rootIndices: readonly number[]) {
    const data = characterData();
    this.characters = data.characters;
    this.harishChandraSeries = mapSeriesLevi(data.harishChandraSeries, group, rootIndices);
    this.almostHarishChandraSeries = mapSeriesLevi(
      data.almostHarishChandraSeries,
      group,
      rootIndices,
    );
    this.families = data.families;
    Object.freeze(this);
  }
}
