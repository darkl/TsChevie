import { CyclotomicHalfPolynomial as Value } from '../../../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../../../algebra/Rational.js';
import { twoRunnerData } from '../../../../../type-a/UnitaryPartitions.js';
import { typeAGreenValue } from '../../../../../type-a/TypeAGreenValues.js';
import { rotationPolynomial, rotationSign } from '../../../half-spin/HalfSpinCalibration.js';
import { checkedSign, spinWeight } from '../../../signed/SignedSpinDomain.js';
import type { Sign } from '../../../signed/SignedSpinTypes.js';
import { staircaseShape } from '../../../staircase/StaircaseOrder.js';
import { frobenius, type EvenE7Chart } from '../../Domains.js';
import { frame } from '../../Factors.js';
import { ambient } from '../../Reflection.js';
import type { OddE7Character } from '../Catalog.js';
import type { OddE7Column } from '../Columns.js';
import { perpendicularRoots } from '../Induction.js';
import { axes } from './FoldedWeyl.js';
import type { OddE7Domain } from '../Domains.js';
import { linePairing } from '../Pairing.js';
import type { OddE7Term } from '../Values.js';

interface Transport {
  /** Proper conjugator sign in the staircase frame. */
  readonly spinor: Sign;
  /** Kernel translate. Required exactly when the sector is negative. */
  readonly lift?: Sign;
}

/** Optional checks on the regular A₃ pair in the two rational D₆ positions of §8.
 * Use the marks of the first diagonal lift, before the ambient scalar translate.
 * The two primitive lines of each six-space have the same sign.
 */
export interface OddE7HalfSpinMarks {
  /** Sign of the positive Coxeter reference in this sector in the supplied
   * staircase frame. Omit for a frame aligned with the catalogue. */
  readonly referenceSign?: Sign;
  /** Rational Spin lift. Give the signs on the two (5,1) spaces. */
  readonly lifting?: Transport & {
    readonly positive: Sign;
    readonly negative: Sign;
  };
  /** Exchanged six-spaces. Give the sign on (5,1) over the quadratic extension. */
  readonly nonlifting?: Transport & {
    readonly primitive: Sign;
  };
}

const core = twoRunnerData([3, 2, 1]);
const half = new Rational(1, 2);
const signs = [1, -1] as const;

// For y=(1/4)^6 the quotient is X₀ and the inversion pairs negatively
// with the half-sum. The residual scalar is positive at the first lift.
const coefficients = new Map<string, Value>();
function staircase(tau: Sign, omega: Sign, exchanged: boolean) {
  const key = [tau, omega, exchanged].join();
  let value = coefficients.get(key);
  if (value !== undefined) {
    return value;
  }
  value = staircaseShape(core, 12, omega, tau, -1).coefficient;
  if (exchanged) {
    // Both lifts of the residue modulo eight must select the same
    // extension. For two chains the absolute ratio in (29.5) is one.
    const choices = new Set<Sign>();
    for (const residue of [1, 3, 5, 7] as const) {
      if ((-1) ** ((residue - 1) / 2) !== tau) {
        continue;
      }
      const { rotationTrace } = rotationPolynomial(3, omega, 0, 1, residue);
      choices.add(rotationSign(rotationTrace.evaluate(residue).toBigInt()));
    }
    if (choices.size !== 1) {
      throw new Error('The D₆ rotation test needs a finer branch');
    }
    value = value.scale([...choices][0]);
  }
  coefficients.set(key, value);
  return value;
}

function transport(t: Transport, sector: Sign): Sign {
  if (t.lift === undefined && sector === 1) {
    return checkedSign(t.spinor, 'Transporter spinor sign');
  }
  return spinWeight(t.spinor, checkedSign(t.lift, 'Kernel translate'), sector);
}

// Compare in one staircase frame for the whole sector, before either
// the diagonal action or induction. External data cannot reorder a row.
function checkTransports(c: OddE7Column, sector: Sign, marks: OddE7HalfSpinMarks): void {
  const { lifting, nonlifting, referenceSign = 1 } = marks;
  const origin = checkedSign(referenceSign, 'Staircase reference sign');
  if (lifting === undefined && nonlifting === undefined && marks.referenceSign !== undefined) {
    throw new RangeError('A staircase reference sign requires a transport');
  }
  if (lifting !== undefined) {
    const positive = checkedSign(lifting.positive, 'Positive-space primitive sign');
    const negative = checkedSign(lifting.negative, 'Negative-space primitive sign');
    if (positive * negative !== sector) {
      throw new RangeError('The lifting primitive signs disagree with the E₇ sector');
    }
    if (origin * positive * transport(lifting, sector) !== c.primitiveSigns?.lifting) {
      throw new RangeError('The lifting transport disagrees with the first E₇ lift');
    }
  }
  if (nonlifting !== undefined) {
    if (-checkedSign(nonlifting.primitive, 'Quadratic-extension primitive sign') !== sector) {
      throw new RangeError('The nonlifting primitive sign disagrees with the E₇ sector');
    }
    if (origin * transport(nonlifting, sector) !== c.primitiveSigns?.nonlifting) {
      throw new RangeError('The nonlifting transport disagrees with the first E₇ lift');
    }
  }
}

// Ordinary rank-one column, also used on the compressed four-blocks.
function twoBlocks(identity: boolean, exchanged: boolean, frobenius: Sign) {
  let partition = [2];
  let torus = [1, 1];
  if (identity) {
    partition = [1, 1];
  }
  if (exchanged) {
    torus = [2];
  }
  return typeAGreenValue({ degree: 1, frobenius, partition }, torus);
}

