import type { Coxeter, Word } from '../../../coxeter/Coxeter.js';
import { coxeterRootComponents } from '../../../coxeter/RootComponents.js';
import { rootSubsystem } from '../../../rootdata/RootSubsystem.js';
import { parabolicComplement, parabolicPosition } from './Parabolic.js';
import { subsystemComplement } from './SubsystemOrbit.js';
import { NormalizerWork } from './PermutationWork.js';
import type { WeylNormalizerOptions, WeylStandardParabolic } from './Types.js';

/** Independent ambient components cannot be permuted by ambient Weyl elements.
 * Compute each local complement separately; no Cartesian orbit is constructed. */
export function normalizerConstruction(
  W: Coxeter,
  roots: readonly number[],
  options: WeylNormalizerOptions,
  sharedWork?: NormalizerWork,
) {
  const work = sharedWork ?? new NormalizerWork(options),
    included = new Set(roots),
    generators: Word[] = [],
    standardRoots: number[] = [],
    standardWord: number[] = [];
  let quotientOrder = 1n,
    isParabolic = true;
  for (const { group: local, frame, rootImages } of coxeterRootComponents(W)) {
    const localRoots = rootImages.flatMap((r, i) => {
      if (included.has(r)) {
        return [i];
      }
      return [];
    });
    work.take(rootImages.length);
    const subsystem = rootSubsystem(local.datum, localRoots),
      position = parabolicPosition(
        local,
        subsystem.rootInclusion,
        subsystem.simpleRootIndices,
        work,
      );
    isParabolic = isParabolic && position.isParabolic;
    let data: { readonly generators: readonly (readonly number[])[]; readonly order: bigint };
    if (position.isParabolic) {
      const result = parabolicComplement(local, position.simple, work),
        inverse = work.inverse(position.transporter);
      data = {
        order: result.order,
        generators: result.generators.map((g) =>
          work.compose(work.compose(position.transporter, g), inverse),
        ),
      };
      standardRoots.push(...position.simple.map((s) => frame[s]));
      standardWord.push(...local.permtoword(position.transporter).map((s) => frame[s]));
    } else {
      data = subsystemComplement(
        local,
        subsystem.rootInclusion,
        subsystem.simpleRootIndices,
        subsystem.W.orderBigInt,
        work,
      );
    }
    quotientOrder *= data.order;
    generators.push(
      ...data.generators.map((g) => Object.freeze(local.permtoword(g).map((s) => frame[s]))),
    );
  }
  let standardParabolic: WeylStandardParabolic | undefined;
  if (isParabolic) {
    standardParabolic = Object.freeze({
      simpleRootIndices: Object.freeze(standardRoots),
      transporter: Object.freeze(standardWord),
    });
  }
  return {
    generators: Object.freeze(generators),
    quotientOrder,
    isParabolic,
    standardParabolic,
    computation: Object.freeze({
      operations: work.operations,
      parabolicObjects: work.parabolicObjects,
      subsystemObjects: work.subsystemObjects,
      pointObjects: work.pointObjects,
    }),
  };
}
