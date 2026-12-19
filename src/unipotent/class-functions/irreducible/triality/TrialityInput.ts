import type { Word } from '../../../../coxeter/Coxeter.js';
import { identity, type Matrix } from '../../../../algebra/Matrix.js';
import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { hasTrialityRootAction } from '../../../levi/shared/TrialityLevi.js';
import { elementPower, elementProduct } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';

const weylCache = new WeakMap<RootDatum, readonly Matrix[]>();

/** Triality has no fixed points or H1 on the simply connected D4 center.
 * Centralizer components inject into that center equivariantly; hence no rational
 * components act on connected unipotent labels. In p=2 the central isogeny is radicial. */
export function certifyRationalComponents(input: RootDatumCoset): void {
  const id = identity(4);
  const difference = id.map((_, i) => id[input.phi[i]].map((x, j) => x - id[i][j]));
  const smith = smithNormalForm([...input.W.cartan, ...difference]);
  if (smith.rank !== 4 || smith.diagonal.some((row, i) => i < 4 && row[i] !== 1n)) {
    throw new RangeError('Triality requires a trivial rational central-cover obstruction');
  }
}

/** All root actions use the caller's original integral lattice and paired frame. */
export function trialityWeylActions(W: RootDatum): readonly Matrix[] {
  let result = weylCache.get(W);
  if (result === undefined) {
    result = Object.freeze(enumerateWeylGroup(W).elements.map((w) => wordMatrix(W, w.word)));
    weylCache.set(W, result);
  }
  return result;
}

/** Validate the ambient family before inspecting a source or class torus. */
export function trialityDomainInput(input: RootDatumCoset): void {
  if (
    !(input instanceof RootDatumCoset) ||
    input.W.rank !== 4 ||
    input.W.components.length !== 1 ||
    input.W.components[0].type !== 'D' ||
    !hasTrialityRootAction(input.W, input)
  ) {
    throw new RangeError('Triality ordinary values require a rank-four triality D4 coset');
  }
}

/** Three A1 components permuted transitively by the normalized triality action. */
export function hasCyclicTrialityA1(input: RootDatumCoset): boolean {
  return (
    input.W.semisimpleRank === 3 &&
    input.W.components.length === 3 &&
    input.W.components.every((c) => c.type === 'A' && c.indices.length === 1) &&
    input.phi.slice(0, 3).every((x, i) => x < 3 && x !== i)
  );
}

/** A torus must be embedded directly in this owner, with its unchanged integral bases. */
export function ownedTrialityTorus(input: RootDatumCoset, torus: RootDatumSubcoset): void {
  if (torus.parent !== input || torus.W.semisimpleRank !== 0 || torus.W.rank !== input.W.rank) {
    throw new RangeError(
      'The rational torus must be a direct root-free subspets of this triality owner',
    );
  }
}

/** Check the same formal character identifier for every triality row constructor. */
export function trialityCharacterIdentifier(name: string): boolean {
  return typeof name === 'string' && /^[_\p{L}][_\p{L}\p{N}]*$/u.test(name);
}

/** Select the unique fixed central node while retaining the caller's diagnostic.
 * @throws RangeError when the root action does not have that node. */
export function trialityFixedCentralNode(input: RootDatumCoset, message: string): number {
  const fixed = input.phi.slice(0, 4).flatMap((image, i) => (image === i ? [i] : []));
  if (fixed.length !== 1 || input.W.cartan[fixed[0]].filter((x) => x < 0).length !== 3) {
    throw new RangeError(message);
  }
  return fixed[0];
}

/** Evaluate an original integral character row, retaining all symbolic field assumptions. */
export function trialityWeightValue(
  weight: readonly number[],
  point: readonly SymbolicElement[],
): SymbolicElement {
  return elementProduct(point.map((x, i) => elementPower(x, weight[i])));
}

/** Longest D4 word giving minus identity on the full caller lattice, including its central complement.
 * @throws RangeError when the certified triality Weyl enumeration has no longest element. */
export function trialityNegativeTwist(input: RootDatumCoset): Word {
  const longest = enumerateWeylGroup(input.W).elements.find((w) => w.word.length === input.W.N);
  if (longest === undefined) {
    throw new RangeError('Missing minus-identity D4 element');
  }
  return longest.word;
}
