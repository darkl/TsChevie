import type { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../algebra/Rational.js';
import { MapConflict } from './Axis.js';
import { checkCharacter } from './ClassFunction.js';
import type { Charge } from './MapSearch.js';
import { checkAdams, substituteRoot } from './Powers.js';
import type {
  OrdinaryCharacterTable,
  OrdinaryClassFunction,
  OrdinaryClassColumn,
} from './Types.js';

interface Row {
  readonly character: OrdinaryClassFunction;
  readonly kernel: readonly boolean[];
  readonly quotient: bigint;
  readonly residues: readonly CyclotomicNumber[];
  tensor?: OrdinaryClassFunction;
}

/** For an ordinary irreducible, chi(g)=chi(1) detects its kernel. The
 * quotient order constrains which elements can enter the kernel under p. */
function describe(T: OrdinaryCharacterTable, f: OrdinaryClassFunction, p: bigint): Row {
  const kernel = f.values.map((x) => x.equals(f.degree));
  let size = 0n;
  for (const c of T.columns()) {
    if (kernel[Number(c.index)]) {
      size += c.classSize;
    }
  }
  if (size === 0n || T.order % size !== 0n) {
    throw new MapConflict('The proposed character kernel has impossible size');
  }
  return {
    character: f,
    kernel,
    quotient: T.order / size,
    residues: f.values.map((x) => substituteRoot(x, p)),
  };
}

/** The power basis of a cyclotomic field is an integral basis. Testing
 * coordinates after embedding in the common field therefore suffices. */
function divisible(x: CyclotomicNumber, p: bigint): boolean {
  return x.coefficients.every((c) => c.denominator === 1n && c.numerator % p === 0n);
}

/** Character tests for a proposed prime power map. The congruence and
 * kernel tests apply to individual edges. Cyclic eigenspaces use whole maps. */
export class PrimeCharacters {
  readonly #table: OrdinaryCharacterTable;
  readonly #p: bigint;
  readonly #charge: Charge;
  readonly #rows: readonly Row[];

  constructor(table: OrdinaryCharacterTable, p: bigint, charge: Charge) {
    this.#table = table;
    this.#p = p;
    this.#charge = charge;
    charge(table.rowCount * table.classCount);
    this.#rows = Array.from(table.rows(), (r) => describe(table, table.character(r.index), p));
  }

  /** The Galois test for a unit is already exact in powerCandidate. If p
   * divides the element order, reduce the eigenvalue sum modulo p instead. */
  accepts(c: OrdinaryClassColumn, d: OrdinaryClassColumn): boolean {
    const p = this.#p,
      i = Number(c.index),
      j = Number(d.index);
    if (c.order % p !== 0n) {
      return true;
    }
    for (const { kernel, quotient, character, residues } of this.#rows) {
      if ((kernel[i] || quotient === p) && !kernel[j]) {
        return false;
      }
      if (!kernel[i] && quotient % p !== 0n && kernel[j]) {
        return false;
      }
      if (!divisible(residues[i].sub(character.values[j]), p)) {
        return false;
      }
    }
    return true;
  }

  /** On V^tensor p a nonidentity power of the cyclic shift is a p-cycle
   * and contributes chi(g^p) to the joint trace. Fourier projection gives
   * (chi^p - psi^p chi)/p at each nontrivial root and adds psi^p chi at 1. */
  verify(images: readonly bigint[]): void {
    const T = this.#table,
      p = this.#p;
    this.#charge(3n * T.classCount * T.rowCount * (T.rowCount + 2n));
    checkAdams(T, images);
    for (const row of this.#rows) {
      const f = row.character;
      const psi = T.classFunction(images.map((j) => f.value(j)));
      if (T.order % p !== 0n || f.degree.equals(1)) {
        // A Galois conjugate or a power of a linear character is irreducible.
        checkCharacter(psi, 'Adams operation');
        continue;
      }
      if (row.tensor === undefined) {
        // Reserve coefficient growth before forming any potentially large integer powers.
        this.#charge(p * T.classCount * BigInt(f.degree.toBigInt().toString(2).length));
        row.tensor = T.classFunction(f.values.map((x) => x.pow(safeNumber(p))));
      }
      const minus = row.tensor.sub(psi).scale(new Rational(1n, p));
      checkCharacter(minus, 'Cyclic eigenspace');
      checkCharacter(minus.add(psi), 'Cyclic eigenspace');
    }
  }
}
