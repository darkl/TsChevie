// Actual preferred matrices from MIT Chevie.jl tbl/weyl3d4.jl:71–163.
// Copyright (C) 1994–2001 The Chevie Team; (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { CosetLocalAction } from '../../representation/CosetAction.js';
import type { Column } from '../../representation/Columns.js';
import { trialityMatrixModels } from './MatrixData.js';

/** Homogenize each sparse source column: -1 -> b, v^2 -> a, v -> r.
 * The constant signed permutation Phi keeps the source preferred extension. */
export function trialityModel(
  index: number,
  toNative: Word,
  a: P,
  b: P,
  root: P | undefined,
): CosetLocalAction {
  const data = trialityMatrixModels[index];
  if (root === undefined && data.generators.some((g) => g.some((e) => e[3] === 1))) {
    throw new RangeError('This triality matrix model needs rootParameter r with r^2=-ab');
  }
  function scalar(power: number): P {
    if (power === 0) {
      return b.neg();
    }
    if (power === 2) {
      return a;
    }
    if (power === 1 && root !== undefined) {
      return root;
    }
    throw new Error('Invalid triality matrix power');
  }
  const generators: readonly (readonly Column[])[] = data.generators.map((g) => {
    const columns = Array.from({ length: data.dimension }, () => new Map<number, P>());
    for (const [i, j, c, power] of g) {
      columns[j].set(i, scalar(power).mul(c));
    }
    return columns;
  });
  const phi = Array.from({ length: data.dimension }, () => new Map<number, P>());
  for (const [i, j, c] of data.phi) {
    phi[j].set(i, P.of(c));
  }
  return Object.freeze({
    dimension: data.dimension,
    generator: (s: number, j: number) => generators[toNative[s]][j],
    phi: (j: number) => phi[j],
  });
}
