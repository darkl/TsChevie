# Schur elements

`schurElements(H)` returns exact Schur elements for the standard symmetrizing
trace of a type-A, type-B/C, type-D, G₂, F₄, E₆, E₇ or E₈ Hecke algebra
or any [direct product](hecke-products.md#exact-traces-and-schur-elements)
of these factors. The same vector is available as `heckeCharacterTable(H).schurElements`.
Use `table.schurElement(row)` for a single row. All three follow the
character table's `rowParameters` and `rowLabels` order.

For a positive weighted KL context,
[`heckeCharacterAsymptotics`](hecke-asymptotic.md#native-character-endpoints-and-virtual-vectors)
extracts exact native character a/A endpoints from individual Schur
elements without constructing the full character vector.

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

## Type-D restriction and split constituents

Type D uses the same interface and retains both split labels:

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable } from 'tschevie/hecke';

const table = heckeCharacterTable(new HeckeAlgebra(new Coxeter('D', 4)));
const plus = table.rowLabels.indexOf('2+');
const minus = table.rowLabels.indexOf('2-');
console.log(JSON.stringify(table.schurElement(plus).toCanonical(['q'])));
console.log(table.schurElement(plus).equals(table.schurElement(minus)));
console.log(table.schurElement(plus).evaluate({ q: 1 }).toString());
```

```text
[[[-2],"1"],[[-1],"4"],[[0],"8"],[[1],"12"],[[2],"14"],[[3],"12"],[[4],"8"],[[5],"4"],[[6],"1"]]
true
64
```

The two constituents remain separate rows, each of dimension three at q=1.
Their common Schur element is `q^-2 (q+1)^4 (q^2+1)^2`. The other D₄ split
pair, `11+` and `11-`, has the same product with shift `q^-6`. Native split
indices and end-parabolic conventions are described in the
[D character guide](hecke.md#type-d-character-tables).

For an unordered bipartition `(lambda,mu)`, compute the Bₙ Schur element at
special roots `(1,-1)` and the actual chain roots `(a,b)`. Thus Q=1 and q=-a/b.
The index-two crossed product `H(B_n)=H(D_n) ⋊ C2` preserves the standard trace
on H(Dₙ). If lambda and mu differ, the D character has two B extensions, so its
Schur element is `s_B/2`. If they are equal, one B character restricts to the
two D constituents, and each has Schur element `s_B`. The provider reuses the
B generalized-hook product for both cases.

The provider is rank-general for irreducible Dₙ, n ≥ 4. Eleven exact fixtures
reach D₈ and check both split labels; independent tests also check D₄ linear
characters by weighted Weyl enumeration, both D₁₂ split constituents at q=1
and one lazy D₁₅ element. The group-algebra formula is `s=|W(D_n)|/dimension`.
Metadata, single-row access and full-vector caching follow the existing API.

## G₂ root choices and dihedral products

G₂ shares its paired-root frame, native exceptional labels and root-product
hint with the character table:

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable, schurElements } from 'tschevie/hecke';

const H = new HeckeAlgebra(new Coxeter('G', 2));
const table = heckeCharacterTable(H);
console.log(table.rowLabels[4]);
console.log(JSON.stringify(table.schurElement(4).toCanonical(['q'])));
console.log(
  schurElements(new HeckeAlgebra(H.group, 1))
    .map((s) => s.toString())
    .join(' '),
);
```

```text
\phi_{2,1}
[[[-1],"6"],[[0],"-6"],[[1],"6"]]
12 12 12 12 6 6
```

For ordered roots `(a,b)` and `(c,d)`, put U=-a/b and V=-c/d. The four linear
Schurs use `(1+U)(1+V)(1+UV+(UV)²)`, inverting U or V when the character selects
the second quadratic root. For the two-dimensional row `phi_(2,1)`, use
`2/(UV) * (UV+1+R) * (U+V-R)`, where R=r/(bd) and r²=abcd. The other row
uses -R. Thus `options.rootProduct` specifies the unnormalized r, just as it
does for character traces. The [character guide](hecke.md#g₂-character-tables)
records the preferred equal/cubic choices and compatible specialization lifts.

`schurElements(H, options)` accepts the same hint as
`heckeCharacterTable(H, options)`. Changing the admissible root sign exchanges
just the two-dimensional Schurs. For normalized generators `(u,-u^-1)`,
`(v,-v^-1)`, native r=-1 normalizes to R=-uv; this matches standard roots
`(u²,-1)`, `(v²,-1)` with hint r=-uv. Common-root scaling preserves Schurs
when the splitting root is transported with the generators.

Every quadratic root must be a nonzero rational Laurent monomial. Selected
linear Schurs compute in the rational ring before a two-dimensional root
extension is needed. Two-dimensional entries and complete vectors use the
same splitting Laurent domain as the character table. At equal q=-1, the
first four elements are exact zeros and the last two are -18 and -2.
Native null sentinels at those zeros are retained in the [exact fixtures](oracles.md#g₂-schur-elements).

## F₄ ordered-root factor models

F₄ uses the same 25 degree/b-invariant/prime labels and paired root frame as
its [character table](hecke-f4.md). Long and short parameters are independent:

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const u = P.variable('u');
const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('F', 4), [
  [u, -1],
  [u, -1],
  [v, -1],
  [v, -1],
]);
const table = heckeCharacterTable(H);
console.log(table.rowLabels[24]);
console.log(
  table
    .schurElement(24)
    .coefficient([
      ['u', -1],
      ['v', -1],
    ])
    .toString(),
);
console.log(table.schurElement(24).evaluate({ u: 1, v: 1 }).toString());
```

```text
\phi_{16,5}
4
72
```

For ordered roots `(a,b),(c,d)`, each native model is a monomial times
cyclotomic factors of orders 1,2,3,4,6 at monomials in **a/b,c/d**. These raw
ratios have the opposite signs to U=−a/b,V=−c/d in the character normalization.
The row descriptor reverses or exchanges complete root pairs before evaluation;
the prime labels retain their native order. Every exponent vector is balanced
within each pair, so independent common-pair scaling preserves the trace.
The products lie in the rational Laurent ring without a splitting extension.

The [exact fixtures](oracles.md#f₄-schur-elements) compare all coefficients at
independent, four-root, weighted, normalized and rational parameters. Tests
recover all four linear Schurs by weighted enumeration of W(F₄), verify
`s(1,1)=1152/dimension`, and compare the canonical trace expansion against the
separately computed character table. At repeated normalized parameter −1,
22 elements vanish; the three remaining rows stay exact and cached.

## Public API and coefficient domain

The results are immutable `MultivariateLaurentPolynomial` values, and a complete
vector has type `HeckeSchurElements`. Indices follow `rowParameters` and
`rowLabels` on `HeckeCharacterTable`. Each row and the complete vector are cached
on the table. Single-row access computes that element directly; both character
values and the remaining Schur elements stay lazy. Metadata and the hook formulas
use partitions and bipartitions without enumerating group elements. A₉/B₆/D₈ full
fixtures and independent A₁₉/B₁₅/D₁₅ checks are validation points for this rank-general
code.

The Laurent coefficient ring supports nonzero rational multiples of monomials
as its units. Schur operations accept those ordered roots, including independent
variables, rational coefficients and negative exponents. Zero or nonmonomial
roots raise `RangeError` (both ordered pairs in B/C, G₂ and F₄); the character-table trace methods retain their existing
parameter scope. A bad row index raises `RangeError` before arithmetic.
The trivial group has the single Schur element 1.

On a product, `table.schurElement([i, j])` multiplies row i of the first
factor and row j of the second. Longer tuples follow `W.cartantype` order.
Use flat `bigint` indices for large products. Each factor uses its own
root pairs and the [specified conventions](hecke-products.md#independent-root-choices).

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

For D₄ at q=-1, `1.21` has Schur element `-8`; the remaining twelve rows
have exact zero elements. The [D fixtures](oracles.md#type-d-schur-elements)
retain the native null sentinels and compare the generic Laurent specialization.

The [Hecke guide](hecke.md) describes standard-basis arithmetic, character labels
and the minimal class words used by the character-table columns. The
[coverage inventory](coverage.md#hecke-arithmetic-c-basis-and-cells) records
family and parameter support; [provenance](provenance.md#type-bc-schur-elements)
records the upstream source pins and formal notices.

## E₆ cyclotomic products

The 25 [E₆ Schur elements](hecke-e6.md#schur-normalization) use the native
scalar, Laurent shift and cyclotomic factors at q=−a/b. Their labels agree
with the trace rows. At (1,−1) they specialize to 51840 divided by the Weyl
degree. The exact polynomial standard-trace identity is tested on every
native class word. The existing nonzero Laurent-monomial-root contract and
independent lazy cache apply.

## E₇ cyclotomic products

The 60 [E₇ Schur elements](hecke-e7.md#schur-elements) use the same scalar,
shift and cyclotomic evaluator as E₆, at q=−a/b. They preserve the native
character order and need no splitting root. The two degree-512 labels
have equal Schurs, each specializing to 5670 at (1,−1). Full symbolic
source comparisons, the order/degree identity and the standard-trace
identity on five class words check the normalization.

## E₈ cyclotomic products

All 112 [E₈ Schur elements](hecke-e8.md#schur-elements) are products
in Q=−a/b, independent of the choice of r²=−ab. Rows 61 and 104 have
the same Schur element, as do rows 62 and 105. The two products differ
by a power of Q and specialize to 170100 at Q=1. Tests clear denominators
and recover the standard trace on every ordered word lift.
