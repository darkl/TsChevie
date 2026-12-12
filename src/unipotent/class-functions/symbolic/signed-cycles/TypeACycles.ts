import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { SpecialLinearParameter } from '../../catalogs/SpecialLinearClassCatalog.js';
import type { DeterminantParameter } from '../../catalogs/DeterminantOneDomain.js';
import type { SpecialUnitaryParameter } from '../../catalogs/SpecialUnitaryDomain.js';
import type { UnitaryJordanParameter } from '../../catalogs/UnitaryClassCatalog.js';
import {
  specialLinearClassDomain,
  specialUnitaryClassDomain,
  unitaryClassDomain,
} from '../../GeneralLinearClassFrame.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { linearClassEntries, unitaryReturnSign } from '../../GeneralLinearClasses.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import { splitSpectrumDeterminant } from '../GeneralLinearTerms.js';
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
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import { linearMatchingBlock } from './LinearBlocks.js';
import { typeATorusCycles } from './SignedCycleMatching.js';
import { signedBlockMatches } from './SignedBlockMatching.js';
import { cycleExpressionData, normalizedSignedCycle } from './SignedCycleData.js';

// Each step on the defining spectrum is tau(x) = x^(-q). The reciprocal
// is a separate primary unless it already lies in this particular orbit.
/** Exact inverse-Frobenius eigenvalue phases, retaining the declared fields and norms. */
export function unitaryPhases(
  element: SymbolicElement,
  degree: number,
): readonly SymbolicElement[] {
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
export function specialUnitarySpectrum(
  primary: UnitaryJordanParameter['primary'],
): MarkedSpectrum<SpecialUnitaryParameter> {
  const { orbits, conditions, determinant } = unitarySpectrum(primary);
  const parameter: SpecialUnitaryParameter = Object.freeze({
    kind: 'special-unitary',
    primary,
    determinant,
    conditions: determinantOneConditions(conditions, determinant),
  });
  return { orbits, parameter, conditions: parameter.conditions, determinant };
}

/** Apply q-power Frobenius and constrain the product of the orbit norms in SL. */
export function specialLinearSpectrum(
  primary: SpecialLinearParameter['primary'],
): MarkedSpectrum<SpecialLinearParameter> {
  const orbits = primary.map(({ element, degree }) =>
    Array.from({ length: degree }, (_, i) => symbolicFrobenius(element, i)),
  );
  const determinant = splitSpectrumDeterminant(primary, (mark) => mark.element.expression);
  const conditions = determinantOneConditions(orbitConditions(orbits), determinant);
  const parameter: SpecialLinearParameter = Object.freeze({
    kind: 'special-linear',
    primary,
    determinant,
    conditions,
  });
  return { orbits, parameter, conditions, determinant };
}

type TypeAParameter = UnitaryJordanParameter | SpecialUnitaryParameter | SpecialLinearParameter;
interface MarkedSpectrum<P extends TypeAParameter> {
  readonly parameter: P;
  readonly orbits: readonly (readonly SymbolicElement[])[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly determinant: EigenvalueExpression;
}

/**
 * A cycle of length l admits a degree-d primary when d divides l. Its
 * l/d returns give one cycle in GL_m(q^d) or U_m(q^d). Intersecting
 * with SL or SU imposes one equation on the whole spectrum, preserving
 * the allocations, Frobenius phases and ordinary Green factors.
 */
function matchTypeA<P extends TypeAParameter>(
  domain: ReturnType<typeof unitaryClassDomain>,
  word: readonly number[],
  family: 'GL' | 'U',
  supplied: DeterminantParameter['primary'],
  maximumTerms: number,
  spectrum: (primary: DeterminantParameter['primary']) => MarkedSpectrum<P>,
): ConstrainedExpressionData<P> {
  const torus = subspets(domain.coset, [], word);
  const entries = linearClassEntries(domain.frame.weights.length, supplied, family);
  let step: 1 | -1 = 1;
  if (family === 'U') {
    step = -1;
  }

  const one = symbolicConstant(1);
  const blocks = entries.map((entry, index) => {
    const { degree, partition } = entry;
    const element = supplied[index].element;
    if (element === undefined) {
      throw new RangeError('Each type-A orbit needs a marked eigenvalue');
    }

    let sign: 1 | -1 = 1;
    if (step === -1) {
      sign = unitaryReturnSign(degree);
    }
    const cycle = normalizedSignedCycle({ length: degree, sign, element }, one);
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
  const cycles = typeATorusCycles(domain.frame.weights, torus.F, step);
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
  return matchTypeA(
    unitaryClassDomain(input),
    word,
    'U',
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
  return matchTypeA(
    specialUnitaryClassDomain(input),
    word,
    'U',
    parameter.primary,
    maximumTerms,
    specialUnitarySpectrum,
  );
}

/** Match positive q-power cycles in the original determinant-one lattice. */
export function specialLinearExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SpecialLinearParameter,
  maximumTerms: number,
): ConstrainedExpressionData<SpecialLinearParameter> {
  return matchTypeA(
    specialLinearClassDomain(input),
    word,
    'GL',
    parameter.primary,
    maximumTerms,
    specialLinearSpectrum,
  );
}
