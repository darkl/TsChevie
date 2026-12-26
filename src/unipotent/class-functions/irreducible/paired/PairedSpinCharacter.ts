import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  checkedSign,
  signedVectorClass,
  type SignedVectorClass,
} from '../signed/SignedSpinDomain.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { SignedSpinProduct } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  pairedDomain,
  pairedOrdinary,
  pairedParabolic,
  type PairedDomain,
} from './PairedDomain.js';
import {
  extensionValue,
  pairedLifts,
  semisimpleAssignments,
  transportedCycles,
} from './PairedIntersection.js';
import { sourceCoefficients, type SourceCoefficient } from './PairedLinear.js';
import { pairedTargets } from './PairedSpinGreen.js';
import type {
  PairedSpinCharacter,
  PairedSpinClass,
  PairedSpinParameter,
  PairedSpinPrimary,
  PairedSpinSource,
  PairedSpinTerm,
  PairedSpinTrace,
} from './PairedSpinTypes.js';

function* sources(
  domain: PairedDomain,
  point: PairedSpinClass,
  primaries: readonly PairedSpinPrimary[],
): Generator<SourceCoefficient, void, undefined> {
  const factors = domain.blocks.map((row, i) =>
    sourceCoefficients(
      i,
      row,
      Object.freeze(primaries.filter((f) => f.block === i)),
      (tuple) => point.cut(tuple),
      domain.maximumTerms,
    ),
  );
  const multiplier = extensionValue(domain, primaries);
  const initial = new Polynomial([multiplier.mul(domain.rankSign)]);
  const ordered = domain.blocks.flatMap((_, i) =>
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

function targetFunction(
  domain: PairedDomain,
  point: PairedSpinClass,
  vector: SignedVectorClass,
  count: () => void,
): (source: PairedSpinSource) => Polynomial {
  const targets = pairedTargets(vector, point, count);
  return (source: PairedSpinSource): Polynomial => {
    const mark = point.transport(source);
    let result = new Polynomial([checkedSign(mark.sign, 'Transported regular mark')]);
    for (const [index, target] of targets.entries()) {
      const cycles = transportedCycles(
        domain,
        vector.primary[index],
        index,
        source.primaries,
        source.cycles,
      );
      result = result.mul(target(cycles, mark));
      if (result.isZero) {
        break;
      }
    }
    return result;
  };
}

function pairedTrace(domain: PairedDomain, point: PairedSpinClass): PairedSpinTrace {
  const { field, coveringSign, dimension } = domain;
  const vector = signedVectorClass(point.primary, field.q, point.orientation, dimension);
  const lifts = pairedLifts(vector, point, coveringSign, domain.end);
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
  let remaining = domain.maximumTerms;
  function count(): void {
    if (--remaining < 0) {
      throw new RangeError('Paired induction exceeds maximumTerms');
    }
  }
  const target = targetFunction(domain, point, vector, count);
  for (const primaries of semisimpleAssignments(domain, vector.primary, count)) {
    for (const { cycles, coefficient } of sources(domain, point, primaries)) {
      for (const { opposite, sign } of lifts) {
        count();
        const source = Object.freeze({ primaries, cycles, opposite });
        const weight = coefficient.scale(sign);
        const local = target(source);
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
  const domain = pairedDomain(q, parameter);
  let sum: FaithfulSpinCharacter | undefined;
  return Object.freeze({
    fieldSize: domain.field.q,
    dimension: domain.dimension,
    coveringSign: domain.coveringSign,
    get ordinary(): FaithfulSpinCharacter {
      sum ??= pairedOrdinary(domain);
      return sum;
    },
    trace: (point: PairedSpinClass): PairedSpinTrace => pairedTrace(domain, point),
    parabolic: (): SignedSpinProduct => pairedParabolic(domain),
  });
}
