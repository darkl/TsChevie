# E₇ Hecke character tables and Schur elements

The E₇ provider preserves all 60 native character labels and 60 ordered
class-word lifts. Its two degree-512 rows require a splitting root on
nine class columns. Entrywise access evaluates the other 3,582 values
over the base ring. The [stored E₇ graphs](hecke-wgraphs.md#catalogs-and-sparse-actions)
use the same row order. Pass the same `rootParameter` to
`wGraphRepresentation` and `heckeCharacterTable` to compare their traces.

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const W = new Coxeter('E', 7);
const table = heckeCharacterTable(new HeckeAlgebra(W));
console.log(JSON.stringify(table.value(3, 31).toCanonical(['q'])));

const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const positive = heckeCharacterTable(H, { rootParameter: v });
const negative = heckeCharacterTable(H, { rootParameter: v.neg() });
console.log(positive.rowLabels[58]);
console.log(JSON.stringify(positive.value(58, 54).toCanonical(['v'])));
console.log(JSON.stringify(negative.value(58, 54).toCanonical(['v'])));
console.log(heckeCharacterTable(new HeckeAlgebra(W, 1)).schurElement(58).toString());
```

```text
[[[0],"-1"],[[1],"6"]]
\phi_{512,12}
[[[7],"-1"]]
[[[7],"1"]]
5670
```

The reflection row has degree seven and trace 6a+b at ordered quadratic
roots (a,b). The final two row labels are φ*(512,12), φ*(512,11), in that
order. Their Schur elements are equal. The ordinary Weyl table is the
specialization (a,b)=(1,−1), with the native normalized root +1.

## The root choice

`HeckeCharacterTableOptions.rootParameter` supplies r satisfying r²=−ab
as an exact identity in the rational multivariate Laurent coefficient ring.
The native source uses q=−a/b and v=r/(−b). The option is snapshotted
when the table is constructed and checked when a trace is requested.

An explicit choice takes precedence. Reversing r exchanges only the two
degree-512 trace rows, while their metadata remains in the native order.
The other 58 rows and all 60 Schur elements are unchanged.

When no option is supplied, the provider tries the positive-coefficient
monomial square root of q=−a/b and sets r=(−b)sqrt(q). Exact monomial-quotient
recognition cancels polynomial common factors first. This preserves the
native convention under signed common scaling. For example, at
(a,b)=(−v,v⁻¹) the native choice is r=−1. Taking the positive square root
of −ab alone would give a different ordered table.

A generic pair can be represented in a splitting Laurent ring using
independent variables r,t and roots a=r²/t, b=−t. The two options r and
−r give the two ordered branches. For polynomial roots an explicit
polynomial r is also accepted when it squares to −ab.

The default pair (q,−1) does not contain sqrt(q) in its rational Laurent
ring. Metadata, Schur elements and every root-independent `value(i,j)`
remain available there. The 18 dependent entries and the complete `values`
matrix require a valid `rootParameter` or an automatically recognized root.
Invalid explicit root choices are rejected at the first trace, including
when that trace itself is root-independent.

## Homogeneity and zero roots

After reducing even powers of v using v²=q, a native monomial is
c q^k v^e with e=0 or 1. In a word of length l its general trace term is

```text
c a^k (−b)^(l−k−e) r^e.
```

Every stored term satisfies k≥0 and k+e≤l, checked during generation.
Thus this is a polynomial identity in the supplied roots and r. In
particular it extends to either zero quadratic root with r=0.
It also proves common-scale homogeneity when both roots and r are
multiplied by the same scalar. These evaluations specialize the generic
rows. Irreducibility at singular parameters is not asserted.

## Native labels and class words

`HeckeE7CharacterParameter` exposes the Weyl degree and b-invariant.
`HeckeE7ClassParameter` gives the native class name and element order.
Both types are exported from the root and `tschevie/hecke` entry points.

The source uses a zero symbol as an abbreviation for the word 7,6,5,4,3,2,1.
The provider expands it before converting to zero-based generator indices.
For example, the central class has word length 63 and the Coxeter class
has length seven. These exact T-word lifts are retained under paired
Cartan reorderings. Weyl conjugacy alone does not specify a Hecke trace.

Metadata requires no Weyl enumeration. Matrices, rows, class words and
labels are frozen. Root-independent entries and the full matrix are
cached, with a separate lazy Schur cache.

## Schur elements

The 60 native scalar, shift and cyclotomic models are evaluated at q=−a/b
for the standard trace τ(T_w)=δ(w,1). Both quadratic roots must be nonzero
rational Laurent monomials, as for the other Schur providers. Common
scaling preserves the result. E₇ Schurs need no splitting root.

At (1,−1) each Schur element is 2903040 divided by its Weyl degree.
The two degree-512 labels each give 5670. Exact zeros at vanishing
specializations are retained.

## Source and checks

The data come from MIT
[Chevie.jl weyle7.jl](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl),
which credits the table to Meinolf Geck, July 1992, and the library to
Meinolf Geck and Jean Michel. The source records 30 coefficient rows and
derives their 30 sign-duals. The fixture preserves those original rows,
rather than the runtime polynomial pool. The source notices and MIT
license are retained.

```sh
npm run build
npm run data:hecke-e7 -- --source /path/to/pinned/Chevie.jl
npm run test:hecke-e7-package
```

Generation checks the Git pin and SHA-256 digests of `weyle7.jl`, `util.jl`
and `exceptio.jl`. It extracts literal arrays and interprets the stated
sign-dual rule without executing Julia code.

The [native HeckeCharTable](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L703)
specifies both the normalized root and the sign-dual formula.

Focused tests compare all 3,600 traces coefficient by coefficient in both
root branches, and all 60 Schur polynomials. Independent checks cover
Weyl orthogonality, all reflection multiplicities, the eight exterior
powers, reduced word lengths and element orders, common-scale homogeneity,
zero-root boundaries and the symbolic standard trace on five class words.
The installed-package check exercises the E₇ runtime and declaration APIs.

See the [parity inventory](chevie-parity.md) for the remaining providers
and table operations.
