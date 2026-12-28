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
import type { HeckeCosetTable } from '../cosets/Types.js';
import { indexedSchur } from './Schur.js';
import { laurentBounds, requireAsymptoticDomain } from './Coefficients.js';
import type {
  HeckeCharacterAsymptotics,
  HeckeCharacterAsymptoticsOptions,
  HeckeCharacterAInvariants,
  LusztigVirtualCharacter,
  LusztigVirtualCoefficient,
} from './Types.js';

/** Shared lazy generic trace table with the native source splitting conventions. */
export async function asymptoticTraces(
  basis: KazhdanLusztigBasis,
  maxTraceStates: bigint,
): Promise<HeckeCosetTable> {
  const [{ heckeCosetTable }, { spets }] = await Promise.all([
    import('../cosets/Factory.js'),
    import('../../rootdata/RootDatumCoset.js'),
  ]);
  return heckeCosetTable(basis.algebra, spets(basis.algebra.group.datum), { maxTraceStates });
}
/** Leading normalized trace shared by virtual vectors and transposed J characters.
 * Dagger C-prime has top term (-1)^length(w) t_w and lower positive powers,
 * which cannot contribute at the least character exponent -a_E. */
export function leadingTraceCoefficient(
  basis: KazhdanLusztigBasis,
  word: Word,
  value: P,
  exponent: number,
  lengthSign: boolean,
): bigint {
  let trace = value;
  if (basis.normalization === 'standard') {
    trace = trace.mul(P.variable(basis.variable).pow(-basis.weight(word)));
  }
  if (lengthSign && word.length % 2 !== 0) {
    trace = trace.neg();
  }
  return trace.coefficient([[basis.variable, exponent]]).toBigInt();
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
  let traces: Promise<HeckeCosetTable> | undefined;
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
  function traceTable(): Promise<HeckeCosetTable> {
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
      const result = leadingTraceCoefficient(
        basis,
        word,
        table.trace(label.index, word),
        exponent,
        kind === 'a',
      );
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
