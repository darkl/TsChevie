# Odd-height exchange for outer orthogonal similitudes

For an ordered extension of a graph-invariant unipotent GSO row,
on the outer component with nonsquare multiplier, the contribution
of the exchanged block at height h is

$$
 \boxed{\displaystyle
 \mathcal X_h(x,u_0;q)=
 \epsilon_0^{(h-1)/2}\,\mathcal Q_h(x,u_0;q^2).}
 \tag{1}
$$

Here $\epsilon_0$ is the Witt sign of the **whole exchanged summand over
the base field**. The return has its original native odd SO mark $u_0$.
The geometric signed exchange acts by $+1$ at every positive odd height h.
There is no new change of local-system basis. Equation (1) is per marked
torus point, in the normalization of the
[ordered O formula](outer-orthogonal-traces.md#the-ordered-formula).

This guide proves the comparison, including the extension sign. The
[implementation notes](#implementation-and-exact-checks) separate this
result from the [currently exposed rows](orthogonal-similitudes.md#choosing-a-nonsquare-outer-go-row).

## Ordered character formula

Let $q$ be any odd prime power, $n\ge2$ and $V$ a quadratic space of
dimension $2n$ and Witt sign $\epsilon$. Write $G=\mathrm{GO}(V)$,
$H=\mathrm{GSO}(V)$ for the rational groups and $\nu=\det/\mu^n$ for
the component character. Use a nondegenerate unipotent D symbol A of
the given form, in the [marked order](orthogonal-character-values.md#choosing-an-individual-even-so-constituent).
Take its unipotent H lift. Order its two extensions to G by requiring
the positive one on O to be the existing `extension: 1`. There is no
negative dual space, free dual factor or spinor twist.

For $g=su$ with $\nu(g)=-1$ and $\mu(g)$ nonsquare use the
[marked primaries of g](orthogonal-similitudes.md#nonsquare-class-marks).
At $c^2=\mu(g)$ with $c^q=-c$, one return space has dimension $2r+1$
over $K=\mathbb F_{q^2}$. Each remaining primary i has length $d_i$,
sign $\tau_i$, multiplicity $m_i$ and partition $\alpha_i$. Thus

$$
 n=2r+1+\sum_i d_i m_i,\qquad
 \epsilon_0=\epsilon\prod_i\tau_i^{m_i}.
$$

Write $\kappa_q,\kappa_K$ for the quadratic characters of the two
fields. Equivalently $\epsilon_0=-\kappa_q(-1)\kappa_K(\det B_0)$
for the return bilinear form $B_0$. Indeed the trace pairing has
nonsquare determinant and the return dimension is odd. The first
description requires no extra input.

Use the [ordered Fourier transform](orthogonal-character-values.md#from-an-ordered-symbol-to-a-weighted-average)
of A. Keep columns C of positive odd height $h=\operatorname{def}(C)/2$
with $h^2\le 2r+1$. Let $\rho_C$ be the irreducible representation
of the signed permutation group labelled by the bipartition obtained
by subtracting staircases, longer row first.
Set $t_h=(h^2-1)/2$. Sum over signed partitions x of $r-t_h$ and
ordinary partitions $y_i$ of $m_i$. Form a signed partition w of $n-h^2$
by adjoining

- for each part of x, twice its length with its sign unchanged,
- for each part j of $y_i$, length $d_i j$ with sign $\tau_i^j$.

Write $z(y)=\prod_j j^{m_j(y)}m_j(y)!$ and
$z_B(x)=2^{\ell(x)}z(x_+)z(x_-)$. Let $Q_{i,y_i}$ be the ordinary GL
or unitary Green value over $q^{d_i}$ on $\alpha_i$. Use the
[shifted odd SO Green function](orthogonal-character-values.md#signs-and-local-system-coordinates)
$\mathcal Q_h$ of defect h, including its cuspidal power. At $h=1$
it is the ordinary Green function, with value one on a line.

Then the positive untwisted value is

$$
 \boxed{\displaystyle
 \sum_C 2F(A,C)\,\epsilon_0^{(h-1)/2}
 \sum_{x,(y_i)}
 \frac{\operatorname{tr}\rho_C(w)}{z_B(x)}
 \mathcal Q_h(x,u_0;q^2)
 \prod_i\frac{Q_{i,y_i}}{z(y_i)}.}
 \tag{2}
$$

All sums use exact polynomials and rational weights.
The second extension multiplies the value by $\nu(g)$. A multiplier
twist multiplies it by $\omega(\mu(g))$. The untwisted action is scalar-trivial,
so the [PGO condition](orthogonal-similitudes.md#the-two-scalar-quotients)
is $2k_\omega=0\bmod(q-1)$. On a square multiplier one simply uses the
ordered O extension on $g/c$, with c now rational. Changing either
square root preserves the value.

The proof [identifies the finite character space](#identifying-the-ordered-extension-space)
containing a [geometric cuspidal trace](#the-geometric-seed-and-its-sign-ambiguity).
The trace on O fixes its normalization on G.
[Local induction](#propagation-to-every-relative-torus) gives (2)
up to one geometric sign per height. A
[calculation on a special row](#determining-the-exchange-at-all-odd-heights)
determines every sign.

## Identifying the ordered extension space

Unipotent characters of H are trivial on scalars and identified with
the unipotents of the rational adjoint group. The scalar quotient is
surjective by Lang's theorem, and the flag varieties and torus inductions
at trivial parameter agree. Restriction from H to SO gives the
corresponding irreducible unipotents by the regular embedding theorem
(see the [proof of Geck, Lemma 4.4](https://arxiv.org/pdf/2105.00722#page=16)).
These restrictions are distinct. Indeed the unipotent bases have the
same size by the common symbol parametrization, and every SO unipotent
occurs. Restriction is graph equivariant, so every nondegenerate label
is stable. It has two extensions through the index-two quotient, which
restrict to the two extensions on O. A reflection acts by an intertwiner
of square one. The ordered O condition fixes which one to take.

Write U for the span on $G-H$ of the positive extensions of these
unipotents. Restriction to **any one** coset $x\,\mathrm{SO}(V)$ in
$G-H$ is injective on U. In unitary realizations the functions
$y\mapsto\operatorname{Tr}(T_A V_A(y))$, $T_A=\widetilde V_A(x)$,
where $V_A$ and $\widetilde V_A$ afford the row and its extension,
are orthonormal on SO by matrix coefficient orthogonality. This works
separately at a square and a nonsquare multiplier. It will both locate
the geometric support and transport a known O expansion.

For a family with $2m>0$ singles the matrix $2F(A,C)$ in (2), before
the dimension cutoff, is square orthogonal. To spell out the
convention of [Waldspurger, §§2.1–2.2 and Theorem 5.1](https://www.numdam.org/item/MSMF_2004_2_96__1_0/),
start with every second single in the upper row, counting from the
second smallest. For sets I and J of singles moved between rows
to give A and C respectively, the entry is
$2^{1-m}(-1)^{|I||J|+|I\cap J|}$. The toggles of A relative
to the special symbol have prescribed parity, those of C odd parity.
In both cases take one representative modulo complementation. There are
$2^{2m-2}$ choices on each side. In the scalar product of two rows
the weight product is a constant times the subset character of the
symmetric difference of their toggles.
That difference is even. The sum over the odd subsets modulo complement
vanishes unless the two rows agree modulo complement. Thus each O almost
column has a unique lift in U by the inverse transform, including the
column of height h in rank $h^2$ with no torus slots.

### A convolution argument

Work geometrically on $\mathbf{PGO}$ with connected adjoint group
$\mathbf J=\mathbf{PSO}$ and outer component D. In this paragraph the
rank is an odd square $h^2\ge9$. We use Lusztig's _Character sheaves on
disconnected groups_, cited by part and section.

**Claim.** The trace f of an F-stable unipotent character sheaf on D
pulls back into U, for either rational form.

Take its compactly supported convolution with itself. By
[VII, 32.5 and Corollary 32.21(b)](https://arxiv.org/pdf/math/0412168#page=17)
with the full set of simple roots and trivial torus local system, the
perverse constituents on $\mathbf J$ are unipotent character sheaves.
Here the parabolic is the whole connected group, so the convolution
map is multiplication. The trace formula gives ordinary group convolution
$f*f$ on $\mathbf J^F$. It is a linear combination of the traces of
F-stable constituents. Indeed take perverse cohomology and the canonical
socle filtration in each degree. Frobenius orbits of length greater than
one on the simple types give zero trace, and a fixed type contributes its
trace times a multiplicity-space scalar. By the **connected** comparison
of Shoji ([Geck, Theorem 2.7 and the nonsplit comment following it](https://arxiv.org/pdf/1711.05778v2#page=5)),
$f*f$ lies in the span of unipotent characters. The group is adjoint
simple of type D and the characteristic is odd.

For clarity, extend f by zero on $\mathbf J^F$. A function on the outer
coset invariant under $\mathbf J^F$ is invariant under the whole finite
group. Indeed for an outer point x every outer conjugator is of
the form $y x$ with $y\in\mathbf J^F$, giving the same conjugate of x
as y. The space of these functions has one coset trace $e_\chi$ for each
graph-stable irreducible $\chi$ of $\mathbf J^F$ as a basis by Clifford theory.
For unnormalized convolution, Schur orthogonality gives on $\mathbf J^F$

$$
 e_\chi*e_\psi
   =\mathbf1_{\chi=\psi}\frac{|\mathbf J^F|}{\chi(1)}\,\chi.
$$

Indeed the zero extension is half the difference of the two extension
characters. Thus a nonzero coefficient of f has nonzero square on its
own connected row. The connected comparison excludes every other series.
This proves the claim without an almost-character comparison theorem
on the disconnected group.

## The geometric seed and its sign ambiguity

For $h\ge3$ odd, [X, 46.12–46.14(c), 46.24(a) and Theorem 46.25](https://arxiv.org/pdf/0807.2618#page=65)
give a clean cuspidal unipotent character sheaf on D in rank $h^2$.
We use the particular sheaf of 46.24 with singles $0,\ldots,2h-1$ and
functional counting the even entries modulo two. The count in 46.23
is specific to characteristic two and is unnecessary here. The projective
group has trivial center, adjoint identity component and two components
acting by the indicated D diagram symmetry, as required in 46.12.

Here are details concerning this choice. For split Frobenius the position
complexes are defined over the field and the formal $R_E$ of X, 44.6 are
fixed. Their coefficients distinguish the sheaves by X, 44.18 and
46.14(c). Within the indicated cell, differences of half-sets give every
two-element change and hence span the even subsets. Thus the chosen
sheaf is F-stable. Conjugation by an outer element z preserves every
$\mathbf J$-equivariant sheaf on D up to isomorphism. Pull back the
equivariance along $x\mapsto(zx^{-1},x)$. This also gives stability for
the graph Frobenius.

One can check the anisotropy criterion in X, 44.14(a) and 46.24 directly.
A nonanisotropic twisted Weyl element has a positive signed cycle, since
a proper stable parabolic fixes a nonzero vector in the folded chamber.
In the sum of 46.24(b) remove such a cycle of length j by a beta-set
hook move. The two rows partition the consecutive singles. Swap the start
and end of the move between the rows and remove the hook in the other
row. The remaining pair is identical. The two leg lengths sum to $j-1$,
and the parity weight of 46.24 changes by $(-1)^j$. The contributions
therefore cancel. This is the vanishing required outside the anisotropic
classes. This check avoids the reversed eigenvalue condition printed
at the end of 46.24. A positive signed cycle has eigenvalue one.

By [VI, Lemma 30.2 and Corollary 31.15](https://arxiv.org/pdf/math/0406115#page=25)
and [I, 2.1 and 3.3(a)](https://arxiv.org/pdf/math/0305206#page=17)
we have a strongly cuspidal complex on an isolated stratum, a single
geometric orbit since the connected group is adjoint. Its trace is
zero off that orbit by cleanness and is nonzero somewhere on it.
Indeed an F-stable orbit has a rational point by Lang's theorem.
All component twists a occur, and the traces of $T\rho(a)$ cannot
all vanish for an invertible Frobenius operator T in an irreducible
stabilizer representation $\rho$, since the matrices $\rho(a)$ span
the full matrix algebra.

Lift the semisimple part to an improper isometry over the closure.
Only the eigenvalues $1,-1$ occur. Another reciprocal pair would give
a central torus in the connected semisimple centralizer, fixed by the
commuting unipotent, contradicting isolation. Both spaces are odd.
By the convolution claim and injectivity on a nonsquare coset, this
orbit contains an element represented by a nonsquare similitude.
Frobenius there exchanges the two spaces. Their dimensions must
therefore both equal $h^2$.

The connected centralizer is the product of the two odd SO groups.
[V, 23.4(b)](https://arxiv.org/pdf/math/0403048#page=5) gives strong
cuspidality on the unipotent section of this product. Each irreducible
summand there must use the unique cuspidal pair on each factor
([Shoji, 3.1(b), 3.5–3.8](https://arxiv.org/pdf/math/0611415v1#page=16)).
In the [existing normalization](orthogonal-character-values.md#signs-and-local-system-coordinates)
the partition is $\pi_h=(2h-1,2h-3,\ldots,1)$. On primitive multiplicity
lines of sizes $2j+1$ the character is the product of the signs for odd j.
The signs have product one, so the complementary mask is equivalent.
Put $a_h=(h-1)/2$ and $E_h=(h^3-h)/3$. A shifted seed over a field
of size Q has value $Q^{E_h/2}$ at the split origin.

### The proper signed exchange

Use two identical split odd models with the same unmarked chains. Take
$s_0=\operatorname{diag}(I,-I)$ and identical unipotents on the two
spaces. The projective centralizer of $s_0$ inside $\mathbf J$ is the
product above extended by the class of

$$
 J=\begin{pmatrix}0&I\\-I&0\end{pmatrix}.
$$

Indeed a proper lift conjugates $s_0$ to itself or its negative.
In the first case simultaneous determinant reversal is absorbed by
the scalar $-I$. In the second, multiplication by J reduces to the
first. The plain swap has determinant $-1$. The signed exchange J
is proper and $J^2=-I$, hence its projective class has square one.
It exchanges the identical chains. At the full point the component
group is consequently the two primitive sign groups of product one,
extended by this swap. The product mask is invariant and extends by
either sign. Every irreducible over it is one-dimensional, since the
remaining quotient is cyclic of order two. Write $\sigma_h=\pm1$ for
the action of J.

Normalize the sheaf trace on isometries to the height-h column of
the O formula. At these two mirrors of signed discriminants
$\alpha,\beta$ its unmarked value is

$$
 (\kappa_q(-1)\alpha\beta)^{a_h}q^{E_h}
   =\epsilon^{a_h}q^{E_h}.
$$

This normalization is possible on the entire isometry branch.
The two choices of the individual discriminants for fixed product
are interchanged by scaling both odd forms by a nonsquare. This is
conjugacy by a similitude, which can be made proper by the central
minus identity on one mirror. Scaling keeps the native marks.
All rational twists multiply the two values by the same product mask,
and both functions vanish off the indicated support. Injectivity on
O identifies this normalized trace with the lift of that individual
almost column.

For the initial equal models the ambient sign is $\kappa_q(-1)$.
For the opposite form replace Frobenius F by $RF$ on vectors, where
$R=\operatorname{diag}(I,-I)$. This scales the second rational odd
form by a nonsquare, leaving its normalized unipotent mark unchanged.
In either model twist Frobenius by J. Lang's theorem on SO realizes
the twist in the same rational ambient form. The isometric lift $s_0$
is now carried to $-s_0$, so $cs_0$ is rational and has nonsquare
multiplier. The stalk trace relative to the isometric origin is
multiplied by exactly $\sigma_h$ in both models. Indeed $RJR^{-1}=-J$
has the same projective class, and we compare the same equivariant
stalk with its own Frobenius structure in each model.

On vectors the two-step return has extra operator $J^2=-I$ or
$(JR)^2=I$. In the former case use a scalar z with $z^{q^2}=-z$
to identify the return with the original K-space. This changes
the form by $z^2$, a nonsquare in K, uniformly on all chains. In
the latter case there is no scaling. Both are the native unmarked
return after scaling the odd form. Additional twists on the two
copies enter the two-step return by their product with Frobenius
transport. The sign groups are constant at the split chains and
the two masks agree, so their product is exactly the mask on that
return. Every mark occurs by twisting just one member. This also
proves invariance under exchanging c and $-c$.

Thus the seed value on the nonsquare branch is
$\sigma_h\epsilon^{a_h}$ times the single shifted K-value,
since $(q^2)^{E_h/2}=q^{E_h}$. For $h=1$ take the constant
extension on the residual plane. Its outer O column is one, the
odd return is a line and $\sigma_1=1$.

## Propagation to every relative torus

Use [Digne–Michel, Definition 2.4 and Proposition 2.5(ii)](https://arxiv.org/pdf/1502.06751#page=3)
for component induction with signed torus slots w and residual
space of dimension $2h^2$. The orthogonal torus blocks of signs
$\tau$ have Witt signs $\tau$. Thus the residual form has sign
$\epsilon_L=\epsilon\prod_{j\in w}\operatorname{sign}(j)$.
An improper reflection in the residual space normalizes the
geometric parabolic and Levi and can be chosen rational. In the
connected Levi, projection to the residual GSO has connected torus
kernel, the isometric torus slots. Use the seed pulled back by
this projection, trivial on the slots.

**Why the induction stays in U.** Each extension character used in
the seed gives a trace in the simultaneous left and right action
on the connected Deligne–Lusztig cohomology, tensoring over the
connected rational Levi with the seed module. Its alternating
trace is Definition 2.4. Every individual degree on restriction to H
has only unipotent constituents. To see this, the connected Levi
module is unipotent by the trivial torus kernel and the identical
residual flag varieties. Realize it in some degree of a
trivial-parameter torus induction there. For a geometric parabolic
radical N and Borel radical M inside its Levi, multiplication identifies

$$
 Y_N\times_{\mathbf L^{\circ F}}Y_M\simeq Y_{NM},
 \qquad Y_N=\{x:x^{-1}F(x)\in N\}.
$$

Indeed for a product point z solve $y^{-1}F(y)$ equal to the Levi
projection of $z^{-1}F(z)$ by Lang's torsor, and take $x=zy^{-1}$.
This gives the asserted quotient with the left and right actions.
Künneth and characteristic-zero exactness give a direct summand in
an individual degree of the torus cohomology. Apply geometric
disjointness ([Rouquier, _Six lectures on Deligne–Lusztig theory_,
Theorem 5.6](https://people.mpim-bonn.mpg.de/geordie/Rouquier.pdf#page=15)).
Graph-interchanged pairs have zero outer trace. This proves membership
in U even in the presence of cancellations in the alternating sum.

On O the induction agrees with the isometric calculation. In
$Y_N$ for the connected group the multiplier of x is rational. For an
outer isometry acting on the left, only multiplier-one terms on the
right preserve those fibres. They are precisely the isometric Levi
terms. All $q-1$ fibres give the same sum by right translation using
rational connected Levi lifts of the multipliers and invariance of
the seed. Their number cancels the extra factor in the denominator.
The fibre at one is the SO variety. The calculation below identifies
the restriction on O for each w with the corresponding induction in
the [ordered formula](outer-orthogonal-traces.md#the-ordered-formula).
After averaging with $\operatorname{tr}\rho_C(w)/z_B(w)$ this is
the O column with defects $(h,h)$. Injectivity identifies each
induction in U, and hence also the averaged column.

### Localization and transport

In Proposition 2.5(ii) work in GO itself. At the outer semisimple
point the full centralizer **inside GSO** is connected. Over the
closure it is scalars times the two odd SO factors and the GL
factors, with trivial intersection of the scalars with this product.
Indeed simultaneous determinant reversal on the odd factors is
absorbed by $-I$. The same argument applies inside the connected
Levi. For each marked torus point matching s there is one rational
Levi class of the remaining semisimple part. The remaining forms are
fixed by orthogonal subtraction, and the two odd spaces allow determinant
correction geometrically. Connectedness gives rational conjugacy by
Lang's theorem. Conversely a matching assignment embeds by the same
form classification. Thus the transporter count is the product of the
rational connected group orders of the centralizer and Levi divided
by the order of their intersection. It cancels the weight in 2.5(ii).
There is one term per marked point. Only a residual
semisimple part supported on the two mirrors can contribute, by the
seed support (also on a plane at $h=1$).

The unipotent part lies in the connected centralizer. Translation by s
leaves ordinary connected induction there. The common scalar factor
cancels. In this connected calculation one can choose the parabolics
for the local Levis freely, by the [Bonnafé–Michel Mackey formula,
main theorem (3)](https://arxiv.org/pdf/1003.4922#page=1) since q
is odd. Indeed induction on dimension in that formula gives the
same inner product for any two choices at a fixed proper Levi,
as all inductions in the Mackey sum are inside the smaller Levis.
The squared norm of the difference is zero.

On the exchanged product the result is ordinary induction over K,
as in the [proper calculation](orthogonal-similitudes.md#return-green-function-and-its-sign).
For example with $F(x,y)=(F_2(y),F_1(x))$ choose the first radical
$N_1=F_2(N_2)$. Then $y=F_1(x)v$ with $v\in N_2$ and
$x^{-1}F_2F_1(x)\in N_1$. The affine fibre contributes in even
top compactly supported degree with trivial group action. The
other factors have the usual GL/U return fields and Green functions.

Let v be the product of the signs of torus cycles assigned to the
exchanged block. Write $v_i$ for the product on primary i, so
$v_i=\tau_i^{m_i}$. The residual seed sign is
$\epsilon_L=\epsilon_0 v$. To compare the native seed on the
residual odd K-space with the relative lift on the whole odd K-space,
use the [longest-chain lift](orthogonal-character-values.md#signs-and-local-system-coordinates).
After scaling the whole odd space to its split model, this lift
changes just the longest primitive sign by v. The native model on
the residual odd form scales **every** primitive sign by v instead.
The mask selects $a_h$ chains with odd j, omitting the longest
$j=h-1$. Hence the ratio is $v^{a_h}$. This comparison is on the
cuspidal local system, so by linearity of induction the same ratio
holds on the entire shifted Green row, including every rational
mark. The net coefficient is

$$
 \sigma_h\epsilon_L^{a_h}v^{a_h}
   =\sigma_h\epsilon_0^{a_h}.
$$

On O perform this comparison on two separately rational mirrors.
Here $\alpha,\beta$ are their signed discriminants as in the
[odd-field convention](outer-orthogonal-traces.md#odd-characteristic).
Their sign products $v_+,v_-$ give $(v_+v_-)^{a_h}$ and the
residual sign is $\kappa_q(-1)\alpha\beta v_+v_-$. Thus one recovers
$(\kappa_q(-1)\alpha\beta)^{a_h}$, precisely the ordered O factor.
This verifies the induction normalization independently of the choice
of relative torus.

At the exchanged block the possible starts are $c,-c$, each fixed by
reciprocity $x\mapsto\mu/x$. A cycle has even length, with half that
length and unchanged sign over K. A primary i receiving a cycle of
relative length j has $2d_i$ distinct starts and requires ambient sign
$\tau_i^j$. The [usual point allocation](outer-orthogonal-traces.md#adding-free-dual-primaries)
keeps one occurrence per distinct point, including when multiplicities
are greater than one. In the average, distributing identical cycles
gives multinomial coefficients cancelling the corresponding factorials
in $z_B(w)$. A return cycle of length $2j$ leaves $2/(4j)=1/(2j)$,
a primary cycle of length $d_i j$ leaves $2d_i/(2d_i j)=1/j$.
Restoring the factorials within each factor gives exactly the
denominators in (2). We have now proved (1) and (2) with the possible
additional sign $\sigma_h$ on height h.

## Determining the exchange at all odd heights

Use the split special symbol of rank $h^2$ with upper row
$1,3,\ldots,2h-1$ and lower row $0,2,\ldots,2h-2$. Evaluate its
positive extension at a nonsquare outer class with no other primary
and unmarked return $\pi_h$. Such a class exists over every odd
field by taking the K-form of the required discriminant and descending
by the trace pairing. Here $\epsilon_0=1$. All retained Fourier
weights are $2^{1-h}$.

We prove that the numerator at height d, for $1\le d\le h$ odd,
before its exchange sign, is

$$
 \boxed{\displaystyle
 L_{h,d}=\binom h{(h-d)/2}q^{E_h-t_h+t_d}.}
 \tag{3}
$$

For $d=h$ this is the shifted seed itself. Assuming (3), the
character value is the rational number

$$
 2^{1-h}\sum_{d=1,3,\ldots,h}\sigma_d L_{h,d}.
$$

It is an algebraic integer, hence an integer. All exponents in
(3) are even, so their powers of odd q are one modulo four. Start
with $\sigma_1=1$. If all previous signs are positive, the sum with
the positive top sign is congruent to
$\sum_{b=0}^{(h-1)/2}\binom hb=2^{h-1}$ modulo four.
Changing just the top sign subtracts two modulo four. For $h\ge3$
the denominator is divisible by four, forcing $\sigma_h=1$.
This works field by field. The preceding geometric comparison
transports the same sign to the other Witt form.

### A rectangular character calculation

We give the details of (3). Put $a=(h+d)/2$, $b=(h-d)/2$,
$k=2ab=(h^2-d^2)/2$ and let $R=(b^a)$ be the rectangle with a rows
of length b. Assume $b>0$. Use the Frobenius characteristic, Schur
functions $s_\lambda$ and the Hall inner product as in Macdonald,
[_Symmetric Functions and Hall Polynomials_, second edition](https://doi.org/10.1093/oso/9780198534891.001.0001),
Chapter I, §§3, 5 and 7. Write $\lambda^c$ for the rotated complement
in R and $\lambda'$ for transposition.

The height-d columns have upper and lower beta sets partitioning
$\{0,\ldots,2h-1\}$ into sizes $2a,2b$. For a signed partition x
of k let $D x$ double each cycle length without changing signs.
Set $S_d(D x)=\sum_C\operatorname{tr}\rho_C(D x)$ over these columns.
We claim

$$
 S_d(D x)=
 \begin{cases}
 0 & x_+\ne\varnothing,\\
 2^{\ell(y)}\,\langle s_R^2,p_y\rangle
      & x=(\varnothing,y).
 \end{cases}
 \tag{4}
$$

If a positive cycle has length $2j$ after doubling, remove it first.
The paired beta-set moves of the anisotropy calculation above now
have equal weights. Their leg lengths sum to $2j-1$, giving cancellation.

Suppose all cycles are negative. For even hook removals to reach
the empty partitions each row must have equally many beads of each
parity. Separate the two runners, sending position $2i+e$ to i on
runner e. The upper partitions on the runners are independent
$\lambda_0,\lambda_1\subseteq R$. The lower bead sets are the
complements, so the lower partitions are $(\lambda_0^c)'$ and
$(\lambda_1^c)'$.

We spell out the signs in this two-runner computation. A move by
$2j$ gives a hook of length j on its runner. The additional leg
parity counts crossed beads on the other runner of the same row.
Over a full removal this is the parity change in sorting the row
by runner, relative to its empty partition. The product of the
two row signs equals $(-1)^{|\lambda_0|+|\lambda_1|}$. Indeed it
is positive at the two empty upper runners, where both original
rows have consecutive beads starting at an even position. Adding
one upper runner box interchanges upper and lower beads two
positions apart. The intervening position belongs to exactly one
row, changing exactly one sorting parity.

The total runner size k is even. Thus the product sign also equals
$(-1)$ to the total size of the lower runners. Each cycle assigned
to a lower runner gives one further minus sign by the signed character
rule. Together these are the ordinary permutation sign on each
lower runner, transposing its partition. Distributing the cycles
among the four runners is ordinary symmetric group induction, since
each hook move stays on its runner. Consequently the characteristic
for this sum on y is

$$
 \left(\sum_{\lambda\subseteq R}s_\lambda s_{\lambda^c}\right)^2
   =s_R[X+X]^2.
$$

Here $X+X$ repeats the alphabet. The equality is Schur addition with
$s_{R/\lambda}=s_{\lambda^c}$ by rectangular complementation
(equivalently, duality into the determinant power for $\mathrm{GL}_a$).
Every power sum is doubled, proving (4).

### Why only diagonal Springer terms survive

Insert (4) in the average
$\sum_x S_d(Dx)\mathcal Q_d(x,u_0;q^2)/z_B(x)$ of (2). On the
negative cycles y the signed Weyl character of a bipartition
$(\lambda,\mu)$ is $(-1)^{|\mu|}$ times the ordinary character
of characteristic $s_\lambda s_{\mu'}$. Therefore the multiplier
of its shifted Springer IC row is

$$
 (-1)^{|\mu|}m_{\lambda,\mu},\qquad
 m_{\lambda,\mu}=\langle s_\lambda s_{\mu'},s_R^2\rangle
  =\sum_{\alpha,\beta\subseteq R}
    c_{\alpha\beta}^{\lambda}
    c_{(\alpha^c)'(\beta^c)'}^{\mu}.
 \tag{5}
$$

Here $c$ denotes a Littlewood–Richardson coefficient. The last
equality expands $s_R[X+Y]^2$ in two alphabets and transposes
both partitions on the Y side.

We use the [odd orthogonal Springer symbols](https://arxiv.org/pdf/math/0611415v1#page=18)
and the [triangular Green normalization](green-algorithm.md#from-local-systems-to-table-columns).
Choose $l\ge0$ large enough to write the decreasing symbol rows as

$$
 \lambda_i+2(a+l-i)\quad(1\le i\le a+l),\qquad
 \mu_j+2(b+l-j)\quad(1\le j\le b+l)
$$

with zero padding. For the seed orbit $\pi_h$ the merged multiset is

$$
 \{2l,2l+2,\ldots,2l+2(h-1)\}
 \ \sqcup\ \bigsqcup_{0\le i<l}\{2i,2i\}.
 \tag{6}
$$

Indeed the unshifted distinguished list $0,2,\ldots,2h-2$
gives the successive odd sizes $1,3,\ldots,2h-1$.
For sorted decreasing entries $z_i$ the Springer fibre dimension
is $\sum_i(i-1)z_i$ minus a constant depending only on the common
list length, as in the [Springer implementation](../src/unipotent/classical/springer/ClassicalSpringer.ts).
For length N the provisional Jordan parts in the same order are
$p_i=2(z_i-N+i)+1$, with $i=1,\ldots,N$. For each
double entry replace the corresponding $L-1,L+1$ by $L,L$ as in
[orthogonal partition inversion](../src/unipotent/classical/springer/ClassicalClassParameters.ts).
This leaves $\sum_i(2i-1)p_i$ minus the number of odd parts unchanged.
The corrected list is weakly decreasing. By the orthogonal centralizer
formula the difference is twice the centralizer dimension, and
subtracting twice the rank and dividing by four gives the claimed
fibre dimension. Zero padding has no effect.

Consequently strict dominance by (6) makes the fibre dimension
strictly larger than at $\pi_h$. Such an IC row vanishes there,
since an orbit of smaller dimension cannot have $\pi_h$ in its
closure.

Suppose (5) is nonzero and choose a contributing $\alpha,\beta$.
Write $\lambda_{\le r}$ for the sum of the first r parts. By
Littlewood–Richardson dominance, for $r\le a$, $s\le b$,

$$
 \lambda_{\le r}+\mu_{\le s}
 \le\sum_{\gamma=\alpha,\beta}
    \left(\gamma_{\le r}+((\gamma^c)')_{\le s}\right)
 \le 2(rb+sa-rs).
 \tag{7}
$$

The sum counts the two factors with multiplicity. For each one
count its boxes in the first r rows and its missing boxes in the
last s columns. They are disjoint and contained in the union
of those strips. If $r+s\le h$ and either bound on r or s is exceeded,
the same last inequality holds strictly since $rb+sa-rs>ab$ and
the total size is $2ab$.

If the largest $r+s\le h$ entries come from r upper and s lower
positions, adding the two staircases to (7) bounds their sum by

$$
 2(r+s)(h+l)-(r+s)(r+s+1),
$$

exactly the corresponding sum in (6). For longer prefixes compare
the complementary tails. Two nonnegative rows with gaps at least
two have smallest possible successive entries $0,0,2,2,\ldots$,
which (6) attains throughout these tails. The total sums agree.
Thus (6) dominates, and only equality can contribute.

In equality the bottom l pairs of equal entries force zero padding
in both rows. The h remaining entries are distinct and even.
Choosing which a of them lie above gives exactly

$$
 \lambda=2\gamma,\qquad \mu=2(\gamma^c)',\qquad \gamma\subseteq R.
$$

Indeed after halving and removing the common shift the two bead
sets are complementary. Each such pair has multiplicity one in
(5). To see uniqueness, follow the decreasing merged list. At the
step adding upper entry i suppose s lower entries have already
appeared. Equality for $(i-1,s)$ in (7) forces the last s boxes
of row i to be missing in both $\alpha$ and $\beta$. Equality for
$(i,s)$ forces the first $b-s$ boxes to be present. Thus both
partitions have row length $b-s=\gamma_i$. Conversely
$\alpha=\beta=\gamma$ gives the two highest-weight sums, each
with Littlewood–Richardson coefficient one. The sign in (5) is
positive since $|\mu|$ is even.

There are $\binom hb$ choices. Each is on the seed support and its
local system takes value one at the unmarked point. The diagonal
power over K is $(q^2)^{(E_h-t_h)/2}$ times the series shift
$(q^2)^{t_d/2}$. This proves (3), completing the sign argument
and the ordered formula at all odd q. The only use of the
isometry comparison is in its [all-odd-field form](outer-orthogonal-traces.md#descent-of-the-extension-sign).

## Implementation and exact checks

### Using the formula

The [public selector](orthogonal-similitudes.md#general-unipotent-rows) is
`row: 'unipotent'` in the GO and PGO outer factories. The
[implementation](../src/unipotent/class-functions/irreducible/gso/full/GOOuterUnipotent.ts)
uses the local-partition form of (2), caching each height's Green
products across the ordered Fourier columns.

1. Use [`nonsquareOuterClass`](../src/unipotent/class-functions/irreducible/gso/GSOClass.ts)
   to validate the class, even for a vanishing coefficient. Use the
   merged primaries to compute $\epsilon_0$. Take the connected degree
   and [`markedSymbol`](../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalPairedExpansion.ts)
   of the native character index. Exclude degenerate symbols, which
   belong to the [induced case](orthogonal-similitudes.md#clifford-induced-full-go-and-pgo).
2. Use [`symbolFourier`](../src/unipotent/class-functions/irreducible/ClassicalSymbolExpansion.ts)
   in ordered mode with the factor two in (2). For a direct
   evaluation loop over the local partitions in (2) and call
   `signedCharacter` on the assembled w. Alternatively
   `orderedOrthogonalColumns` with empty second symbol and `outer`
   set already includes the factor two and Weyl weights. In that
   version match both starts with `signedBlockMatches`, without an
   orientation filter. Use **one** of these counts.
3. At $h^2\le 2r+1$ use the odd
   [`traceBlock`](../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalTraceMatches.ts)
   with eigenvalue 1, defect h and the supplied native label.
   Substitute $q^2$ by `integralLeviPolynomialPower` with exponent two.
   Multiply by (1)'s sign once. A return with identity unipotent part
   gives zero for $h>1$. Reuse `linearMatchingBlock` on the other
   primaries. There is no proper-branch exchange recursion here.
4. Keep rational polynomial coefficients through collection with
   [`OrthogonalCharacterTerms`](../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalCharacterTerms.ts).
   Both degrees and values can have denominators. Preserve the
   integral degree type of the existing fixed selectors. Apply the
   extension and multiplier twists, including the PGO scalar condition
   even at zero. The [public selector list](orthogonal-similitudes.md#choosing-a-nonsquare-outer-go-row)
   records current implementation coverage.

### Height one

The [six ordered O labels](orthogonal-polar-duality.md#connected-labels-degrees-and-square-multipliers)
use the trivial Weyl character, $p_+-p_-$, $p_++p_--1$ and their
determinant twists. Here $p_\pm$ count the singletons of each sign in w.
The return contributes no singleton. Ordinary Green averages give one,
and the singleton averages give $[\ell(\alpha_i)]_{\tau_i q}$ exactly
for $d_i=1$. Thus the first three values are $1,P-U,P+U-1$ with P and
U the split and norm sums. In the notation of the
[polar dual formula](orthogonal-polar-duality.md#formula-on-the-nonsquare-outer-component)
the determinant of w is $(-1)^{n-1-b}$ times the product of local
duality signs. Indeed it is $(-1)^{n-1}$ times $-1$ per positive cycle,
and positive cycles count the split torus ranks in the centralizer
after removing the common scalar. Applying the
[local singleton calculation](orthogonal-polar-duality.md#the-split-and-unitary-singleton-calculation)
therefore gives exactly $Z,X-Y,X+Y-Z$. In particular on a pure
projective involution these are
$((-1)^r q^{2r^2},0,(-1)^{r+1}q^{2r^2})$. This checks the canonical
Steinberg sign as well as the order of the polar partners.

### The first higher column

Put $Q=q^2$. Use the symbolic odd SO tables of dimensions 9 and 11
in the [stored Julia data](oracles.md#green-and-unipotent-tables).
These are coefficient comparisons. Under `test/fixtures/oracles/`,
`classical-bc.json` supplies the local Green factors.
The tables `unipotent-characters-d.json` and
`unipotent-characters-twisted-d.json` supply independently indexed
connected labels. The exact tests compare the resulting GO traces
with the implementation of (2).

For $n=9$ take no free primary. Use the columns
`531(11,11)`, `531(11,2)`, `531(2,11)`, `531(2,2)` in that order.
The defect-three row gives $q^8(1,1,-1,-1)$. For the split special
symbol $(1,3,5\mid0,2,4)$, index 56 counting from zero, the fifteen
height-one columns sum before the factor $1/4$ to
$q^4(3,-1,1,1)$. In detail only the all-negative return types
$1111,211,22$ survive. Their character sums are $96,-16,8$,
their centralizer orders $384,32,32$, and their ordinary Green
polynomials at the first mark are $1-4Q+9Q^2,1-2Q-Q^2,1+Q^2$.
Thus the positive extension gives

$$
 \tfrac14(3q^4+q^8,-q^4+q^8,q^4-q^8,q^4-q^8).
$$

For the nonsplit symbol $(0,1,2,3,4,5\mid\varnothing)$ at index 185
the tuple is its negative. Summing with the actual Fourier signs
for all sixteen labels of these singles in each form gives 128
numerators in $\mathbb Z[Q]$. Each is divisible by four at $Q=1$,
as required for every odd q.

At $n=11$ with only the return, the two defect-three rows in relative
rank one are in split, negative order. At `53111(11,11)` they are
$Q^6+Q^7,Q^6-Q^7$. Changing the second bit negates both, changing
the first has no effect. At `731(11,11)` they are $Q^4,Q^4$ and
only the first bit changes the sign. Thus at the first of these
unmarked points the height-three almost columns for bipartitions
$((2),\varnothing)$ and $(\varnothing,(2))$ give respectively
$\epsilon Q^6$ and $\epsilon Q^7$. Their weights are the half sum
and half difference on the two doubled cycles.

For a mixed check retain the nine-dimensional return at the first
mark and adjoin a norm singleton. At multiplicity one the
height-three column with trivial relative character gives
$-\epsilon q^8$. At multiplicity two and partition $(2)$ it gives
$\epsilon q^8$, since both unitary Green values at the regular
unipotent are one. The sign change tests the whole-block Witt
factor. Almost columns can be recovered from ordered extensions
by transposing the orthogonal matrix $2F$.

Finally (3) gives the split special trace
$(10q^{28}+5q^{32}+q^{40})/16$ at $h=5$. Direct signed Weyl
calculations for $(h,d)=(3,1),(5,3),(5,1)$ check (4) on all
104 ordinary partitions of the three return sizes with negative
cycles and with the first sign reversed. The nonzero IC multipliers
in (5) number 14, 55 and 439 respectively. Of those, 3, 5 and 10
lie on the seed, all with coefficient one.

The public regressions also invert the ordered Fourier transform
on complete character expressions. They compare the five relative-rank-two
B6 tori on marked thirteen-dimensional returns with the stored
`classical-bc-higher.json` Green data. Other controls cover long norm
primaries and repeated primary orbits in ambient vector rank thirteen.
The six height-one selectors agree on semisimple and mixed classes.

The [ordinary transport proof](orthogonal-outer-ordinary.md) uses this
single-symbol calculation as its residual trace. It separates the two
connected lifts of a degenerate second symbol and handles the free dual
primaries by equivariant induction. Faithful Spin and half-spin values
require separate character and class data.
