import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q, ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { triangularSpace } from '../elliptic/TriangularTargets.js';
import { quadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { dualVolumeIndex } from '../spin-central/SpinCentre.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import { staircaseCentralizer } from '../staircase/StaircaseOrder.js';
import { rotationGreen, type RotationBlock } from './RotationGreen.js';

/** One separating multiplicity of (29.2) in the actual half-spin quotient. */
export interface HalfSpinCalibration {
  /** Number of multiplicity planes at the residual staircase. */
  readonly chains: number;
  /** Orthogonal unipotent centralizer dimension D_k on one sign space. */
  readonly centralizerDimension: number;
  /** Order of K/T², including the component lifts. */
  readonly quotientOrder: bigint;
  /** Ordinary pair sum projected on the balanced character of T/T². */
  readonly rotationTrace: bigint;
  /** Sign of (29.1) relative to the all-reflection reference. */
  readonly sign: Sign;
  /** Integral trace of the reference unipotent on the selected multiplicity space. */
  readonly multiplicity: Rational;
  /** The corresponding coefficient for the other candidate. */
  readonly rejectedMultiplicity: Rational;
}

interface Sector {
  readonly field: bigint;
  readonly core: number;
  readonly omega: Sign;
  readonly eta: 0 | 1;
}

const cache = new Map<string, readonly [Polynomial, Polynomial]>();

// The cocharacters of the rotation torus are D_t plus h+ρe₁.
// For each obstruction e, coordinates are (r_i+e/2)/(q−γ)
// with sum r_i congruent to ρe modulo two. Group the free
// reciprocal pairs by r modulo four, with falling multiplicities.
function rotationSums(
  sector: Sector,
  chains: readonly number[],
  rho: number,
  formal: boolean,
): readonly [Polynomial, Polynomial] {
  const { field, core, omega, eta } = sector;
  const key = [field, core, omega, eta, formal].join(':');
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const gamma = (quadraticSigns(field).minus * omega) as Sign;
  const Q = field - BigInt(gamma);
  const partition = Array.from({ length: core }, (_, i) => core - i);
  let evaluation: bigint | undefined;
  let variable = q;
  if (!formal) {
    evaluation = field;
    variable = ONE.mul(field);
  }
  const ordinary = rotationGreen(evaluation, partition, gamma, omega);
  const table = new Map<string, Polynomial>();
  const t = chains.length;
  const balanced = chains.map((_, i) => (i < t / 2 ? 1 : -1));
  if (rho === 1) {
    balanced[0] = -1;
  }
  function sum(e: number): Polynomial {
    const blocks: RotationBlock[] = [];
    const residues: number[] = [];
    // Scale every choice by eight. The remainder is fixed on the residue branch,
    // so falling multiplicities hold even when a small field exhausts the pool.
    const available: LaurentPolynomial[] = [];
    const first = 1 - e;
    for (let r = first; r < first + 4; r++) {
      const offset = 6 - 2 * r;
      const remainder = (Q + BigInt(offset) + 8n) % 8n;
      available[r % 4] = variable.sub(gamma).add(offset).sub(remainder);
    }
    const half = Number((Q / 2n) % 4n);
    let total = new Polynomial([]);
    function visit(
      i: number,
      exponent: number,
      reversals: number,
      weight: LaurentPolynomial,
    ): void {
      if (i === t) {
        if (exponent % 2 !== 0) {
          return;
        }
        const parity = (reversals + eta) % 2;
        const tag = JSON.stringify([blocks, parity]);
        let value = table.get(tag);
        if (value === undefined) {
          value = ordinary(blocks, parity);
          table.set(tag, value);
        }
        const mark = (-1) ** (exponent / 2) * omega ** reversals;
        total = total.add(value.mul(weight).scale(mark));
        return;
      }

      function append(j: number, r: number, multiplicity: LaurentPolynomial, fixed?: Sign): void {
        const fresh = j === blocks.length;
        if (fresh) {
          const phase = (gamma * (2 * r + e) + 8) % 8;
          const item: RotationBlock = { exponent: phase, chains: [] };
          if (fixed === undefined) {
            blocks.push(item);
          } else {
            blocks.push({ ...item, fixed });
          }
          residues.push(r);
        }
        blocks[j].chains.push(chains[i]);
        visit(i + 1, exponent + balanced[i] * r, reversals, weight.mul(multiplicity));
        if (fixed === undefined) {
          const inverse = Number(Q % 4n) - e - r;
          visit(i + 1, exponent + balanced[i] * inverse, reversals + 1, weight.mul(multiplicity));
        }
        blocks[j].chains.pop();
        if (fresh) {
          residues.pop();
          blocks.pop();
        }
      }

      for (const [index, block] of blocks.entries()) {
        append(index, residues[index], ONE.mul(8), block.fixed);
      }
      if (e === 0) {
        if (!blocks.some((b) => b.fixed === 1)) {
          append(blocks.length, 0, ONE.mul(8), 1);
        }
        if (!blocks.some((b) => b.fixed === -1)) {
          append(blocks.length, half, ONE.mul(8), -1);
        }
      }
      for (let r = 0; r < 4; r++) {
        const choices = available[r];
        if (!choices.isZero) {
          available[r] = choices.sub(8);
          append(blocks.length, r, choices);
          available[r] = choices;
        }
      }
    }
    visit(0, -e * rho * balanced[0], 0, ONE);
    // The two vector lifts contribute equally against this character.
    // Keep the numerator before combining the two obstruction bits.
    return total.scale(new Rational(1, 8n ** BigInt(t)));
  }
  const result = [sum(0), sum(1)] as const;
  cache.set(key, result);
  return result;
}

/** Project the balanced trace before choosing q. On each residue branch
 * the only division in q is the order of the rotation torus. */
export function rotationPolynomial(
  core: number,
  omega: Sign,
  eta: 0 | 1,
  dualLift: Sign,
  residue: SpinFieldResidue,
) {
  const space = triangularSpace(core, 0);
  const rho = dualVolumeIndex(core * (core + 1), eta);
  const field = BigInt(residue);
  const [a, b] = rotationSums({ core, omega, eta, field }, space.partition, rho, true);
  const trace = a.add(b.scale(dualLift)).toRationalPolynomial();
  let value: RationalLaurentPolynomial;
  if (trace instanceof RationalLaurentPolynomial) {
    value = trace;
  } else {
    value = new RationalLaurentPolynomial(trace);
  }
  const divisor = q.sub(quadraticSigns(field).minus * omega).pow(space.partition.length);
  const rotationTrace = new RationalLaurentPolynomial(
    value.numerator.divExact(divisor),
    value.denominator,
  );
  return {
    core,
    omega,
    eta,
    dualLift,
    centralizerDimension: staircaseCentralizer(space),
    rotationTrace,
  };
}

/** The two candidate multiplicities differ by an odd half-integer.
 * The negative sign is integral exactly when the trace is zero modulo four. */
export function rotationSign(trace: bigint): Sign {
  if (trace % 2n !== 0n) {
    throw new Error('The balanced rotation trace must be even');
  }
  if (trace % 4n === 0n) {
    return -1;
  }
  return 1;
}

/** Test the two candidate signs by a balanced character of the all-reflection subgroup. */
export function calibrate(sector: Sector, dualLift: Sign): HalfSpinCalibration {
  const { core, field, omega, eta } = sector;
  const space = triangularSpace(core, 0);
  const shape = space.partition;
  const t = shape.length;
  const D = staircaseCentralizer(space);
  const rho = dualVolumeIndex(core * (core + 1), eta);
  const [a, b] = rotationSums(sector, shape, rho, false).map((p) => p.coefficient(0).toBigInt());
  const Q = field - BigInt(quadraticSigns(field).minus * omega);
  const rotationTrace = new Rational(a + BigInt(dualLift) * b, Q ** BigInt(t)).toBigInt();
  const positive = new Rational(rotationTrace + 2n * field ** BigInt(D), 4);
  const negative = new Rational(rotationTrace, 4);
  const sign = rotationSign(rotationTrace);
  let multiplicity = positive,
    rejectedMultiplicity = negative;
  if (sign === -1) {
    multiplicity = negative;
    rejectedMultiplicity = positive;
  }
  if (multiplicity.denominator !== 1n || rejectedMultiplicity.denominator !== 2n) {
    throw new Error('The half-spin test must separate the two multiplicity traces');
  }
  return Object.freeze({
    chains: t,
    centralizerDimension: D,
    quotientOrder: 2n ** BigInt(2 * t - 1),
    rotationTrace,
    sign,
    multiplicity,
    rejectedMultiplicity,
  });
}
