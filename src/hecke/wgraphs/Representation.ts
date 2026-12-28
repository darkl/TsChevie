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
import { diagonal, representation } from '../representation/MatrixAction.js';
import type { HeckeRepresentation } from '../representation/Types.js';
import { wGraph, type WGraph, type WGraphConvention } from './Graph.js';

/** Choice of square root and of the sign in the graph-to-matrix formula. */
export interface WGraphRepresentationOptions {
  /** r²=−ab. By default take −b times the positive-coefficient monomial root of −a/b. */
  readonly rootParameter?: MultivariateInput;
  /** Override the graph's default conversion. Table uses +r μ and cell uses −r μ. */
  readonly convention?: WGraphConvention;
}

/** Exact generator action attached to a constant rational W-graph. */
export interface WGraphRepresentation extends HeckeRepresentation {
  readonly graph: WGraph;
  readonly convention: WGraphConvention;
  readonly rootParameter: Polynomial;
}

function generator(
  graph: WGraph,
  algebra: HeckeAlgebra,
  scale: Polynomial,
  s: number,
): Polynomial[][] {
  const [a, b] = algebra.parameters[s];
  const rows = diagonal(graph.descents.length, a);
  const descent = graph.descents.map((set) => set.includes(s));
  for (const [i, yes] of descent.entries()) {
    if (yes) {
      rows[i][i] = b;
    }
  }
  for (const { x, y, xy, yx } of graph.edges) {
    if (descent[x] && !descent[y]) {
      rows[x][y] = scale.mul(xy);
    } else if (descent[y] && !descent[x]) {
      rows[y][x] = scale.mul(yx);
    }
  }
  return rows;
}

/** The triangular ascent-to-descent block gives (M−aI)(M−bI)=0
 * identically. Certify the remaining defining relations before any
 * specialization can mask a wrong edge label. */
function checkBraids(action: HeckeRepresentation): void {
  const { rank, cartan } = action.algebra.group;
  for (const s of rank) {
    for (let t = 0; t < s; t++) {
      const m = [2, 3, 4, 6][cartan[s][t] * cartan[t][s]];
      const left = action.matrix(Array.from({ length: m }, (_, i) => (i % 2 === 0 ? s : t)));
      const right = action.matrix(Array.from({ length: m }, (_, i) => (i % 2 === 0 ? t : s)));
      if (left.some((row, i) => row.some((value, j) => !value.equals(right[i][j])))) {
        throw new RangeError('W-graph violates the braid relation for generators ' + t + ',' + s);
      }
    }
  }
}

/**
 * Convert a graph to a representation for a common ordered root pair (a,b).
 * Descents receive b and ascents receive a. The only off-diagonal entries
 * go from ascents to descents and use the indicated sign of r times μ.
 * Products preserve written order. Character decompositions are checked
 * on every ordered class word using the generic graph before specialization.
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
  const generic = representation(
    model,
    dimension,
    { graph, convention, rootParameter: v },
    (s) => generator(graph, model, scale, s),
    'v',
  );
  checkBraids(generic);
  if (standard) {
    return generic;
  }
  let table: HeckeCharacterTable | undefined;
  return representation(
    algebra,
    dimension,
    { graph, convention, rootParameter: r },
    (s) => generator(graph, algebra, actualScale, s),
    () => generic.character(),
    () => (table ??= heckeCharacterTable(algebra, { rootParameter: r })),
  );
}
