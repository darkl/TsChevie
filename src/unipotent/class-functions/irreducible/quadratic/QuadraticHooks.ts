import { safeNumber } from '../../../../algebra/Rational.js';
import {
  ClassicalSymbol,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';

/** A cycle of isotropic two-blocks, with linear (+1) or dual (−1) return. */
export type QuadraticSpinCycle = RelativeSignedCycle;

/** One nonzero coordinate in the basis of individually ordered differences of Section 24. */
export interface QuadraticSpinMultiplicity {
  /** Higher-defect symbol after all insertions. */
  readonly symbol: ClassicalSymbol;
  /** Signed integral multiplicity in the row-to-row normalization. */
  readonly coefficient: bigint;
}

/** Normalize the beta sets, with positive colour on the longer row. */
export function higherSymbol(rows: SymbolRows): ClassicalSymbol {
  const symbol = new ClassicalSymbol(rows);
  if (symbol.defect < 3 || symbol.defect % 2 === 0) {
    throw new RangeError('Choose an odd defect of at least three');
  }
  return symbol;
}

type Visitor = (next: ClassicalSymbol, sign: bigint, ordered: SymbolRows) => void;

// The sum of the two bead positions gives the hook parity in one
// row and Asai's sign for a cohook between the two rows.
function move(
  rows: SymbolRows,
  row: number,
  destination: number,
  step: number,
  scalar: bigint,
  visit: Visitor,
): void {
  const target = rows[destination];
  for (const [position, j] of rows[row].entries()) {
    const i = j + step;
    if (i < 0 || target.includes(i)) {
      continue;
    }
    const next = rows.map((entries) => [...entries]);
    next[row].splice(position, 1);
    const index = next[destination].filter((x) => x < i).length;
    next[destination].splice(index, 0, i);
    const ordered: SymbolRows = [next[0], next[1]];
    visit(new ClassicalSymbol(ordered), scalar * (-1n) ** BigInt(position + index), ordered);
  }
}

/** Ordinary adjoint H_j^τ of Section 22. A negative cycle changes the row of the bead. */
export function removeOrdinaryHook(
  symbol: ClassicalSymbol,
  cycle: RelativeSignedCycle,
  visit: Visitor,
): void {
  for (const row of [0, 1]) {
    let destination = row;
    if (cycle.sign < 0) {
      destination = 1 - row;
    }
    move(symbol.rows, row, destination, -cycle.length, 1n, visit);
  }
}

function insert(symbol: ClassicalSymbol, cycle: QuadraticSpinCycle, visit: Visitor): void {
  const { length, sign } = cycle;
  // Pad by j shifts so hooks starting below the last part are present.
  const pad = Array.from({ length }, (_, i) => i);
  const rows = symbol.rows.map((row) => [...pad, ...row.map((x) => x + length)]);
  const shifted: SymbolRows = [rows[0], rows[1]];
  move(shifted, 0, 0, length, 1n, visit);
  move(shifted, 1, 1, length, BigInt(sign), visit);
}

/**
 * Insert normalized signed cycles into an individual higher-defect difference.
 * Each step multiplies by p_j(X) + τ p_j(Y). Both colours add hooks within
 * their own row. Equal output symbols are combined after every step.
 * @throws RangeError for invalid beta sets, defect, sign or cycle length.
 * @example
 * const terms = quadraticSpinInduction([[0, 1, 2], []], [{ length: 1, sign: -1 }]);
 * terms.map(t => t.coefficient); // [1n, -1n]
 */
export function quadraticSpinInduction(
  rows: SymbolRows,
  cycles: readonly QuadraticSpinCycle[],
): readonly QuadraticSpinMultiplicity[] {
  const seed = higherSymbol(rows);
  let terms: QuadraticSpinMultiplicity[] = [Object.freeze({ symbol: seed, coefficient: 1n })];
  let rank = seed.rank;
  for (const cycle of cycles) {
    checkedSign(cycle.sign, 'Cycle sign');
    if (!Number.isSafeInteger(cycle.length) || cycle.length < 1) {
      throw new RangeError('A cycle length must be a positive safe integer');
    }
    rank = safeNumber(BigInt(rank) + BigInt(cycle.length));
    const sums = new Map<string, QuadraticSpinMultiplicity>();
    for (const term of terms) {
      insert(term.symbol, cycle, (symbol, sign) => {
        const key = symbol.toString();
        const coefficient = (sums.get(key)?.coefficient ?? 0n) + sign * term.coefficient;
        if (coefficient === 0n) {
          sums.delete(key);
        } else {
          sums.set(key, Object.freeze({ symbol, coefficient }));
        }
      });
    }
    terms = [...sums.values()];
  }
  return Object.freeze(terms);
}
