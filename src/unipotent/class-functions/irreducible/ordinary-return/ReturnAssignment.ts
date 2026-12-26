import { symbolFromBipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { triangularSpace } from '../elliptic/TriangularTargets.js';
import { mixedDifference } from '../mixed/MixedSpinLocal.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import {
  returnOrder,
  type ReturnOrder,
  type ReturnShape,
} from '../orthogonal-return/OrthogonalReturnOrder.js';
import type {
  Pair,
  OrthogonalReturnParameter,
} from '../orthogonal-return/OrthogonalReturnTypes.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinLift } from '../spin/SpinEvaluation.js';
import { spinConstituents } from '../spin/SpinTrace.js';
import { ordinaryReturn, type OrthogonalReturnComponents } from './OrthogonalReturnSum.js';
import { leadingRow } from './ReturnSources.js';

/** Keep the volume on the path to the staircase, with a single c box at d=0. */
export function initialReturn<T extends ReturnShape>(
  order: T,
  build: (label: OrthogonalReturnParameter) => T,
): T {
  const { core, firstIndex: d, domain, orientation, volume } = order;
  const exceptional = Array.from({ length: core }, (_, i) => core - i);
  const first: number[] = [];
  if (d === 0) {
    first.push(1);
  }
  const symbol = symbolFromBipartition([first, []], d);
  const label = { symbol, exceptional, orientation, volume, maximumTerms: domain.maximumTerms };
  const base = build(label);
  if (base.sector.beta.equals(order.sector.beta)) {
    return base;
  }
  return build({ ...label, orientation: -orientation as Sign });
}

function reference(order: ReturnShape): SignedSpinFixed[] {
  const d = order.firstIndex,
    k = order.core;
  if (d === 0 && k === 0) {
    return [{ eigenvalue: 1, partition: [3, 1], signs: [1, 1] }];
  }
  let extra = 0;
  if (d === 0) {
    extra = 4;
  }
  const plus = triangularSpace(k + d, extra, 1, 1);
  const minus = triangularSpace(Math.max(k - d, d - k - 1), 0, -1, -1);
  const primary = [plus];
  if (minus.partition.length > 0) {
    primary.push(minus);
  }
  return primary;
}

// Evaluate Δ at su. When d>0 this is the defining large-positive
// assignment. For d=0 separate the two Fourier lists at the first box.
function active(order: ReturnOrder, primary: readonly SignedSpinFixed[]): Sign {
  if (order.firstIndex > 0) {
    return 1;
  }
  const {
    domain: {
      field: { q },
      dimension,
    },
  } = order;
  const point = { primary, lift: 1, spinor: 1 } as const;
  const vector = spinLift(point, q, dimension);
  const trace = mixedDifference(order, mixedExpansion(order), point, vector, () => 1);
  if (trace.difference.isZero) {
    return -1;
  }
  return 1;
}

/** Combine repeated lengths for u, retaining their original count in the modulus. */
export function attachmentReference(order: ReturnShape): {
  readonly primary: readonly SignedSpinFixed[];
  readonly u: SignedSpinFixed;
  readonly modulus: bigint;
} {
  const primary = reference(order);
  const partition = primary.flatMap((b) => b.partition).sort((a, b) => b - a);
  const marks = new Map<number, Sign>();
  for (const b of primary) {
    for (const [i, n] of b.partition.entries()) {
      marks.set(n, ((marks.get(n) ?? 1) * b.signs[i]) as Sign);
    }
  }
  const signs = [...marks].sort(([a], [b]) => b - a).map(([, s]) => s);
  const u = { eigenvalue: 1, partition, signs } as const;
  return { primary, u, modulus: 2n ** BigInt(partition.length / 2) };
}

function initialSign(order: ReturnOrder): Sign {
  const { primary, u, modulus } = attachmentReference(order);
  const { total, graph } = ordinaryReturn(order).ordinary.value({ primary: [u], lift: 1 });
  const sums = spinConstituents(graph, total);
  const residues = sums.map((sum) => sum.evaluate(order.domain.field.q).toBigInt());
  return attachmentSign(active(order, primary), modulus, residues);
}

/** Select the unique copy with half-modulus residue after any common transport. */
export function attachmentSign(first: Sign, modulus: bigint, values: readonly bigint[]): Sign {
  const residues = values.map((v) => ((v % modulus) + modulus) % modulus);
  if (residues[0] === modulus / 2n && residues[1] === 0n) {
    return first;
  }
  if (residues[1] === modulus / 2n && residues[0] === 0n) {
    return -first as Sign;
  }
  throw new Error('The two ordinary sums fail the attachment congruence of Theorem 33.5');
}

/** Transport from the first vertex along the positive c and x edges of Theorem 33.5. */
export function attachmentTransport(order: ReturnShape): Sign {
  const d = order.firstIndex;
  const steps = order.symbol.rank - (d * d) / 4 - Number(d === 0);
  const rows = symbolFromBipartition(order.sector.ordered, d);
  // On ordered paths the K insertions preserve the copy: the correction
  // on appending a positive singleton is independent of the word.
  // An x edge preserves both sum labels. On c edges, −A^- contributes
  // minus the change of leading row. The intermediate signs telescope.
  return ((-1) ** steps * leadingRow(rows)) as Sign;
}

/** Attach S± to the ordered differences by the positive unit insertions of Theorem 33.5. */
export function returnAssignment(
  order: ReturnOrder,
): (components: OrthogonalReturnComponents) => Pair {
  const transport = attachmentTransport(order);
  let sign: number | undefined;
  return ({ total, graph }) => {
    if (graph.isZero) {
      return spinConstituents(graph, total);
    }
    sign ??=
      transport *
      initialSign(initialReturn(order, (label) => returnOrder(order.domain.field.q, label)));
    return spinConstituents(graph.scale(sign), total);
  };
}
