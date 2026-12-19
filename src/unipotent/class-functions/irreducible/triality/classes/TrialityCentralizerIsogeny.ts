import {
  equalMatrices,
  fractions,
  freezeMatrix,
  identity,
  inverse,
  multiply,
  rationalMultiply,
  transpose,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { safeNumber } from '../../../../../algebra/Rational.js';
import { RootDatum } from '../../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { unipotentClasses, type UnipotentClasses } from '../../../../green/UnipotentClasses.js';
import { certifyRationalComponents } from '../TrialityInput.js';

/** Certified central isogeny from the original connected centralizer to its Green comparison model.
 * The original class and torus matching retain source's full lattices and Frobenius.
 * Only ordinary Green values and the uniquely corresponding rational labels use target. */
export interface TrialityCentralizerIsogeny {
  /** Original embedded connected centralizer, retained on the supplied Jordan class. */
  readonly source: RootDatumSubcoset;
  /** Certified comparison model used for ordinary Green values and rational unipotent labels. */
  readonly target: RootDatumSubcoset;
  /** Pullback of target characters, as rows in the original source X basis. */
  readonly characterInclusion: Matrix;
  /** Pushforward of source cocharacters into the target Y basis. */
  readonly cocharacterMap: Matrix;
  /** Source simple-reflection indices mapped to the target's paired simple roots. */
  readonly simpleRootMap: readonly number[];
  /** Kernel group-scheme order; its rational fixed points and H1 are trivial in every characteristic. */
  readonly kernelOrder: bigint;
}

/** Ordinary rational labels and Green metadata, with an explicit isogeny when their model differs. */
export interface TrialityCentralizerClassData {
  /** Provider metadata on source, or on transport.target when a comparison is needed. */
  readonly classes: UnipotentClasses;
  readonly transport?: TrialityCentralizerIsogeny;
}

const adjointModels = new WeakMap<RootDatumCoset, RootDatumCoset>();

/** Compare the ordered root and Frobenius indices directly, without a serialized representation. */
function equalIndices(source: readonly number[], target: readonly number[]): boolean {
  return source.length === target.length && source.every((value, i) => value === target[i]);
}

/** Construct the adjoint root-coordinate model, retaining the given complete Frobenius action. */
function adjointModel(input: RootDatumCoset): RootDatumCoset {
  const prior = adjointModels.get(input);
  if (prior !== undefined) {
    return prior;
  }
  const A = fractions(input.W.simpleroots);
  const matrix = rationalMultiply(rationalMultiply(A, fractions(input.F)), inverse(A));
  const F = matrix.map((row) => row.map((x) => safeNumber(x.toBigInt())));
  const result = new RootDatumCoset(new RootDatum(identity(4), input.W.cartan), F);
  if (
    !equalMatrices(multiply(result.F, input.W.simpleroots), multiply(input.W.simpleroots, input.F))
  ) {
    throw new RangeError('The adjoint comparison must intertwine the full triality Frobenius');
  }
  adjointModels.set(input, result);
  return result;
}

/** Certify the A1^3 source, all paired roots, and both full Frobenius actions before using any table. */
function cyclicA1Isogeny(
  input: RootDatumCoset,
  source: RootDatumSubcoset,
): TrialityCentralizerIsogeny {
  const center = input.W.rootLattice.quotient.torsion;
  if (
    center.length !== 2 ||
    center.some((x) => x !== 2n) ||
    source.W.semisimpleRank !== 3 ||
    source.W.components.length !== 3 ||
    source.W.components.some((c) => c.type !== 'A' || c.indices.length !== 1) ||
    source.phi.slice(0, 3).some((x, i) => x >= 3 || x === i)
  ) {
    throw new RangeError('A disconnected center requires a certified cyclic A1^3 triality isogeny');
  }
  const target = subspets(adjointModel(input), source.generatingRoots, source.twistWord);
  const A = input.W.simpleroots;
  const dual = freezeMatrix(transpose(A));
  if (
    target.W.rootLattice.quotient.torsion.length !== 0 ||
    !equalIndices(source.rootInclusion, target.rootInclusion) ||
    !equalIndices(source.phi, target.phi) ||
    !equalMatrices(multiply(target.W.roots, A), source.W.roots) ||
    !equalMatrices(multiply(source.W.coroots, dual), target.W.coroots) ||
    !equalMatrices(multiply(target.F, A), multiply(A, source.F)) ||
    !equalMatrices(multiply(target.inputF, A), multiply(A, source.inputF))
  ) {
    throw new RangeError(
      'The Green comparison must retain the full paired centralizer and Frobenius',
    );
  }
  const simpleRootMap = source.simpleRootIndices.map((root) =>
    target.simpleRootIndices.indexOf(root),
  );
  if (simpleRootMap.some((i) => i < 0) || new Set(simpleRootMap).size !== 3) {
    throw new RangeError('Missing paired simple-root transport to the Green comparison');
  }
  return Object.freeze({
    source,
    target,
    characterInclusion: A,
    cocharacterMap: dual,
    simpleRootMap: Object.freeze(simpleRootMap),
    kernelOrder: center.reduce((order, factor) => order * factor, 1n),
  });
}

/** Select ordinary class/Green inputs, preserving the supplied connected centralizer.
 * Connected-center classes use their original provider. The cyclic A1^3 cover uses a
 * certified finite-point isomorphism in every characteristic; its flag varieties identify
 * ordinary Green values. This does not transfer generalized Springer component data.
 * @throws RangeError for an uncertified center, paired frame or ordinary class provider. */
export function trialityCentralizerClasses(
  input: RootDatumCoset,
  source: RootDatumSubcoset,
  characteristic: number,
): TrialityCentralizerClassData {
  certifyRationalComponents(input);
  if (source.W.rootLattice.quotient.torsion.length === 0) {
    return Object.freeze({ classes: unipotentClasses(source, characteristic) });
  }
  const transport = cyclicA1Isogeny(input, source);
  return Object.freeze({ classes: unipotentClasses(transport.target, characteristic), transport });
}
