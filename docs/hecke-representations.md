# Indexed Hecke representations

Use `await heckeRepresentation(H, row, options)` to select one generic
model by its zero-based [character row](hecke.md). For type A, the synchronous
`spechtRepresentation(H, partition)` accepts a shape directly. For B/C use
[`bipartitionRepresentation(H, [lambda, mu])`](hecke-bipartitions.md).
For D use [`evenSignedRepresentation(H, [lambda, mu], degeneracy)`](hecke-even-signed.md),
with the last argument only for equal shapes. For G₂ and unequal F₄ use the indexed dispatcher and its
[direct generator formulas](hecke-explicit.md). These functions are exported by `tschevie/hecke/representation`, `tschevie/hecke`
and `tschevie`. With browser code splitting, the focused entry keeps all
stored graph data out of the initial dependency tree. The
[transfer measurements](browser.md#indexed-hecke-transfer-costs) include the
trace tables used by synchronous `character()` calls.

| Diagram               | Model                                                                          | Ordered roots                                                       |
| --------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| A of rank $n-1$       | Standard tableaux of a partition of $n$                                        | Any common pair $(a,b)$                                             |
| B/C of rank $n\ge 2$  | [Shuffles of two Specht modules](hecke-bipartitions.md)                        | Independent special and chain pairs                                 |
| D of rank $n\ge 4$    | [B restriction and both split rows](hecke-even-signed.md)                      | Any common pair $(a,b)$                                             |
| G₂                    | [Direct polynomial matrices](hecke-explicit.md#g₂-with-independent-parameters) | Independent pairs, with the determinant-product root for degree two |
| F₄ with unequal roots | [Geck formulas](hecke-explicit.md#all-25-f₄-rows)                              | Independent pairs, with the documented five row domains             |
| Empty                 | Shape $(1)$, dimension one                                                     | No generators                                                       |
| F₄, E₆, E₇, E₈        | [Stored W-graph](hecke-wgraphs.md) in native order                             | Common pair within the component, with $r^2=-ab$                    |
| Products of these     | Tensor product                                                                 | Independent factor choices                                          |

The row is a generic label. Specialization preserves the generator
relations, even at zero or repeated roots. The resulting module may be
reducible. The [direct formulas](hecke-explicit.md) retain explicit
coefficient domains for the G₂ splitting root and five F₄ rows. The identified Cartan components determine the
provider. D₂ uses two A₁ factors, D₃ uses A₃ and B₁ or C₁ uses the A₁ order.

## A two-dimensional example

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra } from 'tschevie/hecke/algebra';
import { heckeRepresentation } from 'tschevie/hecke/representation';

const H = new HeckeAlgebra(new Coxeter('A', 2));
const R = await heckeRepresentation(H, 1);
console.log(R.kind, R.label, R.dimension);
if (R.kind === 'specht') {
  console.log(JSON.stringify(R.tableau(1)));
}
console.log(
  R.column([0], 1)
    .map(({ row, coefficient }) => row + '=' + coefficient)
    .join(', '),
);
console.log(R.character().values.map(String).join(', '));
```

```text
specht 21 2
[[1,3],[2]]
0=-1, 1=-1
2, q - 1, -q
```

The same module is `spechtRepresentation(H, [2, 1])`. For general roots
its two generators, in the order of the identified A₂ chain, are

$$
 M_0=\begin{pmatrix}a&-b^2\\0&b\end{pmatrix},\qquad
 M_1=\begin{pmatrix}0&-ab\\1&a+b\end{pmatrix}.
$$

Rows are targets and columns are sources. Thus `column([0,1], j)` applies
$M_1$ first and returns the nonzero entries of $M_0M_1 e_j$ in increasing
row order. The three traces are $2,a+b,ab$. A repeated generator in a
word really multiplies twice. For a reduced group lift use `H.basis(word)`.
The methods `column`, `matrix` and `trace` also accept linear combinations
from the same algebra.

## Factor order and splitting choices

Pass a flat safe integer, a `bigint` or one safe integer per connected
component in `H.group.cartantype` order. The empty diagram accepts `0` or
`[]`. The returned `index` is always a flat `bigint`. Both the row and
basis indices vary fastest in the last factor.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { heckeRepresentation } from 'tschevie/hecke/representation';

const a = P.variable('a');
const b = P.variable('b');
const H = new HeckeAlgebra(new Coxeter('D', 2), [
  [a, b],
  [b, a],
]);
const R = await heckeRepresentation(H, [0, 1]);
console.log(R.kind, R.label, String(R.index));
console.log(String(R.trace([0, 1])));
console.log(R.character().values.map(String).join(', '));
```

```text
product 11,2 1
b^2
1, b, b, b^2
```

Here the first factor takes its second root and the second takes its
first root. Both act by $b$. For `kind === 'product'`, each
`factors[k].model` uses its local algebra and `factors[k].generators[j]`
is the ambient generator corresponding to local generator $j$. Letters
in distinct components commute. Restricting a word to each component,
preserving the local order, therefore gives its Kronecker factors. The
trace of the word is the product of their traces. Linear combinations
are expanded **before** this product rule is applied.

For G₂ the option `rootProduct` chooses the determinant-product root.
This choice is independent in each factor and has its native equal/cubic
preferences. For a graph, use `rootParameter` to specify $r$. Without a hint the
[graph conversion rule](hecke-wgraphs.md) works for $(v^2,-1)$ with
$r=v$, for example. A bare indeterminate $q$ in $(q,-1)$ has no square
root in that Laurent ring. For products, `factors` overrides the common
options positionally. With two graph factors at $(v^2,-1)$, the options
`{ rootParameter: v, factors: [{}, { rootParameter: v.neg() }] }` choose
opposite signs. The E₇ and E₈ root-sensitive labels retain the specified
orientation. Types A, B, C and D need no splitting root.

## What is computed

- `trace` uses the action, without any character-table lookup. `column`
  computes a single image. `generator`, `generators` and `matrix` request
  dense arrays and are appropriate only for modest dimensions.
- `character()` returns all class-lift values, generic multiplicities
  and the ordered table. The tableau models trace **every** lift,
  then check the row against the independent [type A](hecke.md#broken-strip-recursion),
  [type B](hecke.md#polynomial-hook-recursion) or [type D](hecke.md#restriction-and-split-correction)
  character formula.
  The same check applies to the product of local characters.
- The direct G₂ and F₄ models trace every class lift and check its exact
  coefficient array against the table. F₄ can use different matrix bases
  in the direct formulas and the stored graphs.
- E₈ uses [eight separating lifts](hecke-wgraphs.md#certifying-an-e₈-character).
  When `matrixColumns` is present, only those positions were computed
  entirely by matrix actions. In a product these are exactly the columns
  with a matrix-derived trace in every factor. Other positions incorporate
  certified table entries. Use `trace(table.column(j).word)` for a direct
  check at any such position.

Basis indices, dimensions and individual positions in a product tuple
must be safe JavaScript integers. Flat row indices can be larger. Selection
does not enumerate the group, a product axis or a complete tableau basis.
A [split D action](hecke-even-signed.md#domain-and-cost) at roots with
nonzero sum constructs its polynomial basis on first use.
A nonempty word trace on a tableau model visits the whole basis, and straightening can
produce many terms. Even when a single column is accessible, a full trace,
dense matrix or character may be impractical. For a single standard class
value, [table.value](hecke-products.md) usually costs less.

## The polynomial Specht action

The [source notes](provenance.md#type-a-specht-modules) identify the right
Murphy action and Garnir relation used here. The following normalization
lets the two ordered roots vary independently without division.

### Indexing and orientation

For a partition $\lambda$ of $n$, put
$f^\lambda=n!/\prod_{x\in\lambda}h(x)$ by the hook-length formula.
Remove the corner containing $n$ and repeat. Taking possible corners
from bottom to top gives consecutive blocks of sizes $f^{\lambda-x}$,
since deletion is a bijection onto the standard tableaux of the smaller
shape. This gives ranking and unranking with the row-filled tableau first.
The entries of a tableau are $1,\ldots,n$ and basis positions start at
zero. The ordering is specified by this recursion, independently of the
numbering of cached tableaux in Julia.

Partition selection uses another block count. If $p(m,k)$ counts
partitions of $m$ with largest part at most $k$, removal of a part $k$
gives $p(m,k)=p(m,k-1)+p(m-k,k)$ with $p(0,k)=1$ and impossible counts
zero. Thus $p(m,k)$ counts the initial segment through first part $k$.
Find its first value exceeding the row index, subtract $p(m,k-1)$ and
continue on the remainder with bound $k$. This recovers the native
increasing lexicographic order without enumerating all partitions.

Let $\ell(t)$ count inversions in the word of row numbers containing
$1,\ldots,n$. Equivalently, it is the length of the permutation from
the row-filled tableau to $t$. First invert $\delta=-b$ and take
$Q=a/\delta$. For the right Murphy basis $m_t$ at $(Q,-1)$ put

$$
  e_t=\delta^{\ell(t)}m_t,\qquad M_i e_t=e_t\,(\delta T_i).
$$

Here $i$ is a zero-based chain position and the two entries are
$i+1,i+2$. Simple matrices are transposes of the right action in this
scaled basis. Reversal of words fixes the defining relations, so the
column convention gives a representation. The tableau rules follow by substituting the scaled basis.

- If the entries lie in one row, $M_i e_t=a e_t$.
- If interchanging them gives another standard tableau $u$, the result
  is $e_u$ for $\ell(u)=\ell(t)+1$ and
  $-ab\,e_u+(a+b)e_t$ for $\ell(u)=\ell(t)-1$.

Indeed, before rescaling these are the Murphy coefficients $Q$, $1$,
and $(Q,Q-1)$ respectively. The only remaining case is a common column.

### Straightening a column

Let the two entries occupy $(r,c),(r+1,c)$ with zero-based rows and
columns. The Garnir belt consists of the upper suffix of size
$U=\lambda_r-c$ and lower prefix of size $L=c+1$. Fill the cells
outside the belt as in the row-filled tableau. Within it write $A$
for the upper row and $B$ for the lower. In increasing order of the
belt entries put

$$
 g=B^{L-1} A B A^{U-1}.
$$

The two middle letters occupy column $c$. Swapping them gives the
unique nonstandard shuffle $B^L A^U$. Indeed, only column $c$ can
violate strict increase, and it does so exactly when the last lower
entry precedes the first upper entry. In the Specht quotient the
Garnir sum over the shuffles is zero. Since $\ell(g)=UL-1$, the
action at this pair sends $e_g$ to

$$
 -\sum_{x\ne B^L A^U}\delta^{UL-\ell(x)}e_x .
$$

The exponent counts upper-before-lower pairs. It is positive for
every retained term. The formula includes $g$ itself.

To transport this relation to $t$, match the occurrences of each row
in order and take adjacent swaps from $g$ to $t$. Every inversion of
$g$ persists in $t$. In fact all lower entries before column $c$
precede both distinguished entries, and both precede all upper entries
after $c$. Thus the transport $w$ is length additive, of length
$\ell(t)-\ell(g)$. Swapping the distinguished entries before or after
transport gives the same permutation, of length $\ell(t)+1$ since
the entries are consecutive in both tableaux. The two reduced products
therefore have equal Hecke lifts. Apply the scaled transport generators
to the displayed sum in right-action order. Every term starts at length
at most $\ell(g)$ and a simple step increases length by at most one.
Induction on length now justifies the recursion. Before each transport
step all inputs have length strictly less than $\ell(t)$.

All coefficients lie in $\mathbb Z[a,b]$. The quadratic and braid
identities established with $\delta$ inverted are polynomial identities
because the localization map is injective. Hence they remain valid at
$b=0$ as well. This specializes the matrices without requiring an
invertible change of basis at that point. The [validation notes](oracles.md#indexed-hecke-models)
separate independent table comparisons from generator checks.
