import { checkedSign, spinWeight } from '../../../signed/SignedSpinDomain.js';
import type { Sign } from '../../../signed/SignedSpinTypes.js';
import { frame } from '../../Factors.js';
import { columnsOf, coxeterTransportSign, type OddE7Column } from '../Columns.js';
import type { OddE7Domain } from '../Domains.js';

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

type Coxeter = NonNullable<OddE7Column['coxeter']>;
type Lifting = NonNullable<OddE7HalfSpinMarks['lifting']>;

/** Observations on one actual lift, before scalar translation. The A₃
 * factors must be regular. Use the same D₆ frame for all transports. */
export interface OddE7PrimitiveInput extends Omit<OddE7HalfSpinMarks, 'referenceSign'> {
  /** A₇ or A₁ partition. Omit only on A₃+A₃. */
  readonly partition?: '8' | '44' | '2' | '11';
  /** Known power from the Coxeter cell on a regular A₁ return. */
  readonly coxeter?: Coxeter;
  /** Sign of the first active triple in catalogue order, if known. */
  readonly firstTriple?: Sign;
  /** Sector alignment, +1 for the catalogue frame. Alternatively supply
   * a marked regular reference of the same sector in the external frame. */
  readonly reference:
    | Sign
    | {
        readonly coxeter: Coxeter;
        readonly firstTriple: Sign;
        readonly lifting: Lifting;
      };
}

interface Observation {
  readonly sector: Sign;
  readonly lifting?: Sign;
  readonly nonlifting?: Sign;
}

function transport(t: Transport, sector: Sign): Sign {
  if (t.lift === undefined && sector === 1) {
    return checkedSign(t.spinor, 'Transporter spinor sign');
  }
  return spinWeight(t.spinor, checkedSign(t.lift, 'Kernel translate'), sector);
}

function liftingSign(m: Lifting): { sector: Sign; lifting: Sign } {
  const positive = checkedSign(m.positive, 'Positive-space primitive sign');
  const negative = checkedSign(m.negative, 'Negative-space primitive sign');
  const sector = (positive * negative) as Sign;
  return { sector, lifting: (positive * transport(m, sector)) as Sign };
}

function read(m: OddE7HalfSpinMarks): Observation {
  let observed: Observation | undefined;
  if (m.lifting !== undefined) {
    observed = liftingSign(m.lifting);
  }
  if (m.nonlifting !== undefined) {
    const sector = -checkedSign(
      m.nonlifting.primitive,
      'Quadratic-extension primitive sign',
    ) as Sign;
    if (observed !== undefined && observed.sector !== sector) {
      throw new RangeError('The two primitive transports disagree on the E₇ sector');
    }
    return { ...observed, sector, nonlifting: transport(m.nonlifting, sector) };
  }
  if (observed === undefined) {
    throw new RangeError('Supply a primitive D₆ transport');
  }
  return observed;
}

function diagonal(c: OddE7Column, data: Observation, origin: Sign): 0 | 1 {
  if (data.sector !== c.primitiveSector) {
    throw new RangeError('The primitive signs disagree with the E₇ sector');
  }
  let sign: number | undefined;
  for (const key of ['lifting', 'nonlifting'] as const) {
    const actual = data[key];
    if (actual === undefined) {
      continue;
    }
    const first = c.primitiveSigns?.[key];
    if (first === undefined) {
      throw new RangeError('There is no ' + key + ' position on this E₇ column');
    }
    const value = first * origin * actual;
    if (sign !== undefined && value !== sign) {
      throw new RangeError('The lifting and nonlifting transports select different E₇ lifts');
    }
    sign = value;
  }
  return ([0, 1] as const)[Number(sign === -1)];
}

/** Check optional observations on the catalogue's first lift before
 * the ambient diagonal action. External data cannot reorder a row. */
export function checkTransports(c: OddE7Column, marks: OddE7HalfSpinMarks): void {
  if (marks.lifting === undefined && marks.nonlifting === undefined) {
    if (marks.referenceSign !== undefined) {
      throw new RangeError('A staircase reference sign requires a transport');
    }
    return;
  }
  const origin = checkedSign(marks.referenceSign ?? 1, 'Staircase reference sign');
  if (diagonal(c, read(marks), origin) === 1) {
    throw new RangeError('The lifting or nonlifting transport disagrees with the first E₇ lift');
  }
}

