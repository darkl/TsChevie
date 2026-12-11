import type {
  SymbolicSelfDualUnipotentOrbit,
  SymplecticSelfDualBlock,
} from '../symbolic/ConstrainedExpressionTypes.js';
import { elementProduct } from '../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import {
  selfDualUnipotentOrbit,
  symplecticBlockLabels,
} from '../symbolic/symplectic/SymplecticBlockClasses.js';
import type {
  SymplecticCatalogDomain,
  SymplecticSelfDualPrimaryType,
} from './SymplecticClassTypes.js';

const roots = ['plus', 'minus', 'exchanged'] as const;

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
    unipotentClass: Object.freeze({ label: block.unipotentLabel, characteristic: 0 }),
  });
}

/** Normalize by the one existing simultaneous action, retaining rooted factor order. */
export function normalizedSelfDual(
  input: readonly SymplecticSelfDualPrimaryType[],
  domain: SymplecticCatalogDomain,
): {
  readonly blocks: readonly SymplecticSelfDualPrimaryType[];
  readonly orbit?: SymbolicSelfDualUnipotentOrbit;
} {
  const supplied = input;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Self-dual blocks must be an array');
  }
  const seen = new Set<string>();
  const blocks = input
    .map((block) => {
      if (!Number.isSafeInteger(block.rank) || block.rank < 1 || seen.has(block.root)) {
        throw new RangeError('Self-dual blocks require positive rank and distinct rooted factors');
      }
      if (
        !roots.includes(block.root) ||
        (domain.multiplierSquareClass === 'square' && block.root === 'exchanged') ||
        (domain.multiplierSquareClass === 'nonsquare' && block.root !== 'exchanged')
      ) {
        throw new RangeError('Self-dual roots must match the multiplier square class');
      }
      seen.add(block.root);
      return Object.freeze({ ...block });
    })
    .sort((a, b) => roots.indexOf(a.root) - roots.indexOf(b.root));
  if (blocks.length === 0) {
    return { blocks: Object.freeze(blocks) };
  }
  const { orbit } = selfDualUnipotentOrbit(
    blocks.map((block) => selfDualParameter(block, domain)),
    0,
    domain.similitude,
  );
  const canonical = blocks.map((block, i) =>
    Object.freeze({
      root: block.root,
      rank: block.rank,
      unipotentLabel: orbit.representatives[0][i],
    }),
  );
  return { blocks: Object.freeze(canonical), orbit };
}

/** Omit zero-rank factors; fixed roots are ordered relative to one chosen square root. */
function* rootedBlocks(
  root: SymplecticSelfDualPrimaryType['root'],
  rank: number,
): Generator<readonly SymplecticSelfDualPrimaryType[], void, undefined> {
  if (rank === 0) {
    yield Object.freeze([]);
    return;
  }
  for (const label of symplecticBlockLabels(rank)) {
    yield Object.freeze([Object.freeze({ root, rank, unipotentLabel: label })]);
  }
}

/** Class-only enumeration; return-field degree two leaves the base-field similitude action trivial. */
export function* selfDualProfiles(
  domain: SymplecticCatalogDomain,
): Generator<readonly SymplecticSelfDualPrimaryType[], void, undefined> {
  if (domain.multiplierSquareClass === 'nonsquare') {
    for (let rank = 0; 2 * rank <= domain.rank; rank++) {
      yield* rootedBlocks('exchanged', rank);
    }
    return;
  }
  for (let plus = 0; plus <= domain.rank; plus++) {
    for (let minus = 0; plus + minus <= domain.rank; minus++) {
      for (const first of rootedBlocks('plus', plus)) {
        for (const second of rootedBlocks('minus', minus)) {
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
