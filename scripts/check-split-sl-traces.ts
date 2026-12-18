// Independent Schur-projector calculation for the two repeated-quadratic
// GL4(3) rows. Run with Node's native TypeScript support. See the proof in
// docs/split-sl-traces.md. Matrices are flat, row-major and over F3.
import assert from 'node:assert/strict';

type Matrix = readonly number[];
type Pair = readonly [number, number];

function identity(): number[] {
  return Array.from({ length: 16 }, (_, i) => Number(i % 5 === 0));
}

function product(a: Matrix, b: Matrix): number[] {
  const m = Array<number>(16);
  for (let i = 0; i < 16; i += 4) {
    for (let j = 0; j < 4; j++) {
      m[i + j] =
        (a[i] * b[j] + a[i + 1] * b[j + 4] + a[i + 2] * b[j + 8] + a[i + 3] * b[j + 12]) % 3;
    }
  }
  return m;
}

function encode(a: Matrix): number {
  let code = 0;
  for (const x of a) {
    code = 3 * code + x;
  }
  return code;
}

function decode(code: number): number[] {
  const a = Array<number>(16);
  for (let i = 15; i >= 0; i--) {
    a[i] = code % 3;
    code = Math.floor(code / 3);
  }
  return a;
}

function nullity(a: Matrix): number {
  const b = a.slice();
  let row = 0;
  for (let j = 0; j < 4; j++) {
    let k = row;
    while (k < 16 && b[k + j] === 0) {
      k += 4;
    }
    if (k === 16) {
      continue;
    }
    for (let l = j; l < 4; l++) {
      [b[k + l], b[row + l]] = [b[row + l], b[k + l]];
    }
    for (k = row + 4; k < 16; k += 4) {
      const c = 3 - ((b[k + j] * b[row + j]) % 3);
      for (let l = j; l < 4; l++) {
        b[k + l] = (b[k + l] + c * b[row + l]) % 3;
      }
    }
    row += 4;
  }
  return 4 - row / 4;
}

function shift(a: Matrix, c: number): number[] {
  const x = a.slice();
  for (let j = 0; j < 16; j += 5) {
    x[j] = (x[j] + c) % 3;
  }
  return x;
}

// Zelingher, arXiv:2507.06394v2, Appendix B, Table 1 at theta(generator)=i.
// The complementary row is Speh minus X_(4), by the S2 character table.
// Inputs have determinant one. No special-linear values enter this function.
function rows(a: Matrix): Pair {
  const plus = shift(a, 2),
    minus = shift(a, 1);
  const p = nullity(plus),
    m = nullity(minus);
  if (p && m) {
    // Either two rational double roots, or distinct rational simple roots
    // plus an irreducible quadratic. The latter has value zero.
    if (nullity(product(plus, plus)) !== 2) {
      return [0, 0];
    }
    const both = (p === 2 ? -2 : 1) * (m === 2 ? -2 : 1);
    return [both, both];
  }
  const square = product(a, a);
  const normOne = nullity(shift(square, 1));
  if (p || m) {
    const size = p + m;
    const nil = p ? plus : minus;
    const twice = product(nil, nil);
    const doubleKernel = nullity(twice);
    if (nullity(product(twice, twice)) < 4) {
      // A quadratic of norm one with a rational double root, or a cubic.
      const both = normOne ? -2 * (size === 2 ? -2 : 1) : 0;
      return [both, both];
    }
    const speh = size === 2 && doubleKernel === 4 ? 7 : [0, 1, -2, -2, 52][size];
    return [speh, speh - [0, 1, -2, 16, -416][size]];
  }
  if (normOne) {
    // Two copies of a root of X^2+1. The Frobenius sum is -2.
    return normOne === 4 ? [12, 28] : [3, 1];
  }
  // The remaining quadratics are X^2 +/- X - 1. Both Frobenius sums vanish.
  const x = shift(square, 2);
  const left = nullity(x.map((v, i) => (v + a[i]) % 3));
  const right = nullity(x.map((v, i) => (v + 2 * a[i]) % 3));
  if (left && right) {
    return [0, 0];
  }
  if (left || right) {
    return left + right === 4 ? [8, -8] : [-1, 1];
  }
  // Irreducible quartic of norm one. theta(N_4:2(x)) = x^20 in {1,-1}.
  const fourth = product(square, square);
  const tenth = product(product(fourth, fourth), square);
  const value = product(tenth, tenth)[0] === 1 ? 2 : -2;
  return [value, -value];
}

