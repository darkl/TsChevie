import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { rationalValue } from '../../../../green/factorization/GreenPolynomials.js';
import { fourier } from '../Fourier.js';
import { uniform } from '../Uniform.js';
import { oddE8Catalog, type OddE8Class } from './Catalog.js';
import { quadratic } from './Quadratic.js';

const zero = new Value([]);
const partials = new WeakMap<OddE8Class, Value>();

// Determine q^{-N}P(q) modulo 4 or 8. For P with denominator D work
// modulo 4D or 8D before dividing. Check every lift of the field
// branch to this precision. Each odd residue is its own inverse here.
function residue(c: OddE8Class, value: Value, power: number, bits: 2 | 3) {
  const p = rationalValue(value.toRationalPolynomial());
  const modulus = (1n << BigInt(bits)) * p.denominator;
  const first = BigInt(c.domain.field.qMod60) % modulus;
  const at = (r: bigint) => BigInt.asUintN(bits, p.evaluate(r).toBigInt() * r ** BigInt(power % 2));
  const result = at(first);
  for (let r = (first + 60n) % modulus; r !== first; r = (r + 60n) % modulus) {
    if (at(r) !== result) {
      throw new Error('Incompatible residue lifts on ' + c.label);
    }
  }
  return Number(result);
}

function partial(c: OddE8Class) {
  let result = partials.get(c);
  if (result === undefined) {
    const r = oddE8Catalog(c.domain.field).characters[52];
    let B = zero;
    for (const t of uniform(r, c, 1, false)) {
      B = B.add(t.coefficient);
    }
    for (const t of quadratic(r, c, 1)) {
      B = B.add(t.coefficient);
    }
    result = B;
    partials.set(c, result);
  }
  return result;
}
function sign(c: OddE8Class, power: number, denominator: number) {
  const a = residue(c, partial(c).scale(-denominator), power, 2);
  if (a === 1 || a === 3) {
    return 2 - a;
  }
  throw new Error('Inconsistent rational trace at ' + c.label);
}
function orthogonal(c: OddE8Class) {
  return c.domain.record === 9 && c.label.startsWith('7531(');
}
function primitive(c: OddE8Class) {
  return c.domain.record === 4 && c.label.startsWith('73,4@');
}
/** Remaining order-six, involutory and primitive fourth-order terms in odd characteristic.
 * On 73,4 the intrinsic origin is the unique class with positive real A₁₆₄.
 * Its quadratic sign is positive since B=(q+βq³)/4 there.
 */
export function exceptional(slot: number, c: OddE8Class): Value {
  const S = fourier();
  function entry(i: number) {
    return S[i - 1][slot].conjugate();
  }
  function pair(i: number, j: number, v: Cyc, n: number) {
    return new Value([entry(i).mul(v).add(entry(j).mul(v.conjugate()))], n);
  }
  if (c.sixth !== undefined) {
    return pair(156, 155, Cyc.rootOfUnity(3, c.sixth).mul((-1) ** c.sixth), 4);
  }
  if (primitive(c)) {
    return pair(164, 157, Cyc.rootOfUnity(4, c.quartic!), 5);
  }
  if (
    c.domain.record === 2 &&
    c.label.startsWith('E7(a5):') &&
    c.quadratic !== undefined &&
    !entry(154).isZero
  ) {
    return new Value([entry(154).mul(sign(c, 11, 12))], 11);
  }
  if (orthogonal(c) && !entry(166).isZero) {
    return new Value([entry(166).mul(sign(c, 10, 8))], 10);
  }
  return zero;
}

function contrast(c: OddE8Class, h: OddE8Class) {
  if (!orthogonal(h) || c.domain.field !== h.domain.field) {
    throw new RangeError('Expected a marked 7531 partial square on the same branch');
  }
  const trace = partial(h).add(new Value([new Rational(sign(h, 10, 8), 8)], 10));
  const a = residue(c, trace.add(partial(c).scale(-1)).scale(4), 5, 3);
  if (a === 0 || a === 2) {
    return a;
  }
  if (a === 6) {
    return -2;
  }
  throw new RangeError('Incompatible 73 and 7531 marks');
}

/**
 * Identify a D₅(73) × A₃(4) reference by the mod-eight trace comparison. Supply its
 * quadratic sign and the two actual marked D₈ images of the reference
 * and its successor by the semisimple component. These are (s²,u)
 * with u unchanged, including the spin block reference displacement.
 * The result is the corresponding member of oddE8Catalog().classes.
 */
export function oddE8QuarticClass(
  quadraticSign: 1 | -1,
  square: OddE8Class,
  successorSquare: OddE8Class,
): OddE8Class {
  const classes = oddE8Catalog(square.domain.field).classes.filter(primitive);
  const at = (s: number) => classes.find((c) => c.quadratic === s)!;
  if (quadraticSign !== 1 && quadraticSign !== -1) {
    throw new RangeError('Expected a quadratic trace sign');
  }
  const x = contrast(at(quadraticSign), square),
    y = contrast(at(-quadraticSign), successorSquare);
  const j = [
    [2, 0],
    [0, -2],
    [-2, 0],
    [0, 2],
  ].findIndex(([a, b]) => a === x && b === y);
  const result = classes.find((c) => c.quartic === j);
  if (result === undefined || result.quadratic !== quadraticSign) {
    throw new RangeError('Inconsistent successive spin block images');
  }
  return result;
}
