// Triality Springer restrictions follow MIT Chevie.jl tbl/weyl3d4.jl and Ucl.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  classicalICCSeries,
  type ICCCharacterLabels,
} from '../../classical/springer/ClassicalICC.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import { Coxeter } from '../../../coxeter/Coxeter.js';
import type { FiniteField } from '../../FiniteField.js';
import { liftTrialityMetadata, trialityGeometricClasses } from './TrialityDescent.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { ClassicalUnipotentFamily } from '../../classical/ClassicalFamily.js';
import { classicalMetadata } from '../../classical/ClassicalMetadata.js';
import type { ClassicalSpringerData } from '../../classical/springer/ClassicalSpringer.js';
import { evenSignedParameters } from '../../classical/characters/ClassicalSymbols.js';
import { signedCharacterData } from '../../classical/characters/SignedCharacters.js';
import {
  trialityCharacterData,
  trialityFourier,
  trialityUnipotentNames,
} from './TrialityCharacters.js';
import { typeDSpringerData } from '../TypeDSpringer.js';
import type { ValueRowParameters, UnipotentClassMetadata } from '../../UnipotentFamily.js';

const springerCache = new Map<boolean, ClassicalSpringerData>();

/** Restrict the split D4 correspondence to triality-stable characters and supports. */
function trialitySpringerData(characteristic: number): ClassicalSpringerData {
  const even = characteristic === 2;
  const prior = springerCache.get(even);

  if (prior) {
    return prior;
  }

  const split = typeDSpringerData(4, characteristic);
  const splitCharacters = evenSignedParameters(4).characters;
  const principal = trialityCharacterData().characterParameters.map((pair) => {
    const index = splitCharacters.findIndex(
      (parameter) =>
        parameter.degeneracy === undefined &&
        JSON.stringify(parameter.partitions) === JSON.stringify(pair),
    );

    if (index < 0) {
      throw new Error('Missing triality-stable Weyl character');
    }

    return split.series[0].localSystems[index];
  });

  const series = split.series.map((ss, i) => {
    if (i === 0) {
      return { ...ss, localSystems: principal };
    }

    return ss;
  });
  const stable = new Set(series.flatMap((ss) => ss.localSystems.map(([c]) => c)));
  const indices = [...stable].sort((a, b) => a - b);
  const result = Object.freeze({
    classes: Object.freeze(indices.map((i) => split.classes[i])),
    series: Object.freeze(
      series.map((ss) =>
        Object.freeze({
          ...ss,
          localSystems: Object.freeze(
            ss.localSystems.map(([c, chi]) => Object.freeze([indices.indexOf(c), chi] as const)),
          ),
        }),
      ),
    ),
  });

  springerCache.set(even, result);
  return result;
}

/**
 * Triality input for the shared classical Green assembly. Preferred extensions
 * select the principal local systems; characteristic two also retains the
 * regular sign local system. Its relative rank is zero, so the common
 * cuspidal-Levi shift contributes q^2 to Green and almost-character values.
 */
