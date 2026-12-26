# Ordered ordinary values on the outer component of GO

Let $G=\mathrm{GO}_{2n}^{\epsilon}(q)$, $H=\mathrm{GSO}_{2n}^{\epsilon}(q)$,
$O=\ker\mu$, $S=O\cap H$ and $\nu=\det/\mu^n$. Use either Witt sign,
$n\ge2$ and **any odd prime power** q. Write $\kappa$ for the quadratic
character of the base field and $\delta=\kappa(-1)$. Superscript $-$
on a group below means the set of points with **nonsquare multiplier**.
We evaluate on $G^-\setminus H^-$.

When both fixed symbols are nondegenerate, each ordered extension
vanishes on this component. In the nonzero case a second symbol contributes a
**single ordinary symmetric-group transform**, on positive cycles of
twice the parts. Its sign distinguishes the two connected lifts which
agree on O after extension. The proof uses genuine parabolic induction
to transfer a connected difference to the ordered extensions. It needs
no choice of a new cuspidal local system.

This is a formula for supplied ordinary labels and rational Jordan
classes. The [public selector guide](orthogonal-similitudes.md#choosing-a-nonsquare-outer-go-row)
describes the character and class inputs. The [formula](#the-ordinary-formula) follows
from the [fork calculation](#why-the-connected-fork-difference-gives-the-ordered-trace),
[free primary reduction](#adjoining-the-free-primaries) and
[spinor calculation](#spinor-twists-in-the-supplied-frame).
The [exact examples](#exact-regression-values) and
[evaluation steps](#implementation-notes) give symbolic checks of the formula.

## Which rows extend

Start with the [connected GSO label](orthogonal-similitudes.md#choosing-the-extension).
Call its fixed symbols $A,B$ in the supplied positive and negative order.
Count absence as a degenerate symbol of rank zero. A plane in either form
is nondegenerate. Include an isolated negative plane in B. Keep the
[ordered SO marks](orthogonal-character-values.md#choosing-an-individual-even-so-constituent),
including the actual fork of a degenerate symbol. Let $j$ be the bit
`spinorTwist` and $o$ the bit for odd character orientation. For the
table only, put $(P,D)=(A,B)$ if $j=0$ and $(P,D)=(B,A)$ if $j=1$.
The [spin calculation](#spinor-twists-in-the-supplied-frame) below
specifies the accompanying phase.

| P             | D             | Action on the H row                              | Value on the nonsquare outer component                  |
| ------------- | ------------- | ------------------------------------------------ | ------------------------------------------------------- |
| Nondegenerate | Degenerate    | Fixed                                            | [Formula (1)](#the-ordinary-formula) for each extension |
| Nondegenerate | Nondegenerate | Fixed                                            | Zero for **each** extension                             |
| Degenerate    | Nondegenerate | Interchanged with the quadratic multiplier twist | Zero by induction from H                                |
| Degenerate    | Degenerate    | Interchanged already on S                        | Zero by induction from H                                |

There are two separate signs in the first line.

- $\eta$ is the connected `GSOCharacter.extension`. Its value $+1$
  uses the marked lift. Its value $-1$ tensors by $\kappa\circ\mu$.
- $\zeta$ orders the extensions from H to G. Its value $+1$ restricts
  on O to the existing [ordered O character](outer-orthogonal-traces.md#the-ordered-formula)
  with `extension: 1`, including the supplied spinor twist. Its value
  $-1$ tensors by $\nu$.

On the second line the connected selector is `'induced'`. For the
positive G extension use the ordered O row over the **plus** S constituent
and its conjugate by a proper nonsquare similitude. In the original
$A,B$ notation the conjugate is the ordered O row over the minus
constituent times $\nu^j$. Thus on $O\setminus S$ add the two ordered
values with coefficients $1,(-1)^j$, even if the input names the
minus constituent. Negate the sum for $\zeta=-1$. On either of the
last two lines there is one induced G character per H orbit and its
degree is twice the H degree. The first two lines retain the H
degree. On the third line its restriction to H
vanishes on $H^-$ and doubles the H row elsewhere. On the last line
use the [two orientations](orthogonal-similitudes.md#proof-and-normalization).

In every case use the connected character or the indicated orbit sum on H.
For square outer $g=zh$, $h\in O$, multiply the O value by the
[scalar character](#scalar-descent) at z. These prescriptions order a
whole character, including when one of its restrictions vanishes.

### Proof of the table

The quotients $G/O$ and $H/S$ are the same cyclic multiplier group.
The subgroup of square multipliers is $ZO$ in G and $ZS$ in H,
where Z consists of rational scalars. Choose $g_0\in H^-$. Since
$ZO$ has index two, $g_0$ and $ZO$ generate G.
In the ordered O formula conjugation by $g_0$ changes both odd
discriminants to their negatives and preserves all normalized marks.
It fixes the free primaries. For output heights $h,k$ put
$d=h+k>0$, $e=h-k$ as in that formula. The scalar changes by

$$
 (-1)^{(d-1)/2+(|e|-1)/2+[e<0]}=(-1)^k
$$

since d is odd. This is exactly transposition of the B input in
the ordered Fourier pairing. The spinor character changes on the
outer coset by $(-1)^j$ since the reflection norm scales by the
multiplier. On S the same transposition follows from the
[two-symbol formula](orthogonal-character-values.md#the-two-symbol-calculation)
when both symbols are nondegenerate. With exactly one nondegenerate
symbol the S row is fixed. These identities use the all-odd-field
formulas, including the determinant characters of the free primaries.

Consequently, in the one-nondegenerate case the ordered O character
is invariant under $g_0$ precisely in the first line. Indeed transposing the sole
nondegenerate symbol tensors by determinant on O. An invariant O character
extends to G by cyclicity. Its restriction to H is irreducible since
its S restriction is. Multiplier twists realize every H lift of that
S character. Conversely, an invariant H lift would extend to G and
hence restrict to an O extension fixed by $g_0$. In the third line the
graph conjugate is therefore different but agrees on $ZS$, forcing
the quadratic multiplier twist.

With two nondegenerate symbols $g_0$ interchanges the two distinct S
constituents. Extend the specified plus O character to $ZO$ by the
scalar character of the given H row. The two actions agree at $-I$.
Induce to G. Restriction to H is induction from $ZS$ of the chosen
constituent with this central character, hence is the given irreducible.
Restriction to O gives the pair just described. The induced character
vanishes outside $ZO$. Equivalently, every nonsquare outer operator
interchanges the two S spaces because an improper isometry preserves
each one. Finally, with two degenerate symbols an improper isometry
already changes the S row. Index-two Clifford theory proves the
remaining assertions.

The plane used as a residual group below also has an elementary
description. In the split torus graph conjugation swaps two coordinates,
and in the nonsplit torus it acts by $x\mapsto x^q$. The invariant
characters in each case are exactly the multiplier characters. Their
positive extensions have value $\omega(\mu)$ on the outer component.

## The ordinary formula

Consider the first line of the table with $j=0$. Write $a=\mathrm{rk}(P)$,
$b=\mathrm{rk}(D)=2t$. D is split and its equal bipartition is
$(\rho,\rho)$ for $\rho\vdash t$. Use the empty partition at $b=0$.
Write $\epsilon_P$ for the sign of P. For each free dual primary i
use degree $d_i$, sign $\tau_i$, partition $\lambda_i\vdash m_i$
and determinant exponent $k_i$ in the
[common multiplier chart](orthogonal-similitudes.md#torus-phase-and-connected-reduction).
The remaining exponent l is that of $\omega$. Thus

$$
 n=a+2t+\sum_i d_i m_i,\qquad
 \epsilon=\epsilon_P\prod_i\tau_i^{m_i}.
$$

Put $e_X=(1-\epsilon_X)/2$ for any Witt sign, with $e_V=(1-\epsilon)/2$.
The rational rank sign for adjoining the free factors is

$$
 s_F=(-1)^{n-e_V-(a+2t-e_P)-\sum_i r_i},\qquad
 r_i=\begin{cases}m_i&\tau_i=1,\\ \lfloor m_i/2\rfloor&\tau_i=-1.\end{cases}
$$

### The fork sign

For $x\vdash t$ write $2x$ for the partition with every part doubled.
On the split D torus with these positive cycles, let $a_D^1(2x)$
and $a_D^0(2x)$ be the connected unipotent torus multiplicities for
the **same** D row. Superscript 1 denotes the pure permutation and
0 the reversed frame. Define $\sigma_D$ by

$$
 a_D^1(2x)-a_D^0(2x)=\sigma_D\,2^{\ell(x)}\chi^\rho(x).
$$

Here $\chi^\rho$ is an ordinary symmetric-group character. This is
the [split Weyl character rule](../src/unipotent/type-d/EvenSignedCharacters.ts)
in the principal singleton family. For instance $x=1^t$ always
determines the sign. In the general D catalog $\sigma_D=+1$ for
degeneracy 1 and $-1$ for degeneracy 0. Use **native torus entries**
in the accidental product catalog of split $\mathrm{SO}_4$.
Its indices 1 and 2 have $\sigma_D=+1,-1$, respectively. Put
$\sigma_\varnothing=1$. Reversing the fork or changing $\eta$ has
the same effect. Changing o alone in this untwisted case has none.

To see the Weyl rule directly, realize the signed representation
$(\rho,\rho)$ as the sum over t-subsets I of the tensor products
of the two Specht spaces on I and its complement. Coordinate signs
act by their product on the complement. The involution interchanging
the two factors commutes with even sign changes and anticommutes
with odd ones. Its eigenspaces give the two D constituents by
index-two restriction. Its trace composed with a pure permutation
counts only subsets taken to their complements, hence only even
cycles, with two alternating choices per cycle. On each contributing
summand the tensor interchange takes the trace of the composite
around two steps, namely $\chi^\rho(x)$. This proves the difference
formula with the sign fixed on the marked pure permutation above.

### Torus sum by primary

Use $z(y)=\prod_i i^{m_i(y)}m_i(y)!$ and $z_B(w)=2^{\ell(w)}z(w_+)z(w_-)$
for ordinary and signed partitions. Empty products have value one.
Use the following lists of slots.

1. Take a column C of P of positive odd height $h=\mathrm{def}(C)/2$,
   with bipartition representation $\rho_C$ and ordered weight
   $2F(P,C)$ as in the [exchange formula](orthogonal-outer-exchange.md#ordered-character-formula).
   Take a signed partition w of $a-h^2$. Its slots have trivial character.
2. Take $x\vdash t$. Append the **positive** slots $2x$. A slot of
   length L at start z contributes $[z]^{(q^L-1)/2}$.
3. For each i take $y_i\vdash m_i$. A part v appends a slot
   $(d_i v,\tau_i^v)$. Write $a_i(y_i)$ for the scalar product of
   the actual $\mathrm{GL}$ or unitary unipotent $\lambda_i$ with
   the torus induction of type $y_i$ over $q^{d_i}$. This includes
   the [preferred unitary sign](type-a-character-values.md#normalization).
   Explicitly use $\chi^{\lambda_i}(y_i)$ for GL and multiply that
   character by $(-1)^{\lfloor m_i/2\rfloor+\sum_j\binom{\lambda_{ij}}2}$
   for a unitary factor. Form $D_i$ by multiplying the following
   arguments over its slots.

$$
 D_{i,v}(z)=
 \begin{cases}
 \prod_{s=0}^{v-1} z^{q^{d_i s}} &\tau_i=1,\\
 \prod_{s=0}^{v-1}\mu^{[s\ \mathrm{odd}]} z^{(-1)^s q^{d_i s}}&\tau_i=-1.
 \end{cases}
$$

Brackets $[z]^k$ denote multiplication by a character phase of
exponent k in the common root-of-unity calibration. In particular
$[D_i]^{q^{d_i}+1}=[\mu]^{m_i}$ on a unitary primary.
Retain its multiplier shift when reducing a residue.

For the Jordan decomposition $g=su$, read the [element marks](orthogonal-similitudes.md#nonsquare-class-marks)
on g itself. Write $c^2=\mu$, $c^q=-c$, and let the return over $K=\mathbb F_{q^2}$
have dimension $2r+1$ and **native** mark $u_0$. For each other
element primary p use degree $f_p$, sign $\gamma_p$, multiplicity
$M_p$, partition $\alpha_p$ and start $z_p$. Put
$\epsilon_0=\epsilon\prod_p\gamma_p^{M_p}$. This is the Witt sign
of the entire exchanged base-field summand.

Match the concatenated list once. Each position takes one of the
following starts, with all distinct starts counted once per position.

- At the return use $c,-c$, for even lengths only. Halve the length
  and keep the sign. The resulting signed partition v must have size
  $r-(h^2-1)/2$. Skip h if this is negative.
- At p use the $2f_p$ starts obtained by Frobenius and $z\mapsto\mu/z$
  from $z_p$. A length $f_p j'$ requires sign $\gamma_p^{j'}$ and
  contributes part $j'$ to a partition $v_p$ of $M_p$.

For a complete assignment m put

$$
 T_h(m)=
 \epsilon_0^{(h-1)/2}\mathcal Q_h(v,u_0;q^2)
 \prod_p Q_{p,v_p}(\alpha_p;q^{f_p})
 \prod_{L\ \mathrm{in}\ 2x}[z_L]^{(q^L-1)/2}
 \prod_i[D_i]^{k_i}.
$$

Here $z_L$ is the assigned start of that occurrence. Use the shifted
odd SO Green function including its cuspidal power, and the ordinary
GL/U Green functions on the other primaries. There is one odd return
transport and no class orientation bit. In particular the sign of a
slot in the second list is fixed positive, even when it is allocated
to an even relative part of a norm primary. Repeated eigenvalues give
capacity, with no additional multiplicity labels.

Then the first line of the table has value

$$
 \boxed{\displaystyle
 \zeta\eta\,\sigma_D\,s_F\,[\mu]^l
 \sum_{C,w,x,(y_i)}
  2F(P,C)\frac{\operatorname{tr}\rho_C(w)}{z_B(w)}
  \frac{\chi^\rho(x)}{z(2x)}
  \prod_i\frac{a_i(y_i)}{z(y_i)}
  \sum_m T_h(m).}
 \tag{1}
$$

In particular the denominator on the second symbol is
$z(2x)=2^{\ell(x)}z(x)$. Using the full signed centralizer here
would count the sign choices twice. Exchanging c and $-c$ merely
permutes the assignments. With no second symbol or free factors,
folding the start counts gives exactly
[equation (2) of the exchange proof](orthogonal-outer-exchange.md#ordered-character-formula).

## Why the connected fork difference gives the ordered trace

Keep P fixed, remove free factors and twists, and take $b=2t>0$.
The form is now $\epsilon_P$. Denote the ordered extension of P by
$\widetilde P$. On the stabilizer of a rational totally singular
b-space the full Levi quotient is $\mathrm{GL}_b(q)\times G_a$,
where $G_a$ is the residual GO. The opposite singular half acts by
$\mu (X^{-1})^{\mathsf T}$ for $X\in\mathrm{GL}_b(q)$, with $\mu$ from $G_a$.
The required space exists in either form since $a\ge1$.

For each $\lambda\vdash b$ form the genuine parabolically induced
G module with character

$$
 I_\lambda=\operatorname{Ind}
  \big((\kappa\circ\det)\,U_\lambda\boxtimes\widetilde P\big),
$$

where $U_\lambda$ is the GL unipotent. Inflation from the Levi is
understood. Define $R_y=\sum_\lambda\chi^\lambda(y) I_\lambda$ for
$y\vdash b$. By GL torus orthogonality this replaces $U_\lambda$
by the raw torus induction of type y. Thus the additional slots
are positive with characters $[z]^{(q^L-1)/2}$. Restriction to H
or O is induction from the corresponding stabilizer, by transitivity
on the singular spaces. We first determine the **signs** of all
copies over a degenerate symbol in $I_\lambda|_O$. We will read
their **difference of multiplicities** on $H^-$.

### The full restriction to O

Use the [ordered O expansion](outer-orthogonal-traces.md#the-ordered-formula)
and the [connected expansion](orthogonal-character-values.md#the-two-symbol-calculation),
which already include the passage to every odd field from
[Waldspurger, §§2–5](https://www.numdam.org/item/MSMF_2004_2_96__1_0/).
For a balanced ordered output symbol E of rank b let $W_E$ be its
signed permutation representation, and put

$$
 f_E=\sum_{y\vdash b}\frac{\chi^\lambda(y)}{z(y)}
                  \operatorname{tr} W_E(y,+),\qquad
 m_B=\sum_{E\ \mathrm{balanced}} F(B,E)f_E .
$$

Set $f_E=0$ for all other heights. The notation $(y,+)$ means a
pure permutation. Sum over **ordered** B, counting an equal pair
once. Then, for the positive ordered O characters $\pi(P,B)$,

$$
 I_\lambda|_O=\sum_{B\ \mathrm{split}}m_B\,\pi(P,B).
 \tag{2}
$$

For unequal B the two orders here mean the two S constituents
with P held fixed. For equal B there is only one O character on
the right over its S row, regardless of the two possible H lifts.

Here are details proving the identity on both components. Within
each family the full ordered F is an orthogonal matrix. Indeed its
pairing on the subsets of the even number of singles is the dot
product plus the product of parities. Its radical is zero since
a vector orthogonal to all singleton vectors would be constant,
hence even, hence zero. Transposing E tensors its balanced Weyl
character by the product of cycle signs. Thus $f_{E^t}=f_E$ and
$m_B$ vanishes for nonsplit B by the Fourier transposition rule.
Also $m_{B^t}=m_B$. Inverting gives
$\sum_B m_B F(B,E)=f_E$ at **every** height. Finally the class
function $\sum_E f_E\operatorname{tr}W_E$ is
$\operatorname{Ind}_{\mathfrak S_b}^{W(B_b)}\chi^\lambda$
by Frobenius reciprocity. In any signed character average with
denominator $z_B$, this replaces the second list by pure positive
y with weight $\chi^\lambda(y)/z(y)$.

On the outer component apply this inversion to the second symbol
of the ordered formula. Only its height zero survives, leaving the
positive odd heights of P with the two equal odd defects. The new
slots are precisely the quadratic slots in $I_\lambda$. This follows
also by transitivity of component induction, since the reflection
on the residual group acts trivially on $\mathrm{GL}_b$. On S the
same argument for the terms with at least one nonzero height leaves
exactly the positive even heights of P with those same slots. The
rank sign for this split parabolic is positive. These applications
of transitivity use the [odd-height component inductions](orthogonal-outer-exchange.md#propagation-to-every-relative-torus)
and the [even-height connected inductions](orthogonal-similitudes.md#torus-phase-and-connected-reduction)
of the single P symbol. The extra slots have no effect on their
source intertwiners.

For the remaining, uniform part on S, first form the unipotent
character of split $\mathrm{SO}_{2b}$ given by parabolic induction
of $U_\lambda$ from the pure-permutation $\mathrm{GL}_b$. Its
torus expansion uses precisely $(y,+)$ with coefficients
$\chi^\lambda(y)/z(y)$. For a nondegenerate unordered B its
multiplicity is $m_B$, by the principal Fourier formula with both
balanced orders. For a degenerate B the **sum** of its two fork
multiplicities is $m_B$ since the two restricted Weyl characters
sum to $W_E$ for $E=B$. Now project to uniform functions, append
the uniform projection of P and put the quadratic character on
the b slots. This is a linear operation on the marked torus basis.
For a nondegenerate B each of the two S constituents has half the
product projection, by the stabilizer of order two. For a degenerate
B the two fork projections give the same uniform projection on S
after appending P, since P is graph invariant. This gives exactly the uniform part
of the right side of (2). It also gives the uniform part on the
left by torus transitivity. The argument compares the actual
expansions, including all nonuniform terms, so gives (2) as a
character identity.

In particular the other extension $\nu\pi(P,D)$ has multiplicity
**zero** in (2) for every degenerate D. The ordered labels over
different S rows are disjoint. Since $I_\lambda$ is genuine, no G
summand can contain that other extension. The use of genuine
induction at this step matters. A virtual equality on O alone would
allow copies of opposite sign to cancel.

### Recovery on the nonsquare coset

For each $\rho\vdash t$ write $X_\rho$ for the H lift with
$\sigma_D=+1$, $\eta=1$, trivial multiplier twist, and $Y_\rho$
for its positive G extension. On the given parabolic, a central
scalar z acts in $I_\lambda$ by $\kappa(z)^b=1$. Thus over the
degenerate S label the only possible H constituents are $X_\rho$
and $(\kappa\circ\mu)X_\rho$, since they agree on $ZS$ and this
has index two. By (2) their G extensions in $I_\lambda$ are
$Y_\rho$ and $(\kappa\circ\mu)Y_\rho$ respectively. All other
summands lie over two nondegenerate symbols and vanish on both
nonsquare components by the table. It follows, for the **same**
integers $d_{\lambda\rho}$, that

$$
 \begin{aligned}
 I_\lambda|_{H^-}&=\sum_\rho d_{\lambda\rho}\,X_\rho|_{H^-},\\
 I_\lambda|_{G^-\setminus H^-}
     &=\sum_\rho d_{\lambda\rho}\,Y_\rho|_{G^-\setminus H^-}.
 \end{aligned}
 \tag{3}
$$

The coefficients are unique already in the first line. On a
coset $g_0 S\subset H^-$ the $X_\rho$ are traces of unitary operators
times pairwise inequivalent irreducible S representations. Matrix
coefficient orthogonality makes those traces orthonormal for the
normalized sum over S.

It remains to compute the change of basis in the first line. Use
the [connected GSO torus expansion](orthogonal-similitudes.md#torus-phase-and-connected-reduction)
of the degenerate factor. Its projection is exact. For a torus with
k negative cycles the connected phase, before the fork change, is

$$
 [\mu]^{-k/2}\prod_{(L,\tau,z)}[z]^{(q^L-\tau)/2}.
$$

If there is a negative cycle, replacing its start by $z^q$ changes
the phase by $\kappa(\mu)$ since $z^{q^L+1}=\mu$. If there is a
positive odd cycle, replacing its start by $\mu/z$ does the same.
These are rational Weyl transports of the corresponding torus,
with determinant correction by a reflection on the residual P space
when necessary. They preserve the P character. Equivalently in
the connected localization, any change of frame is absorbed by
the graph-invariant P expansion. Thus these terms vanish on $H^-$.

For the remaining cycles $2x$ the two D torus classes have the same
centralizer order $2^{\ell(x)}z(2x)$. The reversed lift contributes
$\kappa(\mu)$ times the forward lift, again with any embedding
change absorbed by P. The forward induction is precisely
$R_{2x}|_H$ by the split GL torus construction. There is no residual
rank sign since D is split. Taking the fork difference therefore gives

$$
 X_\rho|_{H^-}=\sum_{x\vdash t}
       \frac{\chi^\rho(x)}{z(2x)} R_{2x}|_{H^-}.
 \tag{4}
$$

This computation uses only connected torus induction with the
remaining P character intact. It also follows by subtracting the
two connected fork formulas and dividing by two on $H^-$.

Substitute the definition of $R_{2x}$ in (4). By (3) and uniqueness,
the same combination must pick out exactly $Y_\rho$ on the outer
component. Explicitly, with restrictions there understood,

$$
 Y_\rho=\sum_{x\vdash t}\frac{\chi^\rho(x)}{z(2x)}R_{2x},
 \qquad
 R_{2x}=2^{\ell(x)}\sum_{\rho\vdash t}\chi^\rho(x)Y_\rho .
 \tag{5}
$$

The inverse is ordinary symmetric-group orthogonality. In particular
the result separates the two lifts without evaluating a class at
which one presumes the desired sign. The opposite fork tensors by
$\kappa\circ\mu$, giving $\sigma_D$ in (1).

## Adjoining the free primaries

Keep the two fixed spaces together in the dual Levi. Each free
primary chooses isotropic halves around its Frobenius orbit. The
connected dual centralizer lies in this Levi since it preserves
the eigenspaces. In the GSpin dual of H the centralizer is connected
and projects into this centralizer on the vector space. The central
kernel is in the Levi. Thus the **full** containment needed for
series reduction holds. The combined core sign is
$\epsilon\prod_i\tau_i^{m_i}=\epsilon_P$ in (1).

In the rational Levi use the core representation by projection
and the free unipotents by the type-A adjoint projections, with
determinant characters as in the connected lift. More explicitly,
kernel at multiplier one consists of the S core and the isometric
GL/U factors. The unitary factors with multiplier allowed share
the core multiplier. On the chosen half of a unitary orbit the
determinant has norm $\mu^{m_i}$. The unipotent character inflates
from the projective group of that factor, as follows from the common
flag varieties and the connected scalar kernel. This specifies its
action without choosing a scalar root. On the first line of the
table the core restricts irreducibly to S. Thus the tensor product
is already irreducible on the multiplier-one connected Levi.
A rational reflection in the core normalizes the geometric parabolic
and Levi, acts trivially on each type-A factor and acts by the
chosen extension on the core.

Apply [Digne–Michel, Definition 2.4](https://arxiv.org/pdf/1502.06751#page=3)
to the coset of this reflection. The simultaneous action on the
connected induction variety and on the inducing representation gives
the extension on compact cohomology after the connected Levi tensor
product. By [Bonnafé–Rouquier, Theorem B′, §11](https://arxiv.org/pdf/math/0201146#page=47)
in characteristic-zero coefficients, the relevant cohomology is
concentrated in one degree and gives the irreducible in the full
centralizer reduction. See also
[Bonnafé–Dat–Rouquier, §7.A](https://arxiv.org/pdf/1511.04714#page=48).
Using the variety before the radical quotient changes degree by
an even affine shift with trivial action on the top cohomology.
The rational rank sign $s_F$ makes the connected character positive,
so the same sign on the simultaneous trace gives an actual extension.
The common split multiplier adds one to both ranks and cancels.

This extension restricts to the prescribed O row. Indeed, in the
connected induction variety $x^{-1}F(x)\in U$ the multiplier of x
is rational. With an isometry acting on the left only isometries on
the right preserve a fibre. All $q-1$ fibres give identical sums
after right translation by rational connected Levi elements, which
exist for every multiplier by Lang's theorem. The factor cancels the
extra denominator, and the fibre at one gives exactly the
[ordered isometry induction](outer-orthogonal-traces.md#adding-free-dual-primaries).
In particular the free rank sign is applied once. On H the same
construction is the [connected reduction](orthogonal-similitudes.md#torus-phase-and-connected-reduction)
with the specified determinant lifts. A reversal of the ambient
embedding can be made on the P space and does not affect this row.

### Localization at a nonsquare multiplier

Expand each free unipotent by its type-A torus coefficients. Projection
to the adjoint factors commutes with this expansion by the common
flag varieties. The determinant on a relative cycle follows the
chosen half around Frobenius. Each odd turn in a unitary orbit
uses $\mu/z$, giving $D_{i,v}$ above. The determinant and multiplier
characters are taken on the whole Levi, so the same expansion holds
on its outer component. Indeed the connected Levi maps onto the core times the
adjoint type-A groups with connected central torus kernel. Over the
closure the kernel consists of independent scalar changes on the
chosen halves, compensated on their opposites. Lang's theorem gives
surjectivity on rational points. The induction with trivial torus
parameters on the free factors uses their flag varieties, with the
kernel acting trivially. The residual reflection acts as the identity
on these flags. The core representation and the linear characters
pull through by the tensor identity.

In [Digne–Michel, Proposition 2.5(ii)](https://arxiv.org/pdf/1502.06751#page=4)
the inducing outer point at a match has the same multiplier as g.
Hence (5) is available **at every contributing point**, including
all unipotent parts in the local induction. This observation allows
use of a coset identity inside induction. No assertion about (5)
on a square component is needed.

By transitivity append the positive slots of (5) and the relative
torus slots of the odd-height expansion of $\widetilde P$. For
nested radicals U and N, N inside the first Levi, the usual
multiplication map on the two induction varieties modulo the middle
rational Levi gives the variety for $UN$, by Lang's theorem on the
middle Levi. The map commutes with the simultaneous reflection
because it normalizes both radicals. This gives transitivity with
the stated signs. One can take the reflection on the final residual
space for each flag. Type-A torus induction and the singular-space
parabolic use this same action.

The resulting geometric Levi consists of the common multiplier,
the slots and a residual space of dimension $2h^2$. Its seed is
exactly the one in the
[odd-height localization proof](orthogonal-outer-exchange.md#localization-and-transport).
To recall why its count applies, the centralizer of the outer
semisimple part in the algebraic GSO is connected. Simultaneous
reversal on the two odd spaces is absorbed by a scalar, leaving
the two odd SO groups, the GL factors and scalars. This holds
also in the Levi. Once the torus points are given, orthogonal
subtraction fixes the remaining form and the odd spaces allow
determinant correction. Lang's theorem gives one rational
semisimple class there. The transporter count cancels the
centralizer and Levi orders in Proposition 2.5(ii), leaving one
term per marked point. Characters on the torus slots are constant
on the local unipotent calculation.

On the exchanged centralizer, induction is ordinary induction
over K. A signed cycle there doubles in length and retains its
sign. If the product of the assigned signs there is v, the residual
seed sign is $\epsilon_0 v$. The native-to-relative mark transport
is $v^{(h-1)/2}$ by the longest-chain comparison in the exchange
proof. The signed swap acts by $+1$. The resulting factor is
$\epsilon_0^{(h-1)/2}$ on the entire shifted Green row. All slots
enter this argument on equal terms regardless of their characters.
This proves (1) for the untwisted presentation, including arbitrary
rational marks, mixed primaries and both ambient forms.

## Spinor twists in the supplied frame

Suppose now $j=1$ on the first line of the table. Thus A is
degenerate, B nondegenerate. Use $P=B$, $D=A$ **with its original
fork**, and let $e_B=e_P$. Set

$$
 M=\sum_{\tau_i=-1} m_i,\quad
 p_F=\sum_{\tau_i=-1}(d_i-1)m_i,\quad
 H_i=(q^{d_i}-\tau_i)/2 .
$$

In (1) substitute

$$
 \boxed{\displaystyle
 k_i'=k_i+H_i,\qquad
 l'=l+\frac{e_V+e_B-M}{2}+(o+p_F)\frac{q-1}{2}.}
 \tag{6}
$$

Keep $\eta,\zeta$ unchanged. The first half in $l'$ is integral
by $\epsilon=\epsilon_B(-1)^M$. These are exponents in the common
chart, before any modular reduction. Thus the frame term is just
$(-1)^{o+p_F}$ on the component under consideration. Formula (6)
also works with empty A, including the isolated negative plane.
It would be incorrect to extend the isometry spinor character
independently to G. On outer isometries conjugation by $g_0$ changes
its sign.

### Checking the H lift

Use the [connected half-mark calculation](orthogonal-similitudes.md#torus-phase-and-connected-reduction).
On a torus of a fixed space X, write $n_X$ for the number of negative
cycles, $p_X$ for the frame reversal bit, and

$$
 L_X=[\mu]^{(e_X-n_X)/2}\prod_X[z]^{(q^L-\tau)/2},
 \qquad \lambda_X=\kappa(\mu)^{p_X}L_X .
$$

Then $\lambda_X^2=[\mu]^{e_X}$. For a free torus list with $N$
negative cycles put $U=\prod_{\rm free}[z]^{(q^L-\tau)/2}$. Its
frame correction in forward coordinates is

$$
 p=\sum_{\tau_i=-1}\sum_{v\in y_i}
       \big(d_i\lfloor v/2\rfloor+[v\ \mathrm{odd}]\,(d_i-1)\big)
       \pmod 2.
$$

The first summand converts the alternate unitary halves. The second
converts negative signed words, whose final negative cycle of length
$d_i v$ uses the opposite half on $d_i v-1$ entries compared to
the forward list. This is the
[connected frame convention](../src/unipotent/class-functions/irreducible/gso/GSONonsquareTerms.ts).
On the concatenated marked torus the full spin lift has frame
$o+p_A+p_B+p$. Since $e_A=0$, multiplication gives

$$
 \lambda_V\lambda_B
   =\kappa(\mu)^{o+p}
      [\mu]^{(e_V+e_B-N)/2}\lambda_A U .
 \tag{7}
$$

The same identity applies when B has no complete torus expansion.
Indeed put $J=A\perp\text{free}$ with bit $e_J$. In the nonuniform
term use the connected complement formula
$\lambda_B=\lambda_V\lambda_J^{-1}[\mu]^{e_B e_J}$.
The product becomes
$[\mu]^{e_V-e_J+e_B e_J}\lambda_J$. The complement has frame
$o+p_A+p$ and $e_V=e_B+e_J-2e_B e_J$, giving (7) again.
The nonuniform Green coefficients agree after interchanging
the two factors in the connected expansion. The degenerate factor
is entirely uniform.

For a positive free primary the corresponding factor of U is
$[D_i]^{H_i}$. For a unitary part v put $u=\lfloor v/2\rfloor$.
The geometric sum of $(-q^{d_i})^s$ shows

$$
 [D_{i,v}(z)]^{H_i}
   =[\mu]^{u H_i}[z]^{(q^{d_i v}-(-1)^v)/2}.
$$

For even v the power of z first occurs with opposite sign, which
is identical since $z^{q^{d_i v}-1}=1$. Now $M-N=2\sum u$ over
unitary parts and $p-p_F\equiv\sum d_i u\bmod 2$.
The excess in the multiplier exponent of (7) over (6) is

$$
 \sum u(1-H_i)+(p-p_F)(q-1)/2\equiv0\pmod{q-1}
$$

since $(q^{d_i}-1)/2\equiv d_i(q-1)/2\bmod(q-1)$.
This verifies (6) at every torus, including long negative cycles.
Translation by half a modulus preserves full reciprocal orbits and
disjointness because q is odd. On scalar elements the same identity
follows from the scalar exponents below.

### Checking the O order

Before the twist the ordered output heights are $0,k$ with k
positive odd, giving signed defects $k,-k$. Upon swapping the
symbols the defects become $k,k$. The extra factor in the original
O value is $\beta v_-$ where $\beta$ is the signed discriminant of
the minus mirror and $v_-$ is the product of signs assigned there.
To shift the free exponents and swap the two fixed tori multiply
by the quadratic powers on **all** slots. On the minus mirror of
dimension $2s+1$ they give $v_-\delta^{s-(k^2-1)/2}=v_-\delta^s$.
The other nonfixed element primaries give exactly their spinor
factors and the plus mirror gives one. Multiplying by $\beta v_-$
therefore gives the supplied spinor twist, including $\beta\delta^s$.
The two ordered O formulas agree, so (6) identifies the positive
extension as well as the connected row.

## Scalar descent

Use the original supplied parameters, writing $b_0=\mathrm{rk}(B)$
and $e_B=0$ if B is absent. The exponent on $zI$ is

$$
 E=\sum_i m_i k_i+2l+
       b_0(q-1)/2+e_B+j\big(n(q-1)/2+e_V\big).
 \tag{8}
$$

This is the [connected exponent](orthogonal-similitudes.md#the-two-scalar-quotients).
For a check of (6), $H_i\equiv d_i(q-1)/2+[\tau_i=-1]\bmod(q-1)$.
The new negative symbol A has even rank and is split. Substitution
in (8) with $j'=0$ gives the original residue. Both G extensions,
or both H summands in an induced row, have that same scalar action.
Thus full rational PGO requires $E=0\bmod(q-1)$, also for a zero
outer value. Every projective point has a rational lift by Lang's
theorem for the central scalar torus. Changing the lift multiplies
the trace by $[z]^E$, which proves independence under this condition.

### Labels over a fixed SO character

Fix one supplied S row including its free determinant exponents. To
construct the labels of G over this row we need to avoid counting
the quadratic multiplier twist twice. By the
[connected calculation](orthogonal-similitudes.md#choosing-the-extension),
every H character above this S row is a multiplier twist of the chosen
lift. Its stabilizer under these twists is trivial except when the
two fixed symbols are nondegenerate, when it has order two.

Write $E_0$ for (8) with $l=0$. In all four lines $-I$ acts by
$(-1)^{E_0}$. For odd $E_0$ there is no scalar-trivial lift.
For even $E_0$ take

$$
 l_0=-E_0/2\pmod{(q-1)/2},\qquad 0\le l_0<(q-1)/2 .
$$

The other solution modulo $q-1$ differs by the quadratic multiplier.
At $l_0$ take the two marked H lifts in order $+,-$, or the single
induced H row if its S restriction is a pair. This already includes
all solutions, with no repetitions. Apply the
[graph action](#which-rows-extend) to that list.

| Effective P   | Effective D   | H lifts at the chosen exponent | G rows over the fixed S character                             |
| ------------- | ------------- | ------------------------------ | ------------------------------------------------------------- |
| Nondegenerate | Degenerate    | Two                            | Four extensions, ordered first by the H lift, then by $+,-$   |
| Nondegenerate | Nondegenerate | One                            | Two extensions, ordered $+,-$                                 |
| Degenerate    | Nondegenerate | Two                            | One induction from the pair, represented by the positive lift |
| Degenerate    | Degenerate    | Two                            | Two inductions in H lift order                                |

In the last line the graph conjugate has a different S restriction,
so it cannot be the other entry of the list. In the third line both H
lifts restrict to the given S row and form one orbit. Index-two Clifford
theory gives precisely one irreducible per nontrivial orbit and two
extensions per fixed point. This proves completeness over the given
row. The count is local to that row. Starting again with a conjugate
S character can give the same G characters. Before imposing scalar
descent the same table applies at any fixed multiplier exponent, with
one representative exponent per residue modulo $(q-1)/2$.

## Exact regression values

The following are polynomial and formal character identities.
Take $\eta=\zeta=1$, $l=0$, $o=j=0$ unless specified. The inputs
must satisfy the existing orbit conditions. Each case works in
both forms, choosing the residual form by orthogonal subtraction.
Write $Q=q^2$.

### A plane and the second symbol

Let $a=1$, $D=(\rho,\rho)$ in bipartition notation and $n=1+2t$.
Take just the return of dimension $2t+1$. Both starts of a slot
$2i$ give $(-\delta)^i$, since
$c^{(q^2-1)/2}=(-1)^{(q+1)/2}=-\delta$. The value is

$$
 \sigma_D(-\delta)^t
 \sum_{x\vdash t}\frac{\chi^\rho(x)}{z(x)}
             \mathcal Q_1((x,+),u_0;Q).
$$

The sum is also the ordinary induction from the maximal singular
t-space parabolic of odd $\mathrm{SO}_{2t+1}(K)$ with GL unipotent
$\rho$. Thus on the identity return multiply the GL degree by
$\prod_{i=1}^t(Q^i+1)$, and on the regular return the sum is
$[\rho=(t)]$. For $t=1$ the two values in the positive fork are
$-\delta(Q+1),-\delta$. Directly, a stable singular two-space is a
singular K-line, with determinant $-\mu$ over the base. The number
of invariant lines is $Q+1$ or 1. In (5) the rank-two GL trivial
induction gives just this fork on the nonsquare component. Indeed
$R_{(1,1)}$ vanishes there by the same odd-slot cancellation in
(3) and $R_{(2)}=2Y_{(1)}$.

For $t=2$ the [stored Green data](https://github.com/darkl/TsChevie/blob/9e8879a92a20979f119ff00177f06c9601dbe121/test/fixtures/oracles/classical-bc.json)
for symbolic `pso` in dimension five give the half sum and half
difference of the pure positive $(1,1)$ and $(2)$ rows.

| Return label | $\rho=(2)$, index 8 | $\rho=(1,1)$, index 1 |
| ------------ | ------------------- | --------------------- |
| `11111`      | $(1+Q)(1+Q^2)$      | $Q(1+Q)(1+Q^2)$       |
| `311(11)`    | $1+Q$               | $2Q$                  |
| `311(2)`     | $1+Q$               | $0$                   |
| `221`        | $1+Q+Q^2$           | $Q$                   |
| `5`          | $1$                 | $0$                   |

Indices refer to the [split rank-four D catalog](https://github.com/darkl/TsChevie/blob/9e8879a92a20979f119ff00177f06c9601dbe121/test/fixtures/oracles/unipotent-characters-d.json).
Indices 7 and 0 respectively **negate** the columns. In the order
$(+2,+2),(+4)$ the signed torus coefficient differences in (4)
are $(1/8,1/4)$ and $(1/8,-1/4)$ for indices 8 and 1. The two
starts of each slot restore the half weights. For $t=1$ the
[native SO₄ Levi fixture](https://github.com/darkl/TsChevie/blob/9e8879a92a20979f119ff00177f06c9601dbe121/test/fixtures/oracles/so-four-levi.json)
at words `[1]` and `[0]` gives $(1,-1)$ and $(-1,1)$ on the
two middle indices, explaining the separate low-rank convention.

### A height-three column and a fork

Take $a=9$, $t=1$ and just the eleven-dimensional return. Invert
$2F$ **only on P** to select the height-three column with singles
$0,\ldots,5$ all on top. The remaining slot is $+2$. In the positive
fork the resulting values are

$$
 \begin{array}{c|c}
 53111(11,11)&-\delta\epsilon (Q^6+Q^7)\\
 53111(11,2)& \delta\epsilon (Q^6+Q^7)\\
 53111(2,11)&-\delta\epsilon (Q^6+Q^7)\\
 731(11,11)&-\delta\epsilon Q^4\\
 731(2,11)& \delta\epsilon Q^4 .
 \end{array}
$$

For $53111$ the first bit is immaterial and the second bit changes
the sign. For $731$ it is the first bit that changes the sign.
These use the positive relative torus in the
[stored B5 comparison](orthogonal-outer-exchange.md#the-first-higher-column).
There is no average with its negative partner.

### Free unitary primaries

Take a plane P, empty D and one unitary dual primary of degree d,
size two, exponent k. On the element side take a line return and a
single norm primary of degree d and multiplicity two with marked
start w. Put $R=q^d$ and $p_i=\sum_z[z]^{ik}$ over the $2d$
distinct starts. Each $D_{1,i}(z)=z^i$ here. The rank sign is $-1$.
The two unitary torus rows in relative order $(1,1),(2)$ are
$1-R,1+R$ at identity and both 1 at a regular unipotent. Their
trivial character multiplicities are $(1,1)$ and Steinberg
multiplicities $(-1,1)$. Hence

| Element partition | Dual $(2)$                 | Dual $(1,1)$              |
| ----------------- | -------------------------- | ------------------------- |
| $(1,1)$           | $-((1-R)p_1^2+(1+R)p_2)/2$ | $((1-R)p_1^2-(1+R)p_2)/2$ |
| $(2)$             | $-(p_1^2+p_2)/2$           | $(p_1^2-p_2)/2$           |

For $d=1$ and $u=[w]^k$, $v=[\mu/w]^k$, the last row is
$-(u^2+uv+v^2),uv$. This detects incorrect removal of repeated
starts on different slots.

For an individual nonuniform test take instead $a=9$ and the
[ordered 531 tuple](orthogonal-outer-exchange.md#the-first-higher-column)
of the split index 56 or nonsplit index 185 **of P**. Append one
unitary primary of degree three and size one on both sides. Its
negative length-three slot cannot meet the return, so it consumes
the whole other primary. The rank sign is positive and
$\epsilon_P=-\epsilon$. For the four native marks in the linked
order, the values are $\epsilon_P\,p_1$ times

$$
 \tfrac14(3q^4+q^8,\ -q^4+q^8,\ q^4-q^8,\ q^4-q^8).
$$

With a positive degree-three primary instead the same argument
gives $\epsilon_P=\epsilon$ and the sum over the six split starts.

### Two lists on the same primary

Take $a=1$, $t=1$ with positive fork and one unitary free slot
of degree one, size one, exponent k. At $n=4$ use a line return
and one norm primary w of degree one and multiplicity three.
The $+2$ and $-1$ slots both land on it. The quadratic power
of each start for $+2$ is $\kappa(w^{q+1})=\kappa(\mu)=-1$,
so the two starts and the fork denominator give $-1$ together.
The rank sign is positive. In element partition order
$(1,1,1),(2,1),(3)$ the answer is

$$
 -\big([w]^k+[\mu/w]^k\big)\,(q^3+1,1,1).
$$

Indeed the local unitary torus of type $(2,1)$ is the torus of a
rational Borel. Its Green row counts invariant isotropic lines on a
Hermitian three-space. There are $q^3+1$ such lines in total. A
transvection fixes its center and has a tangent plane as fixed
space, while the regular unipotent fixes just its isotropic kernel
line. There is no factor counting three distinguishable copies of w.

### Spinor and embedding phase

In the **original** frame take A the split rank-two index 1,
B a plane, $j=1$ and a single free unitary primary of degree two,
size one, exponent k. Thus $n=5$, $\epsilon=-\epsilon_B$.
Take a line return, a positive degree-two primary z and a negative
degree-two primary w, each of multiplicity one. Formula (6) gives
$k'=k+(q^2+1)/2$, $l'=(o+1)(q-1)/2$. The rank sign $-1$
cancels the frame sign at $o=0$. The value is

$$
 2(-1)^o[z]^{(q^2-1)/2}
 \left([w]^{k'}+[w^q]^{k'}+[\mu/w]^{k'}+[\mu/w^q]^{k'}\right).
$$

Indeed all four positive starts have the same quadratic character,
and their weight is $1/2$. For $H_1=(q^2+1)/2$ the additional
powers on the four negative starts in the displayed order are
$[w]^{H_1}$ times $(1,-1,1,-1)$. Indeed $w^{2H_1}=\mu$,
$\mu^{H_1}=\mu$ and $(w^{H_1})^q=-w^{H_1}$. Reciprocity
preserves this half-power and Frobenius negates it.

There is an exact **connected** check of this conversion. Replace
the line return by one regular primary of length one and sign
$\epsilon_B$, keeping z and w. Use the even element orientation
on this proper nonsquare class. With the displayed ordering of
the four w arguments, remove the common factor
$[z]^{(q^2-1)/2}[w]^{H_1}$ from the spin-twisted result.
The connected GSO expansion gives coefficients
$(-1)^o(2,-2,2,-2)$ in either form. For the swapped row without
the spinor twist and with the original k, removing just
$[z]^{(q^2-1)/2}$ gives $(-2,-2,-2,-2)$ in both orientations.
Indeed the length-one primary permits exactly one start for
each prescribed embedding parity, leaving the four z starts
of weight $1/2$ and rank sign $-1$. The shift (6) converts the
second vector to the first.

### Vanishing and central conditions

Take two nondegenerate fixed symbols, for example the two plane
labels, with any disjoint free primaries. Both extensions give
zero on all nonsquare outer classes. With P degenerate and D
nondegenerate the graph pair instead gives one induced row. These
cases have different degrees and different square outer rules.
In both cases an inadmissible free dual orbit or a violation of (8)
for PGO must still fail. In the plane and fork example with no free
factor, (8) reduces to $2l=0\bmod(q-1)$. Taking $l=(q-1)/2$
negates every nonsquare entry and preserves scalar descent.

## Implementation notes

Use [ordinary rows on all components](orthogonal-similitudes.md#ordinary-rows-on-all-components)
for the complete GO and PGO interfaces. The nonsquare outer selector
also takes signed ordinary extensions. All three routes retain the
original connected coordinates and impose (8) only for the quotient.

The evaluator groups the columns of P by height. It assigns the
doubled and free cycles to the actual primary capacities, preserving
their starting points. Within each block the still unassigned slots
of P can be averaged locally, just as in the [single-symbol calculation](orthogonal-outer-exchange.md#implementation-and-exact-checks).
Only those remaining slots enter the signed character and its Weyl
denominator. The Green function takes **all** slots together.
This follows by fixing the marked positions in (1) before summing
over w. Allocations differing only in the starts of marked slots have
the same Green factors and the same remaining capacities.

For a doubled slot of length L on a split primary of degree f,
the quadratic character is trivial when $L/f$ is even. Otherwise
f is even, so both Frobenius and reciprocal starts give the same
quadratic phase on the original primary. A norm primary has even
$L/f$ and contributes $(-1)^{L/2}$ by taking the norm to degree f.
At the exchanged return the contribution is $(-\delta)^{L/2}$.
For each such slot one can therefore take a single representative
and multiply its weight by the number of starts, two at the return
and $2f$ at a primary. The free determinant slots retain their individual
starts. For example, take the positive rank-four fork with $\rho=(2)$
and a plane P. On a line return with a degree-two GL primary of
multiplicity two, the partitions $(1,1)$ and $(2)$ give respective
weights $4^2/8$ and $4/4$. The quadratic phases cancel in either
partition. The value is $2(1+Q)+(1-Q)=3+Q$ at the identity of
$\mathrm{GL}_2(Q)$ and $2+1=3$ at a regular unipotent, where $Q=q^2$.

The spinor correction (6) acts on the original determinant arguments
and the multiplier. The [regression values](#exact-regression-values)
test each reduction, the two independent signs and the native return
labels.

The proof concerns ordinary GO and full rational PGO at odd q.
It assumes the existing SO, O, GSO and unipotent exchange formulas
in their documented normalizations. It does not identify rows in an
external printed table, construct a class catalog, or address
faithful covering groups or splitting on their rational images.
