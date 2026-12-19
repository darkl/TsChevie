import { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
} from '../../../../../algebra/Matrix.js';
import { enumerateWeylGroup } from '../../../../../coxeter/WeylEnumeration.js';
import type { Word } from '../../../../../coxeter/Coxeter.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import { wordMatrix } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { familySymbolicOrdinaryGreenRow } from '../../../../green/ClassProviders.js';
import { greenTable } from '../../../../green/ValueTables.js';
import { trialityCosetClass } from '../../../../levi/shared/TrialityLevi.js';
import { integralTypeAPolynomial } from '../../../../type-a/TypeAFactorization.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { trialityInvolutionGreen } from '../involution/TrialityInvolutionGreen.js';
import { ownedTrialityTorus, trialityWeylActions, trialityWeightValue } from '../TrialityInput.js';
import type { TrialityClassData, TrialityJordanContribution } from './TrialityClassTypes.js';

/** Resolve an ordinary local Green factor by rational geometric/component indices, never label position. */
function greenLookup(data: TrialityClassData): {
  readonly column: number;
  readonly value: (word: Word) => { readonly row: number; readonly coefficient: LaurentPolynomial };
} {
  const parameter = data.parameter;
  if (parameter instanceof TrialityInvolutionClass) {
    return {
      column: parameter.index,
      value: (word: Word) => trialityInvolutionGreen(parameter, word),
    };
  }
  if (data.centralizer.W.semisimpleRank === 0) {
    return { column: 0, value: () => ({ row: 0, coefficient: LaurentPolynomial.of(1) }) };
  }
  const uc = data.unipotentClasses;
  if (uc === undefined) {
    throw new Error('A non-toral class needs its native connected unipotent record');
  }
  const table = greenTable(uc),
    selected = data.unipotentClass;
  const column = table.classes.findIndex(
    ([c, a]) => c === selected.geometricIndex && a === selected.componentIndex,
  );
  if (column < 0) {
    throw new RangeError('The selected rational class is absent from its centralizer Green table');
  }
  return {
    column,
    value: (word: Word) => {
      let row: number;
      if (parameter.kind === 'unipotent') {
        row = trialityCosetClass(
          data.coset.W,
          multiply(wordMatrix(data.centralizer.W, word), data.centralizer.F),
        );
      } else {
        let providerWord = word;
        if (data.greenTransport !== undefined) {
          const mapping = data.greenTransport.simpleRootMap;
          providerWord = word.map((i) => mapping[i]);
        }
        row = familySymbolicOrdinaryGreenRow(uc, providerWord);
      }
      return { row, coefficient: integralTypeAPolynomial(table.scalar[row][column]) };
    },
  };
}

/** Rational connected cosets W/W(C) for a normalized class, including C=G and root-free C.
 * A^-1 F_T A F_C^-1 must lie in W(C). Each surviving coset retains its own point,
 * original lattice action and ordinary Green factor. Unsupported inputs are rejected by the adapter. */
export function trialityClassContributions(
  torus: RootDatumSubcoset,
  data: TrialityClassData,
): readonly TrialityJordanContribution[] {
  ownedTrialityTorus(data.coset, torus);
  const lookup = greenLookup(data);
  if (data.parameter.kind === 'unipotent') {
    // C_G(1)=G and W/W(C) has one coset. Retain the native triality row convention.
    const relativeWord = torus.twistWord;
    const { row, coefficient } = lookup.value(relativeWord);
    return Object.freeze([
      Object.freeze({
        action: freezeMatrix(identity(data.coset.W.rank)),
        point: data.coordinates,
        relativeWord,
        greenRow: row,
        greenColumn: lookup.column,
        coefficient,
      }),
    ]);
  }
  const C = data.centralizer;
  if (C.W.semisimpleRank === 0) {
    // C_G(s)^0 is the torus itself: rational conjugators intertwine its full F action.
    return Object.freeze(
      trialityWeylActions(data.coset.W)
        .filter((A) => equalMatrices(multiply(torus.F, A), multiply(A, C.F)))
        .map((action) =>
          Object.freeze({
            action,
            point: Object.freeze(action.map((row) => trialityWeightValue(row, data.coordinates))),
            relativeWord: Object.freeze([]),
            greenRow: 0,
            greenColumn: 0,
            coefficient: LaurentPolynomial.of(1),
          }),
        ),
    );
  }
  const elements = enumerateWeylGroup(C.W).elements.map((w) => ({
    ...w,
    action: wordMatrix(C.W, w.word),
  }));
  const positions = new Map(elements.map((w) => [JSON.stringify(w.action), w]));
  const inverseF = integerInverse(C.F);
  const seen = new Set<string>(),
    entries: TrialityJordanContribution[] = [];
  for (const action of trialityWeylActions(data.coset.W)) {
    const key = JSON.stringify(action);
    if (seen.has(key)) {
      continue;
    }
    for (const c of elements) {
      seen.add(JSON.stringify(multiply(action, c.action)));
    }
    const transported = multiply(multiply(integerInverse(action), torus.F), action);
    const relative = positions.get(JSON.stringify(multiply(transported, inverseF)));
    if (relative === undefined) {
      continue;
    }
    const { row, coefficient } = lookup.value(relative.word);
    entries.push(
      Object.freeze({
        action,
        point: Object.freeze(action.map((r) => trialityWeightValue(r, data.coordinates))),
        relativeWord: relative.word,
        greenRow: row,
        greenColumn: lookup.column,
        coefficient,
      }),
    );
  }
  return Object.freeze(entries);
}
