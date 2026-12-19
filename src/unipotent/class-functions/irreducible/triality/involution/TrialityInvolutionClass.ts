import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { DeligneLusztigUnipotentClass } from '../../../DeligneLusztigMixedTypes.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../../symbolic/SymbolicElementTypes.js';
import { certifyRationalComponents, trialityJordanConditions } from '../TrialityJordanClass.js';
import { trialityDomainInput } from '../TrialityToralDomain.js';

/** Second coordinate in the published involution class family [2,0..4]. */
export type TrialityInvolutionClassIndex = 0 | 1 | 2 | 3 | 4;

/** One F-cycle of A1 roots; the degrees three and one are retained separately. */
export interface TrialityInvolutionFactor {
  /** Simple-root indices in the embedded connected centralizer, used by relative Weyl words. */
  readonly rootIndices: readonly number[];
  readonly ambientRootIndices: readonly number[];
  readonly extensionDegree: number;
  readonly partition: readonly number[];
}

interface InvolutionFrame {
  readonly torus: RootDatumSubcoset;
  readonly coordinates: readonly SymbolicElement[];
  readonly centralizer: RootDatumSubcoset;
  readonly orbits: readonly (readonly number[])[];
  readonly conditions: readonly SymbolicClassCondition[];
}
const frames = new WeakMap<RootDatumCoset, InvolutionFrame>();
const catalogs = new WeakMap<RootDatumCoset, readonly TrialityInvolutionClass[]>();

/** Certify the common rational central cocycle in the caller's actual character lattice.
 * Cover-center signs annihilate every restricted X basis weight. Their F-fixed subgroup
 * must be exactly the diagonal sign; order three on a 2-group gives the same H1. */
function certifyCommonCentralCocycle(C: RootDatumSubcoset): void {
  const fixedKernel: number[] = [];
  for (let bits = 1; bits < 16; bits++) {
    const sign = Array.from({ length: 4 }, (_, i) => (bits >> i) & 1);
    if (!sign.every((x, i) => x === sign[C.phi[i]])) {
      continue;
    }
    const inKernel = Array.from({ length: 4 }, (_, j) =>
      C.W.simplecoroots.reduce((sum, row, i) => sum + row[j] * sign[i], 0),
    ).every((x) => x % 2 === 0);
    if (inKernel) {
      fixedKernel.push(bits);
    }
  }
  if (fixedKernel.length !== 1 || fixedKernel[0] !== 15) {
    throw new RangeError('The four-A1 quotient lacks the common rational diagonal sign');
  }
}

/** The unique fixed simple coroot gives Himstedt's h4=beta^vee(-1), in the caller's bases. */
function involutionFrame(input: RootDatumCoset): InvolutionFrame {
  trialityDomainInput(input);
  const prior = frames.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const fixed = input.phi.slice(0, 4).flatMap((image, i) => (image === i ? [i] : []));
  if (fixed.length !== 1 || input.W.cartan[fixed[0]].filter((x) => x < 0).length !== 3) {
    throw new RangeError('The triality involution requires the unique fixed central node');
  }
  const point = input.W.simplecoroots[fixed[0]];
  const roots = input.W.roots
    .slice(0, input.W.N)
    .flatMap((root, i) => (root.reduce((sum, x, j) => sum + x * point[j], 0) % 2 === 0 ? [i] : []));
  const C = subspets(input, roots);
  if (
    C.W.components.length !== 4 ||
    C.W.components.some((c) => c.type !== 'A' || c.indices.length !== 1)
  ) {
    throw new RangeError('No coupled four-A1 involution frame was certified');
  }
  certifyCommonCentralCocycle(C);
  const seen = new Set<number>(),
    orbits: number[][] = [];
  for (let i = 0; i < 4; i++) {
    if (seen.has(i)) {
      continue;
    }
    const orbit: number[] = [];
    let j = i;
    do {
      seen.add(j);
      orbit.push(j);
      j = C.phi[j];
    } while (j !== i);
    orbits.push(orbit);
  }
  orbits.sort((a, b) => b.length - a.length);
  if (orbits.length !== 2 || orbits[0].length !== 3 || orbits[1].length !== 1) {
    throw new RangeError('The involution centralizer needs its three-cycle and fixed A1');
  }
  const torus = subspets(input, []);
  const coordinates = Object.freeze(point.map((x) => symbolicConstant(x % 2 === 0 ? 1 : -1)));
  const result = Object.freeze({
    torus,
    coordinates,
    centralizer: C,
    orbits: Object.freeze(orbits.map((o) => Object.freeze(o))),
    conditions: trialityJordanConditions(input, torus, coordinates, C.rootInclusion, 0),
  });
  frames.set(input, result);
  return result;
}

