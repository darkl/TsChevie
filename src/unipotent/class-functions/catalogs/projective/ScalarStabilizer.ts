import { gcd, Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearParameter,
  ProjectiveScalarStabilizer,
} from './ProjectiveLinearTypes.js';
import { primaryBlockSize } from '../PrimaryProfiles.js';
import { orbitConditions } from '../../symbolic/PrimarySpectrum.js';
import { symbolicElement, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { ProjectiveLinearSpecialization } from './ProjectiveLinearTypes.js';

/** Mark the existing GL primary data before taking its common scalar quotient. */
export function projectiveParameter(
  profile: ProjectiveLinearClassProfile,
): ProjectiveLinearParameter {
  const primary = Object.freeze(
    profile.primary.map(({ degree, partition }, i) =>
      Object.freeze({
        degree,
        partition,
        element: symbolicElement('x' + (i + 1), { fieldDegree: degree }),
      }),
    ),
  );
  const orbits = primary.map(({ degree, element }) =>
    Array.from({ length: degree }, (_, j) => symbolicFrobenius(element, j)),
  );
  return Object.freeze({
    kind: 'projective-linear',
    primary,
    scalarOrder: profile.scalarOrder,
    conditions: orbitConditions(orbits),
  });
}

/**
 * Every scalar symmetry translates the first eigenvalue to another one.
 * Labels are either multiplicities or full Jordan partitions. Only matching
 * labels can be permuted, which distinguishes the two centralizers.
 * Optional scalarWeights retain invariant forms such as the multiplier of weight two.
 * Testing these n candidates gives the entire finite subgroup of Q/Z;
 * a subgroup of size h has generator 1/h. Frobenius raises it to sign*q.
 */
export function scalarStabilizer(
  phases: readonly Rational[],
  fieldSize: bigint,
  labels: readonly string[],
  sign: 1 | -1,
  scalarWeights: readonly number[] = [],
): ProjectiveScalarStabilizer {
  const positions = new Map(phases.map((x, i) => [x.toString(), i]));
  const matches = phases
    .map((x) => moduloOne(x.sub(phases[0])))
    .filter(
      (shift) =>
        scalarWeights.every((weight) => moduloOne(shift.mul(weight)).equals(0)) &&
        phases.every((x, i) => {
          const target = positions.get(moduloOne(x.add(shift)).toString());
          return target !== undefined && labels[i] === labels[target];
        }),
    );
  const geometricOrder = matches.length;
  const rationalOrder = Number(gcd(BigInt(geometricOrder), fieldSize - BigInt(sign)));
  const generator = moduloOne(new Rational(1, geometricOrder));
  const generatorPermutation = phases.map((x) => {
    const target = positions.get(moduloOne(x.add(generator)).toString());
    if (target === undefined) {
      throw new Error('Scalar symmetries must form a cyclic subgroup');
    }
    return target;
  });
  return Object.freeze({
    geometricOrder,
    rationalOrder,
    frobeniusPower: Number(
      (((BigInt(sign) * fieldSize) % BigInt(geometricOrder)) + BigInt(geometricOrder)) %
        BigInt(geometricOrder),
    ),
    scalars: Object.freeze(
      Array.from({ length: geometricOrder }, (_, i) => new Rational(i, geometricOrder)),
    ),
    rationalScalars: Object.freeze(
      Array.from({ length: rationalOrder }, (_, i) => new Rational(i, rationalOrder)),
    ),
    generatorPermutation: Object.freeze(generatorPermutation),
  });
}

/** Validate signed primary periods, disjointness and the selected rational scalar subgroup. */
export function projectiveSpectrum(
  parameter: Pick<ProjectiveLinearParameter, 'primary' | 'conditions' | 'scalarOrder'>,
  options: ProjectiveLinearSpecialization,
  sign: 1 | -1 = 1,
) {
  const elements = parameter.primary.map((p) => p.element);
  const { q, values } = validatedEigenvalues(elements, parameter.conditions, options);
  const eigenvaluePhases = Object.freeze(
    parameter.primary.flatMap(({ degree, element }) => {
      const phase = eigenvaluePhase(element.expression, q, values);
      return Array.from({ length: degree }, (_, i) =>
        moduloOne(phase.mul((BigInt(sign) * q) ** BigInt(i))),
      );
    }),
  );
  const partitions = Object.freeze(
    parameter.primary.flatMap((p) => Array.from({ length: p.degree }, () => p.partition)),
  );
  const labels = partitions.map((partition) => partition.join(','));
  const sizes = partitions.map((partition) => primaryBlockSize({ partition }));
  const stabilizer = scalarStabilizer(eigenvaluePhases, q, labels, sign);
  const semisimpleStabilizer = scalarStabilizer(eigenvaluePhases, q, sizes.map(String), sign);
  const phases = Object.freeze(
    eigenvaluePhases.flatMap((phase, i) => Array.from({ length: sizes[i] }, () => phase)),
  );
  if (stabilizer.rationalOrder !== parameter.scalarOrder) {
    throw new RangeError('The marked spectrum has a different rational scalar stabilizer order');
  }
  return {
    fieldSize: q,
    values,
    phases,
    eigenvaluePhases,
    partitions,
    stabilizer,
    semisimpleStabilizer,
  };
}

function compare(a: Rational, b: Rational): number {
  const difference = a.sub(b).numerator;
  if (difference < 0n) {
    return -1;
  }
  if (difference > 0n) {
    return 1;
  }
  return 0;
}

/** A phase that scales by c^weight under the same scalar as every eigenvalue. */
export interface ScalarCovariant {
  readonly phase: Rational;
  readonly weight: number;
}

/**
 * Canonicalize by rational scalars: F_q scalars for sign +1 or norm-one
 * scalars for sign -1. A minimum rescaled phase lies in [0,1/(q-sign)). Shifting each
 * eigenvalue to that interval tests at most n candidates, for every q.
 * Covariant phases such as the GSp multiplier transform with their prescribed
 * weight; keeping them prevents a spectrum-only quotient from losing the form.
 * Optional exact labels encode rational component data beyond Jordan partitions.
 */
export function projectiveRationalKey(
  phases: readonly Rational[],
  fieldSize: bigint,
  partitions?: readonly (readonly number[])[],
  sign: 1 | -1 = 1,
  covariants: readonly ScalarCovariant[] = [],
  labels?: readonly string[],
): string {
  const decorated =
    partitions !== undefined && partitions.some((p) => p.length !== 1 || p[0] !== 1);
  const order = fieldSize - BigInt(sign);
  const candidates = phases.map((phase) => {
    const integer = (phase.numerator * order) / phase.denominator;
    const shift = new Rational(integer, order);
    const spectrum = phases
      .map((p, index) => ({ phase: moduloOne(p.sub(shift)), index }))
      .sort((a, b) => compare(a.phase, b.phase))
      .map(({ phase, index }) => {
        if (labels !== undefined) {
          return phase + '[' + labels[index] + ']';
        }
        if (decorated && partitions !== undefined) {
          return phase + '[' + partitions[index].join(',') + ']';
        }
        return phase.toString();
      })
      .join(',');
    if (covariants.length === 0) {
      return spectrum;
    }
    return (
      spectrum +
      '|' +
      covariants
        .map(({ phase, weight }) => moduloOne(phase.sub(shift.mul(weight))).toString())
        .join(',')
    );
  });
  candidates.sort();
  return fieldSize + ':' + candidates[0];
}
