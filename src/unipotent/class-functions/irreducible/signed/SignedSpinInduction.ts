import {
  CyclotomicHalfPolynomial,
  type CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  checkedSign,
  signedDomain,
  signedOrientation,
  supported,
  type SignedDomain,
} from './SignedSpinDomain.js';
import { compressedFactor, linearFlags, type LinearFlagTerm } from './SignedLinearFactor.js';
import { signedQuotients } from './SignedQuotients.js';
import type {
  SignedSpinClass,
  SignedSpinColumn,
  SignedSpinCompletion,
  SignedSpinFrame,
  SignedSpinPrimary,
  SignedSpinProduct,
  SignedSpinTerm,
  SignedSpinTrace,
} from './SignedSpinTypes.js';

const one = new CyclotomicHalfPolynomial([1]);

interface FramedFlag {
  readonly frame: SignedSpinFrame;
  readonly multiplicity: CyclotomicHalfPolynomial;
}

function* flags(
  domain: SignedDomain,
  term: LinearFlagTerm,
  blocks: readonly (SignedSpinPrimary | undefined)[],
  columns: readonly SignedSpinColumn[] = [],
  multiplicity: CyclotomicHalfPolynomial = one,
): Generator<FramedFlag, void, undefined> {
  if (columns.length === term.steps.length) {
    const residual = Object.freeze(blocks.filter((b): b is SignedSpinPrimary => b !== undefined));
    const frame = Object.freeze({
      orientation: domain.orientation,
      columns: Object.freeze(columns),
      residual,
      scalar: term.scalar,
    });
    yield { frame, multiplicity };
    return;
  }
  const step = term.steps[columns.length],
    block = blocks[step.primary];
  if (block === undefined) {
    return;
  }
  for (const { column, weight } of signedQuotients(domain, step, block)) {
    const next = [...blocks];
    next[step.primary] = column.quotient;
    if (supported(next, domain.coveringSign)) {
      yield* flags(domain, term, next, [...columns, column], multiplicity.mul(weight));
    }
  }
}

function transport(
  domain: SignedDomain,
  product: SignedSpinProduct,
  point: SignedSpinClass,
  frame: SignedSpinFrame,
  completion: SignedSpinCompletion,
): CyclotomicHalfPolynomial | undefined {
  if (product.residualDimension === 0) {
    if (checkedSign(completion.family, 'Maximal family') !== product.maximalFamily) {
      return undefined;
    }
  } else if (completion.family !== undefined) {
    throw new RangeError('Only a maximal space with W = 0 has a family mark');
  }
  // The flags use adjacent (Lw,w) pairs, so the frame sign occurs just here.
  let sign = point.spinor * checkedSign(completion.spinor, 'Frame spinor mark');
  if (product.residualDimension >= 3) {
    sign *= checkedSign(completion.residualSpinor, 'Residual spinor mark');
  } else if (completion.residualSpinor !== undefined) {
    throw new RangeError('There is no residual spinor mark in dimensions zero and one');
  }
  let scalar = CyclotomicNumber.of(1);
  if (product.group === 'GSpin') {
    const lift = checkedSign(completion.residualLift, 'Residual spin lift');
    if (domain.coveringSign === -1) {
      sign *= lift * checkedSign(point.lift, 'Input spin lift');
    }
    const phase = moduloOne(frame.scalar.mul(domain.scalarExponent));
    scalar = CyclotomicNumber.rootOfUnity(
      safeNumber(phase.denominator),
      safeNumber(phase.numerator),
    );
  } else if (completion.residualLift !== undefined) {
    throw new RangeError('A vector-group product has no residual covering lift');
  }
  const orientation = signedOrientation(frame.residual, completion.residualOrientation);
  let value = one;
  if (product.residual !== undefined) {
    let evaluate = product.residual;
    if (typeof evaluate !== 'function') {
      evaluate = evaluate.residual;
    }
    value = CyclotomicHalfPolynomial.of(evaluate(frame.residual, orientation));
  }
  return value.scale(scalar.mul(sign));
}

/** Common Clifford reconstruction and signed column pairing in a fixed central sector. */
export function spinTrace<T>(
  fieldSize: bigint,
  coveringSign: 1 | -1,
  terms: readonly (T & { readonly contribution: CyclotomicHalfPolynomial })[],
) {
  const difference = terms.reduce(
    (sum, t) => sum.add(t.contribution),
    new CyclotomicHalfPolynomial([]),
  );
  function constituents(
    ordinary: CyclotomicHalfInput,
  ): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial] {
    const half = new Rational(1, 2);
    const average = CyclotomicHalfPolynomial.of(ordinary).scale(half);
    return Object.freeze([
      average.add(difference.scale(half)),
      average.add(difference.scale(half.neg())),
    ]);
  }
  function column(
    anchor: Pick<SignedSpinTrace, 'fieldSize' | 'coveringSign' | 'difference'>,
  ): CyclotomicHalfPolynomial {
    if (fieldSize !== anchor.fieldSize || coveringSign !== anchor.coveringSign) {
      throw new RangeError('Choose an anchor in the same field and covering sector');
    }
    const other = anchor.difference;
    return difference.mul(
      new CyclotomicHalfPolynomial(
        other.coefficients.map((c) => c.conjugate()),
        other.valuation,
      ),
    );
  }
  return Object.freeze({
    fieldSize,
    coveringSign,
    terms: Object.freeze(terms),
    difference,
    constituents,
    column,
  });
}

/**
 * Evaluate the ordered difference for an irreducible rational parabolic product
 * SO → Ω or standard GSpin → Spin by Theorem 16.2 and Proposition 16.5.
 * The field fixes Frobenius, Gauss and scalar phases. Green and flag coefficients
 * remain polynomials in sqrt(q). Supply the actual class and completion marks
 * and the ordered residual self-twist trace, with the tensor involution order.
 * @throws RangeError for invalid field, labels, involution data or missing irreducibility certificate.
 */
export function signedSpinInduction(
  q: number | bigint,
  product: SignedSpinProduct,
  point: SignedSpinClass,
): SignedSpinTrace {
  const domain = signedDomain(q, product, point);
  const factor = compressedFactor(domain, product);
  const terms: SignedSpinTerm[] = [];
  if (supported(domain.primary, domain.coveringSign)) {
    for (const term of linearFlags(domain, factor)) {
      for (const { frame, multiplicity } of flags(domain, term, domain.primary)) {
        const completion = Object.freeze({ ...point.complete(frame) });
        const transported = transport(domain, product, point, frame, completion);
        if (transported === undefined) {
          continue;
        }
        const linear = term.linear;
        const contribution = linear.mul(multiplicity).mul(transported);
        terms.push(
          Object.freeze({ frame, completion, linear, multiplicity, transported, contribution }),
        );
      }
    }
  }
  return spinTrace(domain.field.q, domain.coveringSign, terms);
}
