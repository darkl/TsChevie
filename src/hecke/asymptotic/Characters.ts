// Character endpoint and leading-trace conventions: MIT Chevie.jl
// KL.jl:1040–1100 and standard-trace Schur elements.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { longestperm, type Word } from '../../coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { standardBasisWord } from '../StandardBasis.js';
import { heckeFactors, type HeckeFactor } from '../characters/products/Factors.js';
import { exactFactorIndices, resourceBound } from '../characters/products/TableIndex.js';
import { weylCharacterTable } from '../weyl/WeylCharacterTable.js';
import type { WeylTableIndex } from '../weyl/Types.js';
import type { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';
import { Rational } from '../../algebra/Rational.js';
import { indexedSchur } from './Schur.js';
import { laurentBounds, requireAsymptoticDomain } from './Coefficients.js';
import type {
  HeckeCharacterAsymptotics,
  HeckeCharacterAsymptoticsOptions,
  HeckeCharacterAInvariants,
  LusztigVirtualCharacter,
  LusztigVirtualCoefficient,
} from './Types.js';

interface LeadingTraces {
  value(row: bigint, column: bigint): P;
  coefficient(row: bigint, word: Word, exponent: number, lengthSign: boolean): bigint;
}

/** Index the powers of one native lift only on first use. */
function powers(value: P, variable: string): ReadonlyMap<number, Rational> {
  if (value.variables.some((v) => v !== variable)) {
    throw new Error('Expected a trace in the weighted Laurent variable');
  }
  return new Map(value.terms.map((t) => [t.powers[0]?.[1] ?? 0, t.coefficient]));
}
/** Native generic traces shared by the virtual vectors and transposed J table.
 * On a connected diagram, contract the cached class polynomials at just
 * one exponent instead of expanding every product for every row. */
export async function asymptoticTraces(
  basis: KazhdanLusztigBasis,
  maxTraceStates: bigint,
): Promise<LeadingTraces> {
  const [{ heckeCosetTable }, { spets }, { TraceReduction }] = await Promise.all([
    import('../cosets/Factory.js'),
    import('../../rootdata/RootDatumCoset.js'),
    import('../cosets/Cocenter.js'),
  ]);
  const { algebra, variable } = basis;
  const table = await heckeCosetTable(algebra, spets(algebra.group.datum), { maxTraceStates });
  // Preserve independent local budgets and factorized traces on products.
  let reductions: InstanceType<typeof TraceReduction> | undefined;
  if (algebra.group.cartantype.length === 1) {
    reductions = new TraceReduction(algebra, table.ordinary, algebra.group.rank, maxTraceStates);
  }
  const lifts = new Map<bigint, Map<bigint, ReadonlyMap<number, Rational>>>();
  function extract(row: bigint, word: Word, exponent: number): Rational {
    if (reductions === undefined) {
      return table.trace(row, word).coefficient([[variable, exponent]]);
    }
    let columns = lifts.get(row);
    if (columns === undefined) {
      columns = new Map<bigint, ReadonlyMap<number, Rational>>();
      lifts.set(row, columns);
    }
    let result = Rational.of(0);
    for (const [j, p] of reductions.basisTerms(word)) {
      let values = columns.get(j);
      if (values === undefined) {
        values = powers(table.value(row, j), variable);
        columns.set(j, values);
      }
      for (const term of p.terms) {
        const c = values.get(exponent - (term.powers[0]?.[1] ?? 0));
        if (c !== undefined) {
          result = result.add(c.mul(term.coefficient));
        }
      }
    }
    return result;
  }
  return {
    value: (row: bigint, column: bigint) => table.value(row, column),
    coefficient(row: bigint, word: Word, exponent: number, lengthSign: boolean): bigint {
      // u_w = v^-L(w) T_w in standard mode. Dagger C-prime contributes
      // the ordinary length sign, even for unequal positive weights.
      let power = exponent;
      if (basis.normalization === 'standard') {
        power += basis.weight(word);
      }
      if (!Number.isSafeInteger(power)) {
        throw new RangeError('Trace exponent exceeds safe integer precision');
      }
      const n = extract(row, word, power).toBigInt();
      if (lengthSign && word.length % 2 !== 0) {
        return -n;
      }
      return n;
    },
  };
}
/** Native row endpoints; no enumeration of group elements or a full character axis. */
export async function characterAsymptotics(
  basis: KazhdanLusztigBasis,
  options: HeckeCharacterAsymptoticsOptions,
): Promise<HeckeCharacterAsymptotics> {
  const maxTraceStates = resourceBound(options.maxTraceStates, 100000n);
  const ordinary = await weylCharacterTable(basis.algebra.group);
  let parts: readonly HeckeFactor[] = [];
  if (basis.algebra.group.cartantype.length !== 0) {
    parts = heckeFactors(basis.algebra, {});
  }
  const schurs = await Promise.all(
    parts.map(async (f) => indexedSchur(f.algebra, await weylCharacterTable(f.algebra.group))),
  );
  const total = basis.weight(basis.algebra.group.permtoword(longestperm(basis.algebra.group)));
  const rows = new Map<bigint, HeckeCharacterAInvariants>();
  let traces: Promise<LeadingTraces> | undefined;
  function row(index: WeylTableIndex): HeckeCharacterAInvariants {
    const label = ordinary.row(index),
      previous = rows.get(label.index);
    if (previous !== undefined) {
      return previous;
    }
    const indices = exactFactorIndices(label.index, ordinary.factorSizes);
    const schur = schurs.reduce((value, entry, i) => value.mul(entry(indices[i])), P.of(1));
    const bound = laurentBounds(schur, basis.variable),
      a = 0 - bound.valuation / 2,
      A = total - bound.degree / 2;
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(A)) {
      throw new Error('Invalid integral generic-degree endpoints in the weighted Schur domain');
    }
    const result = Object.freeze({ ...label, a, A, leadingSchurCoefficient: bound.initial });
    rows.set(label.index, result);
    return result;
  }
  function traceTable(): Promise<LeadingTraces> {
    return (traces ??= asymptoticTraces(basis, maxTraceStates));
  }
  async function virtual(input: Word, kind: 'a' | 'A'): Promise<LusztigVirtualCharacter> {
    requireAsymptoticDomain(basis, 'Lusztig virtual characters');
    const word = standardBasisWord(basis.algebra.group, input);
    const table = await traceTable(),
      cache = new Map<bigint, bigint>();
    function coefficient(index: WeylTableIndex): bigint {
      const label = row(index),
        previous = cache.get(label.index);
      if (previous !== undefined) {
        return previous;
      }
      let exponent = total - label.A;
      if (kind === 'a') {
        exponent = -label.a;
      }
      const result = table.coefficient(label.index, word, exponent, kind === 'a');
      cache.set(label.index, result);
      return result;
    }
    return Object.freeze({
      parent: result,
      word,
      kind,
      coefficient,
      *entries(): Generator<LusztigVirtualCoefficient, void, undefined> {
        for (const label of ordinary.rows()) {
          yield Object.freeze({ ...label, coefficient: coefficient(label.index) });
        }
      },
    });
  }
  const result: HeckeCharacterAsymptotics = Object.freeze({
    basis,
    ordinary,
    row,
    lusztigaw: (word: Word) => virtual(word, 'a'),
    lusztigAw: (word: Word) => virtual(word, 'A'),
  });
  return result;
}
