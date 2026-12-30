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

type Root = SymplecticSelfDualPrimaryType['root'];

function allowedRoots(domain: SymplecticCatalogDomain): readonly Root[] {
  if (domain.characteristic === 2) {
    return ['unique'];
  }
  if (domain.multiplierSquareClass === 'nonsquare') {
    return ['exchanged'];
  }
  return ['plus', 'minus'];
}

function returnDegree(root: Root): 1 | 2 {
  if (root === 'exchanged') {
    return 2;
  }
  return 1;
}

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

/** One simultaneous similitude orbit, with the total rank of its eigenspaces. */
export interface SelfDualSelection {
  readonly blocks: readonly SymplecticSelfDualPrimaryType[];
  readonly classes: readonly SymplecticSelfDualClassInfo[];
  readonly orbit?: SymbolicSelfDualUnipotentOrbit;
  readonly rank: number;
}

/** Normalize the entire tuple together and retain its rooted factor order. */
export function normalizedSelfDual(
  input: readonly SymplecticSelfDualPrimaryType[],
  domain: SymplecticCatalogDomain,
): SelfDualSelection {
  const supplied = input;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Self-dual blocks must be an array');
  }
  const allowed = allowedRoots(domain);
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
    .sort((a, b) => allowed.indexOf(a.root) - allowed.indexOf(b.root));
  if (blocks.length === 0) {
    return { blocks: Object.freeze(blocks), classes: Object.freeze([]), rank: 0 };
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
    const degree = returnDegree(block.root);
    const choice = symplecticBlockClass(block.rank, degree, domain.characteristic, {
      label: block.unipotentLabel,
      characteristic: domain.characteristic,
    });
    const [geometric, component] = choice.provider.rationalClasses[choice.column];
    const { epsilonZeroParts } = choice.provider.geometricClasses[geometric];
    return Object.freeze({
      ...block,
      ...(epsilonZeroParts !== undefined && { epsilonZeroParts }),
      returnDegree: degree,
      partition: Object.freeze([...choice.provider.geometricClasses[geometric].partition]),
      geometricClassIndex: geometric,
      componentRepresentative: component,
      similitudePartner: choice.partner,
    });
  });
  // A Frobenius-exchanged pair has one label over F_(q²) and consumes two
  // copies of its rank in the defining representation over the base field.
  const rank = classes.reduce((sum, block) => sum + block.returnDegree * block.rank, 0);
  return { blocks: Object.freeze(canonical), classes: Object.freeze(classes), orbit, rank };
}

/** Omit zero-rank factors; fixed roots are ordered relative to one chosen square root. */
function* rootedBlocks(
  root: Root,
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

/** Compute label descent once per tuple and reuse it for every choice of the remaining trace orbits. */
export function* selfDualProfiles(
  domain: SymplecticCatalogDomain,
): Generator<SelfDualSelection, void, undefined> {
  const allowed = allowedRoots(domain);
  if (allowed.length === 1) {
    const root = allowed[0];
    const degree = returnDegree(root);
    for (let rank = 0; degree * rank <= domain.rank; rank++) {
      for (const blocks of rootedBlocks(root, rank, domain.characteristic)) {
        yield normalizedSelfDual(blocks, domain);
      }
    }
    return;
  }

  for (let plus = 0; plus <= domain.rank; plus++) {
    for (let minus = 0; plus + minus <= domain.rank; minus++) {
      for (const first of rootedBlocks('plus', plus, domain.characteristic)) {
        for (const second of rootedBlocks('minus', minus, domain.characteristic)) {
          const blocks = Object.freeze([...first, ...second]);
          const selection = normalizedSelfDual(blocks, domain);
          if (
            blocks.every((block, i) => block.unipotentLabel === selection.blocks[i].unipotentLabel)
          ) {
            yield selection;
          }
        }
      }
    }
  }
}
