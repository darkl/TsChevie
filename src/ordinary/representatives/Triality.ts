import { Rational } from '../../algebra/Rational.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { centralTorusExpression } from '../../unipotent/class-functions/symbolic/CentralExpression.js';
import { eigenvaluePhase } from '../../unipotent/class-functions/symbolic/EigenvalueSpecialization.js';
import { coefficients } from '../../unipotent/class-functions/selection/Multiplicity.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { fields } from './Field.js';
import { equal, matrices, reversal, table } from './Matrix.js';
import { checkQuadratic } from './Quadratic.js';
import { torusAction } from './Torus.js';
import { trialitySection, vectorTurns } from './TrialitySection.js';
import { trialityRoots } from './TrialityRoots.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

/** Evaluate the standard triality torus directly and the other
 * Weyl returns on the arm-first Steinberg section. The additional
 * connected centre uses its own rational lattice. */
export function trialityRepresentative(
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const d = f.domain,
    m = f.marks.find((x) => x.kind === 'triality');
  if (d.kind !== 'triality' || !d.pinning || !m || m.family > 15) {
    throw new RangeError('Missing triality pinning or local family');
  }
  const { phi, coordinates } = d.pinning;
  const k = point.point.classCoordinates!.map(BigInt),
    orbit = d.orbit;
  let t: readonly Rational[] = phi.map(() => turn(0));
  if (orbit.kind === 'regular') {
    const F = orbit.frobenius.map((r) => r.map(Number));
    t = centralTorusExpression(F).point(q, k);
  } else if (coordinates.length !== 0) {
    const starts = new Map<string, Rational>();
    if (orbit.kind === 'cyclic') {
      starts.set('x', new Rational(k[0], coefficients(orbit.modulus).evaluate(q).toBigInt()));
    }
    t = coordinates.map((x) => eigenvaluePhase(x, BigInt(q), starts));
  }
  if (
    t.length !== 4 ||
    (m.family <= 6 && t.some((x, i) => t[phi[i]].mul(q).sub(x).denominator !== 1n))
  ) {
    throw new Error('The triality point does not descend in the marked pinning');
  }
  const tower = fields(q, false),
    b = tower.base,
    E = tower.over(3),
    a = matrices(E);
  const roots = trialityRoots(b, E, phi);
  function factors(family: number, index: number) {
    if (family > 6) {
      return trialitySection(tower, roots, phi, t, family, index);
    }
    const spectrum = vectorTurns(roots, t).map((x) => E.at(moduloOne(x)));
    const semisimple = table(8, (i, j) => Number(i === j) * spectrum[i]);
    const word = roots.word(family, index);
    return { semisimple, word, unipotent: roots.evaluate(word) };
  }
  const data = factors(m.family, m.index);
  const { semisimple, unipotent, word } = data;
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  if (determinant !== 1 || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Invalid triality Jordan product');
  }
  const gram = reversal(8);
  a.checkForm(semisimple, gram);
  a.checkForm(unipotent, gram);
  let quadratic;
  if (b.data.characteristic === 2) {
    quadratic = table(8, (i, j) => Number(i < 4 && i + j === 7));
    checkQuadratic(E, semisimple, quadratic);
    checkQuadratic(E, unipotent, quadratic);
  }
  let centralFactor;
  if (point.point.central?.torus !== undefined) {
    const F = d.central.frobenius.map((row) => row.map(Number));
    const factor = torusAction(F, q, point.point.central.torus.map(turn));
    centralFactor = {
      field: factor.field,
      matrix: factor.matrix,
      turns: factor.turns,
      orbits: factor.orbits,
    };
  }
  return {
    kind: 'matrix',
    point,
    field: E.data,
    gram,
    primary: [],
    matrix,
    semisimple,
    unipotent,
    determinant,
    triality: {
      phi,
      turns: t.map(String),
      word,
      ...('steinberg' in data && { steinberg: data.steinberg }),
    },
    ...(quadratic !== undefined && { quadratic }),
    ...(centralFactor !== undefined && { centralFactor }),
  };
}
