import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { fourier } from '../Fourier.js';
import { uniform } from '../Uniform.js';
import { oddE8Catalog, type OddE8Class } from './Catalog.js';
import { quadratic } from './Quadratic.js';

const zero = new Value([]);
const partials = new WeakMap<OddE8Class, Rational>();

// Powers of three and five have the indicated residues modulo 120.
// Sector signs need only the residue of the rational projection, not q.
function residue(c: OddE8Class) {
  const a = c.domain.field.qMod60;
  if (a === 21) {
    return 81n;
  }
  return BigInt(a);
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
    result = B.toRationalPolynomial().evaluate(residue(c));
    partials.set(c, result);
  }
  return result;
}
function sign(c: OddE8Class, power: number, denominator: number) {
  const a = partial(c),
    b = new Rational(residue(c) ** BigInt(power), denominator);
  for (const s of [1, -1]) {
    if (a.add(b.mul(s)).denominator === 1n) {
      return s;
    }
  }
  throw new Error('Inconsistent rational trace at ' + c.label);
}
function orthogonal(c: OddE8Class) {
  return c.domain.record === 9 && c.label.startsWith('7531(');
}
function primitive(c: OddE8Class) {
  return c.domain.record === 4 && c.label.startsWith('73,4@');
}
/** Remaining order-six, involutory and primitive fourth-order terms of §5.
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
  const a = residue(c);
  const difference = partial(c).sub(
    partial(h).add(new Rational(a ** 10n * BigInt(sign(h, 10, 8)), 8)),
  );
  for (const b of [0, 2, -2]) {
    const t = difference.add(new Rational(a ** 5n * BigInt(b), 4));
    if (t.numerator % 2n === 0n && t.denominator % 2n !== 0n) {
      return b;
    }
  }
  throw new RangeError('Incompatible 73 and 7531 marks');
}

/**
 * Identify a D₅(73) × A₃(4) reference by equation (11). Supply its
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
