import type { OrthogonalCharacterDomain } from './OrthogonalCharacterDomain.js';
import type { OrthogonalValueParameter } from './OrthogonalCharacterTypes.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import { evenJordanSelection } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import {
  linearMatchingBlock,
  normalizedLinearBlocks,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import {
  signedBlockMatches,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { SignedCycleMatch } from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  orthogonalSelections,
  orthogonalWittSign,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import {
  orthogonalMatchingBlock,
  orthogonalGreenRow,
} from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';

/**
 * Reserve the r²-dimensional cuspidal space. The torus may have either
 * Witt sign since the remaining seed absorbs it. The full and seed
 * centralizers have the same two components, giving one connected trace.
 */
function traceBlock(
  block: OrthogonalBlockChoice,
  eigenvalue: 1 | -1,
  r: number,
): SignedMatchingBlock {
  if (r === 0 || r === 1) {
    return orthogonalMatchingBlock(block, eigenvalue);
  }
  return {
    capacity: block.orbit.rank - Math.floor((r * r) / 2),
    phases: [symbolicConstant(eigenvalue)],
    relativeCycle: (c) => c,
    greenValue(cycles: readonly RelativeSignedCycle[]) {
      const defect = Math.abs(r);
      const value = orthogonalGreenRow(block, cycles, defect)(orthogonalTraceColumn(block, defect));
      if (block.form === undefined) {
        return value;
      }
      // Positive even defect selects the shortest chain. Negative
      // defect selects its complement, including the lifted longest chain.
      if (r > 0) {
        return value.mul(orthogonalWittSign([], block));
      }
      return value.mul(cycles.reduce((product, c) => product * c.sign, 1));
    },
  };
}

/** Localize a positive-height Fourier column, retaining each marked determinant argument. */
export function orthogonalTraceMatches(
  domain: OrthogonalCharacterDomain,
  parameter: OrthogonalValueParameter,
  h: number,
  cycles: readonly EvenTorusCycle[],
  budget: number,
  defects?: readonly [number, number],
): readonly SignedCycleMatch[] {
  if (parameter.stratum !== 'semisimple-cycles') {
    return [];
  }
  let positive: OrthogonalBlockChoice | undefined;
  let negative: OrthogonalBlockChoice | undefined;
  if (parameter.kind === 'odd-orthogonal') {
    ({ positive, negative } = orthogonalSelections(
      domain.rank,
      parameter.plusOne,
      parameter.minusOne,
    ));
  } else {
    let form: 'split' | 'nonsplit' = 'split';
    if (domain.nonsplit) {
      form = 'nonsplit';
    }
    ({ plus: positive, minus: negative } = evenJordanSelection(parameter, parameter.cycles, form));
  }
  let [d, e] = defects ?? [h, h];
  if (!domain.even) {
    d += 1 - (h % 2);
    e += h % 2;
  }
  const unit = symbolicConstant(1);
  const linear = normalizedLinearBlocks(
    parameter,
    domain.rank - (positive?.orbit.rank ?? 0) - (negative?.orbit.rank ?? 0),
    unit,
  );
  const blocks = linear.blocks.map((b) => linearMatchingBlock(b, unit));
  for (const [block, eigenvalue, r] of [
    [positive, 1, d],
    [negative, -1, e],
  ] as const) {
    if (!block) {
      if (r !== 0) {
        return [];
      }
      continue;
    }
    if (block.orbit.rank < Math.floor((r * r) / 2) || (Math.abs(r) > 1 && block.identity)) {
      return [];
    }
    blocks.push(traceBlock(block, eigenvalue, r));
  }
  // In D each block supplies its signed-defect factor above. In B
  // the positive odd space also carries the global discriminant.
  let sign = 1;
  if (!domain.even) {
    const etaPlus = orthogonalWittSign(parameter.cycles, negative);
    const freeSign = cycles.reduce((v, c) => (c.factor >= 0 ? v * c.sign : v), 1);
    sign = etaPlus ** ((d - 1) / 2) * freeSign ** h;
  }
  const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
  return signedBlockMatches(blocks, target, budget).map(({ coefficient, point }) => ({
    point,
    coefficient: coefficient.mul(sign),
  }));
}

/** Column of the cached Green row in the common interval character frame. */
export function orthogonalTraceColumn(block: OrthogonalBlockChoice, defect: number): number {
  const column = block.greenColumns[0];
  if (defect !== 2 || block.form === undefined) {
    return column;
  }
  const odd = block.orbit.partition.filter((part) => part % 2 !== 0);
  if (odd.length !== 4 || new Set(odd).size !== 4) {
    return column;
  }

  // TypeDSpringer's CHEVIE quotient permutation on four singleton
  // odd blocks is not additive on interval flips. Extend the principal
  // signs and 001 -> 100 linearly. Only defect two changes: the last
  // two character masks exchange. Dualize that change on the point.
  const point = block.orbit.columns[0][1];
  const transported = point ^ ((point & 1) << 1);
  return column - point + transported;
}
