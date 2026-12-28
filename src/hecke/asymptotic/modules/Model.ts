// Rational models are pulled through phi_1, not obtained by assuming that
// the existing generic matrices are balanced leading-matrix models.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { heckeRepresentation } from '../../representation/Dispatcher.js';
import { cachedGenerator, generatorAction } from '../../representation/TableauAction.js';
import { checkSource, immutableColumn, type Column } from '../../representation/Columns.js';
import { diagonal } from '../../representation/MatrixAction.js';
import type {
  HeckeRepresentationColumn,
  HeckeRepresentationMatrix,
} from '../../representation/Types.js';
import { moduleTerms } from '../LaurentElement.js';
import type {
  AsymptoticCharacter,
  AsymptoticModuleInput,
  AsymptoticRepresentation,
} from '../Types.js';
import type { SpecializedLusztigMap } from './Specialization.js';

/** Load one indexed source model, preserving its root choice before v=1.
 * Cached J columns are rational. Laurent scalar extension is exact and lazy. */
export async function asymptoticModel(
  character: AsymptoticCharacter,
  specialization: SpecializedLusztigMap,
): Promise<AsymptoticRepresentation> {
  specialization.check();
  const { algebra, homomorphism: phi } = character.table;
  const hecke = await heckeRepresentation(phi.source, character.index),
    dimension = hecke.dimension,
    variable = phi.basis.variable;
  if (BigInt(dimension) !== character.degree) {
    throw new Error('J and indexed Hecke model dimensions disagree');
  }
  const generator = cachedGenerator(
    phi.source.group.rank.length,
    (s, j): Column =>
      new Map(
        hecke.column([s], j).map((t) => [t.row, P.of(t.coefficient.evaluate({ [variable]: 1 }))]),
      ),
  );
  const action = generatorAction(
    specialization.algebra,
    phi.source.group.rank,
    dimension,
    generator,
  );
  const ordinary = character.table.ordinary;
  for (const c of ordinary.columns()) {
    if (!action.trace(c.word).equals(ordinary.value(character.specialization.index, c.index))) {
      throw new Error('Indexed source model has incompatible ordered Weyl specialization');
    }
  }
  const columns = new Map<number, Map<number, HeckeRepresentationColumn>>();
  function basisColumn(word: Word, source: number): HeckeRepresentationColumn {
    const i = algebra.wordIndex(word);
    let bySource = columns.get(i);
    if (bySource === undefined) {
      bySource = new Map<number, HeckeRepresentationColumn>();
      columns.set(i, bySource);
    }
    let result = bySource.get(source);
    if (result === undefined) {
      result = action.column(specialization.preimage(word), source);
      bySource.set(source, result);
    }
    return result;
  }
  function column(input: AsymptoticModuleInput, source: number): HeckeRepresentationColumn {
    checkSource(source, dimension);
    const result = new Map<number, P>();
    for (const t of moduleTerms(algebra, input)) {
      for (const c of basisColumn(t.word, source)) {
        result.set(c.row, c.coefficient.mul(t.coefficient).add(result.get(c.row) ?? 0));
      }
    }
    return immutableColumn(result);
  }
  function matrix(input: AsymptoticModuleInput): HeckeRepresentationMatrix {
    const rows = diagonal(dimension, P.of(0));
    for (let j = 0; j < dimension; j++) {
      for (const t of column(input, j)) {
        rows[t.row][j] = t.coefficient;
      }
    }
    return Object.freeze(rows.map((row) => Object.freeze(row)));
  }
  function trace(input: AsymptoticModuleInput): P {
    let value = P.of(0);
    for (let j = 0; j < dimension; j++) {
      const entry = column(input, j).find((t) => t.row === j);
      if (entry !== undefined) {
        value = value.add(entry.coefficient);
      }
    }
    return value;
  }
  return Object.freeze({ algebra, dimension, character, hecke, column, matrix, trace });
}
