import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { fourier as seven } from '../../e7/Green.js';
import type { Contribution } from '../../e7/Tori.js';
import { compose, invert, type Action } from '../../e7/Weyl.js';
import { fourier } from '../Fourier.js';
import { frame, frobenius } from '../Frames.js';
import { lineTransport } from '../Centres.js';
import { action, gram, identity, normalized, reflect } from '../Weyl.js';
import type { OddE8Character, OddE8Class, OddE8Domain } from './Catalog.js';

const minus = Uint8Array.from(identity, (i) => (i + 120) % 240);
interface Position {
  readonly A: Action;
  readonly D: Action;
  readonly v: number;
  readonly exchanged: boolean;
}
// Saturate the two chains and the singleton. The normal to the
// resulting E₇ is a root; on a type 20 return both orientations survive.
function positions(d: OddE8Domain): Position[] {
  const nodes = d.centralizer.simpleRootIndices;
  let omitted = -1;
  if (d.record === 4) {
    omitted = frame(d)[0].cycle[0][3];
  }
  if (d.record === 7) {
    omitted = frame(d)[1].cycle[0][3];
  }
  const K = nodes.filter((_, j) => j !== omitted);
  const axis = gram.slice(0, 120).findIndex((row) => K.every((j) => row[j] === 0));
  if (axis < 0) {
    throw new Error('Missing E₇ normal on ' + d.id);
  }
  const A = lineTransport(axis);
  const F = frobenius(d);
  function make(a: Action, h: Action, exchanged: boolean) {
    const D = compose(compose(a, compose(h, F)), invert(a));
    return { A: a, D, exchanged, v: gram[D[119]][119] / 2 };
  }
  const first = make(A, identity, false);
  if (d.record === 20) {
    return [first, make(compose(reflect(119), A), identity, false)];
  }
  const w = compose(normalized(nodes, minus), normalized(K, minus));
  return [first, make(A, w, true)];
}
const cache = new WeakMap<OddE8Domain, Position[]>();
function weight(r: OddE8Character, axis: number, v: number, sign: number) {
  const j = r.indices[0],
    d = r.domain;
  if (d.record === 1) {
    const S = fourier(),
      k = 114 - 2 * axis;
    return S[k][j]
      .mul(v)
      .add(S[k + 1][j])
      .div(2);
  }
  const a = seven[75 - axis][j] * sign;
  if (d.record === 2) {
    // P=(1,v), for 1 and St. The nonsplit induction preserves the labels.
    const extra = frame(d)[1].model;
    const t = extra.tori().find((t) => (-1) ** t.word.length === v)!;
    return Cyc.of(new Rational(a * extra.traces[t.row][r.indices[1]], 12));
  }
  if (frobenius(d)[119] % 120 !== 119 || v !== gram[frobenius(d)[119]][119] / 2) {
    return Cyc.of(0);
  }
  return Cyc.of(new Rational(a, 6));
}
/** The two induced E₇ coordinates, with the order-four source normalized
 * at the same rational regular element for the two relative positions. */
export function* quartic(
  r: OddE8Character,
  c: OddE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.quartic === undefined || ![1, 2, 10].includes(r.domain.record)) {
    return;
  }
  const d = c.domain;
  if (d.record === 4 && c.label.startsWith('73,')) {
    return;
  }
  let list = cache.get(d);
  if (list === undefined) {
    list = positions(d);
    cache.set(d, list);
  }
  for (const { A, D, v, exchanged } of list) {
    let green = q.pow(0);
    // Both rank-one blocks have lower restriction q³(1+v q).
    // The A₇ comparison negates the interchanging position.
    if (c.label.startsWith('5221,') || c.label.includes(',44@')) {
      green = q.mul(v).add(1).shift(3);
    }
    if (exchanged && d.record === 7) {
      green = green.neg();
    }
    for (const axis of [0, 1]) {
      const scalar = weight(r, axis, v, sign).mul(Cyc.rootOfUnity(4, (-1) ** axis * c.quartic));
      if (scalar.isZero) {
        continue;
      }
      const coefficient = Value.of(green).shift(3.5).scale(scalar);
      if (r.domain.record === 1) {
        yield { coefficient };
      } else {
        yield { coefficient, D: action(D), A: action(A) };
      }
    }
  }
}
