# Kazhdan–Lusztig polynomials and basis conversions

Use `kazhdanLusztigPolynomial(W, y, w)` for the ordinary integer polynomial
$P_{y,w}(q)$ of a supported finite crystallographic Coxeter group.
The words use zero-based generators in the original root frame. Both are
reduced as group elements. The result is zero outside Bruhat order and
one on the diagonal. Its type is `LaurentPolynomial`, with immutable
`bigint` coefficients in increasing powers of $q$.

```ts
import { Coxeter, kazhdanLusztigPolynomial } from 'tschevie';

const W = new Coxeter('A', 3);
const P = kazhdanLusztigPolynomial(W, [], [1, 0, 2, 1]);
console.log(P.toString());
console.log(P.coefficients.map(String).join(', '));
console.log(kazhdanLusztigPolynomial(W, [0], [1]).toString());
```

```text
q + 1
1, 1
0
```

The upper permutation in the example is $3412$ in $S_4$. The function
caches an equal-weight `KazhdanLusztigBasis` for the same group object.
It uses the existing triangular C′ construction. It does not enumerate
the group or construct an array of all KL polynomials. Diagonal and
incomparable pairs are resolved before constructing C′. A large Bruhat
interval can still make a nontrivial query expensive.

## Weighted coefficients and the two normalizations

