// An independent GU4(3) plane model. No Green function, compressed row
// or SU character table enters this trace. See docs/unitary-clifford-traces.md.
import assert from 'node:assert/strict';
import { digits, primitiveField } from './FiniteField.js';

type Vector = readonly number[];
type Plane = readonly [Vector, Vector];
type Action = (x: Vector) => Vector;

const field = primitiveField(3, 2);
const elements = Array.from({ length: 9 }, (_, i) => i);
const addition = elements.map((x) => elements.map((y) => field.add(x, y)));
const multiplication = elements.map((x) => elements.map((y) => field.mul(x, y)));
const add = (a: number, b: number) => addition[a][b];
const mul = (a: number, b: number) => multiplication[a][b];
const sub = (a: number, b: number) => add(a, mul(2, b));
const powers = Array.from({ length: 8 }, (_, i) => field.pow(field.generator, i));
const imaginary = powers[2];
const gram = [imaginary, powers[6], imaginary, powers[6]];

function pairing(x: Vector, y: Vector) {
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    sum = add(sum, mul(mul(mul(x[i], x[i]), x[i]), mul(gram[i], y[3 - i])));
  }
  return sum;
}

function isotropicPlanes() {
  const planes: Plane[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 4; j++) {
      // The two rows are in reduced echelon form with pivots i,j.
      for (let code = 0; code < 9 ** (5 - i - j); code++) {
        const values = digits(code, 9, 5 - i - j);
        const x = [0, 0, 0, 0],
          y = [0, 0, 0, 0];
        x[i] = y[j] = 1;
        let k = 0;
        for (let l = i + 1; l < 4; l++) {
          if (l !== j) x[l] = values[k++];
          if (l > j) y[l] = values[k++];
        }
        if (pairing(x, x) === 0 && pairing(x, y) === 0 && pairing(y, y) === 0) {
          planes.push([x, y]);
        }
      }
    }
  }
  assert.equal(planes.length, 112);
  return planes;
}

function volume(x: Vector, y: Vector, z: Vector, w: Vector) {
  const a = [x.slice(), y.slice(), z.slice(), w.slice()];
  let det = 1;
  for (let i = 0; i < 4; i++) {
    const row = a.findIndex((r, j) => j >= i && r[i] !== 0);
    if (row < 0) return 0;
    if (row !== i) {
      [a[row], a[i]] = [a[i], a[row]];
      det = mul(2, det);
    }
    det = mul(det, a[i][i]);
    const inv = field.inverse(a[i][i]);
    for (let j = i + 1; j < 4; j++) {
      const t = mul(inv, a[j][i]);
      for (let k = i; k < 4; k++) a[j][k] = sub(a[j][k], mul(t, a[i][k]));
    }
  }
  return det;
}

function trace(planes: readonly Plane[], g: Action) {
  // Count eighth roots and reduce with zeta_8^4 = -1.
  const counts = [0, 0, 0, 0];
  for (const [x, y] of planes) {
    const z = g(x),
      w = g(y);
    const det = volume(x, y, z, w);
    if (det === 0) continue;
    const b = sub(mul(pairing(x, z), pairing(y, w)), mul(pairing(x, w), pairing(y, z)));
    const power = powers.indexOf(mul(mul(det, det), field.inverse(b)));
    assert(power >= 0);
    counts[power % 4] += power < 4 ? 1 : -1;
  }
  assert.deepEqual(counts.slice(1), [0, 0, 0]);
  return counts[0] / 9;
}

/** Compute all three trace differences with one common intertwiner sign. */
export function unitaryPlaneTraces(): readonly number[] {
  const planes = isotropicPlanes();
  // Upper shift X, with f(X)=1+X-X^2+X^3 in characteristic three.
  const regular: Action = ([a, b, c, d]) => [
    add(sub(add(a, b), c), d),
    sub(add(b, c), d),
    add(c, d),
    d,
  ];
  const cut: Action = ([a, b, c, d]) => [add(a, b), b, add(c, d), d];
  const mixed: Action = (v) => {
    const [a, b, c, d] = cut(v);
    return [c, d, a, b];
  };
  const values = [regular, cut, mixed].map((g) => trace(planes, g));
  const sign = Math.sign(values[0]);
  return values.map((v) => -sign * v);
}
