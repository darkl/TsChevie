import { Rational } from '../../../../algebra/Rational.js';
import { ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { doubledCycles } from '../spin/SpinReturnTori.js';
import { quadraticSources } from './QuadraticSources.js';

/** Shifted odd SO Green value with the sign of transport on the largest residual chain. */
export function positiveGreen(
  block: OrthogonalBlockChoice,
  height: number,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  if (height > 0 && block.identity) {
    return ZERO;
  }
  const result = traceBlock(block, 1, 2 * height + 1).greenValue(cycles);
  if ('direct' in result) {
    throw new Error('An odd positive space has a single Green value');
  }
  if (height % 2 === 1) {
    return result.mul(cycles.reduce((s, c) => s * c.sign, 1));
  }
  return result;
}

function flatClass(height: number): OrthogonalBlockChoice {
  // Section 22.6 uses ε₀ = ε₂ = −1. Omit the largest sign. On
  // three singletons the B provider uses the two D₈ quotient
  // generators instead, sending (1,0) to the point (0,1).
  const rank = 2 * height * (height + 1);
  const shape = Array.from({ length: 2 * height + 1 }, (_, i) => 4 * height + 1 - 2 * i);
  let component = 1;
  if (height > 1) {
    component = 2 ** (2 * height - 1) + 2 ** (2 * height - 3);
  }
  const block = orthogonalBlockChoices(rank).find(
    (c) => c.orbit.partition.join(',') === shape.join(',') && c.orbit.columns[0][1] === component,
  );
  if (block === undefined) {
    throw new Error('Missing marked odd staircase for the source sign');
  }
  return block;
}

/** Determine the successive source signs from the integral congruence of Theorem 22.6. */
export function sourceSigns(q: bigint, maximumTerms: number): (height: number) => Sign {
  const cache: Sign[] = [1];
  function sign(height: number): Sign {
    if (cache[height] !== undefined) {
      return cache[height];
    }
    const even = Array.from({ length: height + 1 }, (_, i) => 2 * i);
    const special = new ClassicalSymbol([even, even.slice(1).map((x) => x - 1)]);
    const flat = flatClass(height);
    const sources = quadraticSources(special, maximumTerms);
    let lower = new Rational(0);
    for (const source of sources) {
      const k = source.height;
      if (k < height) {
        const term = positiveGreen(flat, k, doubledCycles(source)).evaluate(q);
        lower = lower.add(term.mul(source.coefficient).mul(sign(k)));
      }
    }
    // Specialization only fixes this discrete sign. Clear all
    // denominators in Q before taking the 2-adic residue.
    const a = lower.mul(2n ** BigInt(height)).toBigInt();
    const d = BigInt(2 * height + 1);
    const leading = q ** ((d ** 3n - d) / 6n);
    const modulus = 2n ** BigInt(height + 1);
    for (const candidate of [1, -1] as const) {
      if ((a + BigInt(candidate) * leading) % modulus === 0n) {
        cache[height] = candidate;
        return candidate;
      }
    }
    throw new Error('The ordinary source failed its integral sign congruence');
  }
  return sign;
}