// Fourier inversion on the cyclic group of order four evaluates the inducing trace itself:
// the centre acts by −1 at the square and the Green multipliers for the
// two primitive characters agree. Keep their common finite orbit.
function local(c: OddE7Column, delta: Sign, tau: Sign) {
  const d = c.domain;
  if (d.type === 'A3+A3') {
    return { exchanged: c.halfSpin === 'nonlifting', green: new Value([1]) };
  }
  if (d.type === 'A1+A3+A3') {
    const green = twoBlocks(c.coxeter === undefined, delta === -1, 1);
    return { exchanged: false, green: Value.of(green) };
  }
  const square = frame(d)[0].model.classLabels[c.columns[0]] === '44';
  const exchanged = delta !== tau;
  const ordinary = twoBlocks(square, exchanged, tau);
  const green = Value.of(ordinary.shift(3 * Number(square))).scale(delta);
  return { exchanged, green };
}

// The probe rows 32111 and χ23 have parent values at the four
// eigenspace arguments (2q^11,0,2ηq^4,0) and (0,0,0,0). See the
// finite Weyl calculation in the guide and e7-eigenspace.test.ts.
// J+ and J− are aligned at the common lifting reference. Taking their
// difference gives zero there. Taking their sum adds 4q³ modulo eight.
function combination(r: OddE7Character, eta: Sign, tau: Sign): Sign {
  const linear = r.domain.type === 'A7';
  const probe = r.label === '32111' || r.label === 'χ23';
  const omega = tau * eta;
  let numerator = 0;
  if (linear) {
    // q ≡ τ mod 4 and both coefficients are even.
    numerator = 2 * tau ** 11 + 2 * omega * eta * tau ** 4;
  }
  const add = numerator % 8 !== 0;
  return signs[Number(probe !== add)];
}

// β is perpendicular to D₆. In these alcoves the five roots of the
// selected A₅ vanish exactly, so the six coordinates coincide, even
// before reduction. An odd quarter differs from 1/4 by a multiple
// of h in X₀. Thus the end and the dual lift are both positive.
function perpendicular(lines: readonly number[]) {
  const beta = perpendicularRoots(lines);
  if (beta.length !== 1) {
    throw new Error('Expected a unique D₆ centre line');
  }
  return beta[0];
}

function source(d: OddE7Domain) {
  const base = d.centralizer.simpleRootIndices;
  let chain = base;
  if (d.type === 'E6') {
    chain = base.filter((_, i) => i !== 1);
  } else if (d.type === 'A7') {
    chain = base.slice(1, -1);
  }
  const axis = perpendicular([...chain, ...axes(d)]);
  const eta = signs[Number(frobenius(d)[chain[0]] !== chain[0])];
  if (d.type === 'A5') {
    return { eta, axis, returns: [lineSign(d, axis)] };
  }
  return { eta, axis, returns: signs };
}

function targetLine(d: OddE7Domain) {
  const base = d.centralizer.simpleRootIndices;
  if (d.type === 'A7') {
    return perpendicular(base.filter((_, i) => i !== 3));
  }
  const pair = frame(d).flatMap((f) => (f.cycle[0].length === 3 ? f.cycle.flat() : []));
  return perpendicular(pair.map((i) => base[i]));
}

function lineSign(d: OddE7Domain, root: number): Sign {
  const image = frobenius(d)[root];
  if (image % 63 !== root) {
    throw new Error('The return must preserve the D₆ centre line');
  }
  return signs[Number(image >= 63)];
}

/** Induce the primitive (321) difference on a marked order-four fibre,
 * including the two orientations of the central line in type 15. */
export function primitiveDifference(
  r: OddE7Character,
  c: OddE7Column,
  x: EvenE7Chart,
  y: EvenE7Chart,
  marks: OddE7HalfSpinMarks | undefined,
  lift: 0 | 1,
): readonly OddE7Term[] {
  const tau = signs[Number(r.domain.field.qMod12 % 4 === 3)];
  const { eta, axis, returns } = source(r.domain);
  const omega = (eta * tau) as Sign;
  if (c.primitiveSector === undefined || c.primitiveSigns === undefined) {
    throw new Error('Missing E₇ primitive mark');
  }
  if (marks !== undefined) {
    checkTransports(c, c.primitiveSector, marks);
  }
  if (omega !== c.primitiveSector) {
    return [];
  }
  const H = c.domain;
  const target = targetLine(H);
  const free = H.type === 'A3+A3';
  const terms: OddE7Term[] = [];
  for (const delta of returns) {
    if (free && lineSign(H, target) !== delta) {
      continue;
    }
    const { exchanged, green } = local(c, delta, tau);
    let sign = c.primitiveSigns.lifting;
    if (exchanged) {
      sign = c.primitiveSigns.nonlifting;
    }
    if (sign === undefined) {
      throw new Error('Missing E₇ staircase position');
    }
    let coefficient = staircase(tau, omega, exchanged)
      .mul(green)
      .scale(sign * (-1) ** lift);
    if (returns.length === 2) {
      coefficient = coefficient.scale(half);
      if (delta === -1) {
        coefficient = coefficient.scale(combination(r, eta, tau));
      }
    }
    const theta = linePairing(x, y, ambient.roots[axis], ambient.roots[target], delta);
    terms.push({ coefficient, theta: theta(1) });
    if (free) {
      terms.push({ coefficient, theta: theta(-1) });
    }
  }
  return terms;
}
