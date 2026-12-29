// Leading dagger C-prime traces and phi_1 use the same signed n_d convention.
// Pinned equal-weight character anchor: Chevie.jl KL.jl:1150-1190.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { resourceBound } from '../../characters/products/TableIndex.js';
import type { WeylTableIndex } from '../../weyl/Types.js';
import { characterAsymptotics, asymptoticTraces, leadingTraceCoefficient } from '../Characters.js';
import { moduleTerms } from '../LaurentElement.js';
import type {
  LusztigHomomorphism,
  AsymptoticCharacterTableOptions,
  AsymptoticCharacterTable,
  AsymptoticCharacterRow,
  AsymptoticCharacter,
  AsymptoticRepresentation,
  AsymptoticModuleInput,
} from '../Types.js';
import type { CyclicCell } from './CyclicCell.js';

/** Entrywise leading traces with cyclic presentations shared across native models.
 * Character values use leading traces. Model traces use their actual factors. */
export async function asymptoticTable(
  phi: LusztigHomomorphism,
  options: AsymptoticCharacterTableOptions,
): Promise<AsymptoticCharacterTable> {
  const maximumLinearEntries = resourceBound(options.maximumLinearEntries, 10000n),
    maxTraceStates = resourceBound(options.maxTraceStates, 100000n);
  const [endpoints, traces] = await Promise.all([
    characterAsymptotics(phi.basis, options),
    asymptoticTraces(phi.basis, maxTraceStates),
  ]);
  const algebra = phi.target,
    ordinary = endpoints.ordinary,
    variable = phi.basis.variable,
    presentations = new Map<Word, CyclicCell>(),
    rows = new Map<bigint, AsymptoticCharacterRow>(),
    characters = new Map<bigint, AsymptoticCharacter>(),
    values = new Map<bigint, Map<number, bigint>>(),
    models = new Map<bigint, Promise<AsymptoticRepresentation>>();
  function row(index: WeylTableIndex): AsymptoticCharacterRow {
    const label = endpoints.row(index);
    let result = rows.get(label.index);
    if (result === undefined) {
      // Preserve generic labels and identify their actual ordinary specialization
      // by the full ordered class vector, not by degree/a-invariant collisions.
      const vector = [...ordinary.columns()].map((c) =>
        traces
          .value(label.index, c.index)
          .evaluate({ [variable]: 1 })
          .toBigInt(),
      );
      const matches = [...ordinary.rows()].filter((r) =>
        vector.every((v, j) => ordinary.value(r.index, j) === v),
      );
      if (matches.length !== 1) {
        throw new Error('Native generic row lacks a unique ordered Weyl specialization');
      }
      result = Object.freeze({ ...label, specialization: matches[0] });
      rows.set(label.index, result);
    }
    return result;
  }
  function value(index: WeylTableIndex, word: Word): bigint {
    const label = row(index),
      i = algebra.wordIndex(word);
    let entries = values.get(label.index);
    if (entries === undefined) {
      entries = new Map<number, bigint>();
      values.set(label.index, entries);
    }
    let result = entries.get(i);
    if (result === undefined) {
      const w = algebra.words[i];
      result = leadingTraceCoefficient(phi.basis, w, traces.trace(label.index, w), -label.a, true);
      entries.set(i, result);
    }
    return result;
  }
  function character(index: WeylTableIndex): AsymptoticCharacter {
    const label = row(index);
    let result = characters.get(label.index);
    if (result === undefined) {
      result = Object.freeze({
        ...label,
        table,
        value: (word: Word) => value(label.index, word),
        trace(input: AsymptoticModuleInput): P {
          return moduleTerms(algebra, input).reduce(
            (p, t) => p.add(t.coefficient.mul(value(label.index, t.word))),
            P.of(0),
          );
        },
      });
      characters.set(label.index, result);
    }
    return result;
  }
  const table: AsymptoticCharacterTable = Object.freeze({
    algebra,
    homomorphism: phi,
    ordinary,
    size: ordinary.size,
    row,
    *rows(): Generator<AsymptoticCharacterRow, void, undefined> {
      for (const label of ordinary.rows()) {
        yield row(label.index);
      }
    },
    value,
    character,
    representation(index: WeylTableIndex): Promise<AsymptoticRepresentation> {
      const selected = character(index);
      let result = models.get(selected.index);
      if (result === undefined) {
        if (selected.degree ** 2n > maximumLinearEntries) {
          throw new RangeError('Native basis change exceeds maximumLinearEntries');
        }
        // Equal a-values can occur in distinct blocks. Intertwining, not a,
        // decides occurrence and multiplicity in each candidate left ideal.
        const candidates = algebra.one.terms.filter((d) => algebra.a(d.word) === selected.a);
        for (const d of candidates) {
          const size = BigInt(algebra.cells.cell('left', d.word).length);
          if (size ** 2n > maximumLinearEntries) {
            throw new RangeError('Cyclic left cell exceeds maximumLinearEntries');
          }
        }
        result = import('./Model.js').then((m) =>
          m.asymptoticModel(selected, candidates, presentations),
        );
        models.set(selected.index, result);
      }
      return result;
    },
  });
  return table;
}