export class TrialityUnipotentFamily extends ClassicalUnipotentFamily {
  /** Keep the integral input datum and its forward simple-root Frobenius action. */
  constructor(group: RootDatum, characteristic: number, coset: RootDatumCoset) {
    const indices = group.components[0].indices;
    const relativeFrobenius = indices.map((root) => indices.indexOf(coset.phi[root]));
    const geometricClasses = trialityGeometricClasses(
      group,
      characteristic,
      coset,
      trialitySpringerData(characteristic),
    );
    super(
      group,
      characteristic,
      'triality D4',
      () => trialitySpringerData(characteristic),
      (springer) => ({
        rank: 4,
        positiveRoots: 12,
        springer,
        // Triality rows have named character labels rather than classical symbols.
        symbols: [],
        fourier: trialityFourier(),
        series: springer.series.map((ss, i) => {
          if (i === 0) {
            return {
              weyl: trialityCharacterData(),
              positiveRoots: 12,
              almostCharacterRows: [0, 1, 2, 3, 4, 5, 6],
              rowNames: trialityCharacterData().classNames,
              rowBipartitions: [],
            };
          }

          return {
            weyl: signedCharacterData(ss.relativeRank),
            positiveRoots: 0,
            almostCharacterRows: [7],
            rowNames: ['cuspidal'],
            rowBipartitions: [],
          };
        }),
      }),
      (springer) =>
        liftTrialityMetadata(
          classicalMetadata(
            group,
            characteristic,
            springer,
            (ss) => {
              if (ss.relativeRank === 0) {
                return [];
              }

              return new Coxeter('D', 4).cartan;
            },
            () => [
              { order: 1, exponent: 0 },
              { order: 1, exponent: 0 },
            ],
            (ss) => {
              if (ss.relativeRank === 0) {
                return [];
              }

              return relativeFrobenius;
            },
          ),
          springer,
          geometricClasses,
        ),
      {
        geometricClasses,
        allowDisconnectedClasses: geometricClasses !== undefined,
        allowDisconnectedValues: geometricClasses !== undefined,
      },
    );
  }

  /**
   * Normalize a triality ICC series with the same cached factors as Green tables.
   * Principal axes retain the seven preferred bipartition labels and the oriented
   * graph action. In characteristic two, series 1 is rank zero with L=omega=q^8;
   * the Green q^2 shift is separate. Lifted component characters retain the full
   * geometric V4 indices for simply connected odd-characteristic input.
   * @throws RangeError for an invalid series or incompatible field characteristic.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    const metadata = this.classMetadata.springerSeries;

    if (metadata === undefined) {
      throw new RangeError('Triality ICC requires Springer metadata');
    }

    let characters: ICCCharacterLabels | undefined;

    if (index === 0) {
      const weyl = trialityCharacterData();
      characters = Object.freeze({
        order: Object.freeze(weyl.characterNames.map((_, i) => i)),
        names: weyl.characterNames,
      });
    }

    return classicalICCSeries(
      this.familyData(),
      metadata,
      index,
      (sample) => this.validateField(sample),
      field,
      characters,
      this.geometricClasses,
    );
  }

  /**
   * Return field-stable triality class metadata in its original geometric basis.
   * Odd q fixes the component 2-groups, so the order-three graph action alone
   * selects the stable characters and rational representatives. The defining-
   * characteristic branch also has field-independent component conventions.
   * Metadata is read directly, independently of ICC and value construction.
   * @throws RangeError when the field changes the recorded odd/characteristic-two branch.
   */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    this.validateField(field);

    return this.classMetadata;
  }

  /**
   * Count rational classes in the recorded characteristic, parallel to geometricClasses.
   * For odd simply connected triality, each geometric V4 has one F-twisted class;
   * the stable C2 on 3311 keeps two. The effective component indices already
   * encode these verified orbits. Incompatible field characteristics raise RangeError.
   */
  rationalClassCounts(field: FiniteField): readonly number[] {
    this.validateField(field);

    return Object.freeze(
      this.geometricClasses.map((_, i) => this.rationalClasses.filter(([c]) => c === i).length),
    );
  }

  /** CHEVIE's eight literal unipotent-character names in Fourier row order. */
  override get unipotentRowNames(): readonly string[] {
    return trialityUnipotentNames;
  }

  /** Triality characters use named labels, with empty partition parameters. */
  override get characterPartitions(): Matrix {
    return Object.freeze(trialityUnipotentNames.map(() => Object.freeze([] as number[])));
  }

  /** Triality Weyl-coset classes use Carter labels, with empty partition parameters. */
  override get torusPartitions(): Matrix {
    return Object.freeze(this.greenRowNames.map(() => Object.freeze([] as number[])));
  }

  /** Named triality rows carry neither classical symbols nor signed-cycle bipartitions. */
  override rowParameters(_kind: 'green' | 'unipotent'): ValueRowParameters {
    return {};
  }
}
