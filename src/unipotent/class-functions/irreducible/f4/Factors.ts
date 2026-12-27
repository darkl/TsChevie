import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { symmetricCharacter } from '../../../classical/characters/SymmetricCharacters.js';
import { f4CharacterData } from '../../../exceptional/F4Characters.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import {
  greenTable,
  unipotentClasses,
  unipotentValues,
  type ExactSymbolicValueTable,
} from '../../../green/ValueTables.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type { F4ParameterDomain } from './Parameters.js';

export type PrimeBranch = 0 | 2 | 3;

/** One Frobenius orbit of components. The local axis is a partition or a native CHEVIE label. */
export interface Factor {
  readonly roots: readonly number[];
  readonly exchange: boolean;
  readonly model: LocalModel;
}

/** Exact local ordinary rows, Green functions and the change of basis A = Sχ. */
export interface LocalModel {
  readonly type: 'A' | 'B' | 'C' | 'F';
  readonly green: ExactSymbolicValueTable;
  readonly labels: readonly string[];
  readonly degrees: readonly ValuePolynomial[];
  readonly principal: number;
  readonly fourier: readonly (readonly Rational[])[];
  readonly traces: readonly (readonly Rational[])[];
  /** A word is expressed in the chain order of this factor. */
  greenIndex(word: readonly number[]): number;
  /** Shared native ordinary matrix on unipotent columns. */
  values(): ExactSymbolicValueTable;
  /** An almost value on a native rational unipotent column. */
  almost(index: number, column: number): Value;
}

function localModel(
  type: LocalModel['type'],
  rank: number,
  twisted: boolean,
  prime: PrimeBranch,
  ambient: RootDatum,
): LocalModel {
  let group;
  switch (type) {
    case 'A':
      if (twisted) {
        group = rootdatum('u', rank + 1);
      } else {
        group = rootdatum('gl', rank + 1);
      }
      break;
    case 'B':
      if (rank === 4) {
        group = rootdatum('spin', 2 * rank + 1);
      } else {
        group = rootdatum('so', 2 * rank + 1);
      }
      break;
    case 'C':
      group = rootdatum('psp', 2 * rank);
      break;
    case 'F':
      group = ambient;
      break;
  }
  const uc = unipotentClasses(group, prime);
  const green = greenTable(uc, { exact: true });
  const { characters, families } = unipotentCharacters(group);
  const labels = characters.map((c) => {
    if (c.parameter.kind === 'partition') {
      return c.parameter.parts.join('');
    }
    return c.name;
  });

  const zero = new Rational(0);
  const fourier = characters.map(() => characters.map(() => zero));
  for (const family of families) {
    for (const [i, r] of family.characterIndices.entries()) {
      for (const [j, c] of family.characterIndices.entries()) {
        fourier[r][c] = family.fourier[i][j];
      }
    }
  }

  // Principal coefficients of χ_i in the torus basis, before division by |W|.
  // On a unitary coset the preferred sign will be fixed by the Jordan degree.
  let weyl: readonly (readonly bigint[])[];
  if (type === 'F') {
    weyl = f4CharacterData().characters;
  } else if (type === 'A') {
    weyl = characters.map(({ parameter }) => {
      if (parameter.kind !== 'partition') {
        throw new Error('Expected a partition for a type A factor');
      }
      return green.rowPartitions.map((cycles) => symmetricCharacter(parameter.parts, cycles));
    });
  } else {
    weyl = signedCharacterData(rank).characters;
  }
  const traces = characters.map((_, i) =>
    weyl.map((_, j) => weyl.reduce((s, phi, k) => s.add(fourier[k][i].mul(phi[j])), zero)),
  );
  let values: ExactSymbolicValueTable | undefined;
  return {
    type,
    green,
    fourier,
    traces,
    labels,
    degrees: characters.map((c) => c.degree),
    principal: weyl.length,
    greenIndex(word: readonly number[]): number {
      return familySymbolicOrdinaryGreenRow(uc, word);
    },
    values(): ExactSymbolicValueTable {
      return (values ??= unipotentValues(uc, { exact: true }));
    },
    almost(index: number, column: number): Value {
      const t = this.values();
      return fourier[index].reduce((sum, c, i) => {
        if (c.numerator === 0n) {
          return sum;
        }
        return sum.add(t.scalar[i][column].scale(c));
      }, new Value([]));
    },
  };
}

/** Use the actual pinned chains, separating factors only on the simply connected cover. */
export function localFactors(
  ambient: RootDatum,
  prime: PrimeBranch,
): (domain: F4ParameterDomain) => readonly Factor[] {
  const models = new Map<string, LocalModel>();
  return ({ centralizer }) => {
    const { W, phi } = centralizer;
    const result: Factor[] = [];
    const seen = new Set<number>();
    for (const component of W.components) {
      let roots = [...component.indices];
      if (seen.has(roots[0])) {
        continue;
      }
      const rank = roots.length;
      const exchange = !roots.includes(phi[roots[0]]);
      const twisted = !exchange && phi[roots[0]] !== roots[0];
      if (exchange) {
        // The sole permutation is a pair of long A1 factors.
        seen.add(phi[roots[0]]);
        roots.push(phi[roots[0]]);
      }
      let type = component.type;
      if (type === 'B' && rank === 2) {
        // In C2 the long reflection is the first (sign-change) generator.
        type = 'C';
        roots.reverse();
      }
      if (type !== 'A' && type !== 'B' && type !== 'C' && type !== 'F') {
        throw new Error('Unexpected F4 centralizer component');
      }
      const key = [type, rank, twisted].join();
      let model = models.get(key);
      if (!model) {
        model = localModel(type, rank, twisted, prime, ambient);
        models.set(key, model);
      }
      result.push({ roots, exchange, model });
    }
    return result;
  };
}

/** A transposed A1 pair uses a single return at q². */
export function returnPolynomial(p: ValuePolynomial, exchange: boolean): ValuePolynomial {
  if (exchange) {
    return rationalLeviPolynomialPower(p, 2);
  }
  return p;
}

/** Ordered tensor indices, including the single empty tuple for an ambient torus. */
export function cartesian(sizes: readonly number[]): number[][] {
  let rows: number[][] = [[]];
  for (const n of sizes) {
    rows = rows.flatMap((row) => Array.from({ length: n }, (_, i) => [...row, i]));
  }
  return rows;
}

/** Tensor product of the ordinary Green entries in one relative position. */
export function greenProduct(
  factors: readonly Factor[],
  rows: readonly number[],
  columns: readonly number[],
): Value {
  let value = Value.of(ONE);
  for (const [k, { exchange, model }] of factors.entries()) {
    const entry = model.green.scalar[rows[k]][columns[k]];
    if (exchange) {
      value = value.mul(returnPolynomial(entry.toRationalPolynomial(), true));
    } else {
      value = value.mul(entry);
    }
  }
  return value;
}
