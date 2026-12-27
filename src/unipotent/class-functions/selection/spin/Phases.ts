import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { SpinPowers, type SpinPacketPower } from '../../irreducible/spin-expressions/SpinPhases.js';
import type { FaithfulGSpinTerm } from '../../irreducible/spin-expressions/FaithfulGSpinTerms.js';
import type { SpinReturnSign } from '../../irreducible/spin/SpinReturnSigns.js';
import type { SpinCharacterWeight } from '../../irreducible/spin-catalog/rows/Selector.js';
import type { SpinCharacterFamily } from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import type { SpinClassFamily } from '../../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import type { HalfSpinNonliftingFormula } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import {
  packetPhase,
  type FaithfulSpinPacketTerm,
} from '../../irreducible/spin-packets/PacketTerms.js';
import type { SpinPrimitiveComparison } from '../../irreducible/spin-exchange/PrimitiveComparisons.js';
import type { SpinPairAttachment } from '../../irreducible/spin-packets/PacketOrdinary.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryTerm, OrdinaryPage, OrdinaryPageRequest, OrdinaryValue } from '../Types.js';
import type {
  SpinFrameCondition,
  OrdinaryReturnSign,
  OrdinarySpinPrimitive,
  OrdinarySpinAttachment,
} from './Types.js';
type Scalar = Extract<HalfSpinNonliftingFormula, { kind: 'vector' }>['scalar'];
function signRule(rule: SpinReturnSign): OrdinaryReturnSign {
  const { height, form, modulus, leading, lower } = rule;
  return {
    height,
    ...(form !== undefined && { form }),
    modulus: String(modulus),
    leading: polynomial(leading),
    lower: lower.map(({ coefficient, sourceSign }) => ({
      coefficient: polynomial(coefficient),
      ...(sourceSign !== undefined && { sourceSign: signRule(sourceSign) }),
    })),
  };
}

function attach(rule: SpinPairAttachment): OrdinarySpinAttachment {
  return {
    modulus: String(rule.modulus),
    transport: rule.transport,
    reference: rule.reference.map((values) =>
      values.map(({ coefficient, sourceSign }) => ({
        coefficient: polynomial(coefficient),
        ...(sourceSign !== undefined && { sourceSign: signRule(sourceSign) }),
      })),
    ),
  };
}

function primitive(
  rule: SpinPrimitiveComparison,
  tests: readonly SpinPrimitiveComparison[],
): OrdinarySpinPrimitive {
  const { index, core, seedSign } = rule;
  if (rule.kind === 'graph') {
    return {
      kind: 'graph',
      index,
      core,
      seedSign,
      mixed: polynomial(rule.mixed),
      unipotent: polynomial(rule.unipotent),
      evenUnipotent: polynomial(rule.evenUnipotent),
    };
  }
  return {
    kind: 'chain',
    index,
    core,
    seedSign,
    entries: rule.entries.map(({ request, column, ordinary, leading, lower }) => ({
      lengths: request.lengths,
      eigenvalues: request.eigenvalues,
      column,
      ordinary: polynomial(ordinary),
      leading: polynomial(leading),
      lower: lower.map(({ coefficient, comparison }) => ({
        coefficient: polynomial(coefficient),
        ...(comparison !== undefined && { comparison: tests.indexOf(comparison) }),
      })),
    })),
  };
}
// Apply the ordinary affine weights to the compressed digits. The final
// coordinate is one for both the faithful multiplier and fixed SO powers.
function powers(weights: readonly SpinCharacterWeight[], term: FaithfulGSpinTerm, scalar?: Scalar) {
  const out = new SpinPowers();
  for (const { argument, coordinate, exponent } of term.theta.powers) {
    const { numerator, denominator } = exponent;
    if (scalar !== undefined && coordinate === weights.length) {
      const offset = scalar.offset;
      out.add({ argument }, offset.numerator.neg(), 2n * offset.denominator);
      for (const [i, w] of weights.entries()) {
        const n = BigInt(-scalar.weights[i]);
        if (w.coordinate !== undefined) {
          out.add({ argument, coordinate: w.coordinate }, w.slope.mul(n), 2n);
        }
        out.add({ argument }, w.offset.numerator.mul(n), w.offset.denominator * 2n);
      }
      continue;
    }
    const weight = weights[coordinate];
    if (weight === undefined) {
      out.add({ argument }, numerator, denominator);
      continue;
    }
    if (weight.coordinate !== undefined) {
      out.add(
        { argument, coordinate: weight.coordinate },
        numerator.mul(weight.slope),
        denominator,
      );
    }
    out.add(
      { argument },
      numerator.mul(weight.offset.numerator),
      denominator * weight.offset.denominator,
    );
  }
  return out.finish();
}

