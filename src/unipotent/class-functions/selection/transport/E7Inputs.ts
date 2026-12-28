import type { OddE7Column } from '../../irreducible/e7/odd/Columns.js';
import { integer } from '../Exact.js';
import { tripleComparison, type OddE7TripleTransports } from './E7Triples.js';
import { spinCliffordTransport, type SpinCliffordInput } from './Clifford.js';
import {
  field,
  spinCayleyClass,
  spinorNorm,
  type Sign,
  type SpinIsometry,
  type SpinJordanInput,
} from './Forms.js';

/** A proper transporter suffices for the spinor coordinate. Clifford
 * words in the same space additionally determine the kernel translate. */
export interface OddE7Transports {
  readonly fieldSize: number | string;
  /** Two systems, ordered as in the selected column after central translation. */
  readonly triples?: OddE7TripleTransports;
  readonly lifting?: {
    readonly positive?: SpinJordanInput;
    readonly negative?: SpinJordanInput;
    readonly transporter?: SpinIsometry | SpinCliffordInput;
  };
  readonly nonlifting?: {
    /** One (5,1) space over the quadratic extension. */
    readonly primitive?: SpinJordanInput;
    readonly transporter?: SpinIsometry | SpinCliffordInput;
  };
}

function primitive(data: SpinJordanInput, q: bigint): Sign {
  if (integer(data.fieldSize) !== q) {
    throw new RangeError('Wrong field on the transported six-space');
  }
  const { partition, signs } = spinCayleyClass(data);
  if (partition.join() !== '5,1' || signs[0] !== signs[1]) {
    throw new RangeError('The two (5,1) primitive lines must have the same sign');
  }
  return signs[0];
}

/** Extract optional D₆ comparison data before diagonal conjugation.
 * Both positions are checked in the same staircase frame. */
export function e7TransportAnswers(
  data: OddE7Transports,
  residue: number,
  column: OddE7Column,
): Readonly<Record<string, Sign>> {
  const { lifting, nonlifting } = data;
  const q = integer(data.fieldSize);
  if (q % 12n !== BigInt(residue)) {
    throw new RangeError('Use the selected odd E₇ field branch');
  }
  const { f } = field(data.fieldSize);
  const answers: Record<string, Sign> = {};
  if (data.triples !== undefined) {
    answers.tripleComparison = tripleComparison(column, data.triples, q);
  }
  if (lifting?.positive) {
    answers['lifting.positive'] = primitive(lifting.positive, q);
  }
  if (lifting?.negative) {
    answers['lifting.negative'] = primitive(lifting.negative, q);
  }
  if (nonlifting?.primitive) {
    answers['nonlifting.primitive'] = primitive(nonlifting.primitive, q * q);
  }
  for (const key of ['lifting', 'nonlifting'] as const) {
    const x = data[key]?.transporter;
    if (!x) {
      continue;
    }
    if (integer(x.fieldSize) !== q || x.gram.length !== 12 * f) {
      throw new RangeError('Use the twelve-dimensional D₆ transporter over the selected field');
    }
    if ('reference' in x && 'actual' in x) {
      const { spinor, lift } = spinCliffordTransport(x);
      answers[key + '.spinor'] = spinor;
      answers[key + '.lift'] = lift;
    } else {
      answers[key + '.spinor'] = spinorNorm(x);
    }
  }
  if (Object.keys(answers).length === 0) {
    throw new RangeError('Supply the two triple transports, a D₆ transporter or a (5,1) space');
  }
  return answers;
}
