# E₈ Hecke character tables and Schur elements

The provider evaluates 112 characters on 112 ordered class-word lifts.
Start with `value(row, column)` to compute one trace. At the default
ordered roots $(q,-1)$, 12,448 entries and all 112 Schur elements are
available without extending the coefficient ring. The other 96 entries
involve a square root. To compute the full matrix, use a parameter
such as $q=v^2$ and choose the sign of $v$.

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const W = new Coxeter('E', 8);
const base = heckeCharacterTable(new HeckeAlgebra(W));
console.log(JSON.stringify(base.value(67, 65).toCanonical(['q'])));

const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const plus = heckeCharacterTable(H, { rootParameter: v });
const minus = heckeCharacterTable(H, { rootParameter: v.neg() });
console.log(plus.rowLabels[61], plus.columnLabels[64]);
console.log(JSON.stringify(plus.value(61, 64).toCanonical(['v'])));
console.log(JSON.stringify(minus.value(61, 64).toCanonical(['v'])));
console.log(JSON.stringify(plus.value(61, 103).toCanonical(['v'])));
console.log(heckeCharacterTable(new HeckeAlgebra(W, 1)).schurElement(61).toString());
```

```text
[[[0],"-1"],[[1],"7"]]
\phi_{4096,12} E_8
[[[9],"-1"]]
[[[9],"1"]]
[[[9],"1"],[[10],"-1"],[[12],"1"]]
170100
```

## Reading the labels

The zero-based indices above refer to the native Chevie.jl order.
`HeckeE8CharacterParameter` records the Weyl degree and least exponent
of the fake degree. `HeckeE8ClassParameter` records the class name and
element order. Both types are available from `tschevie` and `tschevie/hecke`.

Column 1 is the central longest element, column 64 the Coxeter class
and column 65 the reflection class. The source abbreviation 0 expands
to the word $1,2,\ldots,8$ before conversion to zero-based indices. In
particular the longest word is fifteen copies of this Coxeter word.
`classWords` transports each word through the caller's Cartan frame.
The precise T-lift matters since Weyl conjugacy alone does not determine
a Hecke trace. Metadata construction avoids enumeration of the group.

## Choosing a root

Let $(T_s-a)(T_s-b)=0$. The [E₇ root convention](hecke-e7.md#the-root-choice)
also applies in E₈. Supply `rootParameter` $r$ with $r^2=-ab$ in the
rational Laurent ring. The normalized variables are $Q=-a/b$ and
$v=r/(-b)$. A generic splitting ring uses independent $x,y$ with
$a=x^2/y$, $b=-y$ and $r=\pm x$.

The table snapshots the choice at construction and checks the square
on the first trace request. An invalid explicit root fails even for a
root-independent trace. Without a hint the provider looks for the
positive-coefficient monomial square root of $Q$, cancelling common
factors exactly, then multiplies it by $-b$. At $(1,-1)$ the default
$v=1$ gives the ordered ordinary Weyl table.

Changing $r$ to $-r$ keeps all metadata fixed. The trace rows exchanged
by this operation are precisely the following pairs.

| Rows       | Degree | Fake-degree minima |
| ---------- | ------ | ------------------ |
| 61 and 104 | 4096   | 12 and 11          |
| 62 and 105 | 4096   | 26 and 27          |

Each of these four rows has 24 root-dependent columns. The ordinary
sign twist pairs 61 with 62 and 104 with 105. For instance the normalized
Coxeter traces of rows 61 and 62 are $-v^9$ and $-v^7$. Row 61 on column
103 has trace $v^9-v^{10}+v^{12}$. Changing the root reverses just its
odd term.

## Graph actions and row order

`await loadIrreducibleWGraph(W, i)` uses the same zero-based index i
and generator frame. The graph source files for the degree-4096
literals are `rep4096b.jl` for row 61 and `rep4096a.jl` for row 104.
Rows 62 and 105 are their respective Curtis duals. Give the graph
action and table the same r. Use the
[graph character certificate](hecke-wgraphs.md#certifying-an-e₈-character)
to identify the full row, or `R.trace(word)` to derive an individual
trace directly from the action on the supplied word.

## From the source tuples to exact traces

For $P_c(X)=\sum_i c_i X^i$, a literal tuple $(c,j)$ represents
$Q^j P_c(Q)$ when $j\geq 0$ and $v^{-j}P_c(v)$ when $j<0$. The second
case can contain both parities. The source gives 65 literal rows. Each
of the other 47 positions calls for the preceding row's sign twist.
On a word of length $\ell$ this takes a normalized trace $P$ to

$$
(-Q)^\ell P(Q^{-1},v^{-1}).
$$

Thus a monomial $c v^m$ becomes $(-1)^\ell c v^{2\ell-m}$.
After separating even and odd powers, the generator stores
$Q^k(A(Q)+vB(Q))$. Entrywise access requires the splitting root exactly
when $B$ is nonzero. The individual entries and the frozen matrix share
one cache.

The general trace is the normalized trace times $(-b)^\ell$. For
$e=0,1$ this sends each $cQ^i v^e$ to

$$
c\,a^i(-b)^{\ell-i-e}r^e.
$$

The generator checks $i\geq0$ and $i+e\leq\ell$ term by term. This
polynomial formula gives common-scale homogeneity and extends to either
zero quadratic root with $r=0$. The specialized rows need not be
irreducible at singular parameters.

## Schur elements

For the standard trace $\tau(T_w)=\delta_{w,1}$ the native models are
products $c Q^j\prod_d\Phi_d(Q)$ with repetitions. The Schur provider
requires nonzero rational Laurent monomials $a,b$, uses its own cache and
needs no splitting root. Each pair exchanged by the root change has a
common Schur element. At $(1,-1)$ every row of degree $d$ gives
$696729600/d$, including 170100 for each degree-4096 character.

## Independent checks

Let $d$ be the Weyl degree and $t$ the reflection trace. The two
eigenspace multiplicities deform from $p=(d+t)/2$ and $d-p$, so the
reflection column is $pa+(d-p)b$.

The longest element $w_0$ is central and its positive braid lift commutes
with each generator. In a split generic irreducible its normalized lift
acts by a scalar $\lambda$. The length is 120 and all simple reflections
are conjugate. Taking determinants gives

$$
\lambda^d=(Q^p(-1)^{d-p})^{120}=v^{240p}.
$$

The exponent $240p/d$ is integral for every row. Hence the ratio of
$\lambda$ to $v^{240p/d}$ is a constant root of unity, determined at
$v=1$ by $\chi(w_0)/d$. Restoring the common scale gives the entire
longest-element column

$$
\operatorname{tr}(T_{w_0})=\chi(w_0)\,v^{240p/d}(-b)^{120}.
$$

The independent Weyl calculation constructs characters from exterior
powers, induction from the root stabilizer and tensor products. It shares
the source labels and representatives. Its numerical entries come from
the reflection ring. Tests compare all 12,544 specialized values, check
orthogonality and use these Weyl characters for both column formulas in
both root branches. They also check the standard-trace identity on all
112 lifts over the polynomial ring after clearing denominators.

## Source and regeneration

Jean Michel's March 1995 table in MIT Chevie.jl supplies the
[labels and words](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L18-L150),
[trace tuples](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L208-L2606),
[sign twists](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2823-L2855)
and [Schur models](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L2608-L2715).
The normalization follows
[AdjustHeckeCharTable](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/util.jl#L86-L95)
and [SchurElement](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/exceptio.jl#L131-L135).
The generated data retain the source notices and the package includes
the MIT license.

```sh
npm run build
npm run data:hecke-e8 -- --source /path/to/pinned/Chevie.jl
npm run test:hecke-e8-package
```

Generation checks the Git revision and all three SHA-256 digests.
The [reference fixture](oracles.md#e₈-hecke-source-coefficients-and-checks)
preserves the original tuples. Tests evaluate them by Horner's rule
and reciprocal substitution, independently of the runtime storage
format. This compares against the pinned source without executing Julia.
