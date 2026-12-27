import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { inverse, rationalMultiply, type RationalMatrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import { coxgroup, type RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { transformGreenRows } from '../../../green/GreenKernel.js';
import { greenTable, unipotentClasses, unipotentValues } from '../../../green/ValueTables.js';
import { trialityCharacterData } from '../../../type-d/triality/TrialityCharacters.js';
import { adjointE6Green } from './Green.js';
import type { E6ParameterDomain } from './Parameters.js';

type Table = readonly (readonly ValuePolynomial[])[];
/** One local torus class with its Green row and rational Weyl denominator. */
export interface LocalTorus {
  readonly row: number;
  readonly word: readonly number[];
  readonly denominator: number;
}

/** Connected local model, before the substitution for a component cycle. */
export interface LocalModel {
  readonly classLabels: readonly string[];
  readonly rowLabels: readonly string[];
  readonly sizes: readonly ValuePolynomial[];
  readonly values: Table;
  readonly green: Table;
  readonly traces: readonly (readonly number[])[];
  readonly complementary: RationalMatrix;
  readonly tori: () => readonly LocalTorus[];
  readonly greenIndex: (word: readonly number[]) => number;
}

/** A Frobenius cycle in local simple-root indices, starting at its chosen frame. */
export interface E6Factor {
  readonly cycle: readonly (readonly number[])[];
  readonly model: LocalModel;
}

// The evaluation at two proposes a constant matrix only. Check PU=Q
// over Q[q] before using any coefficient, including the unitary signs.
function principal(values: Table, green: Table) {
  const atTwo = (m: Table) => m.map((r) => r.map((x) => x.evaluate(2)));
  const P = rationalMultiply(atTwo(green), inverse(atTwo(values)));
  const check = transformGreenRows(values, P);
  if (check.some((row, i) => row.some((x, j) => !rationalValue(x).equals(green[i][j])))) {
    throw new Error('Uncertified E6 centralizer torus multiplicities');
  }
  return P.map((r) => r.map((x) => Number(x.toBigInt())));
}

function datum(type: string, rank: number, order: number) {
  if (type === 'A') {
    if (order === 2) {
      return rootdatum('u', rank + 1);
    }
    return rootdatum('gl', rank + 1);
  }
  if (order === 3) {
    return rootdatum('3D4');
  }
  if (order === 2) {
    return rootdatum('2D', rank);
  }
  return coxgroup('D', rank);
}

function complementaryRows(rank: number, order: number) {
  if (rank === 5) {
    if (order === 1) {
      return [18, 19];
    }
    return [5, 0];
  }
  return [[13], [0], [7]][order - 1];
}

function complementary(K: RootDatum | RootDatumCoset, indices: readonly number[]) {
  const { characters, families } = unipotentCharacters(K);
  return indices.map((i) => {
    const family = families.find((f) => f.characterIndices.includes(i))!;
    const row = family.fourier[family.characterIndices.indexOf(i)];
    const result = characters.map(() => new Rational(0));
    for (const [j, index] of family.characterIndices.entries()) {
      result[index] = row[j];
    }
    return result;
  });
}

function classical(type: string, rank: number, order: number): LocalModel {
  const K = datum(type, rank, order);
  let W: RootDatum;
  if (K instanceof RootDatumCoset) {
    W = K.W;
  } else {
    W = K;
  }
  const uc = unipotentClasses(K, 2);
  const table = greenTable(uc);
  const ordinary = unipotentValues(uc);
  let extra: number[] = [];
  if (type === 'D') {
    extra = complementaryRows(rank, order);
  }
  const green = table.scalar.slice(0, ordinary.scalar.length - extra.length);
  const labels = unipotentCharacters(K).characters.map((c, i) => {
    if (c.parameter.kind === 'partition') {
      return c.parameter.parts.join('');
    }
    return ordinary.rowNames[i];
  });
  function greenIndex(word: readonly number[]) {
    if (order !== 3 || !(K instanceof RootDatumCoset)) {
      return familySymbolicOrdinaryGreenRow(uc, word);
    }
    // All seven ³D4 torus polynomials are distinct.
    const torus = subspets(K, [], word);
    const regular = connectedOrderPolynomial(K)
      .shift(-12)
      .divExact(characteristicPolynomial(torus.F));
    const index = trialityCharacterData().gradedRegular.findIndex((p) => p.equals(regular));
    if (index < 0) {
      throw new Error('Unidentified triality torus');
    }
    return index;
  }
  let tori: LocalTorus[] | undefined;
  function enumerate() {
    if (tori !== undefined) {
      return tori;
    }
    const { elements } = enumerateWeylGroup(W);
    const groups = green.map(() => ({ word: [] as readonly number[], size: 0 }));
    for (const { word } of elements) {
      const orbit = groups[greenIndex(word)];
      if (orbit.size === 0) {
        orbit.word = word;
      }
      orbit.size++;
    }
    tori = groups.map(({ word, size }, row) => ({
      word,
      row,
      denominator: elements.length / size,
    }));
    return tori;
  }
  return {
    classLabels: table.columnNames,
    rowLabels: labels,
    sizes: table.cardClass,
    values: ordinary.scalar,
    green,
    traces: principal(ordinary.scalar, green),
    complementary: complementary(K, extra),
    tori: enumerate,
    greenIndex,
  };
}

const models = new Map<string, LocalModel>();

function frames(d: E6ParameterDomain) {
  const { W, phi } = d.centralizer;
  const seen = new Set<number>();
  const result: E6Factor[] = [];
  for (const { indices, type } of W.components) {
    if (seen.has(indices[0])) {
      continue;
    }
    let roots = [...indices];
    const cycle: number[][] = [];
    do {
      cycle.push(roots);
      for (const i of roots) {
        seen.add(i);
      }
      roots = roots.map((i) => phi[i]);
    } while (!indices.includes(roots[0]));
    let order = 1;
    if (type === 'D') {
      order = d.armOrder;
      // Carry the fork-first pinning into the actual arm return.
      if (indices.length === 4 && order !== 1) {
        const arms = [indices[0], indices[1], indices[3]];
        const x = arms.find((i) => phi[i] !== i)!;
        cycle[0] = [x, phi[x], indices[2], arms.find((i) => i !== x && i !== phi[x])!];
      }
    } else if (roots[0] !== indices[0]) {
      order = 2;
    }
    const key = [type, indices.length, order].join();
    let model = models.get(key);
    if (model === undefined) {
      model = classical(type, indices.length, order);
      models.set(key, model);
    }
    result.push({ cycle, model });
  }
  return result;
}

/** Local models in the transported frame. The ambient group uses its own 25 Weyl returns. */
export function e6Factors(d: E6ParameterDomain): readonly E6Factor[] {
  if (d.type !== 'E6') {
    return frames(d);
  }
  const data = adjointE6Green(d.field.form);
  const model: LocalModel = {
    classLabels: data.classSizes.map((_, i) => 'u' + i),
    rowLabels: data.values.map((_, i) => 'χ' + (i + 1)),
    sizes: data.classSizes,
    green: data.green,
    values: data.values,
    traces: data.traces,
    complementary: [],
    tori() {
      throw new Error('Use ambient E6 Weyl classes');
    },
    greenIndex() {
      throw new Error('Use the ambient E6 torus polynomial');
    },
  };
  return [{ cycle: [[0, 1, 2, 3, 4, 5]], model }];
}
