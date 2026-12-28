# W-graphs and Hecke representations

A W-graph gives a basis, a set of simple descents at each vertex and
two rational weights for each edge. It can encode a module much more
compactly than a list of matrices. TsChevie accepts user graphs, computes
graphs of equal-weight left cells, and supplies the F₄ and E₆ catalogs
of Hiroshi Naruse, the E₇ catalog supplied by Bob Howlett, and the E₈
catalog from Chevie.jl. All operations are available from
`tschevie/hecke` and `tschevie`.

To select a module directly by row, including products with type-A
Specht modules, [B/C bipartitions](hecke-bipartitions.md) or
[D constituents](hecke-even-signed.md) or [direct G₂/F₄ models](hecke-explicit.md), use [`heckeRepresentation`](hecke-representations.md).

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
`graph.label` are the native character labels. For a graph obtained
by Curtis duality, `graph.dualOf` gives the zero-based index of the
literal graph. It can be larger than `graph.index`. The ordering of
literal graphs and their duals is independent of the compression used
in the character tables.

## Catalogs and sparse actions

The catalogs use a common ordered parameter pair. Neither graph
selection nor conversion enumerates the group.

| Table             | Literal graphs | Curtis duals | Row indices | Entry point                                    |
| ----------------- | -------------: | -----------: | ----------- | ---------------------------------------------- |
| [F₄](hecke-f4.md) |             15 |           10 | 0–24        | `irreducibleWGraph` or `loadIrreducibleWGraph` |
| [E₆](hecke-e6.md) |             15 |           10 | 0–24        | `irreducibleWGraph` or `loadIrreducibleWGraph` |
| [E₇](hecke-e7.md) |             30 |           30 | 0–59        | `await loadIrreducibleWGraph(W, i)`            |
| [E₈](hecke-e8.md) |             65 |           47 | 0–111       | `await loadIrreducibleWGraph(W, i)`            |

Use `R.column(input, j)` to act on a single basis vector. In the
E₆ example the edge from vertex 23 to vertex 35 has weight −1.
The second example selects the Curtis dual of E₇ row 59.

```ts
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  irreducibleWGraph,
  loadIrreducibleWGraph,
  wGraphRepresentation,
} from 'tschevie';

const W = new Coxeter('E', 6);
const H = new HeckeAlgebra(W, P.variable('v').pow(2));
const R = wGraphRepresentation(H, irreducibleWGraph(W, 18));
const entry = R.column([3], 23).find((x) => x.row === 35);
console.log(R.dimension, String(entry?.coefficient));

const graph = await loadIrreducibleWGraph(new Coxeter('E', 7), 58);
console.log(graph.family, graph.parameter.degree, graph.dualOf);
```

```text
90 -v
E7 512 59
```

