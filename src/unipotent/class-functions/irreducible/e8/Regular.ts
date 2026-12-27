import { CyclotomicNumber as Cyc } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { evenE7Green, fourier as seven } from '../e7/Green.js';
import type { Contribution } from '../e7/Tori.js';
import { invert, type Action } from '../e7/Weyl.js';
import type { EvenE8Class, EvenE8Character } from './Catalog.js';
import type { OddE8Field } from './odd/Green.js';
import type { EvenE8Domain } from './Domains.js';
import { fourier } from './Fourier.js';
import { frame, frobenius } from './Frames.js';
import { d4Slots, evenE8Green } from './Green.js';
import { mainIndex, relative, placements } from './Relative.js';
import { action, identity } from './Weyl.js';

const zero = new Value([]);
const minus = Uint8Array.from(identity, (i) => (i + 120) % 240);
function green(d: EvenE8Domain) {
  return evenE8Green({ qMod3: (d.field.qMod15 % 3) as 1 | 2 });
}
function supported(d: EvenE8Domain) {
  return d.record === 1 || mainIndex(d) !== -1;
}
function coefficients(r: EvenE8Character | EvenE8Character<OddE8Field>) {
  if (r.domain.record === 1) {
    return d4Slots.map((i) => fourier()[i - 1][r.indices[0]].toRational());
  }
  const f = frame(r.domain),
    k = mainIndex(r.domain);
  let weights = f[k].model.complementary.map((row) => row[r.indices[k]]);
  for (const [j, a] of f.entries()) {
    if (j !== k) {
      weights = weights.flatMap((w) =>
        a.model.rowLabels.map((_, i) => w.mul(Number(i === r.indices[j]))),
      );
    }
  }
  return weights;
}

function local(c: EvenE8Class) {
  const u = c.columns[0];
  if (c.domain.record === 1) {
    const table = green(c.domain);
    return d4Slots.map((i) => table.almost[i - 1][u]);
  }
  if (c.domain.record === 10) {
    return evenE7Green().intermediate.map((row) => Value.of(row[u]));
  }
  const f = frame(c.domain),
    k = mainIndex(c.domain),
    model = f[k].model;
  let B = model.complementary.map((row) =>
    row.reduce((s, x, j) => s.add(Value.of(model.values[j][c.columns[k]]).scale(x)), zero),
  );
  for (const [j, a] of f.entries()) {
    if (j !== k) {
      B = B.flatMap((v) => a.model.values.map((row) => v.mul(row[c.columns[j]])));
    }
  }
  return B;
}
const cache = new WeakMap<EvenE8Class, readonly Value[]>();
function induced(c: EvenE8Class) {
  let result = cache.get(c);
  if (result === undefined) {
    const b = local(c);
    if (b.every((x) => x.isZero)) {
      result = [];
    } else {
      result = relative(c.domain).columns.map((v) =>
        v.reduce((s, x, j) => s.add(b[j].scale(x)), zero),
      );
    }
    cache.set(c, result);
  }
  return result;
}

/** Inverse transposed induction coefficients, including the signed tensor factors. */
export function* d4Sources(
  r: EvenE8Character | EvenE8Character<OddE8Field>,
  sign: number,
): Generator<{ D: Action; weight: Rational }, void, void> {
  if (r.domain.record !== 1 && mainIndex(r.domain) === -1) {
    return;
  }
  const C = coefficients(r);
  if (C.every((x) => x.numerator === 0n)) {
    return;
  }
  const source = relative(r.domain);
  for (const [j, D] of source.representatives.entries()) {
    const weight = source.inverse[j]
      .reduce((s, v, k) => s.add(v.mul(C[k])), new Rational(0))
      .mul(sign);
    if (weight.numerator !== 0n) {
      yield { D, weight };
    }
  }
}
function* d4(
  r: EvenE8Character,
  c: EvenE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  const target = induced(c);
  if (target.length === 0) {
    return;
  }
  for (const { D, weight } of d4Sources(r, sign)) {
    const F = action(D);
    for (const { A, t } of placements(c.domain, D)) {
      const coefficient = target[t].scale(weight);
      if (coefficient.isZero) {
        continue;
      }
      if (r.domain.record === 1 || c.domain.record === 1) {
        yield { coefficient };
      } else {
        yield { coefficient, D: F, A: action(A) };
      }
    }
  }
}

// Slots 76,75 of E₇ induce to the ordered pairs 115–116,113–114.
// There are two fixed placements on a matching returned central line.
function* e7(
  r: EvenE8Character,
  c: EvenE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  const source = r.domain,
    target = c.domain;
  if (![1, 10].includes(source.record) || ![1, 10].includes(target.record)) {
    return;
  }
  const j = r.indices[0],
    u = c.columns[0];
  const D = invert(frobenius(source));
  const h = source.centralizer.F[7][7],
    k = target.centralizer.F[7][7];
  for (const [a, slot] of [115, 113].entries()) {
    if (target.record === 1) {
      const g = green(target);
      const weight = new Rational(sign * seven[75 - a][j], 6);
      yield { coefficient: g.almost[slot - 1][u].scale(h).add(g.almost[slot][u]).scale(weight) };
    } else if (u >= 68) {
      const value = new Value([Cyc.rootOfUnity(4, (-1) ** a * (u - 68))], 3.5);
      if (source.record === 1) {
        const S = fourier();
        yield { coefficient: value.scale(S[slot - 1][j].mul(k).add(S[slot][j])) };
      } else if (h === k) {
        const coefficient = value.scale(new Rational(sign * seven[75 - a][j], 6));
        for (const p of [identity, minus]) {
          yield { coefficient, D: action(D), A: action(p) };
        }
      }
    }
  }
}

/** Transfer of the regular systems from D₄ and the two fourth-root systems of E₇. */
export function* regular(
  r: EvenE8Character,
  c: EvenE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (!supported(r.domain) || !supported(c.domain)) {
    return;
  }
  yield* d4(r, c, sign);
  yield* e7(r, c, sign);
}
