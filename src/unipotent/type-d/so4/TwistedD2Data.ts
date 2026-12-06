// D2 Springer, preferred-extension and component conventions follow MIT Chevie.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ClassicalFamilyData } from '../../classical/ClassicalFamily.js';
import type {
  ClassicalClass,
  ClassicalSpringerData,
} from '../../classical/springer/ClassicalSpringer.js';
import { elementaryComponentData } from '../../classical/isogeny/ElementaryComponents.js';
import { integerPartitions } from '../../classical/characters/SymmetricCharacters.js';
import { partitionName } from '../../classical/characters/PartitionNames.js';
import { productIndices } from '../../products/ProductCombinatorics.js';
import type { UnipotentClassMetadata } from '../../UnipotentFamily.js';
import { typeDSpringerData } from '../TypeDSpringer.js';
import { typeDFamilyData } from '../TypeDData.js';
import type { D2Form } from './SO4Datum.js';
import { so4ClassNames, so4RootTuples } from './SO4Data.js';

export const twistedD2Partitions = Object.freeze(integerPartitions(2).map((p) => Object.freeze(p)));
export const twistedD2CharacterNames: readonly string[] = Object.freeze(
  twistedD2Partitions.map(partitionName),
);
const classNames = so4RootTuples.flatMap((p, i) => (p[0] === p[1] ? [so4ClassNames[i]] : []));
/** Transport the preferred twisted-D symbol slots to native orbit-A1 Steinberg/trivial order. */
export const twistedD2CharacterAxis: readonly number[] = Object.freeze([1, 0]);
const springerCache = new Map<boolean, ClassicalSpringerData>();
const valueCache = new WeakMap<ClassicalSpringerData, ClassicalFamilyData>();

/** Native stable supports and relative Weyl order, with the effective component quotient. */
export function twistedD2SpringerData(form: D2Form): ClassicalSpringerData {
  const connected = form === 'pso';
  const prior = springerCache.get(connected);

  if (prior !== undefined) {
    return prior;
  }

  const raw = typeDSpringerData(2, 0, connected, true);
  const result = Object.freeze({
    ...raw,
    classes: Object.freeze(raw.classes.map((c, i) => Object.freeze({ ...c, name: classNames[i] }))),
  });
  springerCache.set(connected, result);
  return result;
}

/**
 * Reuse the shared twisted-D factors, transporting both Fourier axes to native
 * A1-orbit order (Steinberg, trivial). Nonprincipal central systems contribute
 * Green rows with the common q shift and have zero actual-character restriction.
 */
export function twistedD2ValueData(springer: ClassicalSpringerData): ClassicalFamilyData {
  const prior = valueCache.get(springer);

  if (prior !== undefined) {
    return prior;
  }

  const raw = typeDFamilyData(2, 0, springer, true);

  if (raw.fourier === undefined) {
    throw new Error('Twisted D2 requires its preferred Fourier basis');
  }

  const fourier = raw.fourier;
  const result: ClassicalFamilyData = Object.freeze({
    ...raw,
    symbols: Object.freeze(twistedD2CharacterAxis.map((i) => raw.symbols[i])),
    fourier: Object.freeze(
      twistedD2CharacterAxis.map((i) =>
        Object.freeze(twistedD2CharacterAxis.map((j) => fourier[i][j])),
      ),
    ),
    series: Object.freeze(
      raw.series.map((s, i) => {
        let names: readonly string[] = ['cuspidal'];

        if (i === 0) {
          names = twistedD2CharacterNames;
        }

        return Object.freeze({
          ...s,
          rowNames: Object.freeze(names),
          almostCharacterRows: Object.freeze(
            s.almostCharacterRows.map((j) => twistedD2CharacterAxis.indexOf(j)),
          ),
        });
      }),
    ),
  });
  valueCache.set(springer, result);
  return result;
}

/**
 * Restore Spin's full geometric V4 before Frobenius descent. The root swap
 * interchanges tensor coordinates. Fixed characters distinguish its two
 * F-twisted cosets; their weights are 2/4 rather than ordinary class weights 1/4.
 */
export function twistedD2GeometricClasses(
  springer: ClassicalSpringerData,
  form: D2Form,
): readonly ClassicalClass[] {
  if (form !== 'spin') {
    return springer.classes;
  }

  return Object.freeze(
    springer.classes.map((c) => {
      if (c.componentGroupOrder === 1) {
        return c;
      }

      const full = elementaryComponentData(4);
      const points = productIndices([2, 2]);
      const permutation = points.map((p) =>
        points.findIndex((q) => p[0] === q[1] && p[1] === q[0]),
      );
      const characterPermutation = full.componentCharacters.map((chi) =>
        full.componentCharacters.findIndex((candidate) =>
          candidate.every((v, j) => v === chi[permutation[j]]),
        ),
      );

      if (characterPermutation.some((i) => i < 0)) {
        throw new Error('Twisted D2 component character action is missing');
      }

      const fixed = characterPermutation.flatMap((image, i) => (image === i ? [i] : []));
      const cosets = new Map<string, number[]>();

      for (const [j] of points.entries()) {
        const signature = fixed.map((i) => full.componentCharacters[i][j]).join(',');
        const members = cosets.get(signature) ?? [];
        members.push(j);
        cosets.set(signature, members);
      }

      const representatives = [...cosets.values()].map((members) => members[0]);

      if (
        fixed.length !== c.componentCharacters.length ||
        fixed.some((chi, i) =>
          representatives.some(
            (j, k) => full.componentCharacters[chi][j] !== c.componentCharacters[i][k],
          ),
        )
      ) {
        throw new Error('Twisted D2 geometric character pullback differs');
      }

      return Object.freeze({
        ...c,
        ...full,
        componentGroupOrder: 4,
        componentGroupIsAbelian: true,
        componentGroupInvariantFactors: Object.freeze([2, 2]),
        componentGroupCenterInvariantFactors: Object.freeze([2, 2]),
        componentFrobenius: Object.freeze({
          classPermutation: Object.freeze(permutation),
          characterPermutation: Object.freeze(characterPermutation),
          stableCharacterIndices: Object.freeze(fixed),
          twistedClassNames: c.componentClassNames,
          twistedClassSizes: Object.freeze([...cosets.values()].map((members) => members.length)),
        }),
      });
    }),
  );
}

/** Lift every retained effective character into the original geometric component basis. */
export function liftTwistedD2Metadata(
  metadata: UnipotentClassMetadata,
  geometric: readonly ClassicalClass[],
): UnipotentClassMetadata {
  const series = metadata.springerSeries;

  if (series === undefined) {
    throw new Error('Twisted D2 Springer metadata is missing');
  }

  return Object.freeze({
    ...metadata,
    springerSeries: Object.freeze(
      series.map((s) => {
        let names: readonly string[] = twistedD2CharacterNames;

        if (s.relativeRank === 0) {
          names = Object.freeze(['Id']);
        }

        return Object.freeze({
          ...s,
          defect: 0,
          characterNames: names,
          localSystems: Object.freeze(
            s.localSystems.map(([c, a]) =>
              Object.freeze([
                c,
                geometric[c].componentFrobenius?.stableCharacterIndices[a] ?? a,
              ] as const),
            ),
          ),
        });
      }),
    ),
  });
}
