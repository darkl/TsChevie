// Independent induced-character calculation over F4. No runtime character
// formula or compressed GL row is used. See docs/split-sl-traces.md, (4).
import assert from 'node:assert/strict';
import { CyclotomicNumber } from '../../../src/algebra/CyclotomicNumber.js';
import { primitiveField, digits } from './FiniteField.ts';
import { identity, inverse, product } from './MatrixClasses.ts';

type Matrix = readonly (readonly number[])[];
type Vector = readonly number[];

export function sl3FourProjector(): readonly [CyclotomicNumber, CyclotomicNumber] {
  const F = primitiveField(2, 2),
    alpha = F.generator;
  const vectorCode = (v: Vector): number => v.reduce((sum, x, i) => sum + x * 4 ** i, 0);
  const normalize = (v: Vector): number[] => {
    const first = v.find((x) => x !== 0);
    assert(first !== undefined);
    return v.map((x) => F.mul(x, F.inverse(first)));
  };
  const points = [
    ...new Map(
      Array.from({ length: 63 }, (_, i) => normalize(digits(i + 1, 4, 3))).map((v) => [
        vectorCode(v),
        v,
      ]),
    ).values(),
  ];
  assert.equal(points.length, 21);
  const dot = (v: Vector, w: Vector): number =>
    v.reduce((sum, x, i) => F.add(sum, F.mul(x, w[i])), 0);
  const logs = new Map(Array.from({ length: 3 }, (_, i) => [F.pow(alpha, i), i]));
  const flags = points.flatMap((v) => points.filter((w) => dot(v, w) === 0).map((w) => ({ v, w })));
  assert.equal(flags.length, 105);
  const eigen = (v: Vector, image: Vector): number | undefined => {
    const j = v.findIndex((x) => x !== 0),
      lambda = F.mul(image[j], F.inverse(v[j]));
    if (lambda === 0 || v.some((x, i) => F.mul(x, lambda) !== image[i])) return undefined;
    return lambda;
  };
  // Stable line L and covector w with kernel P give the first and third
  // diagonal entries of y. det(y)=1 gives theta(diag)=chi(lambda3/lambda1).
  const character = (y: Matrix): number[] => {
    const sums = [0, 0, 0];
    const lines = points.map((v) =>
      eigen(
        v,
        y.map((row) => dot(row, v)),
      ),
    );
    const planes = points.map((w) =>
      eigen(
        w,
        y[0].map((_, j) =>
          dot(
            w,
            y.map((row) => row[j]),
          ),
        ),
      ),
    );
    for (const { v, w } of flags) {
      const l = lines[points.indexOf(v)],
        r = planes[points.indexOf(w)];
      if (l !== undefined && r !== undefined) {
        const power = logs.get(F.mul(r, F.inverse(l)));
        assert(power !== undefined);
        sums[power]++;
      }
    }
    return sums;
  };
  assert.deepEqual(character(identity(3)), [105, 0, 0]);
  const U = Array.from({ length: 64 }, (_, code) => {
    const a = identity(3),
      values = digits(code, 4, 3);
    a[0][1] = values[0];
    a[0][2] = values[1];
    a[1][2] = values[2];
    return a;
  });
  const projected = (y: Matrix): number[] => {
    const sums = [0, 0, 0];
    for (const u of U) {
      const t = F.add(u[0][1], u[1][2]);
      const trace = F.add(t, F.pow(t, 2));
      assert(trace === 0 || trace === 1);
      const value = character(product(y, u, F));
      value.forEach((c, i) => {
        sums[i] += (-1) ** trace * c;
      });
    }
    return sums;
  };
  assert.deepEqual(projected(identity(3)), [64, 0, 0]);
  const encode = (a: Matrix): number => vectorCode(a.flat());
  const decode = (code: number): number[][] => {
    const flat = digits(code, 4, 9);
    return [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)];
  };
  const generators: number[][][] = [];
  for (const i of [0, 1])
    for (const t of [1, alpha]) {
      const x = identity(3);
      x[i][i + 1] = t;
      generators.push(x);
    }
  const cyclic = [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ];
  const diagonal = identity(3);
  diagonal[0][0] = alpha;
  const moves = [cyclic, diagonal].map((x) => ({ x, inverse: inverse(x, F) }));
  const u = identity(3);
  u[0][1] = u[1][2] = 1;
  const seen = new Uint8Array(4 ** 9),
    pending = [encode(u)];
  seen[pending[0]] = 1;
  const sums = Array.from({ length: 2 }, () => [0, 0, 0]);
  let count = 0;
  for (const start of pending) {
    if (seen[start] > 3) continue;
    const exponent = seen[start] - 1,
      orbit = [start];
    seen[start] += 3;
    for (const code of orbit) {
      const a = decode(code);
      for (const x of generators) {
        // In characteristic two these transvections are self-inverse.
        const next = encode(product(product(x, a, F), x, F));
        if (seen[next] < 4) {
          assert(seen[next] === 0 || seen[next] === exponent + 1);
          seen[next] = exponent + 4;
          orbit.push(next);
        }
      }
      moves.forEach(({ x, inverse: xi }, i) => {
        const next = encode(product(product(x, a, F), xi, F)),
          label = (exponent + i) % 3;
        if (seen[next] === 0) {
          seen[next] = label + 1;
          pending.push(next);
        }
        assert.equal((seen[next] - 1) % 3, label);
      });
    }
    count += orbit.length;
    const j = projected(decode(start));
    for (const [i, sum] of sums.entries())
      for (let k = 0; k < 3; k++) {
        sum[(k + 6 - exponent * (i + 1)) % 3] += orbit.length * j[k];
      }
  }
  assert.equal(count, 3780);
  const result = sums.map((sum) => new CyclotomicNumber(3, sum).mul(105).div(count * 64));
  return [result[0], result[1]];
}
