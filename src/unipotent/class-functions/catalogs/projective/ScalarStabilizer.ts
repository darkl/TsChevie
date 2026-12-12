import { gcd, Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearParameter,
  ProjectiveScalarStabilizer,
} from './ProjectiveLinearTypes.js';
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
 * Testing these n candidates gives the entire finite subgroup of Q/Z;
 * a subgroup of size h has generator 1/h. Frobenius raises it to q.
 */
function scalarStabilizer(
  phases: readonly Rational[],
  fieldSize: bigint,
): ProjectiveScalarStabilizer {
  const positions = new Map(phases.map((x, i) => [x.toString(), i]));
  const matches = phases
    .map((x) => moduloOne(x.sub(phases[0])))
    .filter((shift) => phases.every((x) => positions.has(moduloOne(x.add(shift)).toString())));
  const geometricOrder = matches.length;
  const rationalOrder = Number(gcd(BigInt(geometricOrder), fieldSize - 1n));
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
    frobeniusPower: Number(fieldSize % BigInt(geometricOrder)),
    scalars: Object.freeze(
      Array.from({ length: geometricOrder }, (_, i) => new Rational(i, geometricOrder)),
    ),
    rationalScalars: Object.freeze(
      Array.from({ length: rationalOrder }, (_, i) => new Rational(i, rationalOrder)),
    ),
    generatorPermutation: Object.freeze(generatorPermutation),
  });
}

/** Validate the individual GL periods, disjointness and selected rational scalar subgroup. */
export function projectiveSpectrum(
  parameter: ProjectiveLinearParameter,
  options: ProjectiveLinearSpecialization,
) {
  const elements = parameter.primary.map((p) => p.element);
  const { q, values } = validatedEigenvalues(elements, parameter.conditions, options);
  const phases = Object.freeze(
    parameter.primary.flatMap(({ degree, element }) => {
      const phase = eigenvaluePhase(element.expression, q, values);
      return Array.from({ length: degree }, (_, i) => moduloOne(phase.mul(q ** BigInt(i))));
    }),
  );
  const stabilizer = scalarStabilizer(phases, q);
  if (stabilizer.rationalOrder !== parameter.scalarOrder) {
    throw new RangeError('The marked spectrum has a different rational scalar stabilizer order');
  }
  return { fieldSize: q, phases, stabilizer };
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

/**
 * Canonicalize only by F_q scalars, not by arbitrary geometric rescaling.
 * A minimum phase after rescaling lies in [0,1/(q−1)). Shifting each
 * eigenvalue to that interval tests at most n candidates, for every q.
 */
export function projectiveRationalKey(phases: readonly Rational[], fieldSize: bigint): string {
  const order = fieldSize - 1n;
  const candidates = phases.map((phase) => {
    const integer = (phase.numerator * order) / phase.denominator;
    const shift = new Rational(integer, order);
    return phases
      .map((p) => moduloOne(p.sub(shift)))
      .sort(compare)
      .map(String)
      .join(',');
  });
  candidates.sort();
  return fieldSize + ':' + candidates[0];
}
