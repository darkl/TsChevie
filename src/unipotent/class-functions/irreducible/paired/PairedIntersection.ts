import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { spinWeight, supported, type SpinPrimaryShape } from '../signed/SignedSpinDomain.js';
import type { SpinLiftShape } from '../spin/SpinEvaluation.js';
import type { Sign, SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import type { PairedDomain } from './PairedDomain.js';
import type { PairedSpinPrimary } from './PairedSpinTypes.js';

interface LiftWeight {
  readonly opposite: boolean;
  readonly sign: number;
}

/** Quadratic scalar product relative to the indicated scalar ±1 on every two-block. */
export function scalarRatio(
  orders: readonly bigint[],
  primaries: readonly PairedSpinPrimary[],
  referenceSign: Sign,
): Sign {
  let exponent = 0n;
  for (const { block, phase } of primaries) {
    const order = orders[block];
    exponent += phase.mul(order).toBigInt();
    if (referenceSign === -1) {
      exponent -= order / 2n;
    }
  }
  if (exponent % 2n === 0n) {
    return 1;
  }
  return -1;
}

/**
 * Restrict the signed support before assigning central scalars. The
 * two lifts are conjugate in Spin exactly when both fixed spaces occur.
 * Retain them separately, with a reversal on each of those spaces.
 */
export function pairedLifts(
  vector: SpinLiftShape,
  spinor: Sign,
  coveringSign: Sign,
  family: Sign,
): readonly LiftWeight[] {
  const sign = spinWeight(spinor, vector.lift, coveringSign);
  const fixed = vector.primary.filter((f) => 'eigenvalue' in f).length;
  if (
    !supported(vector.primary, coveringSign) ||
    (fixed === 0 && (vector.orientation === 'even') !== (family === 1))
  ) {
    return [];
  }
  const weights: LiftWeight[] = [{ opposite: false, sign }];
  if (fixed === 2) {
    weights.push({ opposite: true, sign: sign * coveringSign });
  }
  return weights;
}

// A single twisted two-block orbit uses size one. A paired Levi may
// have any positive size and further rational orbits within that return.
interface AssignmentDomain {
  /** The volume cocycle adds 1/2 on each Frobenius step. */
  readonly negativeFrobenius?: boolean;
  readonly field: { readonly q: bigint };
  readonly dimension: number;
  readonly residualDimension?: number;
  /** Dimension reserved for a second seed on the negative eigenspace. */
  readonly negativeDimension?: number;
  readonly blocks: readonly {
    readonly degree: number;
    readonly sign: 1 | -1;
    readonly field: { readonly q: bigint };
    readonly size: number;
  }[];
}

/** One scalar on every labelled signed cycle of two-blocks. */
export function twoBlockAssignment(
  field: { readonly q: bigint },
  dimension: number,
  cycles: readonly { readonly degree: number; readonly sign: Sign }[],
  residualDimension: number,
  negativeDimension: number = 0,
): AssignmentDomain {
  const blocks = cycles.map(({ degree, sign }) => ({
    degree,
    sign,
    size: 1,
    field: { q: field.q ** BigInt(degree) },
  }));
  return { field, dimension, blocks, residualDimension, negativeDimension };
}

/** A multiplicity-free scalar candidate and the capacity consumed in the target. */
export interface SpinCandidate<Phase> extends Omit<PairedSpinPrimary, 'size' | 'phase'> {
  readonly phase: Phase;
  readonly consumption: number;
}

// Every rational primary in a vector return is one orbit of εQ
// inside a ground-field reciprocal pair. Both orientations are kept.
function candidates(
  domain: AssignmentDomain,
  target: readonly SignedSpinPrimary[],
): SpinCandidate<Rational>[] {
  const entries: SpinCandidate<Rational>[] = [];
  const shift = new Rational(Number(domain.negativeFrobenius === true), 2);
  for (const [primary, f] of target.entries()) {
    if ('eigenvalue' in f) {
      const phase = new Rational(1 - f.eigenvalue, 4);
      for (const [block, row] of domain.blocks.entries()) {
        entries.push({ primary, block, phase, degree: 1, consumption: row.degree });
      }
      continue;
    }
    for (const [block, row] of domain.blocks.entries()) {
      const step = BigInt(row.sign) * row.field.q;
      const seen = new Set<string>();
      let a = f.phase;
      for (let k = 0; k < f.degree; k++) {
        for (const phase of [a, moduloOne(a.neg())]) {
          if (seen.has(String(phase))) {
            continue;
          }
          let current = phase,
            degree = 0;
          do {
            seen.add(String(current));
            current = moduloOne(current.mul(step).add(shift.mul(row.degree)));
            degree++;
          } while (!current.equals(phase));
          entries.push({
            primary,
            block,
            phase,
            degree,
            consumption: (row.degree * degree) / f.degree,
          });
        }
        a = moduloOne(a.mul(domain.field.q).add(shift));
      }
    }
  }
  return entries;
}

/** Enumerate once per M-class of the projected semisimple intersection on even multiplicities. */
export function* semisimpleAssignments(
  domain: AssignmentDomain,
  target: readonly SignedSpinPrimary[],
  count: () => void,
): Generator<readonly PairedSpinPrimary[], void, undefined> {
  yield* assignSpinOrbits(domain, target, candidates(domain, target), count);
}

/** A separating Levi before choosing any return fields. */
export interface SpinAssignment {
  readonly dimension: number;
  readonly residualDimension?: number;
  readonly negativeDimension?: number;
  readonly blocks: readonly {
    readonly degree: number;
    readonly sign: 1 | -1;
    readonly size: number;
  }[];
}

type Assigned<Phase> = Omit<PairedSpinPrimary, 'phase'> & { readonly phase: Phase };

/** Allocate scalar orbits, in primary-first order, with their full relative multiplicities. */
export function* assignSpinOrbits<Phase>(
  domain: SpinAssignment,
  target: readonly SpinPrimaryShape[],
  choices: readonly SpinCandidate<Phase>[],
  count: () => void,
): Generator<readonly Assigned<Phase>[], void, undefined> {
  const available = domain.blocks.map((row) => row.size);
  const needed = target.map((f) => {
    let n = primaryBlockSize(f);
    if ('degree' in f) {
      return n / 2;
    }
    if (f.eigenvalue === 1) {
      n -= domain.residualDimension ?? domain.dimension % 2;
    } else {
      n -= domain.negativeDimension ?? 0;
    }
    return n / 4;
  });
  if (needed.some((x) => x < 0 || !Number.isInteger(x))) {
    return;
  }
  const current: Assigned<Phase>[] = [];
  function* visit(at: number): Generator<readonly Assigned<Phase>[], void, undefined> {
    if (at === choices.length) {
      if (available.every((k) => k === 0) && needed.every((k) => k === 0)) {
        count();
        yield Object.freeze([...current]);
      }
      return;
    }
    const { primary, block, phase, degree, consumption } = choices[at];
    const upper = Math.min(
      Math.floor(available[block] / degree),
      Math.floor(needed[primary] / consumption),
    );
    let lower = 0;
    if (choices[at + 1]?.primary !== primary) {
      lower = needed[primary] / consumption;
      if (!Number.isInteger(lower)) {
        return;
      }
    }
    for (let size = upper; size >= lower; size--) {
      if (size > 0) {
        current.push(Object.freeze({ primary, block, phase, degree, size }));
      }
      available[block] -= size * degree;
      needed[primary] -= size * consumption;
      yield* visit(at + 1);
      available[block] += size * degree;
      needed[primary] += size * consumption;
      if (size > 0) {
        current.pop();
      }
    }
  }
  yield* visit(0);
}

/** Scalar extension on the spin lift of a doubled determinant, including every return field. */
export function extensionValue(
  domain: Pick<PairedDomain, 'blocks' | 'field' | 'scalarExponent'>,
  primaries: readonly PairedSpinPrimary[],
): CyclotomicNumber {
  const q = domain.field.q;
  let phase = new Rational(0);
  for (const { block, degree, size, phase: x } of primaries) {
    const row = domain.blocks[block];
    const step = BigInt(row.sign) * row.field.q;
    const determinant = x.mul((step ** BigInt(degree) - 1n) / (step - 1n)).mul(size);
    // The Clifford norm is c² times the product of the full
    // determinants. Choose c by inverting their marked halves.
    const norm = (row.field.q - 1n) / (q - 1n);
    const weight = 2n * row.scalarWeight - domain.scalarExponent * norm;
    phase = moduloOne(phase.add(determinant.mul(weight)));
  }
  return CyclotomicNumber.rootOfUnity(safeNumber(phase.denominator), safeNumber(phase.numerator));
}

/**
 * Group the returns on every target centralizer in a single pass.
 * A labelled two-space cycle carries a single scalar, hence partition (1).
 * Paired Levi sources supply the full partition on each rational primary.
 */
export function transportedCycles(
  domain: SpinAssignment,
  targets: readonly SpinPrimaryShape[],
  primaries: readonly Pick<PairedSpinPrimary, 'degree' | 'primary' | 'block'>[],
  cycles?: readonly (readonly number[])[],
): readonly Bipartition[] {
  const result = targets.map((): [number[], number[]] => [[], []]);
  const singleton = [1];
  for (const [j, f] of primaries.entries()) {
    const target = targets[f.primary];
    const [positive, negative] = result[f.primary];
    const row = domain.blocks[f.block];
    let parts: readonly number[] = singleton;
    if (cycles !== undefined) {
      parts = cycles[j];
    }
    for (const k of parts) {
      const length = f.degree * k;
      const sign = row.sign ** length;
      const total = row.degree * length;
      if ('degree' in target) {
        const relative = total / target.degree;
        if (!Number.isInteger(relative) || sign !== target.sign ** relative) {
          throw new Error('Incompatible cycle on a free primary');
        }
        positive.push(relative);
      } else if (sign === 1) {
        positive.push(total);
      } else {
        negative.push(total);
      }
    }
  }
  for (const [positive, negative] of result) {
    positive.sort((a, b) => b - a);
    negative.sort((a, b) => b - a);
  }
  return result;
}
