// Matrix rule from MIT Chevie.jl Chars.jl:1561–1600 and HeckeAlgebras.jl:827–834.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import { commonRootParameter } from '../characters/SplittingRoot.js';
import {
  heckeCharacterTable,
  type HeckeCharacterTable,
} from '../characters/HeckeCharacterTable.js';
import { representation } from '../representation/MatrixAction.js';
import type { IndexedHeckeRepresentation } from '../representation/Types.js';
import { compileWGraph } from './IndexedGraph.js';
import { wGraph, type WGraph, type WGraphConvention } from './Graph.js';

/** Choice of square root and of the sign in the graph-to-matrix formula. */
export interface WGraphRepresentationOptions {
  /** r²=−ab. By default take −b times the positive-coefficient monomial root of −a/b. */
  readonly rootParameter?: MultivariateInput;
  /** Override the graph's default conversion. Table uses +r μ and cell uses −r μ. */
  readonly convention?: WGraphConvention;
}

/** Exact generator action attached to a constant rational W-graph. */
export interface WGraphRepresentation extends IndexedHeckeRepresentation {
  readonly graph: WGraph;
  readonly convention: WGraphConvention;
  readonly rootParameter: Polynomial;
}

/**
 * Convert a graph to a representation for a common ordered root pair (a,b).
 * Descents receive b and ascents receive a. The only off-diagonal entries
 * go from ascents to descents and use the indicated sign of r times μ.
 * Products preserve written order. Characters use the generic graph before
 * specialization. For E8, matrixColumns identifies a certified table row.
 * The trace method always computes directly from the sparse action.
 */
export function wGraphRepresentation(
  algebra: HeckeAlgebra,
  input: WGraph,
  options: WGraphRepresentationOptions = {},
): WGraphRepresentation {
  if (algebra.group !== input.group) {
    throw new RangeError('Use the same Coxeter group for the graph and the Hecke algebra');
  }
  const convention = options.convention ?? input.convention;
  const graph = wGraph(input.group, input.descents, input.edges, convention);
  const v = Polynomial.variable('v');
  const pair = algebra.parameters[0] ?? ([Polynomial.of(1), Polynomial.of(-1)] as const);
  if (algebra.parameters.some(([a, b]) => !a.equals(pair[0]) || !b.equals(pair[1]))) {
    throw new RangeError('Constant W-graph conversion requires equal ordered parameters');
  }
  let hint: Polynomial | undefined;
  if (options.rootParameter !== undefined) {
    hint = Polynomial.of(options.rootParameter);
  }
  const r = commonRootParameter(pair, hint);
  if (r === undefined) {
    throw new RangeError('Use squared parameters or supply an exact rootParameter with r² = −ab');
  }

  // A generic model with the same ordered root choice also handles b=0:
  // each entry is polynomial in a,b,r modulo r²+ab.
  const standard = pair[0].equals(v.pow(2)) && pair[1].equals(-1) && r.equals(v);
  let model = algebra;
  if (!standard) {
    model = new HeckeAlgebra(algebra.group, v.pow(2));
  }
  let scale = v;
  let actualScale = r;
  if (convention === 'cell') {
    scale = v.neg();
    actualScale = r.neg();
  }
  const dimension = graph.descents.length;
  const specialize = compileWGraph(graph);
  const formal = specialize(model, scale);
  const generic = representation(
    model,
    dimension,
    { graph, convention, rootParameter: v, column: formal.column },
    formal,
    'v',
  );
  if (standard) {
    return generic;
  }
  const actual = specialize(algebra, actualScale);
  let table: HeckeCharacterTable | undefined;
  return representation(
    algebra,
    dimension,
    { graph, convention, rootParameter: r, column: actual.column },
    actual,
    () => generic.character(),
    () => (table ??= heckeCharacterTable(algebra, { rootParameter: r })),
  );
}
