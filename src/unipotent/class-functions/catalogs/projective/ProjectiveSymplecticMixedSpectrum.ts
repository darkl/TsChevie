import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  ConstrainedExpressionData,
  SymplecticSemisimpleCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import { ProjectiveSymplecticJordanCatalog } from './ProjectiveSymplecticJordanCatalog.js';
import type { ProjectiveSymplecticJordanParameter } from './ProjectiveSymplecticExpressions.js';
import type { ProjectiveSymplecticJordanInfo } from './ProjectiveSymplecticJordanTypes.js';
import { projectiveRationalKey, scalarStabilizer } from './ScalarStabilizer.js';

/**
 * Match the profile's parallel partition and rational-label metadata before
 * accepting replacement eigenvalue marks. The existing GSp provider validates
 * fields, norms, square roots and the single simultaneous similitude orbit.
 */
export function projectiveSymplecticMixedInfo(
  coset: RootDatumCoset,
  parameter: ProjectiveSymplecticJordanParameter,
): ProjectiveSymplecticJordanInfo {
  const catalog = new ProjectiveSymplecticJordanCatalog(coset, {
    characteristic: parameter.characteristic,
  });
  const info = catalog.classInfo(parameter.profile);
  if (parameter.stratum !== 'semisimple-cycles') {
    throw new RangeError('A mixed projective parameter requires its Jordan stratum');
  }
  validateProjectiveSymplecticMixedLift(info, parameter.lift);
  return info;
}

/**
 * Require the selected distinct-primary profile both before and after GSp
 * normalization. A covering expression may merge equal marked orbits; a
 * catalog selection instead keeps those primaries distinct and rejects the
 * collision, including when it is known without choosing a finite field.
 */
export function validateProjectiveSymplecticMixedLift(
  info: ProjectiveSymplecticJordanInfo,
  lift: SymplecticSemisimpleCycleParameter,
): void {
  const expected = info.lift.parameter;
  if (lift.kind !== 'symplectic' || lift.stratum !== 'semisimple-cycles') {
    throw new RangeError('A mixed projective class requires a mixed GSp lift');
  }
  const primary = (input: SymplecticSemisimpleCycleParameter): string =>
    JSON.stringify(
      input.cycles.map((cycle) => [
        cycle.length,
        cycle.sign,
        cycle.multiplicity,
        [...(cycle.unipotentPartition ?? Array<number>(cycle.multiplicity).fill(1))].sort(
          (a, b) => b - a,
        ),
      ]),
    );
  const selfDual = (input: SymplecticSemisimpleCycleParameter): string =>
    JSON.stringify(
      (input.selfDualBlocks ?? []).map((block) => [
        block.rank,
        block.element.field.degree,
        block.unipotentClass?.label,
        block.unipotentClass?.characteristic,
      ]),
    );
  if (primary(lift) !== primary(expected) || selfDual(lift) !== selfDual(expected)) {
    throw new RangeError(
      "Mixed marks must retain the profile's parallel partitions and rational labels",
    );
  }
}

interface MarkedJordanEigenvalue {
  readonly phase: Rational;
  readonly partition: readonly number[];
  readonly selfDualIndex?: number;
}

/** Validate negation on decorated eigenvalues, after resolving the joint rooted marks
 * in the selected cover (Sp for PSp, GSp for the rational adjoint group). */
export function markedSymplecticSpectrum(
  parameter: SymplecticSemisimpleCycleParameter,
  selfDualClasses: ProjectiveSymplecticJordanInfo['lift']['selfDualClasses'],
  selfDualFixed: boolean,
  scalarOrder: 1 | 2,
  multiplier: Rational,
  q: bigint,
  values: ReadonlyMap<string, Rational>,
) {
  const points: MarkedJordanEigenvalue[] = [];
  const half: Rational[] = [];
  for (const cycle of parameter.cycles) {
    const partition = cycle.unipotentPartition ?? Array<number>(cycle.multiplicity).fill(1);
    const phase = eigenvaluePhase(cycle.element.expression, q, values);
    for (let j = 0; j < cycle.length; j++) {
      const first = moduloOne(phase.mul(q ** BigInt(j)));
      half.push(...Array<Rational>(cycle.multiplicity).fill(first));
      points.push({ phase: first, partition });
      points.push({ phase: moduloOne(multiplier.sub(first)), partition });
    }
  }
  for (const [index, block] of (parameter.selfDualBlocks ?? []).entries()) {
    const phase = eigenvaluePhase(block.element.expression, q, values);
    const partition = selfDualClasses[index].partition;
    for (let j = 0; j < block.element.field.degree; j++) {
      const value = moduloOne(phase.mul(q ** BigInt(j)));
      half.push(...Array<Rational>(block.rank).fill(value));
      points.push({ phase: value, partition, selfDualIndex: index });
    }
  }
  const phases = points.map((point) => point.phase);
  const geometricLabels = points.map((point) => point.partition.join(','));
  const partitionStabilizer = scalarStabilizer(phases, q, geometricLabels, 1, [2]);
  let order = partitionStabilizer.rationalOrder;
  if (!selfDualFixed) {
    order = 1;
  }
  if (order !== scalarOrder) {
    throw new RangeError(
      'The marked mixed class has a different Jordan-preserving scalar stabilizer',
    );
  }

  return { points, half, phases, order };
}