function upper(): Matrix[] {
  return Array.from({ length: 729 }, (_, code) => {
    const a = identity();
    for (const j of [1, 2, 3, 6, 7, 11]) {
      a[j] = code % 3;
      code = Math.floor(code / 3);
    }
    return a;
  });
}

const U = upper();

// J_chi(y) = sum_{u in U} psi(u)^-1 chi(yu). Accumulate the coefficients
// of 1, zeta_3, zeta_3^2 before using their one integral relation.
function projected(y: Matrix): readonly [number, number, number, number] {
  const speh = [0, 0, 0],
    other = [0, 0, 0];
  for (const u of U) {
    const [s, t] = rows(product(y, u));
    const phase = 6 - u[1] - u[11];
    speh[phase % 3] += s;
    other[(phase - u[6]) % 3] += t;
  }
  return [speh[0] - speh[2], other[0] - other[2], speh[1] - speh[2], other[1] - other[2]];
}

// Sweep conjugates by the upper simple transvections and a 4-cycle.
// Together they generate GL4(3). J is constant under U conjugation,
// so evaluate it just once per U orbit.
function trace(g: Matrix): Pair {
  const seen = new Int8Array(3 ** 16);
  const pending = [encode(g)];
  seen[pending[0]] = 1;
  let count = 0,
    sumS = 0,
    sumT = 0,
    imagS = 0,
    imagT = 0;
  for (const start of pending) {
    if (Math.abs(seen[start]) !== 1) {
      continue;
    }
    const sign = seen[start];
    const orbit = [start];
    seen[start] = 2 * sign;
    for (const key of orbit) {
      const a = decode(key);
      for (let i = 0; i < 3; i++) {
        const b = a.slice();
        for (let j = 0; j < 4; j++) {
          b[4 * i + j] = (b[4 * i + j] + b[4 * (i + 1) + j]) % 3;
        }
        for (let j = 0; j < 16; j += 4) {
          b[j + i + 1] = (b[j + i + 1] + 2 * b[j + i]) % 3;
        }
        const next = encode(b);
        if (Math.abs(seen[next]) < 2) {
          assert(seen[next] === 0 || seen[next] === sign);
          seen[next] = 2 * sign;
          orbit.push(next);
        }
      }
      const next = encode(a.map((_, i) => a[((i + 4) % 16) + (i % 4 === 3 ? -3 : 1)]));
      if (!seen[next]) {
        seen[next] = -sign;
        pending.push(next);
      }
      assert.equal(Math.sign(seen[next]), -sign);
    }
    const [s, t, s1, t1] = projected(decode(start));
    imagS += sign * orbit.length * s1;
    imagT += sign * orbit.length * t1;
    count += orbit.length;
    sumS += sign * orbit.length * s;
    sumT += sign * orbit.length * t;
  }
  assert.deepEqual([imagS, imagT], [0, 0]);
  assert.equal(count, 24261120 / 72);
  return [(52 * sumS) / (count * U.length), (468 * sumT) / (count * U.length)];
}

assert.deepEqual(rows(identity()), [52, 468]);
assert.deepEqual(projected(identity()), [729, 729, 0, 0]);
// In the order (bottom_1, top_1, bottom_2, top_2), u=diag(J2,J2).
// The companion of X^2-X-1 acts on the two chains.
const s = [0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
const u = identity();
u[1] = u[11] = 1;
const g = product(s, u);
assert.deepEqual(product(u, s), g);
assert.deepEqual(rows(s), [8, -8]);
assert.deepEqual(rows(g), [-1, 1]);
const ordered = trace(g);
console.log('Mixed traces in Speh, complement order', ordered);
assert.deepEqual(ordered, [3, -3]);

// The companion of (X²+1)² has a different origin. Its actual
// unipotent part c^4 has upper-chain basis (e1+e3,e1,e2+e4,e2).
const c = [0, 0, 0, 2, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0];
const P = [1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0];
const c2 = product(c, c);
assert.deepEqual(product(product(c2, c2), P), product(P, u));
assert.deepEqual(rows(c), [3, 1]);
const companion = trace(c);
console.log('Companion traces in Speh, complement order', companion);
assert.deepEqual(companion, [-3, 3]);