function power(p: SpinPacketPower) {
  const { argument, coordinate, exponent } = p;
  return {
    argument,
    ...(coordinate !== undefined && { coordinate }),
    exponent: polynomial(exponent),
  };
}

/** Substitute the ordinary affine weights, including the dependent
 * scalar-trivial multiplier on a nonlifting vector formula. */
export function affine(
  family: SpinCharacterFamily,
  terms: readonly FaithfulGSpinTerm[],
  scalar?: Scalar,
  sign: number = 1,
): FaithfulSpinPacketTerm[] {
  const { source } = family;
  if (source.kind === 'paired') {
    throw new Error('Expected ordinary affine weights');
  }
  return terms.map((term) => ({
    coefficient: CyclotomicHalfPolynomial.of(term.coefficient).scale(sign),
    theta: { ...term.theta, powers: powers(source.weights, term, scalar) },
  }));
}

/** Translate the opposite projection once on the entire signed term.
 * The primitive test belongs to the reference row before translation. */
export function encodeTerms(
  family: SpinCharacterFamily,
  column?: SpinClassFamily,
  comparisons: readonly SpinPrimitiveComparison[] = [],
) {
  const tests = comparisons.map((test) => primitive(test, comparisons));
  return (term: FaithfulSpinPacketTerm): OrdinaryTerm => {
    const { theta } = term;
    let { coefficient } = term;
    const phase = [...theta.powers];
    if (family.coveringSign === -1 && column?.marks.side === 1) {
      const opposite = column.fusion.oppositeLift;
      if (opposite === undefined) {
        throw new Error('Missing lift of the opposite projection');
      }
      coefficient = coefficient.scale(opposite.sign);
      phase.push(...opposite.powers);
    }
    const collected = packetPhase(family.residue, { kind: 'theta', powers: phase }, coefficient);
    const { primitiveSign, attachment, absoluteGauss, sourceSign } = theta;
    let index = -1;
    if (primitiveSign !== undefined) {
      index = comparisons.findIndex(
        (t) =>
          t.kind === primitiveSign.kind &&
          t.index === primitiveSign.index &&
          t.core === primitiveSign.core &&
          t.seedSign === primitiveSign.seedSign,
      );
      if (index === -1) {
        throw new Error('Missing primitive sign test');
      }
    }
    return {
      coefficient: polynomial(collected.coefficient),
      phase: {
        kind: 'spin',
        powers: collected.theta.powers.map(power),
        ...(sourceSign !== undefined && { sourceSign: signRule(sourceSign) }),
        ...(attachment !== undefined && { attachment: attach(attachment) }),
        ...(absoluteGauss === true && { absoluteGauss }),
        ...(index !== -1 && { primitive: { tests, index } }),
      },
    };
  };
}

interface Branch {
  readonly condition: SpinFrameCondition;
  terms(page: OrdinaryPageRequest): OrdinaryPage<OrdinaryTerm>;
}

/** Pair the eligible dual end with the actual class orientation. */
export function branches(alternatives: readonly Branch[]) {
  return (page: OrdinaryPageRequest): OrdinaryValue => {
    if (alternatives.length === 1) {
      return { kind: 'generic', terms: alternatives[0].terms(page) };
    }
    return {
      kind: 'cases',
      branches: alternatives.map(({ condition, terms }) => ({ condition, terms: terms(page) })),
    };
  };
}
