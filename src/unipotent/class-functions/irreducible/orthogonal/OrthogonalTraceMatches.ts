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
  if (r === 1) {
    return orthogonalMatchingBlock(block, eigenvalue);
  }
  return {
    capacity: block.orbit.rank - Math.floor((r * r) / 2),
    phases: [symbolicConstant(eigenvalue)],
    relativeCycle: (c) => c,
    greenValue: (cycles) => orthogonalGreenRow(block, cycles, r)(orthogonalTraceColumn(block, r)),
  };
}

/** Localize a positive-height Fourier column, retaining each marked determinant argument. */
export function orthogonalTraceMatches(
  domain: OrthogonalCharacterDomain,
  parameter: OrthogonalValueParameter,
  h: number,
  cycles: readonly EvenTorusCycle[],
  budget: number,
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
  let d = h,
    e = h;
  if (!domain.even) {
    d += 1 - (h % 2);
    e += h % 2;
  }
  if (
    !positive ||
    !negative ||
    negative.orbit.rank < (e * e) / 2 ||
    positive.orbit.rank < Math.floor((d * d) / 2) ||
    negative.identity ||
    (d > 1 && positive.identity)
  ) {
    return [];
  }
  const unit = symbolicConstant(1);
  const linear = normalizedLinearBlocks(
    parameter,
    domain.rank - positive.orbit.rank - negative.orbit.rank,
    unit,
  );
  const blocks = linear.blocks.map((b) => linearMatchingBlock(b, unit));
  blocks.push(traceBlock(positive, 1, d), traceBlock(negative, -1, e));

  // Waldspurger §§3.7–3.8. The lift of a negative cycle changes
  // the largest chain. Neither alternating character selects it.
  // The remaining relative sign cancels on the internal cycles.
  const etaMinus = orthogonalWittSign([], negative);
  // In type D both defects are h. The remaining quadratic sign
  // kappa(-1)^(h/2) from §3.1 stays formal in the expression.
  let sign: number = orthogonalWittSign([], positive) * etaMinus;
  if (!domain.even) {
    const etaPlus = orthogonalWittSign(parameter.cycles, negative);
    const freeSign = cycles.reduce((v, c) => (c.factor >= 0 ? v * c.sign : v), 1);
    sign = etaPlus ** ((d - 1) / 2) * etaMinus * freeSign ** h;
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
