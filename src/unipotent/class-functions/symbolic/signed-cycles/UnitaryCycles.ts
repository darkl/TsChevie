import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { UnitaryJordanParameter } from '../../catalogs/UnitaryClassCatalog.js';
import { unitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { linearClassEntries, unitaryReturnSign } from '../../GeneralLinearClasses.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import type { EigenvalueExpression } from '../ExpressionTypes.js';
import {
  elementNorm,
  elementPower,
  elementRecord,
  expressionKey,
  expressionPower,
  expressionProduct,
  frobeniusExpression,
} from '../SymbolicElementArithmetic.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import { linearMatchingBlock } from './LinearBlocks.js';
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

// The field and norm certify tau^d(x) = x. Comparing a representative
// to its earlier returns imposes exact period. Two exact orbits can
// intersect only at the same degree, and then share every phase.
function orbitConditions(
  orbits: readonly (readonly SymbolicElement[])[],
): readonly SymbolicClassCondition[] {
  const result: SymbolicClassCondition[] = [];
  const different = (left: EigenvalueExpression, right: EigenvalueExpression): void => {
    if (expressionKey(left) === expressionKey(right)) {
      throw new RangeError('Unitary primaries require distinct orbits of exact period');
    }
    result.push(Object.freeze({ kind: 'not-equal', left, right }));
  };
  for (const [i, orbit] of orbits.entries()) {
    const first = orbit[0].expression;
    for (const other of orbit.slice(1)) {
      different(first, other.expression);
    }
    for (const previous of orbits.slice(0, i)) {
      if (previous.length === orbit.length) {
        for (const phase of previous) {
          different(first, phase.expression);
        }
      }
    }
  }
  return Object.freeze(result);
}

/** The defining spectrum, with exact periods, distinct orbits and the total determinant. */
export function unitarySpectrum(primary: UnitaryJordanParameter['primary']) {
  const orbits = primary.map((block) => unitaryPhases(block.element, block.degree));
  const conditions = orbitConditions(orbits);
  const determinant = expressionProduct(
    primary.map((block) =>
      expressionPower(orbitDeterminant(block.element, block.degree), primaryBlockSize(block)),
    ),
  );
  return { orbits, conditions, determinant };
}

/**
 * Match a full unitary class against the torus in the caller's lattice.
 * On the natural weights wF is a negative permutation. A cycle of
 * length l admits a degree-d primary exactly when d divides l. Its
 * l/d returns give one torus cycle in GL_m(q^d) or U_m(q^d).
 */
export function unitaryExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: UnitaryJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<UnitaryJordanParameter> {
  const domain = unitaryClassDomain(input);
  const torus = subspets(domain.coset, [], word);
  const entries = linearClassEntries(domain.group.rank, parameter.primary, 'U');
  const one = symbolicConstant(1);
  const blocks = entries.map((entry, index) => {
    const { degree, partition } = entry;
    const element = parameter.primary[index].element;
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
  const { orbits, conditions, determinant } = unitarySpectrum(primary);
  const matching = blocks.map((block, i) => linearMatchingBlock(block, one, orbits[i]));

  return cycleExpressionData(
    { ...domain, torus },
    {
      parameter: Object.freeze({ kind: 'unitary', primary: Object.freeze(primary) }),
      multiplier: one,
      elements,
      conditions,
      determinant,
    },
    (target) => signedBlockMatches(matching, target, maximumTerms),
  );
}
