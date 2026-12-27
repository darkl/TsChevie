import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { enumerateWeylGroup, inversePermutation } from '../../../../coxeter/WeylEnumeration.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { f4CharacterData } from '../../../exceptional/F4Characters.js';
import type { Factor } from './Factors.js';
import type { F4ParameterDomain } from './Parameters.js';
import { splitF4Geometry } from './Strata.js';

// In the AC frame the two short generators give the quotient W→S₃.
// Its sign and reflection trace separate the ambiguities of the determinant
// polynomial. The latter is the group order prime to p divided by the
// graded regular trace. Compare Geck, On the labelling of characters of W(F4).
function returnLabels() {
  const data = f4CharacterData();
  const primeToP = data.gradedRegular[0].mul(q.sub(1).pow(4));
  return new Map(
    data.gradedRegular.map((regular, i) => [
      [
        primeToP.divExact(regular).coefficients,
        data.characters[1][i],
        data.characters[4][i],
      ].join(),
      i,
    ]),
  );
}

let classes: ReturnType<typeof returnLabels> | undefined;
/** Identify the Carter column by the reflection polynomial and the action on three short-root frames. */
export function f4ReturnIndex(
  polynomial: ReturnType<typeof characteristicPolynomial>,
  sign: number,
  trace: number,
): number {
  classes ??= returnLabels();
  const index = classes.get([polynomial.coefficients, sign, trace].join());
  if (index === undefined) {
    throw new Error('Unidentified F4 Weyl action');
  }
  return index;
}

function ambientWeyl() {
  const { elements, matrices } = splitF4Geometry();
  const index = new Map(matrices.map((m, i) => [m.join(), i]));
  const group = elements.map(({ word, permutation }, i) => {
    const p = [0, 1, 2];
    let sign = 1;
    for (const s of word) {
      if (s >= 2) {
        sign = -sign;
        [p[s - 2], p[s - 1]] = [p[s - 1], p[s - 2]];
      }
    }
    const trace = p.filter((x, k) => x === k).length - 1;
    const matrix = matrices[i];
    const column = f4ReturnIndex(characteristicPolynomial(matrix), sign, trace);
    return { matrix, permutation, inverse: inversePermutation(permutation), column };
  });
  function lookup(matrix: Matrix) {
    const i = index.get(matrix.join());
    if (i === undefined) {
      throw new Error('Expected a Weyl action in the ordinary F4 pinning');
    }
    return group[i];
  }
  return { group, lookup };
}

type Action = ReturnType<typeof ambientWeyl>['group'][number];
let cached: ReturnType<typeof ambientWeyl> | undefined;

/** Ordinary integral return, local Green indices and ambient Carter column. */
export interface TorusType {
  readonly action: Matrix;
  readonly rows: readonly number[];
  readonly ambient: number;
  readonly size: number;
}

interface Place {
  readonly transporter: Matrix;
  readonly rows: readonly number[];
}

export interface LocalWeyl {
  readonly order: number;
  /** One local type per twisted conjugacy class, with class size in W. */
  types(): readonly TorusType[];
  /** All rational positions modulo the connected centralizer of the point. */
  positions(action: Matrix): readonly Place[];
}

function greenIndices(word: readonly number[], factors: readonly Factor[], ambient: number) {
  return factors.map(({ model, exchange, roots }) => {
    if (model.type === 'F') {
      return ambient;
    }
    const local: number[] = [];
    for (const i of word) {
      const k = roots.indexOf(i);
      if (k >= 0) {
        if (exchange) {
          local.push(0);
        } else {
          local.push(k);
        }
      }
    }
    return model.greenIndex(local);
  });
}

interface ReturnTerm {
  readonly relative: Matrix;
  readonly torus: Action;
  readonly rows: readonly number[];
}

// Each right coset A W_H contributes once for every D=A h F_H A⁻¹.
// Use root permutations for the products. The first four images are
// precisely the rows of the integral matrix in the ordinary pinning.
function rationalPositions(
  group: readonly Action[],
  terms: readonly ReturnTerm[],
  lookup: (m: Matrix) => Action,
) {
  const positions = new Map<string, Place[]>();
  const seen = new Set<string>();
  const local = terms.map((t) => ({ ...t, h: lookup(t.relative).permutation }));
  for (const { matrix, permutation, inverse } of group) {
    const base = permutation.slice(0, 4);
    if (seen.has(base.join())) {
      continue;
    }
    for (const { h, torus, rows } of local) {
      seen.add(base.map((i) => h[i]).join());
      const key = base.map((i) => inverse[torus.permutation[i]]).join();
      const list = positions.get(key) ?? [];
      list.push({ transporter: matrix, rows });
      positions.set(key, list);
    }
  }
  return positions;
}

/** Identify local twisted tori in the ambient lattice, using the transpose on the dual side. */
export function localWeyl(domain: F4ParameterDomain, factors: readonly Factor[]): LocalWeyl {
  const { group, lookup } = (cached ??= ambientWeyl());
  const { W, F } = domain.centralizer;
  const { elements } = enumerateWeylGroup(W);
  let terms: ReturnTerm[] | undefined;
  function returns(): readonly ReturnTerm[] {
    terms ??= elements.map(({ word }) => {
      const relative = wordMatrix(W, word);
      let matrix: Matrix = multiply(relative, F);
      if (domain.side === 'character') {
        matrix = transpose(matrix);
      }
      const torus = lookup(matrix);
      return { relative, torus, rows: greenIndices(word, factors, torus.column) };
    });
    return terms;
  }
  let types: TorusType[] | undefined;
  let positions: Map<string, Place[]> | undefined;
  return {
    order: elements.length,
    types() {
      if (!types) {
        const classes = new Map<string, TorusType>();
        for (const { torus, rows } of returns()) {
          const key = rows.join();
          const previous = classes.get(key);
          if (previous) {
            if (previous.ambient !== torus.column) {
              throw new Error('Inconsistent fusion of a local F4 torus type');
            }
            classes.set(key, { ...previous, size: previous.size + 1 });
          } else {
            classes.set(key, { action: torus.matrix, ambient: torus.column, rows, size: 1 });
          }
        }
        types = [...classes.values()];
      }
      return types;
    },
    positions(action: Matrix): readonly Place[] {
      positions ??= rationalPositions(group, returns(), lookup);
      const key = lookup(action).permutation.slice(0, 4).join();
      return positions.get(key) ?? [];
    },
  };
}

/** Carter index of the unscaled action on the original point lattice. */
export function ambientIndex(matrix: Matrix): number {
  return (cached ??= ambientWeyl()).lookup(matrix).column;
}
