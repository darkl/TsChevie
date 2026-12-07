// Semisimple-centralizer descent follows MIT Chevie.jl src/Semisimple.jl,
// using the affine alcove and algebraic fundamental group (Bonnafe, Prop. 3.14).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Permutation } from '../../coxeter/Coxeter.js';
import { composePermutation, inversePermutation } from '../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../RootDatum.js';
import { rootSubsystem } from '../RootSubsystem.js';
import { toAlcove } from './SemisimpleAlcove.js';
import { SemisimpleElement } from './SemisimpleElement.js';
import { fundamentalGroupCandidates } from './SemisimpleFundamentalGroup.js';
import type { SemisimpleCentralizerOptions, SemisimpleComponent } from './SemisimpleTypes.js';
import {
  componentRepresentative,
  reflectionWord,
  reducedWord,
  wordPermutation,
} from './SemisimpleWeyl.js';
import { enumerationBudget, requireDatum } from './TorsionCoordinates.js';

function preservePositiveBase(
  W: RootDatum,
  base: readonly number[],
  candidate: Permutation,
): Permutation {
  let result = candidate;

  // Remove left descents in the connected subsystem. For a normalizing
  // element, the minimal representative of W(C^0)*candidate preserves its
  // positive base. This complement still records its action on central tori.
  while (true) {
    const root = base.find((i) => result[i] >= W.N);

    if (root === undefined) {
      return result;
    }

    result = composePermutation(wordPermutation(W, reflectionWord(W, root)), result);
  }
}

/**
 * Weyl description of the geometric centralizer of a torsion torus point.
 * The connected datum is embedded in the original integral lattices. Component
 * representatives form the positive-base-preserving complement to its Weyl group,
 * including their full torus action, as in CHEVIE's ExtendedReflectionGroup.
 */
export class SemisimpleCentralizer {
  /** Original ambient datum, including the isogeny and central torus. */
  readonly W: RootDatum;
  /** Original torus point whose geometric centralizer is described. */
  readonly element: SemisimpleElement;
  /** Root datum of C_G(element)^0 in the unchanged full ambient X/Y bases. */
  readonly connected: RootDatum;
  /** Connected simple roots as zero-based ambient root indices. */
  readonly simpleRootIndices: readonly number[];
  /** Every connected root's index in the ambient root system. */
  readonly rootInclusion: readonly number[];
  /** Complete component complement, including identity, with ambient words and lattice actions. */
  readonly componentRepresentatives: readonly SemisimpleComponent[];
  /** Order of C_G(element)/C_G(element)^0. */
  readonly componentGroupOrder: bigint;
  /** Order of the full centralizer Weyl group, including connected components. */
  readonly weylGroupOrder: bigint;

  /**
   * Compute connected roots and components via the affine alcove and integral fundamental group.
   * @throws RangeError for a different datum owner, an invalid budget, too many fundamental-group
   * candidates, or a full component matrix outside the safe-integer output range.
   */
  constructor(
    W: RootDatum,
    element: SemisimpleElement,
    options: SemisimpleCentralizerOptions = {},
  ) {
    requireDatum(W, element.W);
    const maximum = enumerationBudget(options.maximumComponents ?? 100_000, 'maximumComponents');
    this.W = W;
    this.element = element;
    const roots = Array.from({ length: W.N }, (_, i) => i).filter((i) =>
      element.evaluate(W.roots[i]).equals(0),
    );
    const subsystem = rootSubsystem(W, roots);
    this.connected = subsystem.W;
    this.simpleRootIndices = subsystem.simpleRootIndices;
    this.rootInclusion = subsystem.rootInclusion;
    const fundamental = fundamentalGroupCandidates(W, maximum);
    const alcove = toAlcove(W, element.coordinates);
    const point = new SemisimpleElement(W, alcove.coordinates);
    const transport = wordPermutation(W, alcove.word);
    const inverse = inversePermutation(transport);
    const representatives = new Map<string, SemisimpleComponent>();

    for (const candidate of fundamental) {
      if (!point.act(reducedWord(W, candidate)).equals(point)) {
        continue;
      }

      const conjugate = composePermutation(composePermutation(transport, candidate), inverse);
      const positive = preservePositiveBase(W, this.simpleRootIndices, conjugate);
      representatives.set(positive.join(','), componentRepresentative(W, positive));
    }

    this.componentRepresentatives = Object.freeze([...representatives.values()]);
    this.componentGroupOrder = BigInt(this.componentRepresentatives.length);
    this.weylGroupOrder = this.connected.orderBigInt * this.componentGroupOrder;
    Object.freeze(this);
  }
}

/**
 * Describe the geometric centralizer: connected embedded root datum and component representatives.
 * Connected roots are precisely those with character phase zero. Components are
 * obtained from the alcove stabilizer in (P^vee intersect Y)/Q^vee, without full Weyl enumeration.
 * @throws RangeError for a different datum owner, an invalid budget, too many fundamental-group
 * candidates, or a full component matrix outside the safe-integer output range.
 */
export function centralizer(
  W: RootDatum,
  element: SemisimpleElement,
  options: SemisimpleCentralizerOptions = {},
): SemisimpleCentralizer {
  return new SemisimpleCentralizer(W, element, options);
}
