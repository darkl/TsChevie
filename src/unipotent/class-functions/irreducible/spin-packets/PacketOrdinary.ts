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
import { packetPoint, type PacketShape, type SpinFieldResidue } from './PacketShape.js';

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

/** Ordinary S+ and, at unequal D symbols, S− on the same vector frame. */
export function packetSums(
  order: PacketShape,
  point: FaithfulGSpinPoint,
  extraFactors: FaithfulGSpinCharacter['factors'] = [],
  frame: Sign = 1,
): readonly FaithfulGSpinCharacterExpression[] {
  const {
    symbol,
    domain: { dimension, maximumTerms },
    lambda,
  } = order;
  let group: RootDatum | RootDatumCoset;
  if (order.form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  } else {
    group = rootdatum('so', dimension);
  }
  const sign = -order.minus as Sign;
  const factors: FaithfulGSpinCharacter['factors'][number][] = [];
  if (lambda.length > 0) {
    factors.push({ degree: 1, sign, partition: lambda, character: 'k' });
  }
  factors.push(...extraFactors);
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

/** For m=1 the marked x=μ/2+1/4 has k=(q−ε+2)/4, in either GL or U coordinates.
 * Other terms use the unit multiplier coordinate. */
export function packetExponent(
  order: Pick<PacketShape, 'lambda' | 'minus'>,
  coordinate: number,
  exponent: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  if (order.lambda.length === 0 || coordinate !== 0) {
    return exponent;
  }
  return new RationalLaurentPolynomial(
    exponent.numerator.mul(q.add(2 + order.minus)),
    4n * exponent.denominator,
  );
}
