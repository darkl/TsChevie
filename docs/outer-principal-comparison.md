# Principal Green functions on the outer component of split even O

Let $q=2^f$, $f\ge1$, and use split Frobenius on
$G=\mathrm O_{2n}$, $H=G^\circ=\mathrm{SO}_{2n}$, $D=G-H$.
Write $R=n-1$ and $W=W(B_R)$. Include $n=1$ as the start of induction.
We use the [marked classes](outer-orthogonal-traces.md#rational-marks-and-their-proof)
and [raw torus normalization](outer-orthogonal-traces.md#twisted-tori-and-two-exact-green-values)
of the outer trace guide. The input torus character extends with
value $+1$ on a symmetry. Its induced trace retains the raw sign
from cohomology. A further sign can be needed to order the extensions
of an ordinary irreducible by their value at a symmetry.

## Result

For an outer unipotent support $c$ use the all-unmarked sum of cyclic
$V(h)$ and hyperbolic paired $W(h)$ blocks as $u_c$. Let $u_{c,a}$ be
its rational twist by $a\in A_c=\pi_0 C_H(u_c)$. Index by pairs
$i=(c,\eta)$ having a **defect-one** symbol in
[Lusztig II, §§13.2–13.10](https://arxiv.org/pdf/math/0307268)
and let $\chi_i$ be the corresponding ordinary character of $W$. Use
the first bipartition component for the trivial color. Set

$$
 b_c=(\dim C_H(u_c)-R)/2,\qquad
 t_w=\det(qI-w)=\prod_{(j,e)\in w}(q^j-e).
$$

A signed cycle $(j,e)$ has $e=\pm1$. Form the matrix

$$
 M_{ij}=\frac{q^{R^2}\prod_{l=1}^R(q^{2l}-1)}{|W|}
       \sum_{w\in W}\frac{\chi_i(w)\chi_j(w)}{t_w}.
$$

Order by **decreasing** $b$ and factor $M=XYX^{\mathsf t}$ with $Y$
block diagonal by equal $b$, $X$ block lower triangular and
$X_{bb}=q^b I$. For every signed torus type $w$ the raw
Digne–Michel Green value is

$$
 \boxed{\displaystyle
 Q_w(u_{c,a})=\sum_{j=(c,\eta)\ \mathrm{principal}}
       \eta(a)\sum_{i\ \mathrm{principal}}\chi_i(w) X_{ij}.}
$$

Thus the relative Frobenius extension is the identity, the top power
is $q^{b_c}$, and the scalar at the unmarked origin is $+1$ for
**each** principal local system. The scalar at a marked point is
$\eta(a)$. This is a deduction for the disconnected component. The
proof below gives the geometric comparison, the Gram factorization
and the passage to raw torus induction, including small fields.
The [last section](#checks-and-scope) separates this calculation from
normalizing ordinary extensions.

## Geometric conventions

References I–X below are to Lusztig, _Character sheaves on disconnected
groups_. Work over the algebraic closure with characteristic-zero
$\ell$-adic coefficients of residue characteristic different from two.
For $n=1$ the relative Weyl group is trivial, the flag variety is a
point, the component is a single torus orbit, and $Q_1=1$. Henceforth
take $n\ge2$.
In [II, §§8.1–8.3, 11.8–11.9](https://arxiv.org/pdf/math/0307268)
take the constant torus datum. The induction complex in unshifted
notation is the proper direct image of the constant sheaf from
$(B,u)$ with $B$ a Borel of $H$ normalized by $u\in D$. Write
$\mathcal B_u$ for its fiber. The source unipotent torus orbit has
dimension one, the inverted plane coordinate. Thus the unipotent
image has dimension $2n(n-1)+1=\dim H-R$, and the leading cohomology
at $c$ is in degree $2b_c$. The dimension bound is
[I, Proposition 4.2](https://arxiv.org/pdf/math/0305206). The constant local
system occurs by II, §13.6(b) and Proposition 13.10, so the bound
is attained.

Here are two ways to read $b_c$. Write the sizes in **increasing**
order $h_1,\ldots,h_L$ with $L=2m+1$. Use one singleton for each
cyclic chain and one pair for each paired block. At an even size
with a cyclic chain use singletons throughout, since
$V(h)^3\simeq V(h)\perp W(h)$ over the split field
([Gonshaw–Liebeck–O'Brien, §3, Table 1 and proof of Lemma 3.4, row 5](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf),
abbreviated GLO). In the sorted distinguished symbol the singleton
at position $i$ is $h_i/2-1+2(i-1)$. A pair starting at $i$ is

$$
 (x,x),\quad x=h_i/2+2(i-1) \quad(h_i\text{ even}),\qquad
 (x,x+1),\quad x=(h_i-1)/2+2(i-1) \quad(h_i\text{ odd}).
$$

For the resulting list $z_i$, the library uses

$$
 b=\sum_i (L-i)z_i-4m(m-1)(4m+1)/6.
$$

Expanding gives $2b=\sum_i(L-i)h_i-(L-1)+p_o+2p_e$ with
$p_o,p_e$ the numbers of odd and even pairs. Indeed before the pair
corrections use the singleton expression also on paired entries.
The corrections to the two entries are $(1/2,-1/2)$ or $(1,-1)$.
This agrees with the centralizer dimension formula
[De Franceschi–Liebeck–O'Brien, (5.2.2)](https://arxiv.org/pdf/2401.07557)
before the finite centralizer theorem. The sum of their orthogonal
indices is $n+L-p_o-2p_e$. This uses the dimension formula for
isometries, without imposing membership in the identity component.

For clarity on normalizations, the trivial component character gives
the distinguished symbol by II, §§13.6–13.7. Its two rows alternate
in the sorted list and have defect one. The other characters act by
interval changes modulo simultaneous interchange. With clusters in
increasing order and $g_i=s_i+s_{h-1}$ as in the guide, the
representative fixing the last interval has bit $i$ equal to the
exponent of $-1$ in $\eta(g_i)$. This is the dual of the ordered
generator identification in II, §13.6(b).

The deck action is that of the signed permutations of the first $R$
coordinates, with the last sign prescribed by even parity. Its
constant summand is fixed, as is seen by pulling back constants from
$D$ to the incidence variety and restricting to the open cover. On
the regular cyclic class the stable singular flag is unique, so this
summand gives the entire stalk there. This identifies the deck action
with the basis normalized in II, Proposition 11.9. Frobenius fixes
the deck group. Take identity on each multiplicity representation
of $W$. By [IV, 21.6(c), 21.8](https://arxiv.org/pdf/math/0312338),
the induction trace for the torus of type $w$ with constant sheaf is

$$
 K_w(u)=\sum_i\chi_i(w)K_i(u),
$$

where $K_i$ is the trace on the corresponding summand. Inversion of
$w$ does not change this formula. We first determine $K_i$ on its
open support and later compare $K_w$ to the finite-group trace.

## Frobenius on the principal top spaces

The idea follows the restriction method of
[Shoji II, §§1, 4](https://arxiv.org/pdf/math/0611415).
We give the argument for the outer orbit, including the line choices.
The connected split-element theorem alone would leave the scalar here
undetermined.

### Restriction criterion

Let $P=MU$ stabilize a singular line, with
$M=\mathrm{GL}_1\times\mathrm{SO}_{2n-2}$ in $H$. Use the induced
outer component on the quotient. Let $u=u_c$ and $v=u_{c'}$ be
unmarked representatives, with the factor on the line equal to one.
Suppose an irreducible $E'$ of $B_{R-1}$ over $(c',\eta')$ occurs
in the restriction of $E$ over $(c,\eta)$. Put $t=b_c-b_{c'}$.
Let $S$ be the variety of $u$-stable singular lines $L_0$ with
quotient $L_0^\perp/L_0$ of geometric type $c'$. It has dimension
at most $t$ by I, Proposition 4.2(b). Consider the frame variety

$$
 Z=\{g\in H:g^{-1}ug\in vU\}.
$$

It maps to $S$ with fibers torsors for $C_M(v)U$. Dividing by the
identity component on the right gives the cover $\widetilde S$ with
group $A_{c'}$. These assertions can be made after a universal
homeomorphism. Indeed one first chooses a parabolic frame locally,
then pulls back the orbit map $M\to M\cdot v$. Replacing the
stabilizer by its reduced subgroup only inserts a finite radicial
surjection on homogeneous spaces. The remaining map is a smooth
torsor and quotient by its connected part gives the finite étale
component cover. These operations preserve the component sets and
the rational point over a perfect field.

Let $\mathcal X$ be the set of dimension-$t$ components of
$\widetilde S$. The top cohomology is their permutation space with
Tate factor $q^t$. Both $A_c$ and $A_{c'}$ act, on the left and
right. The restriction calculation is

$$
 \dim\operatorname{Hom}_{B_{R-1}}(E',E)
  = [\overline{\mathbf Q}_\ell[\mathcal X]:\eta\boxtimes(\eta')^\vee].
$$

For clarity about Frobenius, use the maps in II, §§9.2–9.6, through
part (iv) of Proposition 9.4. Over the line parabolic the
$E'$-multiplicity summand is pulled back from the smaller induction
complex by the frame diagram of §9.2. These maps, the constant sheaves
and the deck actions are defined over the split field, so the
multiplicity decomposition in 9.2(d) uses identity on
$\operatorname{Hom}_{B_{R-1}}(E',E)$. Taking degree $2b_c$ at $u$,
the boundary of $c'$ drops out by the dimension and weight argument
of §9.6. What remains is degree $2t$ with compact supports on $S$
with coefficients in the local system from $v$, carrying its
degree-$2b_{c'}$ Frobenius. This local system is the $\eta'$ part
of the component cover with that stalk normalization. Taking the
$\eta$ part on the left gives the displayed multiplicity and
identifies its Frobenius with the product of the smaller stalk
scalar and $q^t$ times the permutation action on the indicated
multiplicity space. This derivation keeps the Tate factor that a
dimension-only restriction rule would discard.

Apply the same calculation to the **constant** local systems of $c$
and $c'$. Both are principal. Thus the number of
$A_c\times A_{c'}$-orbits on $\mathcal X$ is at most one, by the
multiplicity-free branching rule for the signed permutation groups.
Indeed in the induced construction of a bipartition representation,
the deleted coordinate has either of the two colors. In each case
ordinary symmetric-group branching removes one box in that color.
Distinct removals give distinct bipartitions. The original branch
ensures nonemptiness. Frobenius acts trivially on both
component groups by the rational splitting in the
[mark calculation](outer-orthogonal-traces.md#rational-marks-and-their-proof).
Consequently one fixed top component suffices to fix all of them.

In particular it suffices to produce a rational line where $S$ is
locally smooth of dimension $t$ with unmarked quotient. A rational
frame above it exists by Witt extension. If a change of frame on
the quotient has the wrong Dickson invariant, compose it with the
outer quotient element itself. The finite étale component cover
descends through the universal homeomorphism by invariance of the
étale site. A rational point
above the indicated smooth point lies on a unique top component
there. That component is Frobenius fixed.

### One removable entry with a split line

Here is a choice that works for **every** principal symbol in rank
$n>1$. The rows have successive gaps at least four, with lengths
differing by one. Lowering one entry by one subject to these gaps
and nonnegativity is exactly removing a box after subtracting the
row staircases $0,4,8,\ldots$ (II, §13.2). Sort both rows together
to read the support. Changes of row assignment at fixed support are
allowed throughout.

Skip the longest initial segment $0,4,8,\ldots$ of singleton entries
all in one row. Each skipped entry in position $i$ comes from
$V(4i-2)$. The segment can be empty. It cannot exhaust the symbol,
since a one-row defect-one symbol starting and ending with this
segment would be $( (0),\varnothing )$, the plane. At the first
remaining position $j$ let the size be $h$, the entry $x$, and
$m'=L-j+1$.

1. For a singleton **of a new size**, lower $x$ to $x-1$. It is
   positive. If there is a predecessor, its gap to $x$ is at least
   three. At gap three it lies in the other row, and at gap four
   it lies in the other row by maximality of the skipped segment.
   This gives $V(h-2)$ in place of $V(h)$. Take the bottom line
   in $V(h)$ (GLO, Lemma 3.3(ii)).
2. For a repeated singleton immediately following a skipped one,
   $x$ is two more than its predecessor and is in the other row.
   Lower $x$ to $x-1$. The two sizes $h,h$ become the odd pair
   $h-1,h-1$. Take the sum of the two bottom vectors in the
   identical $V(h)$ summands. It is singular even for $h=2$.
   The quotient on those summands has the paired shape and is
   split, hence is $W(h-1)$ by GLO, Theorem 3.1.
3. For $W(h)$ with $h$ even, the entries are $x,x$. Lower one
   copy, using the row opposite the skipped segment when present.
   The preceding gap is at least four. This gives $W(h-1)$.
   For $W(h)$ with $h$ odd and **no** preceding $V(h-1)$,
   lower $x+1$ to $x$. The preceding gap to $x$, if present,
   is at least four. The result is $W(h-1)$, or deletion when
   $h=1$ by the symbol shift. For both moves use the bottom
   line of one hyperbolic chain, $\langle e_h\rangle$ in GLO,
   §3. The quotient has the two shortened dual chains.
4. For odd $h$ immediately after $V(h-1)$ the preceding gap is
   three. Lower $x$ to $x-1$ in the opposite row. The entries
   $x-3,x,x+1$ become $x-3,x-1,x+1$, three singletons at $h-1$.
   Use $\langle e_h+f_1\rangle$ in $W(h)$. The shortened pair has
   epsilon one by the computation below. Its space is split,
   giving two unmarked cyclic blocks by GLO, Theorem 3.1.

For the gap assertions, the next singleton of size $h$ after a
skipped singleton of size $h_0$ has gap $2+(h-h_0)/2$. A paired
size has first gap $3+\lfloor(h-h_0)/2\rfloor$, with $h>h_0$.
Hence these cases exhaust the possibilities. The moves are legal
in the specified rows. Entries following the modified ones cannot
obstruct a decrease. In case 2 the new odd
pair begins **one position earlier** than $j$. For the local geometry
let $s$ count all chains of length at least $h$, including that
predecessor. Thus $s=m'+1$ in case 2 and $s=m'$ otherwise.
The formula for $b$ gives $t=s-1$ in cases 1, 4 and the even part
of 3, and $t=s-2$ in case 2 and the odd part of 3. In the deletion
case subtract the two parts of size one in the partition formula.

### Verifying the top component

Write $N=u-1$, let $B$ be the polar form and put
$K_h=\ker N\cap\operatorname{im}N^{h-1}$, of dimension $s$.
The lines of height $h$ lie in
$\mathbf P(K_h)-\mathbf P(K_{h+1})$. This height is determined
by the old and new partitions. In fact, for a singular line
$\langle z\rangle$ of height $h$ and $a\ge1$, the kernel dimension
of $N^a$ on the quotient drops from its original value

- by two when $a\ge h$,
- by zero when $a<h-1$,
- by one at $a=h-1>0$ if $B(y,z)\ne0$ for $N^{h-1}y=z$, and
  otherwise by zero there.

Indeed take the preimage of the line under $N^a$, intersect with
$z^\perp$ and divide by the line. The adjoint is $N^*=Nu^{-1}$.
For $a<h$ the old kernel is perpendicular to $z$ and the extra
lift $N^{h-1-a}y$ is perpendicular too if $a<h-1$, since $N^hy=0$.
This proves the assertion and the single or double shortening used
above. For $h=1$ it simply deletes two fixed lines.

For $h>2$ the lines in this stratum are singular, since
$Q(Nx)=B(x,Nx)$ and $z$ is fixed and lies in $\operatorname{im} N^2$.
For $h=2$ in case 2 singularity is the single reduced linear equation
that the bottom coefficients of the $V(2)$ blocks sum to zero.
At a cyclic size the condition $B(y,z)=0$ gives exactly that same
linear equation on the size-$h$ coefficients, by the cyclic
antidiagonal pairing. At a paired size it holds identically.
Case 1 therefore has an open neighborhood of its line with the
required shortening. Case 2 has an open neighborhood in a hyperplane.

To check epsilon, for even $a$ use the vanishing of
$B(N^{a-1}x,x)$ on $\ker N^a$ to detect the alternating mark.
This is the diagonal of a symmetric form there by adjunction, so
is additive. For $a\ge h$ old vanishing persists by restriction.
Any required nonvanishing at the chosen quotient is open when the
partition is fixed. For $a<h-1$ test also the extra lift above.
The relevant total power of $N$ after adjunction is $2h-3-a$.
This is at least $h$ unless $a=h-2$, when the pairing is $B(y,z)$.
It therefore introduces exactly the cyclic mark in case 1.

It remains to check $a=h-1$ for odd $h>1$. With a preceding
$V(h-1)$ its old nonzero pairing survives. For the chosen paired
summand alone, or in the absence of that predecessor, the extra
condition for epsilon zero is

$$
 B(N^{h-2}y,y)=0,\qquad N^{h-1}y=z.
$$

Take a linear section for $y$. On $z=Ae_h+B_0 f_1$ in the indicated
$W(h)$ use $y=Ae_1+B_0 f_h$. The displayed polynomial restricts to
$AB_0$ because $N^{h-2}f_h=f_2+f_1$ for odd $h$ and
$N^{h-2}e_1=e_{h-1}$. This proves the nonzero mark in case 4
and gives a smooth hypersurface at $e_h$ in the odd part of case 3.
For $h=1$ the equation is just the original quadratic form with a
hyperbolic pair, also smooth at the chosen point. These arguments
give the asserted local dimensions $s-1$ or $s-2$ for the reduced
line varieties, including repeated sizes. In each case the quotient
is unmarked over the original field. Combining equal sizes preserves
that origin by the GLO block equivalence above.

We can therefore apply the restriction criterion to the indicated
branch of each $E$. Starting with the single flag on the plane,
induction gives Frobenius scalar $q^{b_{c'}}q^t=q^{b_c}$ on the
$E$-multiplicity line at $u_c$. Transport to $u_{c,a}$ multiplies
by $\eta(a)$ (inversion is immaterial for the binary component group).
This fixes each principal diagonal entry independently of any small
table values.

## Extracting the principal factor

Use the bilinear scalar product on the outer unipotent set with
denominator $|H^F|$. For $K_i$ in the principal series,
[Lusztig V, Proposition 24.20(b)](https://arxiv.org/pdf/math/0403048)
gives the matrix $M$ above divided by $q^{R^2}\prod_l(q^{2l}-1)$.
Indeed $S=T\sigma$ has dimension $\dim T$, the fixed connected
torus in the twisted datum has order $t_w$, and the datum is constant,
clean and strongly cuspidal. The signed permutation characters are
real and the deck basis on the dual constant sheaf is the same.
One can equivalently use Lemma 24.6. The inverted plane contributes
the same orbit size upstairs and in the denominator. The common
scaling of the pairing affects only $Y$.

It matters here that there can be **other** local systems at the same
support. To see why the principal submatrix suffices, temporarily
include every Springer block. The other inducing Levis have a split
torus factor and orthogonal rank $d^2$ with $d\ge3$ odd (II, §§12–13).
The cuspidal IC on this last factor is a cuspidal character sheaf
by [X, 46.12–46.14(d), 46.23](https://arxiv.org/pdf/0807.2618)
and the definition of admissibility in I, §6.7. In characteristic two
the central map to the adjoint form is radicial, so orbit IC complexes
and the equivariant restriction diagrams agree after passage to
reduced varieties. Equivalently use the reduction in X, §45.
By [VI, Corollary 31.15](https://arxiv.org/pdf/math/0406115) and
V, §23.3, the local system is strongly cuspidal. External product with
the constant central torus preserves this condition by the product
description of parabolic restriction. Thus V, Proposition 24.20(a)
gives zero cross pairing with the principal series. This use requires
no choice of a numerical cuspidal scalar. All the pairs are
Frobenius stable by the component description, and the split
relative Weyl groups have trivial Frobenius action (IV, §21.8).

To spell out the elimination argument, use one trace row per pair
as in II, §8.2(b), allowing any nonzero Frobenius scaling on the
other blocks. Write the full trace matrix in the basis
$1_c\eta(a)$ of class functions, using the rational marks on each
support. It is block lower triangular by support dimension. Its
equal-dimension blocks are diagonal since distinct orbits of equal
dimension do not lie in each other's boundary. Its diagonal is
nonzero, with the principal entries computed above. The Gram matrix
of the basis is block diagonal by support, positive definite over
the reals, since the class weights are positive and the binary
character tables are invertible. Absorb all diagonal scalars of the
trace matrix into the basis. The resulting factorization of the
full Gram matrix has unit lower block factor and nonsingular diagonal
blocks. It is unique by successive Schur complements. Since the full
Gram matrix separates principal from nonprincipal, every elimination
step preserves that separation. Restoring $q^{b_c}$ gives precisely
$X$ above on the principal block, with no other columns contributing
to $K_w$. No uniformity of centralizer orders across the marks was
assumed.

This gives rational functions of $q$ regular at every real $q>1$
by positivity of the displayed Weyl pairing. In particular one can
reduce each entry modulo all but finitely many primes at a given
field size. We show polynomiality after the comparison.

## Comparison with the raw torus trace

### Generic comparison for large fields

We need an equality on the **outer** unipotent set. For fixed $n,w$
and sufficiently large $q$ choose a generic torus local system.
Represent $w$ by a signed permutation $x$ commuting with the last
hyperbolic swap $\sigma$ in the split frame. On the first $R$
coordinates use disjoint regular reciprocal Frobenius orbits in the
character groups of orders $q^j-e$, and use trivial character on
the last. Primitive labels have full
signed period for large $q$ by the inequalities
$q^k+1<q^j-1$ for $0<k<j$, and their number tends to infinity.
Thus such a choice exists.
Within a positive cycle no power gives inversion, and a negative
cycle first gives inversion at $j$. The inequivalent periods or
orders separate unlike cycles. Equivalently on the split character
lattice modulo integers take successive $q$-translates of these
fractions in the direction giving $(\operatorname{Ad}(x)F)^*$-invariance.
All entries except the last are nonzero and pairwise distinct up to
sign. The resulting rank-one Kummer system is $\sigma$-invariant, prime to
two, and has trivial stabilizer in $W(D_n)^\sigma$. Indeed fixing
the first $R$ coordinates fixes the last sign by even parity. In
particular the twist $w$ in §1.2(a) of the following paper is unique.

Use [Lusztig, _Generic character sheaves on disconnected groups and
character values_, §§1.1–1.5, 2.1–2.3 and proof of Theorem 1.2,
§3.4](https://arxiv.org/pdf/0704.0999). The group of components is
cyclic. These are precisely the genericity hypotheses there.
Transport the torus by $g^{-1}F(g)=x$ and take the local system on
$T\sigma$ via translation by $\sigma$, normalized at $\sigma$.
Its restriction to the unipotent torus orbit is constant with
identity Frobenius, since only the last coordinate varies. Thus
[III, 15.12(c,d)](https://arxiv.org/pdf/math/0308126) gives $K_w$
on unipotents. The induced IC is geometrically the generic complex
of §1.1. Its Frobenius is the one on the transported torus, up to
the overall scalar allowed in Theorem 1.2. Any shift to perverse
notation is also a common sign.

It is important to use the **representation in the proof** of that
theorem. It is the character-isotypic cohomology of
$\{hU:h^{-1}F(h)\in UxU\}$, concentrated in one degree, with outer
action induced by $hU\mapsto uh\sigma^{-1}U$ for the extension
taking value one at $\sigma$. This gives, up to the cohomological
sign, the torus projection of [Digne–Michel, Definition 2.4](https://arxiv.org/pdf/1502.06751)
(DM). Indeed in split coordinates put $F_x=\operatorname{Ad}(x)F$.
The DM variety $h^{-1}F_x(h)\in U$ maps to this coset variety by
$h\mapsto ghU$. Over a coset one can correct a representative on
the right by $U$ to remove the right $U$-factor in $UxU$, since
$F:U\to U$ is bijective on geometric points. The remaining choices
are translates of $F^{-1}(U\cap x^{-1}Ux)$, affine spaces up to
inseparability. More precisely the map is a torsor for that subgroup
acting on the right. Local sections exist after trivializing the
$U$-bundle and pulling back the right factor through Frobenius.
The map is equivariant for the simultaneous actions, transporting
the left action by $g$. Only top compact cohomology of these fibers
contributes, with canonical orientation and even shift.
Averaging the torus action as in DM is the character projector of
§2.3. Either reciprocal character convention gives the same value at
$u$ by DM, Proposition 2.5(i).

It follows that $K_w$ is proportional to $Q_w$ on outer unipotents.
Evaluate on $V(2n)$. The constant deck summand gives $K_w=1$ and
the [cyclic block lemma](outer-orthogonal-traces.md#twisted-tori-and-two-exact-green-values)
gives $Q_w=1$. This fixes the whole proportionality, including signs.

### Descent to all even fields

We detail why the [prime-extension argument](outer-orthogonal-traces.md#passing-to-every-even-field)
applies without a restriction on Jordan shape. Fix $q,u$ and take
arbitrarily large primes $l\equiv1$ modulo a common multiple of two,
the Weyl periods and the base torus and finite group orders occurring
in the calculation. Put $q'=q^l$. These extensions preserve the
rational marks because the component groups have exponent two.
The formula for $K_w$ gives $K_w(q',u)\equiv K_w(q,u)\pmod l$,
omitting finitely many denominators.

First prove the congruence
$Q_w(q',u)\equiv Q_w(q,u)$ at primes over $l$. For a positive cycle use [rational parabolic descent](outer-orthogonal-traces.md#descent-by-a-positive-cycle)
and induction on rank for the congruence of raw traces. The invariant
singular subspaces over the extension occur in Frobenius orbits of
length one or $l$. On a fixed subspace the GL Green value satisfies
the connected congruence and the quotient is split outer of smaller
rank. Terms in the other orbits are equal by equivariance and cancel
modulo $l$. The plane starts the induction. Choose the common multiple to
include all the finitely many smaller-rank requirements as well.

For a purely negative type take one primitive character of order
$q^j+1$ for each distinct length $j$ of multiplicity $m_j$.
Its reciprocal orbit has length $2j$ even at $q=2$. Take all
unipotent rows, with the indicated fixed determinant twists, of
$\mathrm U_{m_j}(q^j)$, with a trivial residual plane of the
complementary sign. The [free-factor reduction](outer-orthogonal-traces.md#adding-free-dual-primaries)
makes each induction an extension up to sign. Its value at a symmetry
is nonzero, by the folded degree formula. For each row $f$ take the
positive extension and lift its parameters by norm. Write $\chi$
for its connected restriction. Then for every fixed $h\in H^F$ the
connected uniform expansion gives $\chi'(h)\equiv\chi(h)$ modulo
primes above $l$, by [Geck, §§1, 5](https://arxiv.org/pdf/1904.04586)
on the connected semisimple centralizers. The torus phases on base
points are unchanged by the choice of $l$. The norm lifts retain all
periods, and the connected rows upstairs are $F$-invariant.
For the actual outer values use Schur averaging

$$
 f'(u) f'(\sigma)=\frac{\chi'(1)}{|H^{F^l}|}
       \sum_{h\in H^{F^l}}\chi'(uh\sigma h^{-1}).
$$

Again only the fixed terms survive. The symmetry value has the same
congruence by the folded degree formula, and can be cancelled outside
finitely many primes. This proves the congruence for $f$ for **any**
outer unipotent $u$. On these elements the row vector is a fixed
invertible type-A torus transform of the vector of raw $Q$'s,
one slot per tuple of partitions of the $m_j$. A part $k$ gives
$(jk,(-1)^k)$. The matrix is a tensor product of symmetric-group
character tables with nonzero column divisors and row signs, as in
the linked argument. The tuple of identity partitions gives the
required purely negative type. Inverting proves the congruence for
it too. This does not require distinct primitive characters for
repeated slots.

For large $l$ we have proved equality at $q'$. Congruence at
infinitely many primes forces equality at $q$. This proves the
stated formula for all powers of two.

### Polynomiality of the trace coefficients

Invert the two character transforms of the formula. Explicitly for
$j=(c,\eta)$ one obtains

$$
 X_{ij}=\frac{1}{|A_c||W|}
    \sum_{a\in A_c}\sum_{w\in W}\eta(a)\chi_i(w)Q_w(u_{c,a}).
$$

Each $Q_w$ is a virtual character value by the simultaneous
cohomology action with trivial torus input. Hence $|A_c||W|X_{ij}$
is a rational algebraic integer at each even field size. A rational
function over $\mathbf Q$ with this property is a polynomial. Divide
out its polynomial part and clear the constant coefficient
denominators. The proper fraction is then integer-valued at all
these arguments but tends to zero, so it vanishes identically.
The degree in column $j$ is at most $b_c$ since on the unmarked
flag fiber the component Fourier projections are traces on direct
summands of its cohomology. Take powers of the Frobenius at two
and apply the compact-support weight bound in degree $k\le 2b_c$
(as in II, §9.6, citing BBD 5.1.14(i)). The finite sum of traces
is $O(q^{b_c})$.

The other factor $Y$ is polynomial as well. Indeed $X^{-1}$ is
Laurent polynomial since its determinant is inverted by a monomial.
The pairing $M$ is polynomial, so $Y$ is Laurent polynomial.
For the pairing this follows directly by factoring $t_w$ into
cyclotomic factors. A primitive $a$-th root requires a cycle length
divisible by $a/\gcd(2,a)$ and so occurs at most as often as in
$\prod_{j=1}^R(q^{2j}-1)$.

To exclude a pole of $Y$ at zero, on the diagonal support $c$ its
entries are the sums

$$
 q^{R^2}\prod_{j=1}^R(q^{2j}-1)
     \sum_{a\in A_c}\frac{\eta(a)\eta'(a)}{|C_H(u_{c,a})^F|}.
$$

For any outer unipotent $v$, a Sylow two-subgroup of $C_H(v)^F$
together with $v$ is a two-group. It fixes a rational Borel of $H$
since the number of such Borels is odd by the Bruhat decomposition.
Conjugate to the standard Borel. The Sylow subgroup lies in its
unipotent radical $U$ since the torus has odd order. Modulo $U$
the element $v$ acts by a diagonal element times the graph swap.
On the successive height quotients of $U$ it therefore permutes
positive root lines by the swap, up to nonzero scalar multipliers.
There are at most $q$ fixed vectors per orbit in these quotients,
and precisely $n-1$ pairs among the $n(n-1)$ positive roots
are interchanged. This gives $|C_U(v)^F|\le q^{R^2}$. Thus each
summand in the formula for $Y$ is
integral at two for every $q=2^f$. A nonzero negative lowest power
of $q$ would have strictly smallest two-adic valuation tending to
minus infinity as $f$ grows. This proves polynomiality.

Finally, $Y$ is positive definite for real $q>1$. Each diagonal
entry satisfies $q^{2b_i}Y_{ii}\le M_{ii}$, with $b_i$ the dimension
for $i$, by separating the equal-dimension block in the product.
Cauchy–Schwarz bounds the other entries. Hence degree $2R^2$,
the degree bound for $M$, suffices for $Y$. It also suffices for
$X$ since $b_c\le\dim(H/B)=n(n-1)\le 2R^2$. This justifies the
degree bound in the exact interpolation kernel.

## Checks and scope

For split rank five take $V(4)\perp W(1)^3$ and the twist marking
the cyclic summand and one fixed plane. For the **negative** four-cycle
the constant and nonconstant component coefficients are respectively
$(1-q^2)(1-q^4)$ and $-q^3(1-q^2)(1-q^4)$. The ordered raw values at
two are $-315,405$. The [positive four-cycle](outer-orthogonal-traces.md#full-positive-cycles-with-a-four-chain)
has the same **raw** pair by an independent flag count. The
regular negative-cycle induction with trivial complementary plane
is already positive at a symmetry, since $(-1)^{4-0}=1$. For the
positive cycle the corresponding sign is $(-1)^{4-1}=-1$, giving
the ordinary values $315,-405$ with the positive extension choice.
These sign comparisons use the [symmetry formula](outer-orthogonal-traces.md#twisted-tori-and-two-exact-green-values)
and require a regular torus character for the ordinary row.

Run the exact reproducer with the local Vitest runner on
`test/outer-orthogonal/outer-principal-comparison.test.ts`.
It combines the public labels and the internal factorization for
research checks. The public method `EvenOrthogonalOuterSpringerData.greenValue` now
implements the principal formula. The ordinary evaluator uses these
entries with its independently certified character-side coefficients.

In rank nine at $(10,6,2)$ the defect-three local system has pattern
$(1,-1,1,-1)$ in the [ordered marks](outer-orthogonal-traces.md#rational-marks-and-their-proof).
Every principal torus row has zero Fourier coefficient there. The
proof uses orthogonality to this line and is unchanged by rescaling
its generator. A separate [rational flag calculation](outer-cuspidal-frobenius.md)
fixes the source at $q^8(1,-1,1,-1)$ in the unit-norm Fourier
convention and determines its projection on the flag module.
The ordinary extension coefficients require a separate signed comparison.
The [mixed trace guide](outer-orthogonal-traces.md#signed-outer-tori-on-mixed-classes)
describes Witt transport and evaluation of a single raw torus trace.