/**
 * One q-symbolic rational class with semisimple part in the unique triality involution orbit.
 * The coupled central quotient is retained. Both-regular classes use the published [2,3]/[2,4]
 * origin explicitly. The normalized square product uses Himstedt's relative-root pinning;
 * arbitrary external matrix representations still require their own lattice/pinning transport.
 */
export class TrialityInvolutionClass {
  readonly kind = 'involution-jordan' as const;
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly coordinates: readonly SymbolicElement[];
  readonly centralizer: RootDatumSubcoset;
  readonly index: TrialityInvolutionClassIndex;
  readonly publishedClass: readonly [2, TrialityInvolutionClassIndex];
  readonly label: string;
  /** Native rational unipotent label of the square, fixed independently by the published fusion. */
  readonly squareUnipotentLabel: string;
  readonly factors: readonly TrialityInvolutionFactor[];
  /** Component indices refer to the published origin, not to an unmarked root-matrix representative. */
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  /** Full ambient centralizer order at the mixed element, as a polynomial in q. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Kappa(-bc) in Himstedt's compatible relative-root pinning; present only for two regular factors. */
  readonly normalizedSquareProduct?: 1 | -1;
  readonly conditions: readonly SymbolicClassCondition[];

  /** Select [2,index] with q still formal; index three and four retain distinct rational marks.
   * @throws RangeError for an unsupported root datum or invalid published index. */
  constructor(input: RootDatumCoset, index: TrialityInvolutionClassIndex) {
    if (!Number.isSafeInteger(index) || index < 0 || index > 4) {
      throw new RangeError('Select a published involution class [2,0..4]');
    }
    const frame = involutionFrame(input);
    const regular = [index >= 2, index === 1 || index >= 3];
    this.coset = input;
    this.torus = frame.torus;
    this.coordinates = frame.coordinates;
    this.centralizer = frame.centralizer;
    this.index = index;
    this.publishedClass = Object.freeze([2, index]);
    this.label = `[2,${index}]`;
    this.squareUnipotentLabel = ['11111111', '221111', '3221', '3311(11)', '3311(2)'][index];
    this.factors = Object.freeze(
      frame.orbits.map((roots, i) => {
        let partition = [1, 1];
        if (regular[i]) {
          partition = [2];
        }
        return Object.freeze({
          rootIndices: roots,
          ambientRootIndices: Object.freeze(
            roots.map((j) => frame.centralizer.simpleRootIndices[j]),
          ),
          extensionDegree: roots.length,
          partition: Object.freeze(partition),
        });
      }),
    );
    let geometricIndex = 0;
    for (const [i, factor] of this.factors.entries()) {
      if (regular[i]) {
        geometricIndex += factor.rootIndices.reduce((sum, j) => sum + (1 << (3 - j)), 0);
      }
    }
    let componentIndex = 0;
    if (index === 4) {
      componentIndex = 1;
    }
    this.unipotentClass = Object.freeze({ label: this.label, geometricIndex, componentIndex });
    let order = q.pow(4).mul(q.pow(6).sub(1)).mul(q.pow(2).sub(1));
    if (index === 1) {
      order = q.pow(4).mul(q.pow(6).sub(1));
    }
    if (index === 2) {
      order = q.pow(4).mul(q.pow(2).sub(1));
    }
    if (index >= 3) {
      order = q.pow(4).mul(2);
    }
    if (index >= 3) {
      let mark: 1 | -1 = 1;
      if (index === 4) {
        mark = -1;
      }
      this.normalizedSquareProduct = mark;
    }
    this.centralizerOrder = order;
    this.conditions = frame.conditions;
    Object.freeze(this);
  }
}

/** Five source-marked rational involution/mixed classes; absent in characteristic two.
 * @throws RangeError outside the certified triality root/lattice domain. */
export function trialityInvolutionClasses(
  input: RootDatumCoset,
): readonly TrialityInvolutionClass[] {
  let result = catalogs.get(input);
  if (result === undefined) {
    result = Object.freeze(
      ([0, 1, 2, 3, 4] as const).map((i) => new TrialityInvolutionClass(input, i)),
    );
    catalogs.set(input, result);
  }
  return result;
}