An existing `KazhdanLusztigBasis` has the
[explicit positive weights and normalization](hecke.md#bar-involution-and-kazhdanlusztig-basis)
used by its parent algebra. Put $L(w)=\sum L(s)$ along a reduced word,
and let $t_w=v^{-L(w)}T_w$ in standard normalization. In normalized
mode the ambient standard basis already consists of the $t_w$.

Write

$$
 C'_w=\sum_{y\le w}p_{y,w}(v)t_y,\qquad p_{w,w}=1.
$$

Then `K.normalizedCoefficient(y, w)` returns exactly $p_{y,w}(v)$.
For unequal weights it remains an integer Laurent polynomial in the
named variable `K.variable`. This is the appropriate coefficient with
the selected one-variable weight order.

If every simple reflection has common weight $d>0$, the ordinary
normalization is

$$
 p_{y,w}(v)=v^{d(\ell(y)-\ell(w))}P_{y,w}(v^{2d}).
$$

`K.polynomial(y, w)` removes this length factor and returns
$P_{y,w}(q)$ with $q=v^{2d}$. It works in both ambient normalizations
and rejects unequal weights. Thus a common scale on all weights changes
the substitution into $v$, while the returned ordinary polynomial is
unchanged. The empty diagram gives $P_{1,1}=1$.

The coefficients in C′ are integral and have strictly negative exponents
below the diagonal. In equal weights the displayed formula identifies
the ordinary polynomial by its defining triangular normalization.
The implementation shifts exponents and divides them by $2d$ using
exact integers, checks the integral nonnegative result, and reuses the
original integer coefficients. It performs no numeric substitution.

For a direct product, the normalized coefficients multiply across
components. The tensor product of the component C′ elements is bar
invariant, has leading term $t_w$, and has negative powers on every
lower term, so uniqueness gives the product assertion. The ordinary
polynomials multiply as well when expressed in a common $q$.

## C and C′ in the standard basis

`K.basis(w)` continues to return C′. Use `K.basis(w, 'c')` for C.
Both are returned as ordinary `HeckeElement` objects in the original
parent algebra. Basis elements are cached lazily by label and convention.

In normalized coordinates the C formula is

$$
 C_w=\sum_{y\le w}(-1)^{\ell(w)-\ell(y)}
       \overline{p_{y,w}(v)}\,t_y.
$$

Here bar on coefficients sends $v$ to $v^{-1}$. Equivalently,
$C_w=(-1)^{\ell(w)}\operatorname{alt}(C'_w)$, where alt is semilinear,
sends $v$ to $v^{-1}$ and sends $t_s$ to $-t_s$. Substitution into the
quadratic relation gives the same relation after coefficient inversion.
The braid relations are preserved because both sides have the same
length. This defines a semilinear algebra involution. It commutes with
bar on generators and coefficients, so C is bar invariant. Its leading
coefficient is one in the $t$ basis.

In standard coordinates, at common weight $d$, the same formula reads

$$
 C_w=v^{L(w)}\sum_{y\le w}
       (-1)^{\ell(w)-\ell(y)}v^{-2L(y)}
       P_{y,w}(v^{-2d})T_y.
$$

In particular $C_s=t_s-v^{L(s)}$ and
$C'_s=t_s+v^{-L(s)}$. The C simple product satisfies
$C_s^2=-(v^{L(s)}+v^{-L(s)})C_s$.

## Canonical trace and native dual labels

`H.trace(h)` is the coefficient of $T_1$. The bilinear form
`H.tracePairing(h, k)` computes $\tau(hk)$ without expanding the product.
For arbitrary ordered quadratic roots put
$Q_x=\prod_{s\text{ in }x}(-a_sb_s)$. Then

$
 \tau(T_xT_y)=\delta_{x,y^{-1}}Q_x.
$

The standard generator multiplication verifies that the form on the
right satisfies $B(T_xT_s,T_y)=B(T_x,T_sT_y)$. Starting with
$B(1,T_y)=\delta_{1,y}$ proves the displayed formula by induction.
It is symmetric since $Q_x=Q_{x^{-1}}$. This also proves the trace
property $\tau(hk)=\tau(kh)$. The implementation matches inverse-word
supports and caches $Q_x$ for the terms reached. It works at singular
parameters too, where the form may degenerate. Both arguments must
belong to the same parent algebra.

In either weighted KL normalization,
$\tau(t_xt_y)=\delta_{x,y^{-1}}$. The form is perfect over the Laurent
ring. Let $\alpha$ be the coefficient-linear anti-involution
$\alpha(t_x)=t_{x^{-1}}$. Thus
$\tau(t_x\alpha(t_y))=\delta_{x,y}$.

The native `'d'` and `'dprime'` conventions retain CHEVIE's literal
word labels. Their canonical trace-duality relation uses inverse words.
`K.dualBasis(w, family)` supplies that inversion.

| Native family | Native symbol | Canonical trace-dual at label $w$ |
| ------------- | ------------- | --------------------------------- |
| `'c'`         | $C_w$         | $D_{w^{-1}}$                      |
| `'cprime'`    | $C'_w$        | $D'_{w^{-1}}$                     |
| `'d'`         | $D_w$         | $C_{w^{-1}}$                      |
| `'dprime'`    | $D'_w$        | $C'_{w^{-1}}$                     |

For the returned dual, $\tau(B_x B_y^\vee)=\delta_{x,y}$.
This distinction matters already for non-involutions in A₂.

```ts
import {
  Coxeter,
  HeckeAlgebra,
  KazhdanLusztigBasis,
  MultivariateLaurentPolynomial as P,
} from 'tschevie';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const K = new KazhdanLusztigBasis(H, [1, 1]);
const c = K.basis([0, 1], 'c');
console.log(String(H.tracePairing(c, K.basis([0, 1], 'd'))));
console.log(String(H.tracePairing(c, K.dualBasis([0, 1], 'c'))));
const coordinates = K.coordinates(H.generator(0), 'dprime');
console.log(K.expand(coordinates, 'dprime').equals(H.generator(0)));
```

```text
0
1
true
```

## D and D′ by longest-element transport

Let $w_0$ be the longest element. It reverses Bruhat order and satisfies
$L(w_0z)=L(w_0)-L(z)$. Define the semilinear map

$
 \beta\left(\sum_z f_z(v)t_z\right)
   =\sum_z\overline{f_z(v)}\,t_{w_0z}.
$

Applying it twice gives the identity. In standard $T$ coordinates its factor is
$v^{-L(w_0)}$ times the inverted coefficient. The native formulas are

$
 D_w=\beta(C'_{w_0w}),\qquad D'_w=\beta(C_{w_0w}).
$

Equivalently $D'_w=(-1)^{\ell(w)}\operatorname{alt}(D_w)$.
This is exactly the [pinned source convention](provenance.md#dd-dual-bases-and-canonical-trace).
The implementation complements the source support and transports its
coefficients, reusing the existing C/C′ engine. No second KL recursion
is introduced.

Both D families have leading term $t_w$ and support $x\ge w$. Their
other coefficients lie in $v\mathbb Z[v]$ for D and in
$v^{-1}\mathbb Z[v^{-1}]$ for D′. D and D′ generally are not bar
invariant. The same formulas apply to all supported positive unequal
weights and both ambient normalizations.

The longest element is computed by root operations without enumerating
$W$, and complements and basis elements are cached only when requested.
A longest-index dual is a single term. A dual near the identity can have
very large support, and so can an upper-triangular coordinate conversion.

### Why these are the trace-dual bases

For any normalized basis vector, length additivity gives

$
 t_{w_0}=t_{w_0z}t_{z^{-1}},\qquad
 \beta(t_z)=t_{w_0}\overline{t_z}.
$

Since C and C′ are bar invariant, the formulas above become
$D_y=t_{w_0}C'_{w_0y}$ and $D'_y=t_{w_0}C_{w_0y}$.
Inversion preserves the canonical C/C′ construction, so
$\alpha(C'_z)=C'_{z^{-1}}$ and likewise for C. Consequently

$
 \tau(C_x\alpha(D_y))
  =[t_{w_0}]\bigl(C_xC'_{y^{-1}w_0}\bigr).
$

Indeed $\alpha(D_y)=C'_{y^{-1}w_0}t_{w_0}$, and only $t_{w_0}$
pairs nontrivially with $t_{w_0}$ under $\tau$. The product in brackets
is bar invariant. Since bar is triangular with leading coefficient one
on $t_{w_0}$, its top coefficient is fixed by coefficient inversion.

On the other hand, the left side is the dot product of the normalized
coefficients of $C_x$ and $D_y$. Both have leading coefficient one and
strictly positive powers below or above their respective diagonals.
Hence it belongs to $\delta_{x,y}+v\mathbb Z[v]$. A Laurent polynomial
fixed by inversion and having this form must equal $\delta_{x,y}$.
Switching C and C′ gives the same argument with strictly negative
powers and proves
$\tau(C'_x\alpha(D'_y))=\delta_{x,y}$.

Finally $t_{w_0}t_s=t_{\sigma(s)}t_{w_0}$ for the diagram involution
$\sigma(s)=w_0sw_0$. This follows from the two standard simple-generator
multiplication rules at the common lower word $w_0s$. The weights
are preserved because $\sigma(s)$ is conjugate to $s$. Conjugating the
canonical bases therefore gives
$t_{w_0}C'_z=C'_{w_0zw_0}t_{w_0}$ and the corresponding C identity.
It follows that $\alpha(D_y)=D_{y^{-1}}$ and
$\alpha(D'_y)=D'_{y^{-1}}$. This proves the inverse-word labels in
the table and the exact delta pairing of `dualBasis`. Symmetry proves
the reciprocal dualities in the other two rows.

For products, the longest element, normalized standard basis and
canonical trace factor over the components. The same holds for C/C′,
hence for both D families and their trace-duals. This preserves
independent component weights and arbitrary transported generator frames.

## Sparse conversion and products

`K.coordinates(h, family)` converts a `HeckeElement` in the same parent
to C, C′, D or D′ coordinates. The default family is `'cprime'`. It returns
immutable `KazhdanLusztigTerm` records with `word` and `coefficient`.
`K.expand(terms, family)` maps those coordinates back to the standard
basis. Coefficients may include additional central Laurent variables.

```ts
import {
  Coxeter,
  HeckeAlgebra,
  KazhdanLusztigBasis,
  MultivariateLaurentPolynomial as P,
} from 'tschevie';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const K = new KazhdanLusztigBasis(H, [1, 1]);
const s = K.basis([0], 'c');
const coordinates = K.coordinates(s.mul(s), 'c');
console.log(coordinates.map((t) => t.word.join(',') + '=' + t.coefficient).join('; '));
console.log(K.expand(coordinates, 'c').equals(s.mul(s)));
console.log(K.expand(K.coordinates(s), 'cprime').equals(s));
```

```text
0=-v - v^-1
true
true
```

These are linear coordinates. A `word` in a term labels a group element,
so `[s,s]` labels the identity. To multiply simple KL elements, use
`K.basis([s], family).mul(K.basis([s], family))` and then convert.
To change between any two families, expand with the source family and take
coordinates in the target family.

All four transition matrices have the same diagonal $v^{-L(w)}$ in
standard mode or $1$ in normalized mode. For C/C′, remove a residual
term of maximal length. For D/D′, remove one of minimal length.
Divide by the Laurent-unit diagonal and subtract the corresponding
basis element. Every new term has strictly smaller length in the first
case or strictly larger length in the second. Since lengths are bounded
by $\ell(w_0)$, this terminates and gives a unique expansion.
This is sparse triangular inversion over the coefficient ring. It needs
no dense inverse or enumeration of $W$. The cell algorithms use this
same conversion routine.

## Inverting standard terms

`h.inverse()` supports a nonzero single standard-basis term $cT_w$.
The coefficient $c$ and every quadratic determinant $a_sb_s$ encountered
in a reduced expression must be Laurent units, meaning nonzero rational
multiples of Laurent monomials. Other generators may have singular
parameters.

For $(T_s-a_s)(T_s-b_s)=0$,

$$
 T_s^{-1}=\frac{a_s+b_s-T_s}{a_sb_s},\qquad
 (cT_{s_1}\cdots T_{s_k})^{-1}
 =c^{-1}T_{s_k}^{-1}\cdots T_{s_1}^{-1}.
$$

Multiplying the first formula by $T_s$ on either side gives one by the
quadratic relation. The reversed product then proves both inverse
identities for a reduced word. All scalars are inverted exactly.
The weighted bar reuses these generator inverses.

This method rejects zero, multiple standard-basis terms and coefficients
whose inverses need rational functions outside the Laurent ring. A sum
can be invertible without belonging to this method's domain. Negative
powers via `pow` remain unsupported. Use `inverse().pow(n)` for a
nonnegative $n$ when this inversion domain applies.

See the [source attribution](provenance.md#kl-polynomials-conversions-and-inversion)
and [validation inventory](oracles.md#kl-polynomials-and-basis-conversions)
for exact reference comparisons and the independent recurrence checks.
