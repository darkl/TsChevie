import type {
  OrdinaryE6Group,
  OrdinaryE7Group,
  OrdinaryFamily,
  OrdinaryFamilyPoint,
  OrdinaryExceptionalCentre,
  OrdinaryPolynomial,
} from '../../index.js';
import { Rational } from '../../../algebra/Rational.js';
import { moduloOne, pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { coefficients } from '../../../unipotent/class-functions/selection/Multiplicity.js';
import { turn } from '../../../unipotent/class-functions/selection/Exact.js';
import type { Module } from './Module.js';

export type Group = OrdinaryE6Group | OrdinaryE7Group;

// The Smith chart fixes a lift *before* reduction modulo one. An
// integer change in a projected coordinate can translate a central lift.
function chart(d: OrdinaryExceptionalCentre, q: number, point: OrdinaryFamilyPoint) {
  const { numerator, denominator } = d.charts[point.point.classChart ?? 0];
  const k = (point.point.classCoordinates ?? []).map(BigInt);
  const v = [1n, ...k.slice(Number(d.quadratic !== undefined))];
  function at(p: OrdinaryPolynomial) {
    return coefficients(p).evaluate(BigInt(q)).toBigInt();
  }
  const n = at(denominator);
  const y = numerator.map(
    (row) =>
      new Rational(
        row.reduce((s, p, i) => s + at(p) * v[i], 0n),
        n,
      ),
  );
  const reduced = point.expanded!.turns.map(turn);
  if (y.some((x, i) => !moduloOne(x).equals(reduced[i]))) {
    throw new Error('Inconsistent E-series chart');
  }
  return { y, k };
}

function returned(
  m: Module,
  twisted: boolean,
  word: readonly number[],
  x: readonly Rational[],
  q: number,
) {
  let r = x.map((a) => a.mul(q));
  if (twisted) {
    r = m.graph.map((i) => r[i]);
  }
  for (const i of word.slice().reverse()) {
    r[i] = r[i].sub(pairing(m.K[i], r));
  }
  return r.map((a, i) => moduloOne(a.sub(x[i])));
}

/** Compute the lift on the weight lattice and the scalar by which to
 * multiply its minuscule action. The resulting central defect is zero,
 * including on the nonlifting cosets of the projective groups. */
export function lift(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
) {
  const d = f.domain;
  if (d.kind !== 'exceptional-centre' || d.embedding === undefined) {
    throw new Error('Expected an embedded E-type centre');
  }
  const { y, k } = chart(d, q, point);
  const twisted = g.kind === 'e6' && g.form === 'twisted';
  const delta = 1 - 2 * Number(twisted);
  const N = BigInt(q) - BigInt(delta);
  let L = 3;
  if (m.rank === 7) {
    L = 2;
  }
  const direct = g.kind === 'e7' && g.characteristic === 2 && g.isogeny !== 'adjoint';
  let x = y;
  if (!direct) {
    x = m.dual.map((row) => row.reduce((s, c, i) => s.add(c.mul(y[i])), new Rational(0)));
  }
  const obstruction = returned(m, twisted, d.embedding.twist, x, q);
  const e = obstruction[m.node];
  let scalar = new Rational(0),
    translation = new Rational(0);
  if (N % BigInt(L) !== 0n) {
    // Unique rational lift, also when the centre is infinitesimal.
    translation = e.mul(delta * (1 - 2 * Number(N % BigInt(L) === 1n)));
    if (g.isogeny === 'regular') {
      const digit = k[k.length - 1];
      scalar = new Rational(digit, N);
      if (g.kind === 'e6') {
        scalar = scalar.neg();
      }
    }
  } else if (g.kind === 'e6') {
    const residue = e.mul(3).toBigInt();
    if (d.cubic !== undefined && BigInt(d.cubic.residue) !== residue) {
      throw new Error('Inconsistent cubic obstruction');
    }
    const mark = f.marks.find((t) => t.kind === 'e6-column');
    translation = new Rational(mark?.lift ?? 0, 3);
    let l = 0n;
    if (g.isogeny === 'regular') {
      l = k[k.length - 1];
    }
    scalar = new Rational(-BigInt(delta) * residue - 3n * l, 3n * N);
  } else {
    scalar = new Rational(k[0], 2n * N);
  }
  x = x.map((a, i) => moduloOne(a.add(translation.mul(m.charge[i]))));
  const check = returned(m, twisted, d.embedding.twist, x, q);
  const shift = scalar.mul(N * BigInt(delta));
  if (check.some((a, i) => a.add(shift.mul(m.charge[i])).denominator !== 1n)) {
    throw new Error('The weight lift and the scalar have different Frobenius defects');
  }
  const turns = m.weights.map((w) => moduloOne(pairing(w, x).add(scalar)));
  return { x, scalar: moduloOne(scalar), twisted, turns };
}
