import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { normalizedSignedCycle } from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  elementPower,
  elementProduct,
  expressionKey,
} from '../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import { primaryQuadratic } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinPhase, SpinPowers, type SpinPacketPower } from '../spin-expressions/SpinPhases.js';
import type { SpinFieldResidue, SpinPacketOrbit } from '../spin-packets/PacketShape.js';
import type { SpinClassFibre, SpinClassProjection } from './SpinClassFibre.js';

/** A proper SO class with one marked eigenvalue for each free reciprocal orbit. */
export interface SpinFusionProjection extends Pick<SpinClassProjection, 'orientation'> {
  readonly primary: readonly (SignedSpinFixed | SpinPacketOrbit)[];
}

/** One possible identification of −α with a marked Frobenius start or its inverse.
 * Indices count only the free entries, in the order supplied. */
export interface SpinNegationTest {
  readonly target: number;
  readonly power: number;
  readonly inverse: boolean;
  /** Number of reversed hyperbolic coordinates, including Jordan multiplicities. */
  readonly reversals: number;
  readonly condition: {
    readonly kind: 'equal';
    readonly left: SymbolicElement['expression'];
    readonly right: SymbolicElement['expression'];
  };
}

/** Field size and eigenvalue phases for the marked reciprocal primaries. */
export type SpinOrbitOptions = Pick<
  DeligneLusztigExpressionSpecialization,
  'fieldSize' | 'eigenvalues'
>;

