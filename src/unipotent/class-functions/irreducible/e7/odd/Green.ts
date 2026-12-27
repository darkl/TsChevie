import { type ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { f4CharacterData } from '../../../../exceptional/F4Characters.js';
import { polynomialCombination } from '../../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../../green/SpringerGreen.js';
import { principalBlock, type EvenE7Green } from '../Green.js';

/** All odd prime powers in a fixed residue branch. Residues 3 and 9 are characteristic three. */
export interface OddE7Field {
  readonly qMod12: 1 | 3 | 5 | 7 | 9 | 11;
}
/** One rational mark modulo the centre. The faithful systems change sign on the second lift. */
export interface OddE7Mark {
  readonly name: string;
  readonly label: string;
  /** Component offset in the ordinary Green file. S₃ classes have orders 1, 2, 3. */
  readonly offset: number;
  /** Zero-based first column of this geometric class. */
  readonly first: number;
  readonly size: number;
  /** Whether the two lifts are distinct under simply connected conjugacy. */
  readonly split: boolean;
}
/** Principal and faithful Springer data on the first lift, with the Gauss cube factored out. */
export interface OddE7Green extends Omit<EvenE7Green, 'intermediate' | 'marks'> {
  /** Torus Green rows in the order of GreenE7good.g or GreenE7char3.g. */
  readonly green: EvenE7Green['green'];
  readonly marks: readonly OddE7Mark[];
  /** IC rows in CHEVIE F₄ order. At E₇(a₄), rows 18 and 7 carry ε′ and τε″. */
  readonly faithful: readonly (readonly ValuePolynomial[])[];
  /** Relative Green rows on 3A₁ in F₄ class order, before the external permutation sign. */
  readonly triples: readonly (readonly ValuePolynomial[])[];
}

// Springer correspondences from Chevie.jl tbl/weyle7.jl (licence in
// ../Reflection.ts), indexed here by the first column of GreenE7good.g.
const support = [
  59, 0, 1, 58, 7, 49, 55, 5, 3, 54, 57, 2, 17, 43, 51, 4, 5, 55, 15, 38, 29, 24, 8, 52, 48, 11, 30,
  23, 52, 8, 46, 12, 40, 21, 10, 49, 14, 42, 47, 13, 33, 26, 20, 37, 17, 43, 39, 16, 17, 43, 27, 34,
  24, 36, 40, 21, 34, 27, 31, 31,
];
const triple = [
  59, 55, 11, 3, 58, 7, 49, 21, 36, 51, 47, 29, 21, 38, 43, 43, 57, 49, 26, 14, 55, 20, 46, 30, 39,
];
const names = [
  'A0',
  'A1',
  '2A1',
  "3A1''",
  "3A1'",
  'A2',
  '4A1',
  'A2+A1',
  'A2+2A1',
  'A2+3A1',
  '2A2',
  'A3',
  "(A3+A1)''",
  '2A2+A1',
  "(A3+A1)'",
  'D4(a1)',
  'A3+2A1',
  'D4(a1)+A1',
  'D4',
  'A3+A2',
  'A3+A2+A1',
  'A4',
  'D4+A1',
  "A5''",
  'A4+A1',
  'A4+A2',
  'D5(a1)',
  'D5(a1)+A1',
  "A5'",
  'A5+A1',
  'D6(a2)',
  'E6(a3)',
  'D5',
  'E7(a5)',
  'D5+A1',
  'D6(a1)',
  'A6',
  'E7(a4)',
  'D6',
  'E6(a1)',
  'E6',
  'E7(a3)',
  'E7(a2)',
  'E7(a1)',
  'E7',
];
const dimensions = [
  63, 46, 37, 36, 31, 30, 28, 25, 22, 21, 21, 21, 20, 18, 17, 16, 16, 15, 15, 14, 13, 13, 12, 12,
  11, 10, 10, 9, 9, 9, 8, 8, 7, 7, 6, 6, 6, 5, 4, 4, 3, 3, 2, 1, 0,
];
const signRows = [7, 22, 33, 21, 50, 58, 51, 32, 5, 23, 6, 12, 13];

function geometry(three: boolean) {
  const shift = (i: number) => i + 2 * Number(three && i > 54);
  const ordinary = support.map(shift);
  const relative = triple.map(shift);
  const starts = [...new Set(ordinary)].sort((a, b) => a - b);
  const marks = Object.freeze(
    starts.flatMap((first, j) => {
      const name = names[j];
      const size = (starts[j + 1] ?? 60 + 4 * Number(three)) - first;
      return Array.from({ length: size }, (_, offset) =>
        Object.freeze({
          name,
          label: name + ':' + offset,
          first,
          offset,
          size,
          split: relative.includes(first),
        }),
      );
    }),
  );
  const dims = marks.map((m) => dimensions[starts.indexOf(m.first)]);
  const principal = principalBlock(ordinary, dims, marks, signRows);
  const block = springerGreenBlock({
    rank: 7,
    positiveRoots: 63,
    relativeRank: 4,
    relativePositiveRoots: 24,
    weyl: f4CharacterData(),
    dimensions: relative.map((i) => dims[i]),
  });
  return { principal, block, relative, marks };
}

const bases = new Map<boolean, ReturnType<typeof geometry>>();
function build(three: boolean, tau: number): OddE7Green {
  let basis = bases.get(three);
  if (basis === undefined) {
    basis = geometry(three);
    bases.set(three, basis);
  }
  const { principal, block, relative, marks } = basis;
  // Row 16 fixes the positive lift over E₇(a₅). In the other double
  // fibres take the higher local label positive, except for §1 at E₇(a₄).
  function expand(rows: OddE7Green['green']) {
    return Object.freeze(
      rows.map((row) =>
        Object.freeze(
          marks.map(({ first, offset }) => {
            const terms: [ValuePolynomial, number][] = [];
            for (const [i, index] of relative.entries()) {
              if (index !== first) {
                continue;
              }
              let value = 1;
              if (i === 14) {
                value = [2, 0, -1][offset];
              }
              if (i === 12 || i === 20) {
                value = (-1) ** offset;
              }
              if (i === 6) {
                value = tau * (-1) ** offset;
              }
              terms.push([row[i], value]);
            }
            return polynomialCombination(terms);
          }),
        ),
      ),
    );
  }
  return Object.freeze({
    ...principal,
    marks,
    faithful: expand(block.X),
    triples: expand(block.green),
  });
}
const cache = new Map<number, OddE7Green>();
/**
 * Evaluate the two positive-rank Springer blocks in odd characteristic.
 * The ordinary columns use Lübeck's order. Negate only the faithful
 * block and its transform on the other lift.
 * @example oddE7Green({ qMod12: 3 }).triples[8][49].toString(); // '-q^5 + q^4'
 */
export function oddE7Green({ qMod12 }: OddE7Field): OddE7Green {
  if (![1, 3, 5, 7, 9, 11].includes(qMod12)) {
    throw new RangeError('Choose an odd residue modulo twelve');
  }
  const three = qMod12 % 3 === 0;
  const tau = (-1) ** ((qMod12 - 1) / 2);
  const key = tau + 4 * Number(three);
  let g = cache.get(key);
  if (g === undefined) {
    g = build(three, tau);
    cache.set(key, g);
  }
  return g;
}
