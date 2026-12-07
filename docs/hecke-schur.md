# Schur elements

`schurElements(H)` returns exact Schur elements for the standard symmetrizing
trace of a type-A or type-B/C Hecke algebra. The same data are available as
`heckeCharacterTable(H).schurElements`; `table.schurElement(row)` computes one
row independently. All three use the existing partition or bipartition character order.

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable, schurElements } from 'tschevie/hecke';

const H = new HeckeAlgebra(new Coxeter('A', 2));
const characters = heckeCharacterTable(H);
console.log(characters.rowLabels.join(' '));
console.log(JSON.stringify(characters.schurElement(1).toCanonical(['q'])));
const group = new HeckeAlgebra(new Coxeter('A', 2), 1);
console.log(
  schurElements(group)
    .map((s) => s.toString())
    .join(' '),
);
```

```text
111 21 3
[[[-1],"1"],[[0],"1"],[[1],"1"]]
6 3 6
```

## Trace and ordered-root normalization

For the standard basis, the trace is

```text
tau(T_w) = 1 if w is the identity, and 0 otherwise.
```

For any exact Hecke element `x`, this is `x.coefficient([])`. With ordered
quadratic roots `(a,b)`, the relation is `(T_s-a)(T_s-b)=0`. The dual basis is
`T_(w^-1)/(-ab)^length(w)` in type A. This fixes the symmetrizing-trace
normalization used by the Schur elements.

Set `q=-a/b` and rescale generators to `U_s=-T_s/b`, whose roots are `(q,-1)`.
The identity-coefficient trace is preserved under this rescaling. Thus the Schur
elements depend on the ratio `-a/b`; multiplying both roots by the same unit
preserves them. Standard `(v²,-1)` and normalized `(v,-v^-1)` generators give
the same Schur elements.

For a partition lambda of rank + 1, write `n(lambda)=sum((i-1)*lambda_i)` using
one-based row numbers. A box has hook length h equal to one plus the number
of boxes strictly right of it and strictly below it. The arbitrary-rank formula is

```text
s_lambda = q^(-n(lambda)) product_boxes [h]_q
[h]_q = 1 + q + ... + q^(h-1).
```

The hook product is shared with the type-A degree machinery. Formal exact
division cancels `(q-1)^(rank+1)` before substituting the actual ordered-root
ratio, then Horner evaluation and the Laurent shift apply. Group-algebra q=1
therefore uses exact arithmetic directly. For a character of dimension d,
`s_lambda(1)=|S_(rank+1)|/d`.

## Type-B/C generalized hooks

Use the same API with the special root pair first in the identified B/C frame.
This example selects the two-dimensional B₂ character `1.1`:

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable, MultivariateLaurentPolynomial } from 'tschevie/hecke';

const Q = MultivariateLaurentPolynomial.variable('Q');
const q = MultivariateLaurentPolynomial.variable('q');
const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [Q, -1],
  [q, -1],
]);
const characters = heckeCharacterTable(H);
console.log(characters.rowLabels[1]);
console.log(JSON.stringify(characters.schurElement(1).toCanonical(['Q', 'q'])));
```

```text
1.1
[[[-1,0],"1"],[[0,-1],"1"],[[0,1],"1"],[[1,0],"1"]]
```

For ordered special roots `(A,B)` and chain roots `(a,b)`, set `Q=-A/B` and
`q=-a/b`. Scaling either pair together preserves the trace and Schur elements.
The row labels and minimal lifts are those of the
[type-B character table](hecke.md#type-b-unequal-parameter-character-tables).

Write the bipartition as `(lambda,mu)`, and sort all its parts together to form
`bar lambda`. For a box `(i,j)` of lambda, its generalized hook relative to mu is
`h(lambda,mu;i,j)=lambda_i-i+mu'_j-j+1`, with one-based indices. Let `H_lambda`
be lambda's ordinary quantum-hook product at q. Then

```text
s_(lambda,mu) = q^(-n(bar lambda)) H_lambda H_mu
               product_(i,j) in lambda (1 + Q q^h(lambda,mu;i,j))
               product_(i,j) in mu     (1 + Q^(-1) q^h(mu,lambda;i,j)).
```

This is the two-component form of
[Chlouveraki–Jacon, Theorem 3.2](https://arxiv.org/abs/1105.5910).
Generalized hooks can be zero or negative; the resulting powers remain exact
Laurent monomials. The shift uses the sorted union of parts, so mixed
bipartitions retain their normalization. Both families share formal quantum-hook
cancellation before substitution, including at q=1.

## Public API and coefficient domain

The results are immutable `MultivariateLaurentPolynomial` values, and a complete
vector has type `HeckeSchurElements`. Indices follow `rowParameters` and
`rowLabels` on `HeckeCharacterTable`. Each row and the complete vector are cached
on the table. Single-row access computes that element directly; both character
values and the remaining Schur elements stay lazy. Metadata and the hook formulas
use partitions and bipartitions without enumerating group elements. A₉/B₆ full
fixtures and independent A₁₉/B₁₅ checks are validation points for this rank-general
code.

The Laurent coefficient ring supports nonzero rational multiples of monomials
as its units. Schur operations accept those ordered roots, including independent
variables, rational coefficients and negative exponents. Zero or nonmonomial
roots raise `RangeError` (all four roots in B/C); the character-table trace methods retain their existing
parameter scope. A bad row index raises `RangeError` before arithmetic.
The trivial group has the single Schur element 1.

## Character expansion and specialization

Over the generic semisimple fraction field,

```text
tau(x) = sum_lambda chi_lambda(x) / s_lambda.
```

Tests clear an exact common denominator and compare polynomial coefficients.
They check every standard-basis element in small native oracle cases and use
an independent two-dimensional S₃ representation for all written words through
length six, including nonreduced words. Group-algebra tests also compare exact
rational sums and dimensions.

At nonsemisimple specializations, Schur elements can vanish; their specialized
values are still returned as exact zeros. The inverse character expansion
requires nonzero Schur elements. For A₂ at q=-1, the vector is `(0,-1,0)` in
partition order `(111,21,3)`. The pinned native API reports `nothing` at the two
vanishing entries, so the oracle records those sentinels separately and checks
the exact generic Laurent specialization. See the
[type-A oracle methodology](oracles.md#type-a-schur-elements).

For B₂ at chain q=-1 and generic Q, four Schur elements vanish and the `1.1`
element is `Q+Q^(-1)-2`. The native public API again reports null sentinels at
zeros; the [B/C fixtures](oracles.md#type-bc-schur-elements) preserve these and
compare the exact generic Laurent specialization separately. Group-algebra
specialization Q=q=1 gives `|W|/dimension` for every bipartition.

The [Hecke guide](hecke.md) describes standard-basis arithmetic, character labels
and the minimal class words used by the character-table columns. The
[coverage inventory](coverage.md#hecke-arithmetic-c-basis-and-cells) records
family and parameter support; [provenance](provenance.md#type-bc-schur-elements)
records the upstream source pins and formal notices.
