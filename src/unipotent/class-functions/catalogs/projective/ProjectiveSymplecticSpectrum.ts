import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { scalarStabilizer } from './ScalarStabilizer.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { ProjectiveSymplecticParameter } from './ProjectiveSymplecticExpressions.js';
import type { ProjectiveSymplecticSpecialization } from './ProjectiveSymplecticTypes.js';

/** Class conditions shared by marked representatives and q-free formula metadata. */
export function projectiveSymplecticConditions(
  parameter: Pick<ProjectiveSymplecticParameter, 'characteristic' | 'cycles' | 'multiplier'>,
): readonly SymbolicClassCondition[] {
  let kind: 'characteristic-not' | 'characteristic-is' = 'characteristic-not';
  if (parameter.characteristic === 2) {
    kind = 'characteristic-is';
  }
  return Object.freeze([
    Object.freeze({ kind, prime: 2 }),
    ...nonSelfDualCycleConditions(parameter.cycles, parameter.multiplier),
  ]);
}

/** Share exact marked-lift validation between class representatives and symbolic formulas. */
export function projectiveSymplecticSpectrum(
  parameter: ProjectiveSymplecticParameter,
  options: ProjectiveSymplecticSpecialization,
) {
  const { multiplier: mu, cycles } = parameter;
  const { q, values } = validatedEigenvalues(
    [mu, ...cycles.map((cycle) => cycle.element)],
    projectiveSymplecticConditions(parameter),
    options,
  );
  const multiplier = eigenvaluePhase(mu.expression, q, values);
  if (q % 2n !== 0n) {
    const square = moduloOne(multiplier.mul((q - 1n) / 2n)).equals(0);
    if (square !== (parameter.multiplierSquareClass === 'square')) {
      throw new RangeError('The marked multiplier has a different square class');
    }
  }
  const half = cycles.flatMap((cycle) => {
    const phase = eigenvaluePhase(cycle.element.expression, q, values);
    return Array.from({ length: cycle.length }, (_, j) => moduloOne(phase.mul(q ** BigInt(j))));
  });
  const phases = [...half, ...half.map((phase) => moduloOne(multiplier.sub(phase)))];
  const stabilizer = scalarStabilizer(
    phases,
    q,
    phases.map(() => '1'),
    1,
    [2],
  );
  if (stabilizer.rationalOrder !== parameter.scalarOrder) {
    throw new RangeError('The marked lift has a different simultaneous scalar stabilizer');
  }
  return { q, values, half, phases, multiplier, stabilizer };
}
