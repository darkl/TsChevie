import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import {
  symplecticSemisimpleClassData,
  type SymplecticSemisimpleClassData,
} from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import type {
  ProjectiveSymplecticFrame,
  ProjectiveSymplecticSpecialization,
} from './ProjectiveSymplecticTypes.js';
import type {
  ProjectiveSymplecticJordanInfo,
  ProjectiveSymplecticJordanRepresentative,
} from './ProjectiveSymplecticJordanTypes.js';
import {
  projectiveSymplecticMixedSpectrum,
  validateProjectiveSymplecticMixedLift,
} from './ProjectiveSymplecticMixedSpectrum.js';
import {
  projectiveSymplecticFrobeniusWord,
  projectiveSymplecticPoint,
  type ProjectiveSymplecticReturnBlock,
} from './ProjectiveSymplecticRepresentatives.js';

/** Repeat vector positions inside each primary eigenspace; exchanged Sp blocks have a positive two-cycle. */
function returnBlocks(
  info: ProjectiveSymplecticJordanInfo,
): readonly ProjectiveSymplecticReturnBlock[] {
  return Object.freeze([
    ...info.profile.primary.map((block) => ({
      degree: block.degree,
      sign: block.sign,
      multiplicity: block.partition.reduce((sum, part) => sum + part, 0),
    })),
    ...info.lift.selfDualClasses.map((block) => ({
      degree: block.returnDegree,
      sign: 1 as const,
      multiplicity: block.rank,
    })),
  ]);
}

/**
 * Mark a mixed class without requesting torus matches or Green coefficients.
 * The exact semisimple point supplies its vanishing roots; the signed return
 * transports qF back to that point, including Frobenius-exchanged factors.
 * The rational unipotent decoration stays in the catalog's joint Sp-label
 * basis, independently of the embedded connected-centralizer root ordering.
 */
export function projectiveSymplecticMixedRepresentativeFactory(
  frame: ProjectiveSymplecticFrame,
  coset: RootDatumCoset,
  info: ProjectiveSymplecticJordanInfo,
): (options: ProjectiveSymplecticSpecialization) => ProjectiveSymplecticJordanRepresentative {
  let data: SymplecticSemisimpleClassData | undefined;
  let word: readonly number[] | undefined;
  return (
    options: ProjectiveSymplecticSpecialization,
  ): ProjectiveSymplecticJordanRepresentative => {
    if (!info.classExists(options.fieldSize)) {
      throw new RangeError(
        'The requested mixed projective symplectic family is absent at this field',
      );
    }
    data ??= symplecticSemisimpleClassData(
      { similitude: true },
      frame.group.rank,
      info.parameter.lift,
    );
    validateProjectiveSymplecticMixedLift(info, data.parameter);
    const spectrum = projectiveSymplecticMixedSpectrum(info.parameter, info, data, options);
    word ??= projectiveSymplecticFrobeniusWord(frame, returnBlocks(info));
    const element = projectiveSymplecticPoint(frame, spectrum.half, spectrum.multiplier);
    if (!element.pow(spectrum.q).act(word).equals(element)) {
      throw new Error(
        'The signed return must transport the Frobenius image of the marked mixed class',
      );
    }
    const roots = Array.from({ length: frame.group.N }, (_, i) => i).filter((i) =>
      element.evaluate(frame.group.roots[i]).equals(0),
    );
    const connectedCentralizer = subspets(coset, roots, word);
    const semisimpleCentralizerOrder =
      connectedOrderPolynomial(connectedCentralizer).evaluate(spectrum.q).toBigInt() *
      BigInt(spectrum.semisimpleStabilizer.rationalOrder);
    let centralizerOrder: bigint | undefined;
    let classSize: bigint | undefined;
    return Object.freeze({
      group: frame.group,
      fieldSize: spectrum.q,
      element,
      frobeniusWord: word,
      connectedCentralizer,
      classInfo: info,
      parameter: info.parameter,
      eigenvalues: Object.freeze(Object.fromEntries(spectrum.values)),
      eigenvaluePhases: spectrum.eigenvaluePhases,
      unipotentPartitions: spectrum.unipotentPartitions,
      semisimpleScalarStabilizer: spectrum.semisimpleStabilizer,
      scalarStabilizer: spectrum.stabilizer,
      rationalKey: spectrum.rationalKey,
      semisimpleCentralizerOrder,
      get centralizerOrder(): bigint {
        centralizerOrder ??= info.centralizerOrder.evaluate(spectrum.q).toBigInt();
        return centralizerOrder;
      },
      get classSize(): bigint {
        classSize ??= info.classSize.evaluate(spectrum.q).toBigInt();
        return classSize;
      },
    });
  };
}
