import { q } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import {
  attachmentReference,
  attachmentSign,
  attachmentTransport,
  initialReturn,
} from '../ordinary-return/ReturnAssignment.js';
import { returnShape, type ReturnShape } from '../orthogonal-return/OrthogonalReturnOrder.js';
import type { OrthogonalValueParameter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { returnSignAt, type SpinReturnSign } from '../spin/SpinReturnSigns.js';
import {
  faithfulGSpinCharacterExpression,
  type FaithfulGSpinCharacterExpression,
  type FaithfulGSpinPoint,
  type FaithfulGSpinCharacter,
} from '../spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulGSpinTerm } from '../spin-expressions/FaithfulGSpinTerms.js';
import { packetDifferences } from './PacketDifferences.js';
import {
  packetPoint,
  type PacketShape,
  type SpinFieldResidue,
  type VectorOrder,
} from './PacketShape.js';

type ReferenceRow = readonly {
  readonly coefficient: ValuePolynomial;
  readonly sourceSign?: SpinReturnSign;
}[];

/** Theorem 33.5 in largest-single order. Evaluate each reference sum
 * modulo the indicated power of two. If the first residue is half the
 * modulus use transport, and if it is zero use −transport. The other
 * sum must have the complementary residue. */
export interface SpinPairAttachment {
  readonly modulus: bigint;
  readonly transport: Sign;
  readonly reference: readonly [ReferenceRow, ReferenceRow];
}

/** Every cut and transport uses the original primary indices. Reject implicit orbit mergers. */
export function checkPacketOrbits(
  point: FaithfulGSpinPoint,
  normalized: OrthogonalValueParameter,
): void {
  if (
    normalized.stratum === 'semisimple-cycles' &&
    normalized.cycles.length !== point.vector.cycles.length
  ) {
    throw new RangeError('Combine repeated reciprocal eigenvalue orbits into a single primary');
  }
}

/** Choose the vector group in the Witt form of this packet. */
export function packetGroup({
  domain,
  form,
}: PacketShape | VectorOrder): RootDatum | RootDatumCoset {
  if (form === 'nonsplit') {
    return rootdatum('so-', domain.dimension);
  }
  return rootdatum('so', domain.dimension);
}

/** Insert the self-opposite factor first. Its return sign is ω κ(−1),
 * where ω is the action of the covering kernel. */
export function packetFactors(
  order: PacketShape | VectorOrder,
  free: FaithfulGSpinCharacter['factors'] = [],
): FaithfulGSpinCharacter['factors'] {
  if (order.lambda.length === 0) {
    return free;
  }
  const sign = (order.domain.coveringSign * order.minus) as Sign;
  return [{ degree: 1, sign, partition: order.lambda, character: 'x' }, ...free];
}

/** Ordinary S+ and, at unequal D symbols, S− on the same vector frame. */
export function packetSums(
  order: PacketShape,
  point: FaithfulGSpinPoint,
  factors: FaithfulGSpinCharacter['factors'] = packetFactors(order),
  frame: Sign = 1,
): readonly FaithfulGSpinCharacterExpression[] {
  const {
    symbol,
    domain: { maximumTerms },
  } = order;
  const group = packetGroup(order);
  function sum(extra: Pick<FaithfulGSpinCharacter, 'orientation' | 'constituent'>) {
    const row = faithfulGSpinCharacterExpression(
      group,
      { symbol: symbol.rows, factors, multiplierCharacter: 'm', ...extra },
      point,
      maximumTerms,
    );
    checkPacketOrbits(point, row.parameter.vector);
    return row;
  }
  if (order.odd) {
    return [sum({})];
  }
  const orientation = (order.orientation * frame) as Sign;
  if (order.equal) {
    return [sum({ orientation })];
  }
  return [sum({ orientation, constituent: '+' }), sum({ orientation, constituent: '-' })];
}

// The comparison uses u alone. The torus arguments there are all one.
function unipotent(terms: readonly FaithfulGSpinTerm[]): ReferenceRow {
  return Object.freeze(
    terms.map(({ coefficient, theta }) => {
      if (theta.powers.length !== 0) {
        throw new Error('A unipotent attachment reference has trivial torus phases');
      }
      if (theta.sourceSign === undefined) {
        return Object.freeze({ coefficient });
      }
      return Object.freeze({ coefficient, sourceSign: theta.sourceSign });
    }),
  );
}

/** Resolve the two primary congruences after summing the rational coefficients. */
export function attachmentAt(
  rule: SpinPairAttachment,
  field: bigint,
  sign: ReturnType<typeof returnSignAt>,
): Sign {
  const residues = rule.reference.map((row) => {
    const coefficient = polynomialCombination(row.map((t) => [t.coefficient, sign(t.sourceSign)]));
    return coefficient.evaluate(field).toBigInt() % rule.modulus;
  });
  return attachmentSign(rule.transport, rule.modulus, residues);
}

// If M times the common denominator divides eight, reducing q modulo
// eight determines the sums modulo M. Larger tests stay in the formula.
function fixedResidue(rule: SpinPairAttachment): boolean {
  for (const row of rule.reference) {
    for (const { coefficient, sourceSign } of row) {
      if (sourceSign !== undefined || coefficient.valuation < 0) {
        return false;
      }
      let denominator = 1n;
      if (coefficient instanceof RationalLaurentPolynomial) {
        denominator = coefficient.denominator;
      }
      if (8n % (rule.modulus * denominator) !== 0n) {
        return false;
      }
    }
  }
  return true;
}

/** Construct the sign attaching S± to Δ,HΔ without choosing a prime power. */
export function packetAttachment(
  order: ReturnShape,
  residue: SpinFieldResidue,
): Sign | SpinPairAttachment {
  const base = initialReturn(order, (label) => returnShape(BigInt(residue), label));
  const { primary, u, modulus } = attachmentReference(base);
  const marks = { spinor: 1, lift: 1 } as const;
  let transport = attachmentTransport(order);
  if (base.firstIndex === 0) {
    const point = { ...marks, primary };
    const { vector } = packetPoint(base, point);
    if (packetDifferences(base, point, vector)[0].isZero) {
      transport = -transport as Sign;
    }
  }
  const { ordinary } = packetPoint(base, { ...marks, primary: [u] });
  const [plus, minus] = packetSums(base, ordinary);
  const reference = Object.freeze([unipotent(plus.terms), unipotent(minus.terms)] as const);
  const rule = Object.freeze({ reference, modulus, transport });
  if (fixedResidue(rule)) {
    return attachmentAt(rule, BigInt(residue), () => 1);
  }
  return rule;
}

/** On x=μ/2+1/4 the ordinary residue is (q−ε+2m)/4 with
 * ε=ωκ(−1), 2m=1−ω. This covers both covering signs and both returns. */
export function oppositeExponent(cover: Sign, sign: Sign): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(q.sub(sign).add(1 - cover), 4);
}

/** Substitute the self-opposite coordinate into its ordinary torus power. */
export function packetExponent(
  order: PacketShape | VectorOrder,
  coordinate: number,
  exponent: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  if (order.lambda.length === 0 || coordinate !== 0) {
    return exponent;
  }
  const omega = order.domain.coveringSign;
  const x = oppositeExponent(omega, (omega * order.minus) as Sign);
  return new RationalLaurentPolynomial(
    exponent.numerator.mul(x.numerator),
    x.denominator * exponent.denominator,
  );
}
