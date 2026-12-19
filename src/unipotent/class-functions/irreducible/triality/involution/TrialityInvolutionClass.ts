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

/** Solve the fixed two-torsion lattice, independent of a numerical odd field size. */
function involutionFrame(input: RootDatumCoset): InvolutionFrame {
  trialityDomainInput(input);
  const prior = frames.get(input);
  if (prior !== undefined) return prior;
  certifyRationalComponents(input);
  for (let bits = 1; bits < 16; bits++) {
    const point = Array.from({ length: 4 }, (_, i) => (bits >> i) & 1);
    if (
      !input.F.every(
        (row, i) => (row.reduce((sum, x, j) => sum + x * point[j], 0) - point[i]) % 2 === 0,
      )
    )
      continue;
    const roots = input.W.roots
      .slice(0, input.W.N)
      .flatMap((root, i) =>
        root.reduce((sum, x, j) => sum + x * point[j], 0) % 2 === 0 ? [i] : [],
      );
    const C = subspets(input, roots);
    if (
      C.W.components.length !== 4 ||
      C.W.components.some((c) => c.type !== 'A' || c.indices.length !== 1)
    )
      continue;
    const seen = new Set<number>(),
      orbits: number[][] = [];
    for (let i = 0; i < 4; i++) {
      if (seen.has(i)) continue;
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
    if (orbits.length !== 2 || orbits[0].length !== 3 || orbits[1].length !== 1)
      throw new RangeError('The involution centralizer needs its three-cycle and fixed A1');
    const torus = subspets(input, []);
    const coordinates = Object.freeze(point.map((x) => symbolicConstant(x === 0 ? 1 : -1)));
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
  throw new RangeError('No coupled four-A1 involution frame was certified');
}

/**
 * One q-symbolic rational class with semisimple part in the unique triality involution orbit.
 * The coupled central quotient is retained. Both-regular classes use the published [2,3]/[2,4]
 * origin explicitly; this record does not assign a Chevalley matrix or square-product sign to it.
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
  readonly factors: readonly TrialityInvolutionFactor[];
  /** Component indices refer to the published origin, not to an unmarked root-matrix representative. */
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  /** Full ambient centralizer order at the mixed element, as a polynomial in q. */
  readonly centralizerOrder: LaurentPolynomial;
  readonly conditions: readonly SymbolicClassCondition[];

  /** Select [2,index] with q still formal; index three and four retain distinct rational marks.
   * @throws RangeError for an unsupported root datum or invalid published index. */
  constructor(input: RootDatumCoset, index: TrialityInvolutionClassIndex) {
    if (!Number.isSafeInteger(index) || index < 0 || index > 4)
      throw new RangeError('Select a published involution class [2,0..4]');
    const frame = involutionFrame(input);
    const regular = [index >= 2, index === 1 || index >= 3];
    this.coset = input;
    this.torus = frame.torus;
    this.coordinates = frame.coordinates;
    this.centralizer = frame.centralizer;
    this.index = index;
    this.publishedClass = Object.freeze([2, index]);
    this.label = `[2,${index}]`;
    this.factors = Object.freeze(
      frame.orbits.map((roots, i) =>
        Object.freeze({
          rootIndices: roots,
          ambientRootIndices: Object.freeze(
            roots.map((j) => frame.centralizer.simpleRootIndices[j]),
          ),
          extensionDegree: roots.length,
          partition: Object.freeze(regular[i] ? [2] : [1, 1]),
        }),
      ),
    );
    const geometricIndex = this.factors.reduce(
      (sum, f, i) => sum + (regular[i] ? f.rootIndices.reduce((s, j) => s + (1 << (3 - j)), 0) : 0),
      0,
    );
    let componentIndex = 0;
    if (index === 4) componentIndex = 1;
    this.unipotentClass = Object.freeze({ label: this.label, geometricIndex, componentIndex });
    let order = q.pow(4).mul(q.pow(6).sub(1)).mul(q.pow(2).sub(1));
    if (index === 1) order = q.pow(4).mul(q.pow(6).sub(1));
    if (index === 2) order = q.pow(4).mul(q.pow(2).sub(1));
    if (index >= 3) order = q.pow(4).mul(2);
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
