import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { integerInverse, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import type { Word } from '../../../../coxeter/Coxeter.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { greenTable } from '../../../green/ValueTables.js';
import { integralTypeAPolynomial } from '../../../type-a/TypeAFactorization.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { trialityWeylActions } from './TrialityToralDomain.js';
import { TrialityInvolutionClass } from './involution/TrialityInvolutionClass.js';
import { trialityInvolutionGreen } from './involution/TrialityInvolutionGreen.js';
import type { TrialitySuppliedJordanClass } from './TrialityToralTypes.js';
import { trialityWeightValue } from './TrialityJordanClass.js';

/** One distinct rational torus point and its connected-centralizer Green transport. */
export interface TrialityJordanContribution {
  /** Full original X-basis action taking the marked class point to this source-torus point. */
  readonly action: Matrix;
  readonly point: readonly SymbolicElement[];
  /** Connected Weyl word d giving A^-1 F_T A=d F_C, in C's actual simple-root frame. */
  readonly relativeWord: Word;
  /** Ordinary provider row, or the certified long/short rank-one return tuple for an involution. */
  readonly greenRow: number;
  /** Original rational class column; involutions retain the distinct source-marked five-column axis. */
  readonly greenColumn: number;
  readonly coefficient: LaurentPolynomial;
}

/**
 * Compute rational connected cosets W/W(C), without choosing q or eigenvalues.
 * A coset is rational exactly when A^-1 F_T A F_C^-1 belongs to W(C).
 * Each surviving coset gives one torus point, one transport and weight one;
 * trivial rational component groups were certified by the Jordan-class bridge.
 */
export function trialityJordanContributions(
  torus: RootDatumSubcoset,
  parameter: TrialitySuppliedJordanClass,
): readonly TrialityJordanContribution[] {
  const C = parameter.centralizer;
  const elements = enumerateWeylGroup(C.W).elements.map((w) => ({
    ...w,
    action: wordMatrix(C.W, w.word),
  }));
  const positions = new Map(elements.map((w) => [JSON.stringify(w.action), w]));
  const seen = new Set<string>();
  const lookup = greenLookup(parameter);
  const entries: TrialityJordanContribution[] = [];
  for (const action of trialityWeylActions(parameter.coset.W)) {
    const key = JSON.stringify(action);
    if (seen.has(key)) {
      continue;
    }
    for (const c of elements) {
      seen.add(JSON.stringify(multiply(action, c.action)));
    }
    const transported = multiply(multiply(integerInverse(action), torus.F), action);
    const relative = positions.get(JSON.stringify(multiply(transported, integerInverse(C.F))));
    if (relative === undefined) {
      continue;
    }
    const { row, coefficient } = lookup.value(relative.word);
    entries.push(
      Object.freeze({
        action,
        point: Object.freeze(action.map((r) => trialityWeightValue(r, parameter.coordinates))),
        relativeWord: relative.word,
        greenRow: row,
        greenColumn: lookup.column,
        coefficient,
      }),
    );
  }
  return Object.freeze(entries);
}

/** Select the available local ordinary Green basis without asserting a direct-product lattice. */
function greenLookup(parameter: TrialitySuppliedJordanClass): {
  readonly column: number;
  readonly value: (word: Word) => { readonly row: number; readonly coefficient: LaurentPolynomial };
} {
  if (parameter instanceof TrialityInvolutionClass) {
    return {
      column: parameter.index,
      value: (word: Word) => trialityInvolutionGreen(parameter, word),
    };
  }
  const uc = parameter.unipotentClasses;
  const table = greenTable(uc);
  const selected = parameter.unipotentClass;
  const column = table.classes.findIndex(
    ([c, a]) => c === selected.geometricIndex && a === selected.componentIndex,
  );
  if (column < 0) {
    throw new RangeError('The selected rational class is absent from its centralizer Green table');
  }
  return {
    column,
    value: (word: Word) => {
      const row = familySymbolicOrdinaryGreenRow(uc, word);
      return { row, coefficient: integralTypeAPolynomial(table.scalar[row][column]) };
    },
  };
}
