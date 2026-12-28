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
parent algebra. There are two separate lazy caches.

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

## Sparse conversion and products

`K.coordinates(h, family)` converts a `HeckeElement` in the same parent
to C or C′ coordinates. The default family is `'cprime'`. It returns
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
To change between C and C′, expand with the source family and take
coordinates in the target family.

The two transition matrices have support $y\le w$ and the same
diagonal $v^{-L(w)}$ in standard mode or $1$ in normalized mode.
Given a nonzero residual, take a term of maximal length, divide by
this Laurent-unit diagonal and subtract the corresponding basis element.
All new support has strictly smaller length. The process terminates
and gives a unique expansion. This is sparse triangular inversion over
the coefficient ring. It needs no dense inverse or enumeration of $W$.
The cell algorithms use this same conversion routine.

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
