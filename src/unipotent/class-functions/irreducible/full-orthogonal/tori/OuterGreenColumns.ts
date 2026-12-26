import { ONE, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import { selectOrthogonalBlock } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from '../../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import {
  signedCycleType,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { Bipartition } from '../../../../classical/characters/ClassicalSymbols.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { checkOuterMatrixSize, outerGreenValue } from '../OuterPrincipalGreen.js';
import { evenOrthogonalOuterCuspidalSource } from '../OuterCuspidalSource.js';
import { orthogonalCoreGroup } from '../../orthogonal/OrthogonalCharacterDomain.js';
import {
  evenOrthogonalOuterSpringerData,
  type EvenOrthogonalOuterSpringerData,
} from '../OuterSpringer.js';
import { outerCycleStatistics } from './OuterTorusWeights.js';
import type { EvenFieldData } from '../OuterTypes.js';

// A cyclic chain with two symmetries. Only singleton and double
// counts survive the two descents and the elliptic determination.
function shortPairTrace(cycles: readonly RelativeSignedCycle[], tau: 1 | -1): LaurentPolynomial {
  const { positive, negative } = outerCycleStatistics(cycles);
  const signed = positive - negative;
  const singles = positive + negative;
  let signedDoubles = 0;
  let doubles = 0;
  for (const c of cycles) {
    if (c.length === 2) {
      signedDoubles += c.sign;
      doubles++;
    }
  }
  const common = (signed ** 2 - singles) / 2 + signedDoubles;
  const marked = (singles * (singles - 3)) / 2 + doubles;
  return q
    .pow(2)
    .mul(common + tau * marked)
    .add(q.mul(signed))
    .add(1);
}

// The fixed plane inside W(2) is totally singular. Its column differs
// from the two-symmetry column even at a full positive cycle.
function pairedTrace(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial {
  const { positive: a, negative: b } = outerCycleStatistics(cycles);
  const c = cycles.filter((cycle) => cycle.length === 2 && cycle.sign === 1).length;
  const quadratic = a * (a - 1) + b * (b - 1) + 2 * c - 1;
  return q
    .pow(3)
    .mul((a - b) * (a + b - 2))
    .add(q.pow(2).mul(quadratic))
    .add(q.mul(a - b))
    .add(1);
}

/**
 * Complete columns for a cyclic chain with a fixed plane, two symmetries
 * or a paired W(2). Match the quadratic summands before using cycle counts.
 * See the descent and orthogonality proofs in docs/outer-orthogonal-traces.md.
 */
function cyclicComplementTrace(
  data: EvenFieldData,
): ((cycles: readonly RelativeSignedCycle[]) => LaurentPolynomial) | undefined {
  const { fixed } = data.parameter;
  if (data.shape !== 'other' || typeof fixed === 'string') {
    return undefined;
  }
  if (fixed.length === 3 && fixed.every((c) => c.kind === 'cyclic')) {
    const pair = fixed.filter((c) => c.length === 2);
    if (pair.length === 2) {
      let tau: 1 | -1 = 1;
      if (pair[0].form !== pair[1].form) {
        tau = -1;
      }
      return (cycles) => shortPairTrace(cycles, tau);
    }
  }
  if (fixed.length !== 2 || !fixed.some((c) => c.kind === 'cyclic')) {
    return undefined;
  }
  const plane = fixed.find((c) => c.kind === 'paired');
  if (plane?.length === 2) {
    return pairedTrace;
  }
  if (plane?.length !== 1) {
    return undefined;
  }
  return (cycles) => {
    const { positive, negative } = outerCycleStatistics(cycles);
    if (plane.form === 'split') {
      return q.mul(2 * positive - 1).add(1);
    }
    return q.mul(1 - 2 * negative).add(1);
  };
}

/** A full positive cycle on V(4) plus an identity complement. The Witt
 * translation toggles V(4) alone, leaving the complement sign unchanged. */
export function positiveFullCycleEntry(data: EvenFieldData): LaurentPolynomial | undefined {
  const { fixed } = data.parameter;
  const m = data.fixedRank - 2;
  if (m < 1 || typeof fixed === 'string') {
    return undefined;
  }
  const chains = fixed.filter((b) => b.kind === 'cyclic');
  const planes = fixed.filter((b) => b.kind === 'paired' && b.length === 1);
  if (
    chains.length !== 1 ||
    chains[0].length !== 4 ||
    planes.length !== m ||
    fixed.length !== m + 1
  ) {
    return undefined;
  }
  const tau = planes.reduce((sign, b) => (b.form === 'split' ? sign : -sign), 1);
  let trace = q.pow(m).mul(-tau).add(1);
  for (let i = 1; i < m; i++) {
    trace = trace.mul(
      q
        .pow(2 * i)
        .neg()
        .add(1),
    );
  }
  return trace;
}

const localCatalogs = new Map<string, EvenOrthogonalOuterSpringerData>();

/** Evaluate the relative Green entry on the actual one-space after removing the GL/U factors.
 * Each form has its own representatives. Their translated indices share the same matrix. */
export function localGreenColumn(
  data: EvenFieldData,
  maximumTerms: number,
  defect: number = 1,
): (torus: Bipartition) => LaurentPolynomial {
  const { fixedRank: rank, fixedForm: form } = data;
  const key = form + rank;
  let catalog = localCatalogs.get(key);
  if (catalog === undefined) {
    checkOuterMatrixSize(rank - defect * defect, maximumTerms, defect);
    const input = orthogonalCoreGroup(true, { rank, form, characterIndex: 0 });
    catalog = evenOrthogonalOuterSpringerData(input);
    localCatalogs.set(key, catalog);
  }
  const point = catalog.classInfo({ kind: 'even-field', cycles: [], fixed: data.parameter.fixed });
  return (torus) => {
    const value = outerGreenValue(catalog, defect, torus, point, maximumTerms);
    return integralLeviPolynomialPower(value, 1);
  };
}

/** A block at eigenvalue one has a single phase, including in folded rank zero. */
export function foldedBlock(
  data: EvenFieldData,
  greenValue: SignedMatchingBlock['greenValue'],
  defect: number = 1,
): SignedMatchingBlock {
  return {
    capacity: data.fixedRank - defect * defect,
    phases: [symbolicConstant(1)],
    relativeCycle: (c) => c,
    greenValue,
  };
}

/** Both raw and ordinary traces use the same closed columns. The connected
 * fixed group of a symmetry has type B/C on the polar quotient. */
export function directFixedBlock(data: EvenFieldData): SignedMatchingBlock | undefined {
  if (data.shape === 'reflection') {
    return orthogonalMatchingBlock(selectOrthogonalBlock(data.fixedRank - 1), 1);
  }
  if (data.shape === 'regular') {
    return foldedBlock(data, () => ONE);
  }
  const trace = cyclicComplementTrace(data);
  if (trace !== undefined) {
    return foldedBlock(data, trace);
  }
}

/** Resolve the local point only on the first allocation requiring the principal matrix. */
export function principalFixedBlock(
  data: EvenFieldData,
  maximumTerms: number,
): SignedMatchingBlock {
  const direct = directFixedBlock(data);
  if (direct !== undefined) {
    return direct;
  }

  let column: ReturnType<typeof localGreenColumn> | undefined;
  return foldedBlock(data, (cycles) => {
    if (cycles.length === 1 && cycles[0].sign === 1) {
      const value = positiveFullCycleEntry(data);
      if (value !== undefined) {
        return value;
      }
    }
    column ??= localGreenColumn(data, maximumTerms);
    return column(signedCycleType(cycles));
  });
}

/** A higher series consumes d² pairs at one. Its source has no free cycles. */
export function higherFixedBlock(
  data: EvenFieldData,
  defect: number,
  budget: number,
): SignedMatchingBlock | undefined {
  if (data.fixedRank < defect * defect || data.shape !== 'other') {
    return undefined;
  }
  if (data.fixedRank === defect * defect) {
    const source = evenOrthogonalOuterCuspidalSource(defect);
    const value = source.unitNormalizedTrace(
      { kind: 'even-field', cycles: [], fixed: data.parameter.fixed },
      data.fixedForm,
    );
    if (value.isZero) {
      return undefined;
    }
    return foldedBlock(data, () => value, defect);
  }

  let column: ReturnType<typeof localGreenColumn> | undefined;
  return foldedBlock(
    data,
    (cycles) => {
      column ??= localGreenColumn(data, budget, defect);
      return column(signedCycleType(cycles));
    },
    defect,
  );
}
