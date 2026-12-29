# F₄ Hecke character tables and Schur elements

`heckeCharacterTable(H)` computes the 25 generic F₄ characters on the native
25 class-word lifts. Long and short simple reflections have independent exact
parameters. The table retains CHEVIE's degree/b-invariant/prime labels and the
caller's paired root frame. For the generator matrices of all 25
rows at equal parameters, use the [stored W-graphs](hecke-wgraphs.md).
The [indexed dispatcher](hecke-explicit.md#all-25-f₄-rows) also supplies
polynomial forms of Geck’s matrices for arbitrary ordered pairs, including
nonunit and zero roots.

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
console.log(table.rowLabels[4]);
console.log(JSON.stringify(table.value(4, 11).toCanonical(['u', 'v'])));
console.log(JSON.stringify(table.value(4, 16).toCanonical(['u', 'v'])));
```

```text
\phi_{2,4}''
[[[1,0],"2"]]
[[[0,0],"-1"],[[0,1],"1"]]
```

These columns are the long and short reflections. The degree-two character
has traces 2u and v−1; its partner `phi_(2,4)'` has traces u−1 and 2v.
The native row parameters distinguish their prime indices 2 and 1.
`HeckeF4CharacterParameter` and `HeckeF4ClassParameter` expose those labels
and class orders through the root and `tschevie/hecke` entry points.

## Ordered roots and exact coefficients

In the default frame, generators 0,1 are long and 2,3 are short. Use the same
ordered pair within each class: `(T_s-a)(T_s-b)=0` on long reflections and
`(T_s-c)(T_s-d)=0` on short ones. The default pairs are `(q,-1)`.
Paired Cartan reorderings transport parameters and class words together.

F₄ traces are polynomials in a,b,c,d with rational coefficients, so independent
unsquared u,v above already lie in the existing coefficient ring. These
characters require no square-root extension. `rootProduct` retains its
G₂ meaning; F₄ uses its polynomial convention directly.

For a class word with L long and S short generators, CHEVIE normalizes to
U=−a/b,V=−c/d and multiplies the column by (−b)ᴸ(−d)ˢ. The runtime expands each
normalized term kUⁱVʲ into

```text
k (−1)^(L+S+i+j) a^i b^(L−i) c^j d^(S−j).
```

The checked bounds i≤L and j≤S make this a polynomial identity. Evaluation
therefore supports zero, repeated and nonmonomial quadratic roots exactly.
At singular parameters the rows are the specialized generic characters.

`classWords` records the exact zero-based T-lifts for the columns. Another
word in the same Weyl conjugacy class can have a different Hecke trace;
use the supplied lifts when interpreting the table. Values and their rows
are frozen and cached, and metadata construction evaluates no traces.

## Standard-trace Schur elements

`table.schurElement(row)` and `table.schurElements` follow the same 25 native
labels. The standalone `schurElements(H)` returns that vector directly.
Both long and short ordered pairs accept nonzero rational Laurent-monomial
roots; this keeps their inverse powers exact. Schur arithmetic has its own
lazy row/vector cache, independent of the character matrix.

The nine native factor models use cyclotomic polynomials of orders 1,2,3,4,6
at monomials in the raw ratios a/b,c/d, with a row-specific ordered-pair
permutation. Balanced exponents make the result invariant under scaling
each pair together. The resulting Laurent polynomials require no coefficient
extension, and vanishing specializations remain exact zeros. See the
[Schur guide](hecke-schur.md#f₄-ordered-root-factor-models) for a runnable example
and the trace normalization.

## Coverage and verification

| Operation                     | F₄ scope                                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| Character metadata and values | All 25 rows and 25 native class columns; arbitrary exact ordered roots                    |
| Root-frame transport          | Paired Cartan permutations, retaining long/short labels and generator indices             |
| Group specialization          | Ordinary F₄ table at every pair `(1,-1)`, including exact orthogonality                   |
| Direct generator matrices     | All 25 rows over the polynomial ring in the four ordered roots                            |
| Schur elements                | All 25 native labels, independent long/short Laurent-unit roots and exact specializations |

Fourteen [exact oracle cases](oracles.md#f₄-hecke-character-tables) compare every
coefficient, including zeros and Laurent powers. Separate polynomial matrices
check nine rows. [Direct matrix tests](oracles.md#indexed-g₂-and-f₄-formulas)
check quadratic and braid relations on every row. The [coverage inventory](coverage.md)
records the cases and the [provenance guide](provenance.md#f₄-hecke-character-tables)
records the MIT source and notices.

Thirteen [Schur oracle cases](oracles.md#f₄-schur-elements) compare every
coefficient. Independent weighted Weyl enumeration checks all four linear
characters; character-table expansion checks the canonical trace symbolically.
