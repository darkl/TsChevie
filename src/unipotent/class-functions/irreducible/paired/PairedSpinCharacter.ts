import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { spinLift, spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { SignedSpinProduct } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  pairedDomain,
  pairedOrdinary,
  pairedParabolic,
  type PairedDomain,
  type PairedSourceDomain,
} from './PairedDomain.js';
import {
  extensionValue,
  pairedLifts,
  semisimpleAssignments,
  transportedCycles,
} from './PairedIntersection.js';
import { sourceCoefficients, type SourceCoefficient } from './PairedLinear.js';
import { pairedTargets, targetProduct, transportSign } from './PairedSpinGreen.js';
import type {
  PairedSpinCharacter,
  PairedSpinClass,
  PairedSpinParameter,
  PairedSpinPrimary,
  PairedSpinTerm,
  PairedSpinTrace,
} from './PairedSpinTypes.js';

/** Expand all exchanged factors together, with the extension and induction signs once. */
export function* pairedSources(
  domain: PairedSourceDomain,
  cut: PairedSpinClass['cut'],
  primaries: readonly PairedSpinPrimary[],
): Generator<SourceCoefficient, void, undefined> {
  const factors = domain.blocks.map((row, i) =>
    sourceCoefficients(
      i,
      row,
      Object.freeze(primaries.filter((f) => f.block === i)),
      cut,
      domain.maximumTerms,
    ),
  );
  const multiplier = extensionValue(domain, primaries);
  const initial = new Polynomial([multiplier.mul(domain.rankSign)]);
  yield* tensorSources(factors, primaries, initial);
}

/** Multiply the determinant rows in Levi order, returning cycles in primary order. */
export function* tensorSources(
  factors: readonly (readonly SourceCoefficient[])[],
  primaries: readonly Pick<PairedSpinPrimary, 'block'>[],
  initial: Polynomial,
): Generator<SourceCoefficient, void, undefined> {
  const ordered = factors.flatMap((_, i) =>
    primaries.flatMap((f, j) => (f.block === i ? [j] : [])),
  );
  const cycles: (readonly number[])[] = [];
  function* visit(
    block: number,
    coefficient: Polynomial,
    at: number,
  ): Generator<SourceCoefficient, void, undefined> {
    if (block === factors.length) {
      yield { cycles: Object.freeze([...cycles]), coefficient };
      return;
    }
    for (const factor of factors[block]) {
      for (const [i, partition] of factor.cycles.entries()) {
        cycles[ordered[at + i]] = partition;
      }
      yield* visit(block + 1, coefficient.mul(factor.coefficient), at + factor.cycles.length);
    }
  }
  yield* visit(0, initial, 0);
}

/** Use the same marked vector class for the paired difference and the ordinary column. */
export function pairedTrace(
  domain: PairedDomain,
  point: PairedSpinClass,
  vector: SpinLift,
): PairedSpinTrace {
  const { field, coveringSign } = domain;
  const lifts = pairedLifts(vector, point.spinor, coveringSign, domain.end);
  if (
    typeof point.cut !== 'function' ||
    typeof point.transport !== 'function' ||
    typeof point.complete !== 'function'
  ) {
    throw new RangeError('Supply the determinant cut, regular transport and rational frame marks');
  }
  const terms: PairedSpinTerm[] = [];
  if (lifts.length === 0) {
    return spinTrace(field.q, coveringSign, terms);
  }

  const count = spinTermCounter(domain.maximumTerms, 'Paired induction exceeds maximumTerms');
  const targets = pairedTargets(vector, point, count);
  for (const primaries of semisimpleAssignments(domain, vector.primary, count)) {
    for (const { cycles, coefficient } of pairedSources(domain, point.cut.bind(point), primaries)) {
      const returns = transportedCycles(domain, vector.primary, primaries, cycles);
      for (const { opposite, sign } of lifts) {
        count();
        const source = Object.freeze({ primaries, cycles, opposite });
        const weight = coefficient.scale(sign);
        const frame = point.transport(source);
        const transport = transportSign(frame);
        const local = targetProduct(targets, returns, frame).scale(transport);
        terms.push(
          Object.freeze({ ...source, coefficient: weight, local, contribution: weight.mul(local) }),
        );
      }
    }
  }
  return spinTrace(field.q, coveringSign, terms);
}

/**
 * Order the two Spin rows for exchanged four-element orbits with x² ≠ ±μ (Theorem 18.2).
 * Supply one side of each orbit and its common partition. The scalar extension and
 * determinant involutions fix which row comes first. Evaluate `ordinary` on the same
 * class and lift, then call `trace(point).constituents(sum)` for the two values.
 * @throws RangeError for exceptional or overlapping orbits, an incompatible
 * return, form or scalar extension, or a field outside odd characteristic.
 * @example
 * const pair = pairedSpinCharacter(3, {
 *   dimension: 5, multiplier: new Rational(1, 2),
 *   blocks: [{ degree: 1, sign: -1, phase: new Rational(1, 8), partition: [1] }],
 * });
 * pair.ordinary.constituentDegree.evaluate(3).toBigInt(); // 20n
 */
export function pairedSpinCharacter(
  q: number | bigint,
  parameter: PairedSpinParameter,
): PairedSpinCharacter {
  return pairedRows(pairedDomain(q, parameter));
}

/** Build the public trace and lazy ordinary sum from a normalized paired spectrum. */
export function pairedRows(domain: PairedDomain): PairedSpinCharacter {
  let sum: FaithfulSpinCharacter | undefined;
  return Object.freeze({
    fieldSize: domain.field.q,
    dimension: domain.dimension,
    coveringSign: domain.coveringSign,
    get ordinary(): FaithfulSpinCharacter {
      sum ??= pairedOrdinary(domain);
      return sum;
    },
    trace(point: PairedSpinClass): PairedSpinTrace {
      return pairedTrace(domain, point, spinLift(point, domain.field.q, domain.dimension));
    },
    parabolic: (): SignedSpinProduct => pairedParabolic(domain),
  });
}