/**
 * Scalar symmetries act on distinct eigenvalues decorated by full partitions.
 * For self-dual factors, negation must also preserve the joint rational Sp-label
 * orbit under one common GSp similitude. Repeated eigenvalue multiplicities are
 * not extra scalar candidates. Rational keys minimize over that same joint
 * orbit and over base-field scalar lifts, keeping multiplier weight two.
 */
export function projectiveSymplecticMixedSpectrum(
  parameter: ProjectiveSymplecticJordanParameter,
  info: ProjectiveSymplecticJordanInfo,
  lifted: Pick<
    ConstrainedExpressionData<SymplecticSemisimpleCycleParameter>,
    'parameter' | 'elements' | 'conditions'
  >,
  options: DeligneLusztigExpressionSpecialization,
) {
  let kind: 'characteristic-is' | 'characteristic-not' = 'characteristic-not';
  if (parameter.characteristic === 2) {
    kind = 'characteristic-is';
  }
  const mu = lifted.parameter.multiplier;
  if (mu === undefined) {
    throw new Error('A GSp lift must retain its multiplier');
  }
  const { q, values } = validatedEigenvalues(
    [mu, ...lifted.elements],
    [{ kind, prime: 2 }, ...lifted.conditions],
    options,
  );
  const multiplier = eigenvaluePhase(mu.expression, q, values);
  if (q % 2n !== 0n) {
    const square = moduloOne(multiplier.mul((q - 1n) / 2n)).equals(0);
    if (square !== (parameter.profile.multiplierSquareClass === 'square')) {
      throw new RangeError('The marked multiplier has a different square class');
    }
  }
  const { points, half, phases, order } = markedSymplecticSpectrum(
    lifted.parameter,
    info.lift.selfDualClasses,
    info.rationalScalarAction.selfDualFixed,
    parameter.profile.scalarOrder,
    multiplier,
    q,
    values,
  );
  const semisimpleStabilizer = scalarStabilizer(
    phases,
    q,
    points.map((point) => String(point.partition.reduce((sum, part) => sum + part, 0))),
    1,
    [2],
  );
  const positions = new Map(phases.map((phase, index) => [phase.toString(), index]));
  const generator = new Rational(1, order);
  const generatorPermutation = phases.map((phase) => {
    const index = positions.get(moduloOne(phase.add(generator)).toString());
    if (index === undefined) {
      throw new Error('The rational scalar image must permute the marked eigenvalues');
    }
    return index;
  });
  const rationalScalars = Object.freeze(
    Array.from({ length: order }, (_, i) => new Rational(i, order)),
  );
  const stabilizer = Object.freeze({
    rationalOrder: parameter.profile.scalarOrder,
    rationalScalars,
    generatorPermutation: Object.freeze(generatorPermutation),
  });
  const covariants = [{ phase: multiplier, weight: 2 }];
  let rationalKey: string;
  if (info.lift.selfDualClasses.length === 0) {
    // Keep the regular-scope identity when all multiplicities are one.
    rationalKey = projectiveRationalKey(
      phases,
      q,
      points.map((point) => point.partition),
      1,
      covariants,
    );
  } else {
    const representatives = info.lift.selfDualUnipotentOrbit?.representatives ?? [[]];
    const keys = representatives.map((labels) =>
      projectiveRationalKey(
        phases,
        q,
        undefined,
        1,
        covariants,
        points.map((point) => {
          if (point.selfDualIndex !== undefined) {
            return 'Sp:' + labels[point.selfDualIndex];
          }
          return 'GL/U:' + point.partition.join(',');
        }),
      ),
    );
    keys.sort();
    rationalKey = keys[0];
  }
  return {
    q,
    values,
    rationalKey,
    multiplier,
    half: Object.freeze(half),
    eigenvaluePhases: Object.freeze(phases),
    unipotentPartitions: Object.freeze(points.map((point) => point.partition)),
    semisimpleStabilizer,
    stabilizer,
  };
}
