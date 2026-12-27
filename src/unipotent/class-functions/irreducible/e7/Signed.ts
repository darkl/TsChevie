import { CyclotomicNumber as Cyc } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { identity } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { e6Pairing } from '../e6/Green.js';
import type { EvenE7Character, EvenE7Class } from './Catalog.js';
import { action, frobenius, type EvenE7Domain } from './Domains.js';
import { frame } from './Factors.js';
import { evenE7Green, fourier } from './Green.js';
import { placements, relative } from './Placements.js';
import type { Contribution, ParentRow, ReturnColumn } from './Tori.js';

function hasBlock(d: EvenE7Domain) {
  return d.type.includes('D') || d.type.startsWith('E');
}
const zero = new Value([]);
const values = new WeakMap<EvenE7Class, readonly Value[]>();
// The A₁ index varies fastest in both the value column and the
// coefficient of the requested ordinary row.
function induced(c: EvenE7Class) {
  const existing = values.get(c);
  if (existing !== undefined) {
    return existing;
  }
  const [main, extra] = frame(c.domain);
  const u = c.columns[0];
  let B: Value[];
  if (c.domain.type === 'E7') {
    B = evenE7Green().intermediate.map((r) => Value.of(r[u]));
  } else {
    B = main.model.complementary.map((row) =>
      row.reduce((s, r, i) => s.add(Value.of(main.model.values[i][u]).scale(r)), zero),
    );
  }
  if (extra !== undefined) {
    const local = ['2', '11'].map((name) =>
      Value.of(extra.model.values[extra.model.rowLabels.indexOf(name)][c.columns[1]]),
    );
    B = B.flatMap((b) => local.map((a) => a.mul(b)));
  }
  const { induction: V } = relative(c.domain);
  const result = V.map((_, j) => B.reduce((s, b, i) => s.add(b.scale(V[i][j])), zero));
  values.set(c, result);
  return result;
}

/** Formula §5: expand a connected row in the signed induction basis,
 * tensoring the returning A₁ factors in their actual cycle order. */
export function* signedSources(
  r: ParentRow,
  sign: number,
): Generator<{ D: ReturnType<typeof frobenius>; weight: Rational }, void, void> {
  const factors = frame(r.domain);
  const k = factors.findIndex((f) => f.model.complementary.length !== 0);
  if (k < 0) {
    return;
  }
  let C = factors[k].model.complementary.map((row) => row[r.indices[k]]);
  if (C.every((v) => v.numerator === 0n)) {
    return;
  }
  for (const [j, f] of factors.entries()) {
    if (j === k) {
      continue;
    }
    const label = f.model.rowLabels[r.indices[j]];
    C = C.flatMap((x) => ['2', '11'].map((name) => x.mul(Number(name === label))));
  }
  const source = relative(r.domain);
  for (const [i, D] of source.representatives.entries()) {
    const weight = source.inverse[i]
      .reduce((s, v, j) => s.add(v.mul(C[j])), new Rational(0))
      .mul(sign);
    if (weight.numerator === 0n) {
      continue;
    }
    yield { D, weight };
  }
}
function* d4(
  r: EvenE7Character,
  c: EvenE7Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (!hasBlock(c.domain)) {
    return;
  }
  const target = induced(c);
  if (target.every((x) => x.isZero)) {
    return;
  }
  const sc = c.domain.field.isogeny === 'simply-connected';
  for (const { D, weight } of signedSources(r, sign)) {
    const F = action(D, sc);
    for (const { A, t } of placements(c.domain, D)) {
      const coefficient = target[t].scale(weight);
      if (coefficient.isZero) {
        continue;
      }
      if (r.domain.type === 'E7' || c.domain.type === 'E7') {
        yield { coefficient };
      } else {
        yield { coefficient, D: F, A: action(A, sc) };
      }
    }
  }
}

function cubicPair(
  slot: number,
  j: number,
  S: readonly (readonly number[])[],
  index: number,
  gap: number,
) {
  const z = Cyc.rootOfUnity(3, j);
  return z
    .mul(S[index][slot])
    .add(z.conjugate().mul(S[index + gap][slot]))
    .mul(new Rational(1, 6));
}

// The common A₂³ closure is the standard E₆ on the first six roots.
// The two rational placements act by ±1 on its quotient line.
const negative = identity(7).map((row) => row.map((x) => -x));
/** Cubic pair from the two E₆ Levi returns, including the characteristic-three specialization. */
export function* cubic(
  r: ParentRow,
  c: ReturnColumn & { readonly cubic?: number },
  sign: number,
): Generator<Contribution, void, void> {
  const j = c.cubic;
  if (j === undefined) {
    return;
  }
  const slot = r.indices[0];
  const line = c.domain.type === 'A2+A2+A2' || c.domain.type === 'E6';
  const delta = action(frobenius(c.domain), false)[6][6];
  const short =
    (c.domain.type === 'E7' && c.columns[0] === 54 + j) ||
    (c.domain.type === 'A2+A5' &&
      frame(c.domain).some((f, i) => f.model.classLabels[c.columns[i]] === '33'));
  if (r.domain.type === 'E7') {
    const first = cubicPair(slot, j, fourier, 70, 2);
    const second = cubicPair(slot, j, fourier, 71, 2);
    if (line) {
      yield { coefficient: Value.of(q.pow(3)).scale(first.mul(delta).add(second)) };
    } else if (short) {
      yield {
        coefficient: Value.of(q.pow(5))
          .scale(second)
          .add(Value.of(q.pow(6)).scale(first)),
      };
    } else {
      yield { coefficient: Value.of(q.pow(3)).scale(second) };
    }
  } else if (r.domain.type === 'E6') {
    const epsilon = ([1, -1] as const)[Number(r.domain.centralizer.phi[0] !== 0)];
    const weight = cubicPair(slot, j, e6Pairing(epsilon), 28, 1).mul(sign);
    if (weight.isZero) {
      return;
    }
    const coefficient = Value.of(q.pow(3)).scale(weight);
    if (line) {
      if (epsilon === delta) {
        const D = c.domain.centralizer.F;
        yield { coefficient, D };
        yield { coefficient, D, A: negative };
      }
    } else if (short) {
      yield { coefficient: Value.of(q.pow(5).mul(q.mul(epsilon).add(1))).scale(weight) };
    } else {
      yield { coefficient };
    }
  }
}

/** Signed induction, the two cubic pairs and the exceptional order-four pair. */
export function* corrections(
  r: EvenE7Character,
  c: EvenE7Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (!hasBlock(r.domain)) {
    return;
  }
  if (c.cubic !== undefined) {
    yield* cubic(r, c, sign);
    return;
  }
  yield* d4(r, c, sign);
  if (r.domain.type === 'E7' && c.domain.type === 'E7' && c.columns[0] >= 68) {
    const j = c.columns[0] - 68;
    const slot = r.indices[0];
    const z = Cyc.rootOfUnity(4, j);
    const coefficient = z
      .mul(fourier[75][slot])
      .add(z.conjugate().mul(fourier[74][slot]))
      .mul(new Rational(1, 6));
    yield { coefficient: new Value([coefficient], 3.5) };
  }
}
