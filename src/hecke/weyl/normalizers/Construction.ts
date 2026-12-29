import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import {
  coxeterRootComponents,
  type CoxeterRootComponent,
} from '../../../coxeter/RootComponents.js';
import { positiveSubsystemBase } from '../../../rootdata/RootSubsystem.js';
import { parabolicPosition } from './Parabolic.js';
import { complementOrbit, type OrbitSource } from './Orbit.js';
import type { NormalizerWork } from './PermutationWork.js';
import type { WeylStandardParabolic } from './Types.js';

interface Factor extends CoxeterRootComponent {
  readonly source: OrbitSource;
  readonly standardizer: Permutation;
}
interface NormalizerData {
  readonly generators: readonly Word[];
  readonly quotientOrder: bigint;
  readonly isParabolic: boolean;
  readonly standardParabolic: WeylStandardParabolic | undefined;
  /** When requested, an ambient t with R^(t Phi) = R, before chamber descent. */
  readonly transporter: Permutation | undefined;
}

/** Standardize each parabolic component and keep every other root set intact.
 * The ambient Weyl group cannot exchange components, even when Phi cycles them. */
function prepareFactor(
  component: CoxeterRootComponent,
  included: ReadonlySet<number>,
  work: NormalizerWork,
): Factor {
  const { group, rootImages } = component;
  work.take(rootImages.length);
  const roots = rootImages.flatMap((r, i) => (included.has(r) ? [i] : [])),
    base = positiveSubsystemBase(group.datum, roots),
    position = parabolicPosition(group, roots, base, work);
  if (position.isParabolic) {
    return {
      ...component,
      source: { kind: 'parabolicObjects', indices: position.simple },
      standardizer: position.transporter,
    };
  }
  return {
    ...component,
    source: { kind: 'subsystemObjects', indices: roots, base },
    standardizer: group.wordtoperm([]),
  };
}

/** A single traversal per component supplies the complement and, for twistings,
 * a path to the Phi-inverse image of its standardized object. The two sorts of
 * objects cannot match across a cycle: a nonparabolic root set contains
 * negative roots, whereas a standard subset contains only positive simples. */
export function normalizerConstruction(
  W: Coxeter,
  roots: readonly number[],
  work: NormalizerWork,
  action?: { readonly phi: Permutation; readonly inversePhi: Permutation },
): NormalizerData {
  const included = new Set(roots),
    factors = Array.from(coxeterRootComponents(W), (part) => prepareFactor(part, included, work)),
    standardized = new Set<number>(),
    standardWord: number[] = [],
    generators: Word[] = [],
    path: number[] = [];
  let isParabolic = true,
    quotientOrder = 1n,
    found = action !== undefined;
  for (const { group, frame, rootImages, source, standardizer } of factors) {
    if (source.kind === 'parabolicObjects') {
      standardWord.push(...group.permtoword(standardizer).map((s) => frame[s]));
    } else {
      isParabolic = false;
    }
    for (const r of source.indices) {
      standardized.add(rootImages[r]);
    }
  }
  for (const { group, frame, rootImages, source, standardizer } of factors) {
    let target: readonly number[] | undefined;
    if (found && action !== undefined) {
      work.take(rootImages.length);
      target = rootImages.flatMap((r, i) => (standardized.has(action.phi[r]) ? [i] : []));
    }
    const result = complementOrbit(group, source, target, work);
    quotientOrder *= result.order;
    let actions = result.generators;
    if (source.kind === 'parabolicObjects') {
      const inverse = work.inverse(standardizer);
      actions = actions.map((g) => work.compose(work.compose(standardizer, g), inverse));
    }
    for (const action of actions) {
      generators.push(Object.freeze(group.permtoword(action).map((s) => frame[s])));
    }
    if (result.transporter === undefined) {
      found = false;
    } else {
      path.push(...group.permtoword(result.transporter).map((s) => frame[s]));
    }
  }

  let standardParabolic: WeylStandardParabolic | undefined, transporter: Permutation | undefined;
  if (isParabolic) {
    standardParabolic = Object.freeze({
      simpleRootIndices: Object.freeze([...standardized]),
      transporter: Object.freeze(standardWord),
    });
  }
  if (found && action !== undefined) {
    // R^p is standardized, d maps it to its Phi-inverse image and
    // q = Phi p Phi^-1 standardizes R^(Phi^-1). Hence t = p d q^-1.
    const p = W.wordtoperm(standardWord),
      q = work.compose(work.compose(action.phi, p), action.inversePhi);
    transporter = work.compose(work.compose(p, W.wordtoperm(path)), work.inverse(q));
  }
  return {
    generators: Object.freeze(generators),
    quotientOrder,
    isParabolic,
    standardParabolic,
    transporter,
  };
}
