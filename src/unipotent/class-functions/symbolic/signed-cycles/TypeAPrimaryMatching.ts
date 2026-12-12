import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { DeterminantParameter } from '../../catalogs/DeterminantOneDomain.js';
import { linearClassEntries, unitaryReturnSign } from '../../GeneralLinearClasses.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { elementPower } from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import { normalizedSignedCycle } from './SignedCycleData.js';
import { linearMatchingBlock } from './LinearBlocks.js';
import type { SignedMatchingBlock } from './SignedBlockMatching.js';

/** Exact inverse-Frobenius phases with their declared fields and intermediate norms. */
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

function returnSign(step: 1 | -1, degree: number): 1 | -1 {
  if (step === -1) {
    return unitaryReturnSign(degree);
  }
  return 1;
}

/** Validate containing fields and signed norms before any type-A torus allocation. */
export function normalizedTypeAPrimary(
  dimension: number,
  supplied: DeterminantParameter['primary'],
  family: 'GL' | 'U',
): DeterminantParameter['primary'] {
  const entries = linearClassEntries(dimension, supplied, family);
  let step: 1 | -1 = 1;
  if (family === 'U') {
    step = -1;
  }
  const one = symbolicConstant(1);
  return Object.freeze(
    entries.map((entry, index) => {
      const element = supplied[index].element;
      if (element === undefined) {
        throw new RangeError('Each type-A orbit needs a marked eigenvalue');
      }
      const cycle = normalizedSignedCycle(
        {
          length: entry.degree,
          sign: returnSign(step, entry.degree),
          element,
        },
        one,
      );
      return Object.freeze({ ...entry, element: cycle.element });
    }),
  );
}

/** Share capacities, exact phases and GL/U Green factors across full and projective type A. */
export function typeAMatchingBlocks(
  primary: DeterminantParameter['primary'],
  step: 1 | -1,
  orbits: readonly (readonly SymbolicElement[])[],
): readonly SignedMatchingBlock[] {
  const one = symbolicConstant(1);
  return Object.freeze(
    primary.map((p, i) =>
      linearMatchingBlock(
        {
          length: p.degree,
          sign: returnSign(step, p.degree),
          element: p.element,
          multiplicity: primaryBlockSize(p),
          unipotentPartition: p.partition,
        },
        one,
        orbits[i],
      ),
    ),
  );
}
