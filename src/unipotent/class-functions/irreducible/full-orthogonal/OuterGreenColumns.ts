import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { orthogonalCoreGroup } from '../orthogonal/OrthogonalCharacterDomain.js';
import {
  evenOrthogonalOuterSpringerData,
  type EvenOrthogonalOuterSpringerData,
} from './OuterSpringer.js';
import { outerCycleStatistics } from './OuterTorusWeights.js';
import type { EvenFieldData } from './OuterTypes.js';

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
export function cyclicComplementTrace(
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

const localCatalogs = new Map<string, EvenOrthogonalOuterSpringerData>();

/** Evaluate the principal Green entry on the actual one-space after removing the GL/U factors.
 * Each form has its own representatives. Their translated indices share the same matrix. */
export function localPrincipalGreen(
  data: EvenFieldData,
  torus: Bipartition,
  maximumTerms: number,
): LaurentPolynomial {
  const { fixedRank: rank, fixedForm: form } = data;
  const key = form + rank;
  let catalog = localCatalogs.get(key);
  if (catalog === undefined) {
    const input = orthogonalCoreGroup(true, { rank, form, characterIndex: 0 });
    catalog = evenOrthogonalOuterSpringerData(input);
    localCatalogs.set(key, catalog);
  }
  const value = catalog.greenValue(
    torus,
    { kind: 'even-field', cycles: [], fixed: data.parameter.fixed },
    maximumTerms,
  );
  return integralLeviPolynomialPower(value, 1);
}
