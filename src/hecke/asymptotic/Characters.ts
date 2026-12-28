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
import { laurentBounds, requireComponentwiseEqual } from './Coefficients.js';
import type {
  HeckeCharacterAsymptotics,
  HeckeCharacterAsymptoticsOptions,
  HeckeCharacterAInvariants,
  LusztigVirtualCharacter,
  LusztigVirtualCoefficient,
} from './Types.js';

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
    return (traces ??= (async () => {
      const [{ heckeCosetTable }, { spets }] = await Promise.all([
        import('../cosets/Factory.js'),
        import('../../rootdata/RootDatumCoset.js'),
      ]);
      return heckeCosetTable(basis.algebra, spets(basis.algebra.group.datum), { maxTraceStates });
    })());
  }
  async function virtual(input: Word, kind: 'a' | 'A'): Promise<LusztigVirtualCharacter> {
    requireComponentwiseEqual(basis, 'Lusztig virtual characters');
    const word = standardBasisWord(basis.algebra.group, input),
      weight = basis.weight(word);
    const table = await traceTable(),
      cache = new Map<bigint, bigint>(),
      v = P.variable(basis.variable);
    function coefficient(index: WeylTableIndex): bigint {
      const label = row(index),
        previous = cache.get(label.index);
      if (previous !== undefined) {
        return previous;
      }
      let trace = table.trace(label.index, word);
      if (basis.normalization === 'standard') {
        trace = trace.mul(v.pow(-weight));
      }
      let exponent = total - label.A;
      if (kind === 'a') {
        exponent = -label.a;
        if (word.length % 2 !== 0) {
          trace = trace.neg();
        }
      }
      const result = trace.coefficient([[basis.variable, exponent]]).toBigInt();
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
