import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { SpecialUnitaryParameter } from '../../catalogs/SpecialUnitaryDomain.js';
import type { UnitaryJordanParameter } from '../../catalogs/UnitaryClassCatalog.js';
import { specialUnitaryClassDomain, unitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { linearClassEntries, unitaryReturnSign } from '../../GeneralLinearClasses.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import {
  elementNorm,
  elementPower,
  elementRecord,
  expressionPower,
  expressionProduct,
  frobeniusExpression,
} from '../SymbolicElementArithmetic.js';
import { determinantOneConditions, orbitConditions } from '../PrimarySpectrum.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import { linearMatchingBlock } from './LinearBlocks.js';
import { unitaryTorusCycles } from './SignedCycleMatching.js';
import { signedBlockMatches } from './SignedBlockMatching.js';
import { cycleExpressionData, normalizedSignedCycle } from './SignedCycleData.js';

// Each step on the defining spectrum is tau(x) = x^(-q). The reciprocal
// is a separate primary unless it already lies in this particular orbit.
function unitaryPhases(element: SymbolicElement, degree: number): readonly SymbolicElement[] {
  return Object.freeze(
    Array.from({ length: degree }, (_, i) => {
      const conjugate = symbolicFrobenius(element, i);
      if (i % 2 !== 0) {
        return elementPower(conjugate, -1);
      }
      return conjugate;
    }),
  );
}

/**
 * Product of the d distinct eigenvalues, before Jordan multiplicity.
 * For odd d the even powers of tau visit every phase. For even d
 * they visit half the orbit and the odd powers contribute the inverse
 * q-th power of that half's norm. Both norms target the quadratic field.
 */
function orbitDeterminant(element: SymbolicElement, degree: number): EigenvalueExpression {
  let norm = element.expression;
  if (element.field.degree > 2) {
    norm = elementNorm(element, 2);
  }
  if (degree % 2 !== 0) {
    return norm;
  }
  return expressionProduct([
    norm,
    expressionPower(frobeniusExpression(norm, 1, element.constraints), -1),
  ]);
}

function unitarySpectrum(primary: UnitaryJordanParameter['primary']) {
  const orbits = primary.map((block) => unitaryPhases(block.element, block.degree));
  const conditions = orbitConditions(orbits);
  const determinant = expressionProduct(
    primary.map((block) =>
      expressionPower(orbitDeterminant(block.element, block.degree), primaryBlockSize(block)),
    ),
  );
  const parameter: UnitaryJordanParameter = Object.freeze({ kind: 'unitary', primary });
  return { orbits, conditions, determinant, parameter };
}

/** Recompute the determinant equation from the same marks used to construct theta arguments. */
export function specialUnitarySpectrum(primary: UnitaryJordanParameter['primary']) {
  const { orbits, conditions, determinant } = unitarySpectrum(primary);
  const parameter: SpecialUnitaryParameter = Object.freeze({
    kind: 'special-unitary',
    primary,
    determinant,
    conditions: determinantOneConditions(conditions, determinant),
  });
  return { orbits, parameter, conditions: parameter.conditions, determinant };
}

type UnitaryParameter = UnitaryJordanParameter | SpecialUnitaryParameter;
type MarkedSpectrum<P extends UnitaryParameter> = Omit<
  ReturnType<typeof unitarySpectrum>,
  'parameter'
> & {
  readonly parameter: P;
};

/**
 * A cycle of length l admits a degree-d primary when d divides l. Its
 * l/d returns give one cycle in GL_m(q^d) or U_m(q^d). Intersecting
 * with SU imposes one equation on the whole spectrum, so it preserves
 * the allocations, inverse Frobenius phases and ordinary Green factors.
 */
function matchUnitary<P extends UnitaryParameter>(
  domain: ReturnType<typeof unitaryClassDomain>,
  word: readonly number[],
  supplied: UnitaryJordanParameter['primary'],
  maximumTerms: number,
  spectrum: (primary: UnitaryJordanParameter['primary']) => MarkedSpectrum<P>,
): ConstrainedExpressionData<P> {
  const torus = subspets(domain.coset, [], word);
  const entries = linearClassEntries(domain.frame.weights.length, supplied, 'U');
  const one = symbolicConstant(1);
  const blocks = entries.map((entry, index) => {
    const { degree, partition } = entry;
    const element = supplied[index].element;
    if (element === undefined) {
      throw new RangeError('Each unitary orbit needs a marked eigenvalue');
    }

    const cycle = normalizedSignedCycle(
      { length: degree, sign: unitaryReturnSign(degree), element },
      one,
    );
    return Object.freeze({
      ...cycle,
      multiplicity: primaryBlockSize(entry),
      unipotentPartition: partition,
    });
  });

  const elements = blocks.map((block) => block.element);
  // Detect conflicting declarations before producing any symbolic terms.
  elementRecord(one.expression, 1, elements);

  const primary = blocks.map((block) =>
    Object.freeze({
      degree: block.length,
      partition: block.unipotentPartition,
      element: block.element,
    }),
  );
  const { orbits, conditions, determinant, parameter } = spectrum(Object.freeze(primary));
  const matching = blocks.map((block, i) => linearMatchingBlock(block, one, orbits[i]));
  const cycles = unitaryTorusCycles(domain.frame.weights, torus.F);
  return cycleExpressionData(
    { ...domain, torus, cycles },
    { parameter, multiplier: one, elements, conditions, determinant },
    (target) => signedBlockMatches(matching, target, maximumTerms),
  );
}

/** Match the marked primary orbits on the embedded full unitary torus. */
export function unitaryExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: UnitaryJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<UnitaryJordanParameter> {
  return matchUnitary(
    unitaryClassDomain(input),
    word,
    parameter.primary,
    maximumTerms,
    unitarySpectrum,
  );
}

/** Match in the SU lattice, with one determinant condition across all torus cycles. */
export function specialUnitaryExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SpecialUnitaryParameter,
  maximumTerms: number,
): ConstrainedExpressionData<SpecialUnitaryParameter> {
  return matchUnitary(
    specialUnitaryClassDomain(input),
    word,
    parameter.primary,
    maximumTerms,
    specialUnitarySpectrum,
  );
}
