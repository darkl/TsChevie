import type { Rational } from '../../algebra/Rational.js';
import type { Fields, Field } from './Field.js';
import { equal, identity, table, matrices, type Matrix } from './Matrix.js';
import { checkSpectrum, degree } from './Spectrum.js';
import type { trialityRoots } from './TrialityRoots.js';

type Pinning = ReturnType<typeof trialityRoots>;

/** Positive vector weights in the marked D4 numbering. Cycling the
 * fundamental-weight values gives the two half-spin spectra. */
export function vectorTurns({ arms: [i, j, h], central: l }: Pinning, t: readonly Rational[]) {
  const v = [t[h], t[l].sub(t[h]), t[i].add(t[j]).sub(t[l]), t[i].sub(t[j])];
  return [...v, ...[...v].reverse().map((x) => x.neg())];
}

/** Evaluate the three conjugate embeddings of the cubic power basis.
 * Express a coefficient in the compatible generator, independently of
 * which conjugate was used by the local primitive polynomial. */
function cubic(E: Field, K: Field, q: number) {
  if (E === K) {
    return (x: number) => x;
  }
  if ((E.size - 1) % (K.size - 1) !== 0) {
    return (x: number) => {
      if (x >= q) {
        throw new Error('Expected a base-field coefficient');
      }
      return x;
    };
  }
  const z = E.pow(E.generator, (E.size - 1) / (K.size - 1));
  const basis = table(3, (i, j) => E.pow(z, j * q ** i));
  const { inverse } = matrices(E).solve(basis);
  return (x: number) => {
    if (x < q) {
      return x;
    }
    const values = [x, E.pow(x, q), E.pow(x, q * q)];
    const a = inverse.map((row) => row.reduce((s, c, j) => E.add(s, E.mul(c, values[j])), 0));
    if (a.some((y) => y >= q)) {
      throw new Error('Cubic coefficient did not descend');
    }
    return a[0] + q * (a[1] + q * a[2]);
  };
}

/** In the unitary A2 centralizer, the two nontrivial summands are
 * the natural three-space and its dual. On the former, scaling the
 * square of a regular nilpotent by a trace-zero element gives the
 * highest root element. The dual needs its negative. */
function transvection(tower: Fields, S: Matrix, U: Matrix, turns: readonly Rational[]) {
  const q = tower.base.size,
    K = tower.over(3),
    E = tower.over(6),
    a = matrices(K);
  const z = E.pow(E.generator, (E.size - 1) / (q * q - 1));
  const delta = E.add(z, E.neg(E.pow(z, q)));
  const values = turns.map((t) => E.at(t));
  const lambda = values.find((t) => values.filter((v) => v === t).length === 3);
  if (lambda === undefined) {
    throw new Error('Missing unitary A2 weight');
  }
  const c = cubic(E, K, q)(E.mul(delta, E.inverse(E.add(lambda, E.neg(E.inverse(lambda))))));
  const h = a.solve(S).inverse;
  const difference = table(8, (i, j) => K.add(S[i][j], K.neg(h[i][j])));
  const N = table(8, (i, j) => K.add(U[i][j], K.neg(Number(i === j))));
  const d = a.times(difference, a.times(N, N));
  const matrix = table(8, (i, j) => K.add(Number(i === j), K.mul(c, d[i][j])));
  return { matrix, c };
}

/** On the arm-first Steinberg section the three minuscule traces
 * are -a_i and the exterior square trace is -1-a_c. This recovers
 * the simply connected torus orbit in every characteristic. */
export function trialitySection(
  tower: Fields,
  roots: Pinning,
  phi: readonly number[],
  t: readonly Rational[],
  family: number,
  index: number,
) {
  const q = tower.base.size,
    E = tower.over(degree(t, q)),
    K = tower.over(3);
  const reduce = cubic(E, K, q);
  const turns = vectorTurns(roots, t);
  const e = Array<number>(9).fill(0);
  e[0] = 1;
  for (const [i, w] of turns.entries()) {
    const x = E.at(w);
    for (let j = i + 1; j > 0; j--) {
      e[j] = E.add(e[j], E.mul(x, e[j - 1]));
    }
  }
  const a = matrices(K);
  const parameters = Array<number>(4).fill(0);
  parameters[roots.central] = K.neg(K.add(1, reduce(e[2])));
  let node = roots.arms[2],
    w = t;
  for (let i = 0; i < 3; i++) {
    const trace = vectorTurns(roots, w).reduce((sum, y) => E.add(sum, E.at(y)), 0);
    parameters[node] = K.neg(reduce(trace));
    node = phi[node];
    w = phi.map((j) => w[j]);
  }
  if (parameters.some((x, i) => K.pow(parameters[phi[i]], q) !== x)) {
    throw new Error('The section digits do not descend by triality');
  }
  const section = roots.section(parameters);
  checkSpectrum(K, section, e.map(reduce));
  let exponent = BigInt(E.size);
  while (exponent < 8n) {
    exponent *= BigInt(E.size);
  }
  const semisimple = a.power(section, exponent),
    unit = identity(8);
  let unipotent = unit,
    coefficient: number | undefined;
  if (index !== 0) {
    unipotent = a.times(section, a.solve(semisimple).inverse);
    if (family === 9 && index === 1) {
      const result = transvection(tower, semisimple, unipotent, turns);
      unipotent = result.matrix;
      coefficient = result.c;
    }
  }
  if (
    !equal(a.power(semisimple, BigInt(E.size - 1)), unit) ||
    !equal(a.power(unipotent, exponent), unit) ||
    equal(unipotent, unit) !== (index === 0)
  ) {
    throw new Error('Wrong triality Jordan factors');
  }
  const steinberg = {
    parameters,
    exponent: String(exponent),
    ...(coefficient !== undefined && { transvection: coefficient }),
  };
  return { semisimple, unipotent, steinberg, word: [] };
}
