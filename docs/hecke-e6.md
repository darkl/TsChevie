# E₆ Hecke character tables and Schur elements

The E₆ provider returns the 25 generic irreducible traces on the 25 native
CHEVIE class-word lifts. The [stored E₆ graphs](hecke-wgraphs.md#catalogs-and-sparse-actions)
use the same row order. Their matrix entries can require a root r with
r²=−ab even though every trace polynomial here lies in the base ring.

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const a = P.variable('a');
const b = P.variable('b');
const H = new HeckeAlgebra(
  new Coxeter('E', 6),
  Array.from({ length: 6 }, () => [a, b]),
);
const table = heckeCharacterTable(H);
console.log(table.rowLabels[3]);
console.log(table.columnLabels[15]);
console.log(JSON.stringify(table.value(3, 15).toCanonical(['a', 'b'])));
console.log(
  heckeCharacterTable(new HeckeAlgebra(new Coxeter('E', 6), 1))
    .schurElement(3)
    .toString(),
);
```

```text
\phi_{6,1}
A_1
[[[0,1],"1"],[[1,0],"5"]]
8640
```

The reflection representation has dimension six and Weyl reflection trace
four, so its Hecke trace is 5a+b. The ordered pair defines
(Tₛ−a)(Tₛ−b)=0. The default pair is (q,−1). Every generator has the same
ordered pair by compatibility along E₆'s odd braid edges.

## Labels and generator frames

`HeckeE6CharacterParameter` has `family: 'E6'`, `kind: 'character'`, Weyl
degree and b-invariant. The b-invariant is the lowest fake-degree exponent.
`HeckeE6ClassParameter` gives the native class name and element order.

The class words use Bourbaki numbering converted to zero-based indices.
Their exact T-lifts matter because Weyl-conjugate words can have different
Hecke traces. Paired Cartan reorderings transport the words to the caller's
generator indices. All metadata keeps native order and requires no Weyl
enumeration.

## Exact root normalization

For normalized polynomial P(q) in a column of word length l, the general
trace is (−b)^l P(−a/b). Each exponent k lies between zero and l. Replacing
the term c q^k by c(−1)^(l+k)a^k b^(l−k) gives a polynomial in both roots,
including at zero or repeated roots and at polynomial roots.

The E₆ traces need no splitting-root hint. The two linear rows send every
generator to a and b, respectively. A Weyl row of degree d and reflection
value t gives the reflection trace a(d+t)/2+b(d−t)/2.
Specialized rows are specializations of generic characters. Their
irreducibility at singular parameters is not asserted.

## Schur normalization

`table.schurElement(row)`, `table.schurElements` and `schurElements(H)`
use the same 25 labels for τ(T_w)=δ(w,1). The source model is c q^v times
a product of cyclotomic polynomials, evaluated at q=−a/b. Both roots must
be nonzero rational Laurent monomials, as for the existing Schur providers.
A common scaling of both roots leaves the element unchanged.

At (1,−1), each Schur element is 51840/d. Vanishing specializations remain
exact zeros. Character values and Schur elements have separate lazy
caches, with immutable rows, metadata and vectors.

## Reference and validation

The trace matrix, class words, labels and Schur models come from the MIT
[Chevie.jl source](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl).
It attributes the table to Meinolf Geck, April 1992, and the library to
Meinolf Geck and Jean Michel. The notices remain in the generated data
and [NOTICE](../NOTICE).

The fixture is a checked extraction of the literal source arrays.
Generation verifies the Git revision and SHA-256 digests of `weyle6.jl`,
`util.jl` and `exceptio.jl`. It accepts the literal `Pol` grammar without
evaluating Julia expressions. The fixture records this method explicitly.
`util.jl` specifies column scaling and cyclotomic model interpretation.
`exceptio.jl` specifies the Schur substitution.

```sh
npm run build
npm run data:hecke-e6 -- --source /path/to/pinned/Chevie.jl
```

Tests compare every coefficient in all 625 entries, independent ordered
roots, Laurent and rational roots, both zero-root boundaries and polynomial
substitution. Schur tests compare all 25 expanded models. Independent
checks cover Weyl orthogonality, the seven exterior powers of the reflection
representation on every column, the actual words' orders and reduced
lengths, the reflection eigenvalue formula and the standard-trace identity
as a polynomial in q. No random field-size substitutions establish
polynomial equalities. This slice adds no live Julia execution comparison.

The [parity inventory](chevie-parity.md) distinguishes these traces from
Weyl ordinary tables and finite reductive ordinary values.
