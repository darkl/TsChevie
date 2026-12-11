import type {
  SymbolicSelfDualUnipotentOrbit,
  SymplecticSelfDualBlock,
} from '../symbolic/ConstrainedExpressionTypes.js';
import { elementProduct } from '../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import {
  selfDualUnipotentOrbit,
  symplecticBlockLabels,
  symplecticBlockClass,
} from '../symbolic/symplectic/SymplecticBlockClasses.js';
import type {
  SymplecticCatalogDomain,
  SymplecticSelfDualPrimaryType,
  SymplecticSelfDualClassInfo,
} from './SymplecticClassTypes.js';

const roots = ['plus', 'minus', 'exchanged', 'unique'] as const;

/** Convert rooted class metadata to the existing symbolic centralizer selection. */
export function selfDualParameter(
  block: SymplecticSelfDualPrimaryType,
  domain: SymplecticCatalogDomain,
): SymplecticSelfDualBlock {
  let element = domain.squareRoot;
  if (block.root === 'minus') {
    element = elementProduct([symbolicConstant(-1), element]);
  }
  return Object.freeze({
    rank: block.rank,
    element,
    unipotentClass: Object.freeze({
      label: block.unipotentLabel,
      characteristic: domain.characteristic,
    }),
  });
}

/** Normalize by the one existing simultaneous action, retaining rooted factor order. */
export function normalizedSelfDual(
  input: readonly SymplecticSelfDualPrimaryType[],
  domain: SymplecticCatalogDomain,
): {
  readonly blocks: readonly SymplecticSelfDualPrimaryType[];
  readonly classes: readonly SymplecticSelfDualClassInfo[];
  readonly orbit?: SymbolicSelfDualUnipotentOrbit;
} {
  const supplied = input;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Self-dual blocks must be an array');
  }
  let allowed: readonly SymplecticSelfDualPrimaryType['root'][] = ['plus', 'minus'];
  if (domain.characteristic === 2) {
    allowed = ['unique'];
  } else if (domain.multiplierSquareClass === 'nonsquare') {
    allowed = ['exchanged'];
  }
  const seen = new Set<string>();
  const blocks = input
    .map((block) => {
      if (
        !Number.isSafeInteger(block.rank) ||
        block.rank < 1 ||
        block.rank > domain.rank ||
        seen.has(block.root)
      ) {
        throw new RangeError('Self-dual blocks require positive rank and distinct rooted factors');
      }
      if (!allowed.includes(block.root)) {
        throw new RangeError(
          'Self-dual roots must match the characteristic and multiplier square class',
        );
      }
      if (block.root === 'exchanged' && 2 * block.rank > domain.rank) {
        throw new RangeError('An exchanged self-dual block exceeds the defining rank');
      }
      seen.add(block.root);
      return Object.freeze({ ...block });
    })
    .sort((a, b) => roots.indexOf(a.root) - roots.indexOf(b.root));
  if (blocks.length === 0) {
    return { blocks: Object.freeze(blocks), classes: Object.freeze([]) };
  }
  const { orbit } = selfDualUnipotentOrbit(
    blocks.map((block) => selfDualParameter(block, domain)),
    domain.characteristic,
    domain.similitude,
  );
  const canonical = blocks.map((block, i) =>
    Object.freeze({
      root: block.root,
      rank: block.rank,
      unipotentLabel: orbit.representatives[0][i],
    }),
  );
  const classes = canonical.map((block): SymplecticSelfDualClassInfo => {
    let degree: 1 | 2 = 1;
    if (block.root === 'exchanged') {
      degree = 2;
    }
    const choice = symplecticBlockClass(block.rank, degree, domain.characteristic, {
      label: block.unipotentLabel,
      characteristic: domain.characteristic,
    });
    const [geometric, component] = choice.provider.rationalClasses[choice.column];
    return Object.freeze({
      ...block,
      returnDegree: degree,
      partition: Object.freeze([...choice.provider.geometricClasses[geometric].partition]),
      geometricClassIndex: geometric,
      componentRepresentative: component,
      similitudePartner: choice.partner,
    });
  });
  return { blocks: Object.freeze(canonical), classes: Object.freeze(classes), orbit };
}

/** Omit zero-rank factors; fixed roots are ordered relative to one chosen square root. */
function* rootedBlocks(
  root: SymplecticSelfDualPrimaryType['root'],
  rank: number,
  characteristic: 0 | 2,
): Generator<readonly SymplecticSelfDualPrimaryType[], void, undefined> {
  if (rank === 0) {
    yield Object.freeze([]);
    return;
  }
  for (const label of symplecticBlockLabels(rank, characteristic)) {
    yield Object.freeze([Object.freeze({ root, rank, unipotentLabel: label })]);
  }
}

/** Class-only enumeration; return-field degree two leaves the base-field similitude action trivial. */
export function* selfDualProfiles(
  domain: SymplecticCatalogDomain,
): Generator<readonly SymplecticSelfDualPrimaryType[], void, undefined> {
  if (domain.characteristic === 2) {
    for (let rank = 0; rank <= domain.rank; rank++) {
      yield* rootedBlocks('unique', rank, domain.characteristic);
    }
    return;
  }
  if (domain.multiplierSquareClass === 'nonsquare') {
    for (let rank = 0; 2 * rank <= domain.rank; rank++) {
      yield* rootedBlocks('exchanged', rank, domain.characteristic);
    }
    return;
  }
  for (let plus = 0; plus <= domain.rank; plus++) {
    for (let minus = 0; plus + minus <= domain.rank; minus++) {
      for (const first of rootedBlocks('plus', plus, domain.characteristic)) {
        for (const second of rootedBlocks('minus', minus, domain.characteristic)) {
          const blocks = Object.freeze([...first, ...second]);
          const canonical = normalizedSelfDual(blocks, domain).blocks;
          if (blocks.every((block, i) => block.unipotentLabel === canonical[i].unipotentLabel)) {
            yield canonical;
          }
        }
      }
    }
  }
}