function alignment(
  domain: OddE7Domain,
  sector: Sign,
  reference: OddE7PrimitiveInput['reference'],
): Sign {
  if (typeof reference !== 'object' || reference === null) {
    return checkedSign(reference, 'Staircase reference sign');
  }
  if (reference.lifting === undefined) {
    throw new RangeError('A marked Coxeter reference needs a lifting transport');
  }
  const mark = liftingSign(reference.lifting);
  const tau = ([1, -1] as const)[Number(domain.field.qMod12 % 4 === 3)];
  const j = reference.coxeter;
  if (![0, 1, 2, 3].includes(j) || mark.sector !== sector || tau * (-1) ** j !== sector) {
    throw new RangeError('Use a marked Coxeter reference in the same E₇ sector');
  }
  const triple = checkedSign(reference.firstTriple, 'Reference triple sign');
  return (triple * coxeterTransportSign(j) * mark.lifting) as Sign;
}

function candidates(d: OddE7Domain, x: OddE7PrimitiveInput): readonly OddE7Column[] {
  if (d.side !== 'class' || d.liftingMultiplicity.isZero) {
    throw new RangeError('Choose a class domain on the lifting locus');
  }
  const p = x.partition;
  if (d.type === 'A7' && (p === '8' || p === '44')) {
    const labels = frame(d)[0].model.classLabels;
    return columnsOf(d).filter((c) => labels[c.columns[0]] === p);
  }
  if (d.type === 'A1+A3+A3' && (p === '2' || p === '11')) {
    return columnsOf(d).filter(
      (c) => c.halfSpin !== undefined && (c.coxeter !== undefined) === (p === '2'),
    );
  }
  if (d.type === 'A3+A3' && p === undefined) {
    return columnsOf(d).filter((c) => c.halfSpin !== undefined);
  }
  throw new RangeError('Choose a primitive E₇ domain and its A₇ or A₁ partition');
}

/**
 * Identify the connected odd E₇ column and diagonal lift of a transported
 * regular A₃ pair. On a regular A₁ product the Coxeter index or the first
 * triple sign must also be known. The returned referenceSign applies to
 * other observations in the same sector and frame.
 * @throws RangeError if the data conflict or leave more than one lift.
 * @example
 * const g=oddE7Catalog({form:'simply-connected',qMod12:5});
 * const d=g.semisimple.find((x)=>x.type==='A7')!;
 * oddE7PrimitiveClass(d,{partition:'44',reference:1,nonlifting:{primitive:-1,spinor:1}}).lift; // 1
 */
export function oddE7PrimitiveClass(
  domain: OddE7Domain,
  input: OddE7PrimitiveInput,
): {
  readonly column: OddE7Column;
  readonly lift: 0 | 1;
  readonly referenceSign: Sign;
} {
  const options = candidates(domain, input);
  const { firstTriple, coxeter } = input;
  const regular = input.partition === '2';
  if (regular && firstTriple === undefined && coxeter === undefined) {
    throw new RangeError('A regular A₁ product needs a Coxeter index or first triple sign');
  }
  if (!regular && (firstTriple !== undefined || coxeter !== undefined)) {
    throw new RangeError('A Coxeter index or triple sign applies only to the regular A₁ product');
  }
  const observed = read(input);
  const referenceSign = alignment(domain, observed.sector, input.reference);
  const matches = [];
  for (const column of options) {
    if (
      column.primitiveSector !== observed.sector ||
      (coxeter !== undefined && column.coxeter !== coxeter)
    ) {
      continue;
    }
    const lift = diagonal(column, observed, referenceSign);
    if (firstTriple === undefined || firstTriple === (-1) ** lift) {
      matches.push({ column, lift, referenceSign });
    }
  }
  if (matches.length !== 1) {
    throw new RangeError('The E₇ sector, Coxeter index and triple sign must identify one lift');
  }
  return matches[0];
}
