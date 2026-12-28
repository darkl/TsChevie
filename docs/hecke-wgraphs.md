# W-graphs and Hecke representations

A W-graph gives a basis, a set of simple descents at each vertex and
two rational weights for each edge. It can encode a module much more
compactly than a list of matrices. TsChevie accepts user graphs, computes
graphs of equal-weight left cells, and supplies the complete stored F₄
catalog of Hiroshi Naruse. All operations are available from
`tschevie/hecke` and `tschevie`.

## A stored representation

Choose a zero-based row of the [ordered character table](hecke-f4.md).
The graph retains its native vertex order. Descent sets refer to the
simple generators in the supplied Coxeter group's order, including
when the Cartan matrix has been permuted.

```ts
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  irreducibleWGraph,
  wGraphRepresentation,
} from 'tschevie/hecke';

const W = new Coxeter('F', 4);
const H = new HeckeAlgebra(W, P.variable('v').pow(2));
const graph = irreducibleWGraph(W, 16);
const R = wGraphRepresentation(H, graph);
console.log(graph.family, R.dimension, graph.index);
console.log(String(R.generator(1)[1][2]), String(R.generator(2)[2][1]));
console.log(String(R.trace([1, 2])), String(R.trace([1, 1])));
console.log(R.character().constituents.join(', '));
```

```text
F4 4 16
-v -2*v
2*v^4 3*v^4 + 1
16
```

The two displayed entries of the double edge have different weights.
Rows are targets and columns are sources. `graph.parameter` and
`graph.label` are the native character labels. For 10 of the 25 rows,
`graph.dualOf` gives the zero-based index of the graph used to obtain
the row by Curtis duality. The other 15 rows use literal graphs.
This lookup needs no cell enumeration.

## Input, conversion and duality

Use `wGraph(W, descents, edges)` for zero-based data. The example
`wGraph(W, [[0], [1]], [{ x: 0, y: 1, xy: 1 }])` gives the
two-dimensional graph for A₂. Each edge records μ(x,y) as `xy` and
μ(y,x) as `yx`. An omitted `yx` means the edge is symmetric. Supply
safe integers, bigints or exact `Rational` values. The constructor
checks all indices, rejects loops and duplicate pairs, and puts the
smaller endpoint first, exchanging the weights if necessary.

`wGraphFromChevie(W, compact)` reads the one-based pair of node and
edge lists. A positive integer repeats the preceding descent set that
many extra times. A block `[[2, 1], [[1, 3, 4]]]` gives weights 2 and
1 in the two directions on both pairs (1,3) and (1,4). A single
scalar in place of the pair specifies equal weights.
`toChevieWGraph(graph)` compresses the current basis in the ambient
generator order. A round trip preserves both directions, including
weights invisible to the action. Block order and compression can
change. The compact data omit the group, row metadata and conversion
convention. Pass `'cell'` as the third argument when importing a cell
graph in the Hecke conversion convention.

For the common ordered quadratic roots (a,b), choose r with r²=−ab.
`wGraphRepresentation(H, graph, options)` requires the same Coxeter
group object for both inputs. Its `rootParameter` option accepts either
exact square root. With no explicit choice, the code takes −b times the
positive-coefficient monomial square root of −a/b when available, and
zero if ab=0. For the standard pair (v²,−1) this gives v. For the
normalized pair (v,−v⁻¹) it gives 1. A formal parameter q may require
replacing q with v² to stay in the Laurent ring.

Let I(y) be the descent set at vertex y. A generator s sends a basis
vector to

```text
M_s e_y = b e_y                                        if s belongs to I(y)
M_s e_y = a e_y + ε r sum_{x with s in I(x)} μ(x,y) e_x    otherwise.
```

The default `convention` depends on the graph's origin. Both signs
are available as explicit conversion options.

| Graph source         | Convention |   ε | Pinned Chevie.jl call                   |
| -------------------- | ---------- | --: | --------------------------------------- |
| Stored or user graph | `'table'`  |  +1 | F₄ table converter with argument r/(−b) |
| Computed left cell   | `'cell'`   |  −1 | Hecke converter with argument r/b       |

The scalar factor −b in both reference calls explains the opposite
edge signs. Changing the sign of r changes every active edge and
leaves the diagonal fixed. The two signs of the edges need not give
the same ordered matrices.

`dualWGraph(graph)` complements all descent sets and sends
μ(x,y) to −μ(y,x). An active edge thus reverses direction and changes
sign, while each diagonal entry exchanges a and b. The resulting
generator is (a+b)I−Mₛᵀ. This transpose matters for asymmetric edges.
The [sign dual of a cell quotient](hecke-cells.md#the-sign-dual-and-the-reference-convention)
instead acts on the original basis by (a+b)I−Mₛ.

## From a computed left cell

`leftCellWGraph(cells, word)` uses the original cell order, available
as `graph.cell`. The basis can give a reducible character. In the
equal-weight case L(s)=d, the coefficient of tₓ in C′ᵧ for x shorter
than y is

```text
v^(d(length(x)−length(y))) P_{x,y}(v^(2d)).
```

Its v⁻ᵈ coefficient is precisely μ(x,y). In standard coordinates,
tₓ=v^(−L(x)) Tₓ, so the required exponent on the stored Tₓ coefficient
is −d−L(x). Taking these coefficients before projection recovers even
the labels on pairs whose descent sets coincide. The graph uses the
symmetric completion of μ.

The C′ multiplication rule gives the opposite diagonal assignment and
positive edge terms in the quotient. Applying the Hecke sign twist
therefore gives the graph's `'cell'` action entry by entry, with no
basis permutation. For instance the identity cell in A₁ affords sign
in the C′ quotient and the trivial character in this graph action.
Unequal weights can give nonconstant Laurent coefficients. Use
`cells.leftCellRepresentation(word, 'sign-dual')` or the original
C′ quotient for those [weighted actions](hecke-cells.md).

## Verification and specialization

The graph constructor checks the data. Matrix conversion checks all
braid relations with a formal v, even for singular inputs. In the
descent and ascent blocks the matrix has diagonal blocks bI and aI
and just one possible off-diagonal block. This proves the quadratic
relation. For b nonzero the matrices are −b times the standard matrices
at v=r/(−b), so braid equality follows by homogeneity. At b=0 one has
r=0 and the matrices are diagonal. Odd braids still hold by polynomial
continuation, since the ring with relation r²+ab=0 embeds in its
localization at b.

The shared [matrix and trace API](hecke-cells.md#selecting-and-evaluating-a-module)
accepts written products and elements of the same parent. Use
`R.character()` to decompose the generic module by Weyl orthogonality
and verify the expansion as Laurent polynomials on **every** ordered
class lift. For a different specialization the generic multiplicities
are retained and the equality is checked again there. The default
table uses the chosen r for root-sensitive factors. An explicitly
supplied table must have compatible splitting choices. No claim of
irreducibility at a singular specialization follows.

Generator matrices use quadratic space in the number of vertices.
Character decomposition visits the full list of conjugacy classes.
See the [provider inventory](chevie-parity.md#w-graphs-and-representation-providers),
[source conventions](provenance.md#w-graph-sources) and
[exact comparisons](oracles.md#w-graph-checks).
