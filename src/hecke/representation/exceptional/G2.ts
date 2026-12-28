// Direct G2 matrices of Meinolf Geck and Jean Michel, MIT Chevie.jl
// tbl/weylg2.jl:84–98 at a0a6890387c924be4e12cf6857c9ede87456be10.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeFactorOptions } from '../../characters/HeckeCharacterTypes.js';
import { heckeCharacterTable } from '../../characters/HeckeCharacterTable.js';
import { g2RootProduct } from '../../characters/G2Parameters.js';
import type { ExplicitHeckeRepresentation } from '../Explicit.js';
import { generatorModel, type Column, type GeneratorColumn } from '../TableauAction.js';

/** Native direct formulas with the same splitting choice as the table. */
export function g2Representation(
  algebra: HeckeAlgebra,
  row: number,
  options: HeckeFactorOptions,
): ExplicitHeckeRepresentation {
  const frame = algebra.group.cartantype[0][1];
  const [x, y] = algebra.parameters[frame[0]];
  const [z, t] = algebra.parameters[frame[1]];
  const table = heckeCharacterTable(algebra, options);
  const { label, parameter } = table.row(row);
  if (parameter.family !== 'G2' || parameter.kind !== 'character') {
    throw new RangeError('Expected a native G2 character row');
  }
  let hint: P | undefined;
  if (options.rootProduct !== undefined) {
    hint = P.of(options.rootProduct);
  }
  let root: P | undefined;
  if (row >= 4 || hint !== undefined) {
    root = g2RootProduct(x.mul(y), z.mul(t), hint);
  }
  const rootProduct = root;
  if (row === 5 && root !== undefined) {
    root = root.neg();
  }
  const r = root;
  const linear = [
    [x, z],
    [y, t],
    [y, z],
    [x, t],
  ];
  const generator: GeneratorColumn = (s: number, j: number): Column => {
    if (row < 4) {
      return new Map([[0, linear[row][s]]]);
    }
    if (s === 0) {
      if (j === 0) {
        return new Map([[0, y]]);
      }
      return new Map([
        [0, P.of(-1)],
        [1, x],
      ]);
    }
    if (j === 1) {
      return new Map([[1, t]]);
    }
    if (r === undefined) {
      throw new Error('Missing checked G2 determinant-product root');
    }
    return new Map([
      [0, z],
      [1, r.add(y.mul(z)).add(x.mul(t))],
    ]);
  };
  return generatorModel(
    algebra,
    frame,
    parameter.degree,
    generator,
    { label, parameter, rootProduct },
    () => 6n,
    () => table,
  );
}