The asynchronous loader returns a `Promise<StoredWGraph>`. Once loaded,
the representation behaves synchronously. E₇ data are partitioned into
six ES modules and E₈ into 42. With code splitting a request loads one
data block. Each literal and its dual, when present, share the same
source. Only the requested graph is expanded. A named import of the
synchronous selector excludes these blocks. The [browser guide](browser.md#indexed-hecke-transfer-costs)
reports the transfer cost of selecting one graph.

Compact edge blocks share their immutable rational weights. Converting
the same graph under another convention reuses its frozen descent and
edge arrays. Supplying replacement arrays or changing the group triggers
a fresh validation. The generic braid checks apply in either convention.

A `WGraphRepresentation` implements `IndexedHeckeRepresentation`.
A column is an immutable list of nonzero `{ row, coefficient }` entries
in increasing row order. A written product acts from right to left on
the source vector. Repeated letters are retained. An element of the
same Hecke algebra acts by linearity.

Conversion indexes active edges by generator and source. For a word of
length ℓ, the action propagates one column at a time. At each step the
universal diagonal factors are −1 and v², and an active edge contributes
vμ. If D clears the graph weights, multiplying each step by D gives
integer coefficient vectors of degree at most 2ℓ. For e in {0,1}, the
term c v^(2k+e) then contributes

```text
c a^k (−b)^(ℓ−k−e) (εr)^e / D^ℓ.
```

Here ε is the conversion sign below. This follows from r²=−ab and the
common scaling of the ℓ factors. The bound on degree gives k+e≤ℓ, so
neither quadratic root occurs in a denominator. For a trace, diagonal
coefficients are summed before this substitution.

For n vertices the working vectors require at most O(n(ℓ+1)) integer
coefficients per word. Time depends on the support reached along the
word. `column`, `trace`, braid validation and `character` avoid dense
representation matrices. Calling `generator`, `generators` or `matrix`
explicitly requests dense matrices with n² entries each.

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

| Graph source         | Convention |   ε | Pinned Chevie.jl call                          |
| -------------------- | ---------- | --: | ---------------------------------------------- |
| Stored or user graph | `'table'`  |  +1 | F₄, E₆, E₇ and E₈ table converters with r/(−b) |
| Computed left cell   | `'cell'`   |  −1 | Hecke converter with argument r/b              |

The scalar factor −b in both reference calls explains the opposite
edge signs. Changing the sign of r changes every active edge and
leaves the diagonal fixed. The two signs of the edges need not give
the same ordered matrices. For E₆ the ordered traces lie in the
base ring even though the matrix entries can involve r. For E₇ the
two choices exchange the degree-512 characters on nine class words.
The [E₈ example](#certifying-an-e₈-character) shows the two pairs
affected in E₈. The graph index and stored label stay fixed. Use the
same `rootParameter` in the table and the graph action.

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
accepts written products and elements of the same parent. `R.trace(word)`
always uses the graph action. For a class word whose ordered row is
already known, `table.value(i, j)` reads the trace directly from the
[Hecke table](hecke.md). It needs no graph or matrix computation.

`R.character()` decomposes the generic module. The usual path computes
every class trace, takes Weyl scalar products at v=1, then checks the
expansion by Laurent equality on all lifts. E₈ also admits the shorter
certificate below. Both methods retain the generic multiplicities under
specialization. The default table uses the chosen r. Give an explicit
table the same splitting choice. Irreducibility at a singular parameter
does not follow from these computations.

## Certifying an E₈ character

The E₈ table has 112 columns. Its longest lift has length 120, and the
largest graph has 7,168 vertices. To identify a single irreducible,
`R.character()` computes eight short traces from the action. When the
certificate succeeds, `matrixColumns` lists those eight columns and
the other 104 entries of `values` come from the certified table row.
If no row matches, the algorithm proceeds with the full decomposition.
An absent `matrixColumns` means every entry came from the action.

```ts
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
  loadIrreducibleWGraph,
  wGraphRepresentation,
} from 'tschevie';

const W = new Coxeter('E', 8);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const graph = await loadIrreducibleWGraph(W, 61);
const table = heckeCharacterTable(H, { rootParameter: v });
const R = wGraphRepresentation(H, graph, { rootParameter: v });
const chi = R.character(table);
console.log(R.dimension, chi.constituents.join(','));
console.log(chi.matrixColumns?.join(','));
console.log(String(R.trace(table.classWords[103])));
console.log(chi.values[103].equals(table.value(61, 103)));
```

```text
4096 61
0,65,3,7,6,13,27,64
v^12 - v^10 + v^9
true
```

The example also computes column 103 directly, outside the certificate.
Its odd term changes sign under r ↦ −r. For these four degree-4096
graphs the root change exchanges rows 61 with 104 and 62 with 105.
Curtis duality pairs 61 with 62 and 104 with 105. These operations
preserve different information about the [ordered labels](hecke-e8.md).

### Why eight columns suffice

**Claim.** For W(E₈), a genuine character agreeing with one irreducible
on columns 0, 65, 3, 7, 6, 13, 27 and 64 equals that irreducible.
Nonnegative integral multiplicities are essential. Testing only that
the 112 restricted rows are distinct would leave reducible sums open.

**Proof.** Write d for the degree, t for the reflection value and
u, w for the values on products of two distinct commuting and two
noncommuting reflections, respectively. These are columns 0, 65, 3
and 7. On an irreducible module the sum of the 120 reflections is
central and acts by the scalar λ=120t/d. For each reflection there
are 63 reflections in the perpendicular E₇ system and 56 other
distinct reflections. Taking the trace of the square of the sum gives

```text
d λ² = 120 (d + 63u + 56w).
```

Consequently a character with the same four values has the same
degree-weighted first and second moments of λ. The sum of
mᵢdᵢ(λᵢ−λ)² over its constituents is zero. Each multiplicity mᵢ is
nonnegative, so every constituent has scalar λ.

The remaining finite check uses the
[independently constructed Weyl table](oracles.md#e₈-hecke-source-coefficients-and-checks).
There are 37 different scalars. For each target row, discard all
rows of different scalar or larger degree. A sum containing the
target already exhausts its degree, so remove the target too.
Start with remaining degree d. For every candidate whose degree fits,
subtract that degree and recurse, allowing only indices at least as
large as the one just used. This lists each multiset exactly once.
At remaining degree zero, compare all eight sums with the target.
The integer calculation in `test/hecke-e8-character-separation.test.ts`
checks the moment identity for every row and finds zero alternative
multisets for each of the 112 targets. This proves the claim.

For the split generic Hecke algebra the graph character is a
nonnegative integral sum of generic irreducibles. Their ordered
class traces are Laurent polynomials specializing at v=1 to the
Weyl rows. Equality on the eight lifts in the Laurent ring thus
forces that same single constituent by the claim. This proves
equality on the other lifts as well. The argument uses the trace
coefficients and the generic decomposition, independently of the
graph label. At other parameters the code first identifies the row
in the universal model, then checks the eight traces at the supplied
roots. Homogeneity gives the specialization even at zero roots.

See the [provider inventory](chevie-parity.md#w-graphs-and-representation-providers),
[source conventions](provenance.md#w-graph-sources) and
[exact comparisons](oracles.md#w-graph-checks).
