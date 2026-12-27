import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../algebra/CyclotomicNumber.js';
import { q, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { reflectionWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { pureGreen } from '../e6/cubic/Green.js';
import { e6Pairing } from '../e6/Green.js';
import { fourier as seven } from '../e7/Green.js';
import type { Contribution } from '../e7/Tori.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import type { EvenE8Character, EvenE8Class } from './Catalog.js';
import { fourier } from './Fourier.js';
import { frame, frobenius } from './Frames.js';
import { cubicPositions, planes, planeType } from './Planes.js';
import { ambient, permutation } from './Reflection.js';
import { action } from './Weyl.js';

const slots = [
  [142, 143, 144, 145, 152, 153],
  [148, 149, 150, 151, 146, 147],
];
// Columns in the order 1,r,−r,−c,c,−1 (Theorem 4.1).
const V = [
  [1, 1, 1, 1, 1, 1],
  [1, -1, 1, -1, 1, -1],
  [1, 1, -1, -1, 1, -1],
  [1, -1, -1, 1, 1, 1],
  [2, 0, 0, 1, -1, -2],
  [2, 0, 0, -1, -1, 2],
];
const z = [12, 4, 4, 6, 6, 12];
function delta(c: EvenE8Class): 1 | -1 {
  if (c.domain.field.qMod15 % 3 === 1) {
    return 1;
  }
  return -1;
}

/** Equations (6) and (7) on the marked fibre, with the cubic character removed. */
export function mixedGreen(c: EvenE8Class, t: number, d: number): Poly {
  const { record } = c.domain;
  const u = c.columns[0];
  if (record === 3) {
    return pureGreen([0, 2, 3, 5, 4, 1][t], u, undefined).shift(1);
  }
  if (record === 17) {
    const factors = frame(c.domain);
    const j = factors.findIndex((f) => f.cycle[0].length === 1);
    if (factors[j].model.classLabels[c.columns[j]] === '11') {
      return q.mul(d).add(1).shift(3);
    }
  }
  if (record === 22 && c.label.includes('33')) {
    return q.mul(d).add(1).shift(5);
  }
  if (record === 8) {
    const a = q.mul(delta(c));
    const trace = delta(c) * [2, 0, 0, 1, -1, -2][t];
    const name = frame(c.domain)[0].model.classLabels[u];
    if (name === '63') {
      return a.mul(trace).add(1).shift(5);
    }
    if (name === '333') {
      return a
        .add(a.pow(2))
        .mul(trace)
        .add(a.pow(3).mul((-1) ** Number(trace === 0)))
        .add(1)
        .shift(9);
    }
  }
  return q.pow(3);
}

interface Source {
  readonly D: Action;
  readonly weight: Cyc;
}
// For E₆A₂ the extra factor takes exactly the three returns of
// Theorem 6.1. Use the same ordered P/z as in the torus projection.
function* sources(r: EvenE8Character, axis: number): Generator<Source, void, void> {
  const d = r.domain,
    j = r.indices[0];
  if (d.record === 1) {
    const S = fourier();
    for (const [i, n] of z.entries()) {
      const weight = slots[axis]
        .reduce((a, b, k) => a.add(S[b - 1][j].conjugate().mul(V[k][i])), Cyc.of(0))
        .mul(new Rational(1, n));
      if (!weight.isZero) {
        yield { D: planes().find((p) => planeType(p) === i)!, weight };
      }
    }
    return;
  }
  const F = invert(frobenius(d));
  if (d.record === 10) {
    const k = 70 + 2 * axis;
    // The second internal line is opposition in E₇ followed by
    // opposition in E₆. Its E₆ diagram action exchanges nodes 1,6.
    for (const h of [1, -1]) {
      const p = planes().find(
        (g) =>
          g[0] === 5 &&
          ambient.roots[g[6]][7] === 0 &&
          ambient.roots[g[7]][7] === 1 &&
          ambient.roots[g[6]][6] === -1,
      )!;
      let D = F;
      if (h === -1) {
        D = compose(p, F);
      }
      yield { D, weight: Cyc.of(new Rational(seven[k][j] - h * seven[k + 1][j], 12)) };
    }
    return;
  }
  const graph = ([1, -1] as const)[Number(F[0] !== 0)];
  const weight = Cyc.of(new Rational(e6Pairing(graph)[28 + axis][j], 6));
  if (weight.isZero) {
    return;
  }
  const extra = frame(d)[1];
  if (extra === undefined) {
    yield { D: F, weight };
    return;
  }
  const base = extra.cycle[0].map((i) => d.centralizer.simpleRootIndices[i]);
  for (const t of extra.model.tori()) {
    const a = extra.model.traces[t.row][r.indices[1]];
    if (a !== 0) {
      const w = permutation(t.word.flatMap((i) => reflectionWord(ambient, base[i])));
      yield { D: compose(F, invert(w)), weight: weight.mul(new Rational(a, t.denominator)) };
    }
  }
}

/** The twelve ordered cubic coordinates with individual placement phases. */
export function* cubic(
  r: EvenE8Character,
  c: EvenE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.cubic === undefined || ![1, 3, 10, 11, 27].includes(r.domain.record)) {
    return;
  }
  for (const axis of [0, 1]) {
    const phase = Cyc.rootOfUnity(3, (-1) ** axis * c.cubic).mul(sign);
    for (const { D, weight } of sources(r, axis)) {
      if (weight.isZero) {
        continue;
      }
      const t = planeType(D);
      for (const pos of cubicPositions(c.domain, D)) {
        const coefficient = Value.of(mixedGreen(c, t, pos.internal)).scale(phase.mul(weight));
        if (r.domain.record === 1) {
          yield { coefficient };
        } else {
          yield { coefficient, D: action(pos.D), A: action(pos.A) };
        }
      }
    }
  }
}

/** The eight mixed cuspidal terms, ordered by the actual powers of the marked semisimple component. */
export function cuspidal(slot: number, c: EvenE8Class): Value {
  const S = fourier();
  if (c.quintic !== undefined) {
    let w = Cyc.of(0);
    for (let k = 1; k <= 4; k++) {
      w = w.add(S[163 - k][slot].conjugate().mul(Cyc.rootOfUnity(5, k * c.quintic)));
    }
    return new Value([w], 4);
  }
  const u = c.columns[0];
  if (c.domain.record === 3 && c.cubic !== undefined && [21, 22, 26, 27].includes(u)) {
    const sign = delta(c) * (-1) ** Number(u === 22 || u === 27);
    let plus = 159,
      degree = 7;
    if (u >= 26) {
      plus = 156;
      degree = 4;
    }
    const z = Cyc.rootOfUnity(3, c.cubic);
    const w = S[plus - 1][slot]
      .conjugate()
      .mul(z)
      .add(S[plus - 2][slot].conjugate().mul(z.conjugate()));
    return new Value([w.mul(sign)], degree);
  }
  return new Value([]);
}
