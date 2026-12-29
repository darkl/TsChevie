// Rational models are pulled through phi_1, not obtained by assuming that
// the existing generic matrices are balanced leading-matrix models.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { heckeRepresentation } from '../../representation/Dispatcher.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import { cachedGenerator, generatorAction } from '../../representation/TableauAction.js';
import {
  checkSource,
  immutableColumn,
  matrixFromColumns,
  type Column,
} from '../../representation/Columns.js';
import type {
  HeckeRepresentationColumn,
  HeckeRepresentationMatrix,
} from '../../representation/Types.js';
import { moduleTerms } from '../LaurentElement.js';
import type {
  AsymptoticCharacter,
  AsymptoticModuleInput,
  AsymptoticRepresentation,
  AsymptoticTerm,
} from '../Types.js';
import { type CyclicCell, ordinaryGenerators } from './CyclicCell.js';
import { specializedAction } from './Specialization.js';

/** Load one indexed source model, preserving its root choice before v=1.
 * The factored J action is rational. Laurent scalar extension is exact and lazy. */
export async function asymptoticModel(
  character: AsymptoticCharacter,
  distinguished: readonly AsymptoticTerm[],
  cache: Map<Word, CyclicCell>,
): Promise<AsymptoticRepresentation> {
  const { algebra, homomorphism: phi } = character.table;
  const hecke = await heckeRepresentation(phi.source, character.index),
    dimension = hecke.dimension,
    variable = phi.basis.variable;
  if (BigInt(dimension) !== character.degree) {
    throw new Error('J and indexed Hecke model dimensions disagree');
  }
  const generators = ordinaryGenerators(hecke, variable);
  const generator = cachedGenerator(
    phi.source.group.rank.length,
    (s, j): Column => new Map([...generators[s][j]].map(([i, c]) => [i, P.of(c)])),
  );
  const action = generatorAction(
    new HeckeAlgebra(phi.source.group, 1),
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
  const rational = specializedAction(character, distinguished, cache, generators, dimension);
  function column(input: AsymptoticModuleInput, source: number): HeckeRepresentationColumn {
    checkSource(source, dimension);
    const result = new Map<number, P>();
    for (const t of moduleTerms(algebra, input)) {
      for (const [i, c] of rational.column(t.word, source)) {
        result.set(i, t.coefficient.mul(c).add(result.get(i) ?? 0));
      }
    }
    return immutableColumn(result);
  }
  function matrix(input: AsymptoticModuleInput): HeckeRepresentationMatrix {
    return matrixFromColumns(dimension, (source) => column(input, source));
  }
  function trace(input: AsymptoticModuleInput): P {
    let value = P.of(0);
    for (const t of moduleTerms(algebra, input)) {
      const c = rational.trace(t.word);
      if (c.numerator !== 0n) {
        value = value.add(t.coefficient.mul(c));
      }
    }
    return value;
  }
  return Object.freeze({ algebra, dimension, character, hecke, column, matrix, trace });
}