interface SpinOrbitDomain {
  readonly residue: SpinFieldResidue;
  readonly orbits: readonly SpinPacketOrbit[];
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Resolve the same return domain and quadratic signs for columns and signed row evaluations. */
export function spinOrbitValues(packet: SpinOrbitDomain, options: SpinOrbitOptions) {
  const { q, values } = validatedEigenvalues(
    packet.orbits.map((o) => o.element),
    packet.conditions,
    options,
  );
  if (q % 8n !== BigInt(packet.residue)) {
    throw new RangeError('The field size must have the selected residue modulo 8');
  }
  for (const orbit of packet.orbits) {
    const turns = eigenvaluePhase(orbit.element.expression, q, values);
    if (primaryQuadratic(orbit, turns, q) !== orbit.quadratic) {
      throw new RangeError('The eigenvalue has the wrong quadratic character on its return torus');
    }
  }
  return { q, values };
}

/** Sign of V₀x in the reduced half-determinant section over −g for
 * positive x over g, independent of a separate comparison of class origins. */
export interface SpinOppositeLift {
  /** Constant from the original negative space and the proper SO end. */
  readonly sign: Sign;
  /** Multiply the sign by these prescribed half powers in the marked logs. */
  readonly powers: readonly SpinPacketPower[];
  /** Resolve just the covering sign with all class and residue checks.
   * @throws RangeError for a specialization outside the indicated domain. */
  specialize(options: SpinOrbitOptions): Sign;
}

/** Compare y+1/2 with the reduced logarithm of −α. The discrepancy
 * is integral. Only odd multiplicities can change the lift. */
export function oppositeLift(
  domain: SpinOrbitDomain,
  negative: SignedSpinFixed | undefined,
  fibre: SpinClassFibre,
): SpinOppositeLift {
  let parity = Number(fibre.orientation === 'odd');
  if (negative !== undefined) {
    parity += primaryBlockSize(negative) / 2;
  }
  const sign = ((-1) ** parity) as Sign;
  const phases = new SpinPowers();
  const minus = symbolicConstant(-1);
  for (const orbit of domain.orbits) {
    if (primaryBlockSize(orbit) % 2 === 0) {
      continue;
    }
    for (let i = 0; i < orbit.degree; i++) {
      const start = symbolicFrobenius(orbit.element, i);
      const opposite = elementProduct([minus, start]);
      phases.add({ argument: start.expression }, ONE, 2n);
      phases.add({ argument: opposite.expression }, ONE.neg(), 2n);
      phases.add({ argument: minus.expression }, ONE, 2n);
    }
  }

  const powers = phases.finish();
  return Object.freeze({
    sign,
    powers,
    specialize(options: SpinOrbitOptions): Sign {
      const { q, values } = spinOrbitValues(domain, options);
      const phase = spinPhase(powers, q, values, []);
      if (phase.equals(-1)) {
        return -sign as Sign;
      }
      if (!phase.equals(1)) {
        throw new Error('The two half determinants must differ by a covering sign');
      }
      return sign;
    },
  });
}

const one = symbolicConstant(1);

/** Snapshot a marked primary after checking the field and the return norm. */
export function fusionOrbit(block: SpinPacketOrbit, partition: readonly number[]): SpinPacketOrbit {
  const { degree, sign, quadratic } = block;
  if (block.element === undefined) {
    throw new RangeError('Supply a symbolic eigenvalue on each free primary for class fusion');
  }
  const { element } = normalizedSignedCycle({ length: degree, sign, element: block.element }, one);
  return Object.freeze({ degree, sign, partition, element, quadratic });
}

function oppositeSign(block: SpinPacketOrbit, minus: Sign): Sign {
  // (−1)^((q^d−s)/2) = s κ(−1)^d.
  return (block.quadratic * block.sign * minus ** block.degree) as Sign;
}

/** Carry the marked side of each reciprocal pair with the eigenvalue.
 * The unipotent part and the primitive forms are unchanged. */
export function oppositeProjection(point: SpinFusionProjection, minus: Sign): SpinFusionProjection {
  const primary = point.primary.map((block) => {
    if ('eigenvalue' in block) {
      return Object.freeze({ ...block, eigenvalue: -block.eigenvalue as Sign });
    }
    const element = elementProduct([symbolicConstant(-1), block.element]);
    return Object.freeze({ ...block, element, quadratic: oppositeSign(block, minus) });
  });
  return Object.freeze({ ...point, primary: Object.freeze(primary) });
}

function same(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

function matchingFixed(fixed: ReadonlyMap<Sign, SignedSpinFixed>): boolean {
  const plus = fixed.get(1);
  const minus = fixed.get(-1);
  if (!plus || !minus) {
    return fixed.size === 0;
  }
  return same(plus.partition, minus.partition) && same(plus.signs, minus.signs);
}

// On one reciprocal orbit, applying negation twice forces 2a=0 modulo d.
// At a=0 the eigenvalue has order four. A nonzero half-period requires
// linear return. The equation x^(q^a∓1)=−1 then fixes its quadratic sign.
function selfMatch(
  block: SpinPacketOrbit,
  power: number,
  inverse: boolean,
  residue: SpinFieldResidue,
): boolean {
  const { degree, sign, quadratic } = block;
  if (power === 0) {
    return (
      degree === 1 &&
      inverse &&
      (residue - sign) % 4 === 0 &&
      (-1) ** ((residue - sign) / 4) === quadratic
    );
  }
  if (2 * power !== degree || sign !== 1) {
    return false;
  }
  const minus = (-1) ** ((residue - 1) / 2);
  const expected = minus ** power;
  if (inverse) {
    return expected === quadratic;
  }
  return -expected === quadratic;
}

function orbitMatches(
  orbits: readonly SpinPacketOrbit[],
  source: SpinPacketOrbit,
  minus: Sign,
  residue: SpinFieldResidue,
): readonly SpinNegationTest[] {
  const { degree, sign, partition } = source;
  const left = elementProduct([symbolicConstant(-1), source.element]).expression;
  const choices: SpinNegationTest[] = [];
  for (const [target, block] of orbits.entries()) {
    if (
      block.degree !== degree ||
      block.sign !== sign ||
      block.quadratic !== oppositeSign(source, minus) ||
      !same(block.partition, partition)
    ) {
      continue;
    }
    for (let power = 0; power < degree; power++) {
      const start = symbolicFrobenius(block.element, power);
      for (const inverse of [false, true]) {
        if (source === block && !selfMatch(block, power, inverse, residue)) {
          continue;
        }
        let right = start.expression;
        if (inverse) {
          right = elementPower(start, -1).expression;
        }
        // A unitary orbit reverses each of the last 'power' coordinates
        // on wrapping past the last displayed Frobenius conjugate.
        let reversed = 0;
        if (sign === -1) {
          reversed = power;
        }
        if (inverse) {
          reversed = degree - reversed;
        }
        const reversals = primaryBlockSize(source) * reversed;
        const condition = Object.freeze({ kind: 'equal' as const, left, right });
        const test = Object.freeze({ target, power, inverse, reversals, condition });
        if (expressionKey(left) === expressionKey(right)) {
          return Object.freeze([test]);
        }
        choices.push(test);
      }
    }
  }
  return Object.freeze(choices);
}

/** Tests are mutually exclusive within each row on the primitive domain.
 * A complete matching is automatically an involution, so no enumeration
 * of permutations of repeated primary types is necessary. */
export function negationTests(
  orbits: readonly SpinPacketOrbit[],
  minus: Sign,
  residue: SpinFieldResidue,
): readonly (readonly SpinNegationTest[])[] {
  return Object.freeze(orbits.map((o) => orbitMatches(orbits, o, minus, residue)));
}

/** Alternatives for proper conjugacy under central negation. */
export interface SpinNegationCase {
  /** Whether a volume exists and whether it preserves the proper vector class. */
  readonly kind: 'no-volume' | 'distinct' | 'fixed';
  /** For a fixed class one test in each row must hold, with total reversals
   * modulo four in this list. The distinct branch covers the remaining points. */
  readonly reversalResidues: readonly number[];
}

function alternative(kind: SpinNegationCase['kind'], residues: number[] = []): SpinNegationCase {
  return Object.freeze({ kind, reversalResidues: Object.freeze(residues) });
}

// A negation orbit is a singleton or an exchanged pair. Both arrows
// of a pair invert equally many coordinates. Thus a pair can add 0 or
// 2 modulo four, and two copies of an even-degree singleton add 0.
// There is at most one reciprocal pair of order four in the whole class.
function matchingResidues(
  orbits: readonly SpinPacketOrbit[],
  matches: readonly (readonly SpinNegationTest[])[],
) {
  const remaining = new Set(matches.keys());
  let total = 0;
  let orderFour = false;
  for (const i of remaining) {
    const known = matches[i].find(
      ({ condition: { left, right } }) => expressionKey(left) === expressionKey(right),
    );
    if (known) {
      remaining.delete(i);
      remaining.delete(known.target);
      total += known.reversals;
      if (i !== known.target) {
        total += known.reversals;
      } else if (orbits[i].degree === 1) {
        orderFour = true;
      }
    }
  }

  const forced = remaining.size === 0;
  const residues = new Set<number>();
  let variable = false;
  const available = (t: SpinNegationTest) => remaining.has(t.target);
  for (const i of remaining) {
    const choices = matches[i].filter(available);
    if (choices.length === 0) {
      return { forced, residues };
    }

    const j = choices[0].target;
    const group = new Set(choices.map((t) => t.target));
    if (orbits[i].quadratic !== orbits[j].quadratic) {
      // Negation exchanges two entire sets of equal primary type.
      const partners = new Set(matches[j].filter(available).map((t) => t.target));
      if (group.size !== partners.size) {
        return { forced, residues };
      }
      for (const k of partners) {
        group.add(k);
      }
    } else {
      group.add(i);
      if (group.size % 2 !== 0) {
        const single = choices.find((t) => t.target === i);
        if (!single || (orbits[i].degree === 1 && orderFour)) {
          return { forced, residues };
        }
        orderFour ||= orbits[i].degree === 1;
        total += single.reversals;
      }
    }
    variable ||= choices.some((t) => t.target !== i && t.reversals % 2 === 1);
    for (const k of group) {
      remaining.delete(k);
    }
  }

  residues.add(total % 4);
  if (variable) {
    residues.add((total + 2) % 4);
  }
  return { forced, residues };
}

/** A fixed branch means one equality per row, with the indicated total
 * modulo four. A missing equality or an improper match uses the fallback.
 * Guards are predicates on the domain, not assertions of nonemptiness. */
export function negationCases(
  fibre: SpinClassFibre,
  fixed: ReadonlyMap<Sign, SignedSpinFixed>,
  orbits: readonly SpinPacketOrbit[],
  matches: readonly (readonly SpinNegationTest[])[],
  volumes: boolean,
): readonly SpinNegationCase[] {
  if (!volumes) {
    return [alternative('no-volume')];
  }
  const distinct = alternative('distinct');
  if (!matchingFixed(fixed)) {
    return [distinct];
  }

  const { forced, residues } = matchingResidues(orbits, matches);
  const cases: SpinNegationCase[] = [];
  if (fibre.orientation === 'unique') {
    if (residues.size > 0) {
      cases.push(alternative('fixed', [...residues].sort()));
    }
  } else if (fibre.dimension % 4 === 0) {
    // Without an odd fixed chain a proper matching needs even R.
    // The induced involution on the n coordinate pairs has fixed points
    // only at order four, all reversed, so R has parity n.
    for (const r of [0, 2]) {
      if (residues.has(r)) {
        cases.push(alternative('fixed', [r]));
      }
    }
  }
  if (!forced || cases.length === 0) {
    cases.push(distinct);
  }
  return cases;
}

/** Evaluate just the matching guards on a previously validated field and phase assignment. */
export function reversalResidue(
  matches: readonly (readonly SpinNegationTest[])[],
  q: bigint,
  values: ReadonlyMap<string, Rational>,
): number | undefined {
  let total = 0;
  for (const choices of matches) {
    const match = choices.find(({ condition: { left, right } }) =>
      eigenvaluePhase(left, q, values).equals(eigenvaluePhase(right, q, values)),
    );
    if (!match) {
      return undefined;
    }
    total += match.reversals;
  }
  return total % 4;
}
