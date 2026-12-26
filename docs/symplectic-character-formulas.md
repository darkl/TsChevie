# Symplectic character formulas on rational Jordan classes

This note gives the reductions used by the [ordinary character calculator](unipotent-mixed-values.md).
It covers the split symplectic group, its finite central quotient, its similitude
group and the full adjoint group. The [catalog](projective-symplectic-classes.md)
and the [formula guide](symbolic-deligne-lusztig.md) explain how to supply the marks.

For the four unipotent rows in closed form, see the [theorem and proof](#four-ordinary-unipotent-characters-on-every-rational-jordan-class).

**Statement.** Let $q=p^f$ be a prime power, $f\ge1$, and $n\ge1$. Work with
ordinary complex characters, the split Frobenius and compatible cyclic markings.
Given a valid Jordan parameter on each side, the following rules compute the
value of the labeled irreducible at $g=su$, with $s$ semisimple, $u$ unipotent
and $su=us$. All field and orbit conditions apply **before** evaluation.

| Character input                           | Reduction                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Unipotent row                             | [Restriction to the spectral Levi](#the-local-calculation), then the fixed or exchanged symplectic trace                        |
| Residual unipotent row and GL/U primaries | [Signed induction](#the-local-calculation), in particular every series in characteristic two                                    |
| Odd Sp with a dual negative space         | [Two symbols](#ordered-symbols-and-split-traces), including their [ordering over small fields](#continuation-to-all-odd-fields) |
| Odd GSp with a dual negative space        | [Connected dual calculation](#similitude-series-and-descent), with a pair of ordered rows when needed                           |
| Central quotient                          | Test the central action and use one lift                                                                                        |
| Oscillator and the four-symbol shortcut   | [Closed expressions](#oscillator-and-four-symbol-values)                                                                        |

The inputs taken as known are the finite reductive group results cited below,
the normalized split Springer correspondence and IC matrices, unipotent
character tables **on unipotents**, and rational Levi induction matrices. See
[Green and IC conventions](green-algorithm.md) and [Levi maps](harish-chandra.md).
The proofs concern the passage from these inputs to mixed ordinary values.
They do not prove the external theorems or certify every stored table entry.
The local counting arguments, comparisons across fields and reductions to the
library's normalizations are deductions presented here. No priority claim is intended.

A character label is a choice of representative. The algorithms can admit
equivalent representatives. In particular the small-field ordering below
continues a specified cuspidal convention. It does not identify an independently
numbered pair in an ordinary character table or prescribe a Gelfand–Graev pinning.
For the specified Cayley map and trace-compatible additive character,
the [staircase GGGR proof](symplectic-gggr-staircase.md) computes the
ordered multiplicities for the pure negative cuspidal pair in symplectic
rank $k^2$. Use the [shared selector](symplectic-gggr-staircase.md#using-the-selector),
or its existing [Sp₈](symplectic-gelfand-graev-ordering.md) and
[Sp₁₈](sp18-gelfand-graev-ordering.md) wrappers.
The mathematical statements have no rank bound. An implementation can still
reach its term budget or a limit of exact arithmetic.

## Marks, rational forms and scalar orbits

Write $S=\mathrm{Sp}_{2n}(q)$, $C=\mathrm{GSp}_{2n}(q)$,
$\mu=\nu(g)$ for the similitude, $Z=\{cI:c\in\mathbb F_q^\times\}$,
and $F(x)=x^q$ on eigenvalues. Write $[x]$ for the compatible complex root
of unity of a marked nonzero element, so $[F(x)]=[x]^q$.
An element parameter and a dual character parameter are independent.

**Element data.** The relation $B(sv,sw)=\mu B(v,w)$ pairs the
$x$-space perfectly with the $\mu/x$-space and annihilates all other pairings.
For $x^2\ne\mu$ put $y=x+\mu/x$. A trace orbit of exact length $d$
has sign $\sigma=+1$ if $F^d(x)=x$ and $-1$ if $F^d(x)=\mu/x$.
It contributes rank $dm$ for multiplicity $m$. Its unipotent label
is a partition of $m$. Indeed an isometry on one half determines the
inverse transpose on the other. Return after $d$ steps fixes a half
or interchanges the halves. The respective isometry groups are
$\mathrm{GL}_m(q^d)$ and $\mathrm U_m(q^d)$, with the standard hermitian
form unique up to isometry. Thus only distinct trace orbits may be marked
as separate primaries. This is the primary decomposition in [Taylor].

A root with $x^2=\mu$ has a symplectic eigenspace. For odd $q$ and square
$\mu$ there are two possible rational roots. For nonsquare $\mu$ the
two spaces have equal dimension and are exchanged by $F$. Descent then
gives one symplectic space over $\mathbb F_{q^2}$ with its trace form,
since an invariant pair is determined by one member and the second is its
Frobenius image. In characteristic two there is just one possible root.
In all cases use the full rational unipotent label over the return field.

**Deductions for the catalog.** Over $\mathbb F_{q^d}$ the numbers of
eligible traces of either sign, before imposing exact degree, are
$(q^d-\sigma-r_d)/2$ with $r_d$ the number of roots of $x^2=\mu$
in that field. For the positive sign count nonzero elements, for the
negative sign count the norm fibre of size $q^d+1$. In each case remove
fixed roots and divide by the size of the reciprocal pair. A primary of
degree $e\mid d$ and sign $\tau$ contributes $e$ traces to the pool of
sign $\tau^{d/e}$. Subtract all proper divisors and divide by $d$.
For $N$ orbits and $m_\lambda$ copies of each partition the marking count
is $(N)_{\sum m_\lambda}/\prod m_\lambda!$ with falling factorial. This
counts injections modulo permutations of equal decorations and vanishes
when there are too few orbits. Availability is independent of a torus miss
or cancellation of character terms.

For odd $q$, rescaling a multiplicity form of dimension $m_i$ at an even
Jordan size $i$ by a nonsquare changes its discriminant by $(-1)^{m_i}$
in sign notation. This follows by taking determinants. Odd sizes have
alternating multiplicity forms. One common multiplier acts on **all**
the symplectic blocks. Every multiplier is available by choosing a
similitude on each fixed block and using surjectivity of finite field norms
on the other blocks. On a quadratic return block every base multiplier
is already a square. Thus on passing from $S$-conjugacy to $C$-conjugacy
one takes the orbit of the whole tuple under this single action.
A change of starting member in an exchange preserves discriminants.
In even characteristic the action is trivial because the square map is bijective.

The map $C\to\mathrm{PGSp}_{2n}(q)$ is onto by Lang's theorem for the scalar
torus. Its kernel is $Z$. The image of $S$ is $\mathrm{PSp}_{2n}(q)$,
the kernel of the multiplier square class in $C/Z$. Indeed $g/c$ is an
isometry exactly when $c^2=\nu(g)$. Conjugacy inside that image uses only
isometries and central lifts. It can distinguish labels fused by $C$.

Fix one multiplier in each square class. Two lifts with that multiplier
can differ projectively only by $c^2=1$. In odd characteristic negation
sends $y$ to $-y$ and exchanges the two fixed-root labels, subject to the
common action above. A stable trace orbit is $y=0$, of sign $\kappa(-\mu)$
for the quadratic character $\kappa$, or has degree $2e$ with
$F^e(y)=-y$. Indeed a nontrivial involution of a cyclic orbit is its
half-turn. The latter traces have positive sign since $y^2-4\mu$
belongs to $\mathbb F_{q^e}$ and splits as a square over $\mathbb F_{q^{2e}}$.
There are $q^e-1$ nonzero solutions to the trace-zero equation,
and an orbit of exact degree $2d$ contributes precisely when $d\mid e$
and $e/d$ is odd. Möbius inversion gives
$\sum_{r\mid e,\ r\ {\rm odd}}\mu_{\rm Mob}(r)(q^{e/r}-1)/(2e)$
orbits before exclusion of self-dual roots. Remove the orbit $y^2=4\mu$
at degree two for nonsquare multiplier. If a pool has $f$ fixed orbits,
the invariant selections are the coefficients of

$$
 (1+\textstyle\sum_\lambda z_\lambda)^f
 (1+\textstyle\sum_\lambda z_\lambda^2)^{(N-f)/2}.
$$

Each paired orbit must carry the same partition on both members.
After checking the fixed blocks as well, keep each invariant lift once
and pair off the others. This proves the scalar-orbit count. For
$D=\{c:cg\sim_C g\}$ the projective centralizer has order

$$
 |C_C(g)|\,|D|/(q-1).
$$

The preimage is a disjoint union of transporter cosets, one per $c\in D$,
each of size $|C_C(g)|$. For clarity, $|C_C(g)|$ itself equals the order
of the isometry centralizer times $(q-1)$ divided by the size of the
common multiplier orbit, by the multiplier homomorphism and orbit-stabilizer.
Using the larger stabilizer of $s$ alone could count transporters that move
the unipotent decoration.

## The local calculation

Use unnormalized Deligne–Lusztig induction $R_L^G$ and the usual
Hermitian inner product on finite groups. Put $\epsilon_G=(-1)^{\mathrm{rk}_F G}$.
For the duration of this section letters for algebraic groups denote their
rational points inside sums. Let $d_s f(v)=f(sv)$ on unipotents of $H=C_G(s)$.

**Local rule.** Work on the cover $S$ or $C$. Its semisimple centralizers
and the corresponding centralizers in the Levis below are connected. This
follows from the paired-space decomposition above, with a common multiplier
torus in the similitude case. For each rational $L$-class of $s'$ in the
$G$-class of $s$, choose a transporter taking $s'$ to $s$, and transport
$K=C_L(s')$ and the function $d_{s'}f$ along it. Then

$$
 d_s R_L^G f=\sum_{[s']_L} R_K^H(d_{s'}f)
 \quad\text{on unipotents}.
$$

On the right, functions on the unipotents are extended by zero.
In [MR, Theorem 2.1] the number of transporting elements in this term is
$|H||L|/|K|$. The coefficient $|K|/(|L||H|)$ cancels it exactly.
The remaining two-variable Green sum is local induction at a unipotent.
Changing the transporter conjugates the whole term inside $H$.
This explains why one must count rational Levi classes, rather than
permutations of eigenvectors. The adjoint group is evaluated through its
cover, so connectedness has only been used upstairs.

**Spectral restriction.** Over the algebraic closure scale the chosen
halves of all nonfixed pairs independently and their partners inversely.
The centralizer of that torus is a rational Levi $L_s$ with $C_G(s)\subset L_s$.
It has a single residual symplectic group on the self-dual spaces together
and the paired factors above. Test induction on a function supported on
one rational semisimple section in $L_s$. For that section $K=H$, so the
local rule is the identity. The centralizers of each $sv$ in $L_s$ and $G$
are equal. Their class weights in the two inner products therefore agree.
Adjunction gives $d_s({}^*R_{L_s}^G\chi)=d_s\chi$ on this section.
For unipotent $\chi$, restriction stays in the unipotent series [GM].
The type A semisimple parts here are central and act trivially on unipotent
characters, as follows from their nonzero pairing with trivial-character tori.
Thus if $B_{G,L}[\alpha,\chi]=\langle R_L^G\alpha,\chi\rangle$ the answer is

$$
 \sum_{\alpha} B_{G,L_s}[\alpha,\chi]\,
 \alpha_0(s_0u_0)\prod_i\alpha_i(u_i).
$$

The entries are integers. Central factors of a regular embedding are suppressed
in the unipotent labels. Each return group uses its own field $q^{d_i}$.

**Ordinary rows.** In the dual odd orthogonal space separate the nonfixed
reciprocal orbits of the semisimple parameter. Write their labels as
$(d_i,\sigma_i,\lambda_i,k_i)$ with $m_i=|\lambda_i|$. The marked
residue $k_i/(q^{d_i}-\sigma_i)$ must have $2d_i$ distinct images under
$q$ and negation, with different blocks disjoint. What remains is a
positive odd space and, for odd $q$, possibly a negative even space.
The full centralizer preserves these summands. The Levi obtained from the
nonfixed pairs therefore contains it, including any determinant-reversing
component on the two fixed spaces. The same assertion holds on taking
the preimage of that Levi in the spin cover. The reduction theorem
[DM, Theorem 13.25] and [FT, Theorem 16.4 and §16.6] give the irreducible
as signed induction from the fixed-space core times the indicated type A
unipotents twisted by their determinant characters. The sign is

$$
 (-1)^{\sum_i(d_i m_i-r_i)},\qquad
 r_i=m_i\ (\sigma_i=1),\quad r_i=\lfloor m_i/2\rfloor\ (\sigma_i=-1).
$$

Indeed restriction of scalars preserves rational split rank and the common
similitude adds the same rank on both sides. This step uses no induction
from an even orthogonal pseudo-Levi. In characteristic two the only fixed
root in the dual is 1. Equivalently the special odd orthogonal group maps
to its symplectic quotient on the polar space modulo its radical, bijectively
on finite points. A symplectic map lifts uniquely by adding to each image
the square root of the quadratic-form discrepancy times the radical vector.
The discrepancy has zero polarization so its square root is linear. This
also identifies flags and root subgroups under the very special isogeny.
The Levi case consequently exhausts that characteristic.

**Torus expansion and matching.** In a linear or unitary block expand the
unipotent character in trivial-character torus inductions. The coefficient
at cycle partition $\rho$ is its torus scalar product divided by
$z_\rho=\prod_j j^{m_j(\rho)}m_j(\rho)!$. This is the orthogonal torus
basis in type A [GM], with the unitary scalar product taken for the actual
Frobenius, including its preferred extension sign. Tensoring by a determinant
character restricts it to each torus. Transitivity now appends these cycles
to the residual induction. A relative cycle of length $l$ contributes
a torus slot of length $d_i l$ and sign $\sigma_i^l$ by iterating the
return map. Its determinant argument is

$$
 \prod_{j=0}^{l-1} f_i^j(x), \qquad
 f_i(x)=x^{q^{d_i}}\ \text{or}\ \mu/x^{q^{d_i}}
$$

for positive or negative return, respectively. These are precisely the
eigenvalues on one half. Their product over the whole block is $D_i$.
The negative return gives $D_i^{q^{d_i}+1}=\mu^{m_i}$, so reducing $k_i$
by $q^{d_i}+1$ adds $m_i$ to the multiplier exponent. The corresponding
split relation is $D_i^{q^{d_i}-1}=1$.

To place a length-$k$ slot on an element primary $(d,\sigma)$ requires
$d\mid k$ and slot sign $\sigma^{k/d}$. This follows by applying $F^k$
to one marked eigenvalue. It consumes $k/d$ copies of the primary.
Take each of the $2d$ starting marks once. On a fixed rational root
there is just one mark per chosen root and a slot consumes $k$ planes.
On an exchanged pair $k$ must be even and consumes $k/2$ return planes,
with two possible starts. These conditions are also sufficient. The
orthogonal complements with given multiplicities have a unique semisimple
isometry type by the paired-space description. Thus distinct ordered
point tuples with the required residual spectrum are exactly the rational
Levi positions in the local rule. Each gets its own determinant arguments.
A failure to allocate gives zero on a valid class.

**Residual unipotence.** For each such point, use spectral restriction on
the residual character before local induction. In a Levi section where
all leftover fixed roots coalesce, this reads, with source indices first,

$$
 \sum_{\alpha,\beta}
 B_{M,K}[\alpha,\chi_0]\,B_{H,K'}[1_{\rm slots}\otimes\alpha,\beta]\,
 U_H[\beta,u].
$$

Here $M$ is the residual group, $K$ its spectral Levi, $K'$ includes
the assigned tori, and $U_H$ is the ordinary unipotent table. This is
just linearity applied to the two formulas above. With two fixed spaces,
keep their joint value in the first restriction and induce their local
traces as described below. This prevents the loss of nonprincipal terms.
The reduction uses rational induction even for a nonsplit Levi [GM, Theorem 3.3.7] (see also [BM] for $q>2$).
Deleting a common connected multiplier from the **local unipotent** induction
is valid on invariant functions. Indeed with radical $U$ its induction
variety $\{z:z^{-1}F(z)\in U\}$ is partitioned by rational multiplier.
Each fibre is a translate of the isometry fibre by an element of the
rational Levi, which maps onto the multiplier by Lang's theorem.
Left unipotents preserve the fibres. Right unipotents are conjugated by the
chosen translates. Invariance cancels the index in the averaging denominator.
One has to apply this argument to the entire tuple of local factors.

In characteristic two the isomorphism $g\mapsto(g/c,\nu(g))$ with
$S\times\mathbb F_q^\times$, $c^2=\nu(g)$, is multiplicative by uniqueness
of $c$. It preserves every unipotent decoration and replaces $x$ by $x/c$
and $\mu$ by 1 in all determinant arguments. The extra independent
character contributes $[\mu]^b$. Scalar-triviality is $2b=0\bmod(q-1)$,
equivalently $b=0\bmod(q-1)$. The kernel of $S\to\mathrm{PSp}$ is trivial,
so no restriction on the other residues survives.

## Ordered symbols and split traces

Assume $p$ odd. Set $\delta=\kappa(-1)$ and $D_q=\sqrt{\delta q}$,
positive real or positive imaginary. In a symplectic core of rank $m$
the dual involution has spaces of dimensions $2r+1,2j$ with $r+j=m$.
Use the symbols of [W, §§2.1–2.2, 4.9–4.11]. The positive symbol $A$
is unordered of odd defect, longer row first. The negative symbol $B$
has **ordered** rows of even defect, with the empty rank-zero symbol
allowed in the derivation. A symbol uses increasing beta sets modulo
simultaneously adding one to the entries and prepending zero. Write the
defects $2a+1,2b$ using the signed difference of row lengths. The
cuspidal rank is $a(a+1)+b^2$. Removing the staircases gives two
bipartitions, with the negative symbol's bottom row taken first if $b<0$.
At $b=0$ the order is still significant. At residual rank one the two
unipotent partition labels are identified by their distinct degrees $1,q$.

### The normalization of a local trace

Put $t_h=h(h+1)/2$, $e_h=\sum_{i=1}^h i^2$.
In symplectic rank $l\ge t_h$ use the Springer series with cuspidal
partition $(2h,2h-2,\ldots,2)$ and relative group $W_{l-t_h}$, the
signed permutations. For a relative irreducible $\rho$ let

$$
 Z_{h,\rho}(u;q)=q^{(t_h-e_h)/2}
   \sum_{(C,\xi):u\in C} X_{\rho,(C,\xi)}(q)\,\xi(c_u).
$$

Here $c_u$ is the rational component, with the identity at the split
representative. The IC transition $X$ has diagonal $q^{\dim\mathcal B_u}$.
The shift follows by subtracting this dimension from the exponent
in [W, §§7.2, 13.2]. It is integral since $i^2-i$ is even. On the
cuspidal seed the centralizer has dimension $e_h$ by the symplectic
partition dimension formula (half the sum of squares of the column
lengths, here $h,h,h-1,h-1,\ldots,1,1$). Thus the diagonal shift cancels
and $Z$ equals the cuspidal component character $\xi_h$ there.
Write $\nu_W(w)$ for the product of the cycle signs. In the IC frame
the trace induced from $\xi_h$ with a torus of type $w$ is

$$
 \nu_W(w)^h\sum_\rho \rho(w) Z_{h,\rho}(u;q).                         \tag{1}
$$

This is the generalized Green normalization of [W, §13.2], [B, Corollary
6.5 and Example 6.6] and [T, Proposition 5.6 and Theorem 9.4].
Inverting the character average in [W] gives (1), since signed Weyl
characters are real and orthonormal. The change of action is the
coordinate-sign character to power $h$. It leaves ordinary permutations
unchanged. Equivalently it swaps the two alphabets when $h$ is odd.

**Origin conversion.** Use $X_0=2(u-1)(u+1)^{-1}$, whose linear term
is $u-1$. An even chain of size $2i$ at position $k$ counted from the
largest has $X_0v_l=v_{l-1}$ and antidiagonal
$B(v_{2i-l+1},v_l)=(-1)^{i+k-l}$. Pair odd chains hyperbolically.
This specifies the parity in [S, (2.9.1)] with the square rank-one
transvection as origin. Reversing an even-padded increasing list changes
every index parity together, compensated by a common multiplier $-1$.
To check compatibility with the split restriction in [S, §§4.6–4.10,
4.14–4.15], shorten the last chain of a given even size by taking the
perpendicular quotient of its first line. Indices become $l+1$ in the old
chain while the new half-size is $i-1$, giving exactly the new signs.
Only paired odd chains can intervene before the next even size. Two equal
even chains have opposite forms, so the sum of their first vectors gives
the rational line yielding paired odd chains. Conversely shortening a
hyperbolic odd pair together gives an even pair with hyperbolic multiplicity
form, represented by opposite signs. All unaffected indices keep their
parity. These are the rational fixed lines in the split restriction rule,
which identifies the split origins inductively. In particular the indexing
does not restart independently at each different block size.

On the cuspidal partition $k=h+1-i$. The primitive form in [W, §1.8]
uses $(-1)^{i-1}B((u-1)^{2i-1}v_{2i},v_{2i})$, of sign $\delta^{h-i}$.
Section 3.9 takes the product for odd $i$. The parity of the exponent is
$c_h=1$ for $h\equiv2\bmod4$ and zero otherwise, since it equals
$(h-1)\lceil h/2\rceil\bmod2$. A change of rational label multiplies
this product by $\xi_h(c_u)$. Apply the conversion separately on both sides.

### The formula

For each of $A,B$ keep the doubles fixed and redistribute its $s$ singles,
retaining the longer row first only for the odd symbol. Let $J(L)$ be the
symmetric difference of the upper singles of $L$ with the alternating
subset beginning with the largest. Use the Fourier coefficient

$$
 F(L,L')=2^{-\lfloor s/2\rfloor}
 (-1)^{|J(L)||J(L')|+|J(L)\cap J(L')|}.
$$

This is [W, §2.1] in beta sets. The exponent is the alternating bilinear
form over $\mathbb F_2$ with matrix $I+\mathbf1\mathbf1^t$. Its radical
is zero for even $s$ and the complement direction for odd $s$.
Consequently the displayed averages are self-inverse on precisely the
specified labels. For odd $s$ one can take the even-cardinality representative
of $J$ to obtain the usual intersection pairing.

For each output pair $A',B'$ put $a',b'$ for its half-defect parameters
and $\rho_1,\rho_2$ for its bipartition characters. Define
$H(x)=\max(x,-x-1)$ and

$$
 h_+=H(a'-(-1)^{a'} b'),\qquad h_-=H(a'+(-1)^{a'} b').
$$

Average over the two signed groups of ranks $r-a'(a'+1)$ and $j-b'^2$.
Each pair of class representatives $w_1,w_2$ has weight

$$
 F(A,A')F(B,B')\,
 \frac{\rho_1(w_1)\rho_2(w_2)}
 {|C_W(w_1)|\,|C_W(w_2)|}\,
 \nu_W(w_1)^{a'+b'}\nu_W(w_2)^{b'+[b'<0]+1}.
$$

Here brackets around propositions denote indicators. A signed class
$(\alpha,\beta)$ has centralizer order
$2^{\ell(\alpha)+\ell(\beta)}z_\alpha z_\beta$ by independent signed
rotations and permutations of equal cycles. Append trivial characters
on the first list and quadratic characters on the second. Multiply by

$$
 \delta^{t_{h_+}+c_{h_+}+c_{h_-}}D_q^{e_{h_+}+e_{h_-}}.              \tag{2}
$$

Use the local rule, with the type A lists if present. Leave exactly
$t_{h_+},t_{h_-}$ planes at the two marked roots $+1,-1$ and no other
unassigned planes. Allow an absent block if its required size is zero.
Use (1) on those two factors and ordinary Green values on each free
primary at its partition and return field. For an added cycle of length
$k$ and sign $\sigma$ a quadratic character at $-1$ is
$(-1)^{(q^k-\sigma)/2}=\sigma\delta^k$. On a primary of sign $\tau$
and degree $d$, the index $(q^{dl}-\tau^l)/(q^d-\tau)$ has parity $l$,
so a quadratic power survives precisely an odd relative length. Inversion
and Frobenius then leave it unchanged.

**Large-field justification.** [W, §§3.2, 3.9–3.10, Theorem 5.1] gives
the two Fourier averages as induced trace functions. Section 3.9 supplies
a minus for each selected odd index on both seeds and an additional
$\delta$ on the positive seed. Since $\lceil h/2\rceil\equiv t_h\bmod2$,
the minus signs cancel the induction and global shift
$(-1)^{m-(r-a'(a'+1))-(j-b'^2)}$, since
$t_{h_+}+t_{h_-}=a'(a'+1)+b'^2$. The origin computation yields (2).
The inducing cuspidal function has support only on those two seed blocks.
The local rule gives exactly the allocations above, and (1) supplies their
traces. This uses [W, §13.2] on the fixed spaces only. Free eigenvalues
are carried by the induced tori, so no extra hypothesis about the support
of that proposition is needed.

For $j=0$ both heights are $h=a'$, and (2) is $q^{e_h}$ since
$t_h+e_h$ is even. Each assigned cycle can start at either fixed sign.
Averaging the two sublists cancels $\nu_W^h$ from (1) against the global
twist. Their centralizer denominators become the two separate denominators
by the binomial counts for equal cycles. Hence the almost column on
$X\perp(-Y)$ is

$$
 q^{e_h}\sum_{\alpha,\beta}
 \langle\mathrm{Res}\,\rho,\alpha\boxtimes\beta\rangle
 Z_{h,\alpha}(X;q) Z_{h,\beta}(Y;q).                              \tag{3}
$$

The subgroup ranks are the two residual ranks less $t_h$ each. Negative
ranks give zero. Restriction of signed permutation characters uses the
product of the two ordinary Littlewood–Richardson coefficients by the
wreath-product characteristic map. Additional assigned tori multiply the
two signed symmetric-function alphabets by
$p_l(X)+\sigma p_l(Y)$ for each cycle, with the extra factor $\sigma^h$
from (1). These follow by applying the same averaging to the enlarged
local group. A single central fixed root for a unipotent row can instead
be evaluated directly on the unipotent table.

## Continuation to all odd fields

**Claim and hypotheses.** Equations (1)–(3) with the stated Fourier rule
give the individual ordinary Sp rows for every odd $q$, with the
cuspidal ordering defined below. This is a deduction using the
large-field comparison and signed prime-degree base change. In particular,
the cited preprints [BC] and [GG] are mathematical inputs. We require
the comparison in [W, §5.1] for all sufficiently large extensions in
each fixed odd characteristic. [W, introduction] states $q>2m$.
[TT, §§1.12–1.13] discusses why the numerical cutoff needs care.
We never apply that numerical cutoff. We use the finite group
Harish–Chandra construction [W, §§4.1–4.2, 4.9] in all odd fields.
Its ingredients are induction from rational parabolics and the
rank-one intertwining relations, independent of the geometric comparison
in §3.2. We give the descent of the parameters and of the labeling
explicitly to avoid presuming a small-field character-sheaf comparison.

### Descent of the functions

Fix $q$ and a rank bound. First omit the additional dual primaries.
Denote the candidate by $P_{A,B;q}$. Choose an integer $M$ divisible
by $4p$, the orders of the base groups and tori in use, and the orders
of all finite Frobenius permutations and signed Weyl types in these ranks.
Use arbitrarily large primes $\ell\equiv1\bmod M$ (Dirichlet's theorem)
and put $Q=q^\ell$. Discard any finite set of exceptions, including
the thresholds in [BC]. The extension groups have order prime to
$\ell$ by the order formulas and $Q\equiv q\bmod\ell$.

For every fixed $g$ over the base field,

$$
 P_{A,B;Q}(g)\equiv P_{A,B;q}(g)\pmod{\mathfrak l}
 \qquad(\mathfrak l\mid\ell).
$$

Indeed, the orbit permutations on old eigenvalues are unchanged and all
allocated cycle signs persist. Component discriminants are unchanged over
odd extensions. Equivalently the old cocycle on a split elementary
two-group is raised to the odd power $\ell$. Quadratic characters agree
on the old cyclic groups because the order quotients are odd. The
IC polynomials and the fixed signed class weights reduce term by term.
The chosen root satisfies $D_Q=q^{(\ell-1)/2}D_q$. Quadratic reciprocity,
$\ell\equiv1\bmod 4p$, gives $(p/\ell)=1$, so this factor reduces to one
also for $p=3$. There are only fixed denominators and powers of $q$
to exclude.

Over $Q$ these are irreducibles by [W]. The order-$\ell$ automorphism
permutes the quadratic-unipotent rows, whose number is bounded in fixed
rank by their symbol list. Thus each is stable for $\ell$ sufficiently
large. The signed Glauberman congruence [GG, Lemma 2.2] identifies its
restriction modulo $\ell$ with a signed irreducible downstairs.
There are finitely many such functions. Any candidate recurring
infinitely often agrees with $P_{A,B;q}$ exactly, since a nonzero
difference in a fixed number field has, after clearing denominators,
nonzero integral norm divisible by only finitely many primes. This
applies simultaneously to all elements of the finite group and labels.
The sign is positive. At 1 the large-field generic degree products
[W, §13.9(i)] agree identically with the candidate by equality at
infinitely many field sizes (separate $q\bmod4$ and use $\sqrt q$
as variable). In the degree products powers, differences of distinct
powers in increasing order and sums of positive powers give positive
degrees for $q>1$. Distinct labels cannot coincide by injectivity of
the correspondence for each sufficiently large $\ell$. This proof also
shows independence of the cofinal progression chosen.

**Rational series.** By [BC, Theorem 1.2], signed base change is an
isometry commuting with induction from rational twisted Levis for
sufficiently large auxiliary primes. On a torus it is norm pullback
[GG, Proposition 3.3]. In lattice coordinates the norm multiplies
by $1+F^*+\cdots+(F^*)^{\ell-1}$. Composing with
$((F^*)^\ell-1)^{-1}$ recovers $(F^*-1)^{-1}$, so it preserves the
dual torsion point. Pair the descended character with a torus induction
of nonzero multiplicity, which exists by [DL, Corollary 7.7].
The same multiplicity occurs upstairs. Thus its dual point is an
involution or identity of the designated type. Its negative dimension
and Witt sign are detected over odd extensions because nonsquares stay
nonsquares. The odd complementary space permits adjustment of determinant
to one, so this determines the rational class. Conversely each downstairs
row in these series has a signed base change pairing with such a torus,
hence occurs in the upstairs list. This proves exhaustion without
assuming the large-field classification at the smaller field.

**Cuspidal choice.** Define a cuspidal label by the just established
descent of its ordered large-field row, with the same $D_q$ convention.
It is cuspidal. Sum the upstairs trace over the radical of each proper
standard parabolic. The sum vanishes by cuspidality. Nonfixed field
orbits contribute multiples of $\ell$. The base sum therefore vanishes
by the same norm argument, so the invariant space has dimension zero.
A nonsquare similitude over the base remains nonsquare upstairs.
Diagonal conjugation consequently exchanges the two orders, and the
central sign from [W, §4.11] descends unchanged. This fixes the cuspidal
choice by ordinary traces even when its two rows have rational values.

### Why the order persists inside the induced series

Write $m_0=a(a+1)+b^2$ and $N_1=r-a(a+1)$, $N_2=j-b^2$,
$N=N_1+N_2$. Induce the selected cuspidal $\xi$ in rank $m_0$ with
$N_1$ trivial and $N_2$ quadratic line characters from $P=LU$ in
rank $m$. Denote the induced module by $E$. The endomorphism algebra
has the two signed permutation factors of [W, §§4.1–4.2, 4.9]. Indeed
cuspidality eliminates the other parabolic double cosets by Mackey
decomposition. On the surviving cosets the two line lists must be
preserved, the residual intertwiner is the identity and the intertwining
space has dimension one. The raw generators $T'$ use the signed matrix
representatives in §4.9, which are defined over the prime field.

For any word in these raw generators and $g$ in the base group, the
trace of the word times $g$ is congruent over the two fields. To see
this, expand each intertwiner as its unipotent coset sum, take the
diagonal in the induced model and sum over representatives $x$ of
$P\backslash G$. Replacing the quotient sums by full sums divides by

$$
 |P|\prod_i |U\cap \dot s_i U\dot s_i^{-1}|.
$$

The surviving tuples satisfy
$\dot s_k^{-1}u_k\cdots\dot s_1^{-1}u_1xgx^{-1}\in P$ in the
right-translation convention, and contribute the inducing character
of the Levi projection. The field automorphism preserves the summand.
Nonfixed tuples cancel modulo $\ell$, fixed tuples give the congruent
cuspidal and line characters, and the indices are congruent units by
the same orbit argument. This also proves the comparison for the empty
word.

Normalize $T=CT'$ with $(T-v)(T+1)=0$. For adjacent swaps $C=1$,
$v=q$. At an end node $v$ is a nonnegative integral power of $p$ by
the finite group intertwining lemma [W, §§4.2, 4.9]. A nonidentity
double coset has zero trace on the induced space. Thus both eigenspaces
are present and $v$ is the ratio of the multiplicity of $-1$ to that of
$v$. Over large fields this ratio is a rational function $R(t)$ of the
field size. Sum the degree products of §13.9 with the multiplicities on
the Hecke simples. Those multiplicities are the Weyl ones by deformation
along positive parameters (the two eigenvalues stay distinct).
The ratio depends only on the two symbol lists, also when the cuspidal
orientation is exchanged.

To see that $R(t)=t^d$, take its leading asymptote $A t^d$.
Since $R(p^f)\ge1$, $d\ge0$. The sequence $R(p^f)/p^{fd}$ tends to
$A>0$ inside $p^{\mathbb Z}$ and is eventually constant. The same
degree products work at two distinct odd primes, forcing $A=1$.
Equality at infinitely many points proves the rational identity.

Set $M_k=\mathrm{tr}_E((T')^k)/\dim E$. The two eigenvalues and zero
trace give

$$
 M_2=v/C^2,\qquad M_3/M_2=(v-1)/C,\qquad
 M_3^2/M_2^3=(v-1)^2/v .
$$

The raw congruences (discard primes dividing the base dimension or
nonzero second moment) force the last ratio downstairs to equal
$(q^d-1)^2/q^d$. It is injective for $v\ge1$. Hence $v=q^d$ there too.
For $v>1$ the middle equation forces congruence of the normalizers.
For $v=1$ the quadratic list has
$(T')^2=\delta q^{2(m-N)+1}$ and the selected
$C=q^{N-m}/D_q$ by [W, §4.9]. This explicit choice, together with the
root congruence, resolves the remaining sign. Thus all normalized word
traces agree modulo the auxiliary prime.

For completeness, in [OP, (5.5)–(5.6), Theorem 11] take the parameter
$\sqrt t$, scale adjacent generators by $\sqrt t$ and use cyclotomic
parameters $t^d,-1$. The two diagrams have contents $t^{d+c},-t^c$
for box content $c$. At consecutive entries of contents $x,y$ the diagonal
and swap entries are $(t-1)y/(y-x)$ and $(ty-x)/(y-x)$, with nonstandard
swaps zero. In one diagram consecutive entries cannot occupy the same
diagonal, and different diagrams have opposite signs. Thus for $t>1$
these are rational functions without poles, with removable limits at one.
The limits give the two Young actions and interchange entries across
diagrams. The end generator uses the diagram of entry 1, positive diagram
first. This realizes precisely the bipartition order above.

Let $H_\rho(t,w)$ be the resulting trace of a word in the product algebra
and $X_{\rho,q}$ the actual base constituent of multiplicity module $\rho$.
Decompose the induced module over both fields. The word comparison and
the rational specialization of $H_\rho$ give, by the norm argument,

$$
 \sum_\rho H_\rho(q,w)X_{\rho,q}(g)
 =\sum_\rho H_\rho(q,w)P_{\rho;q}(g).
$$

Here $\rho$ indexes the two bipartitions with the selected cuspidal
data. Words span the split semisimple algebra, so substituting the central
idempotents isolates each $\rho$. This proves the individual labeling,
including a balanced negative symbol whose order is invisible to degrees.
Every noncuspidal symbol lies in one of the induced lists just treated,
so this argument also identifies the cuspidal and induced partitions
of the ordinary rows.

Finally the reduction by [FT] is valid over the base field. Alternatively
apply [BC] to that induction. An extra signed factor has norm exponent
$k(Q^d-\sigma)/(q^d-\sigma)$. The integer quotient is a geometric sum
with alternating signs for $\sigma=-1$ and reduces to $\ell\equiv1$
modulo $q^d-\sigma$. Thus old determinant arguments retain their values.
All rational type A tori keep their Frobenius cycle type by the choice
of $M$. The torus expansion gives the same partition under base change,
and the split-rank sign is unchanged. This proves the reduction with all
free primaries attached. There is no hypothesis $p\ge5$ and no choice
based on complex conjugacy of a pair.

## The exchanged factors

Assume $q$ odd, $\mu$ nonsquare. Remove the free primaries as above.
The remaining space has rank $2r$, with $a^2=\mu$, $a^q=-a$.
It is the trace of a symplectic space of dimension $2r$ over $K=\mathbb F_{q^2}$,
and the rational unipotent parameter is a single $u\in\mathrm{Sp}_{2r}(K)$.
Use unipotent almost columns indexed by defect $2h+1$ and bipartition $\phi$.
Set $m=r-t_h$. The answer is zero for $m<0$. Otherwise $|\phi|=2m$, and
for $x\in W_m$ let $d(x)$ double each cycle length, retaining its sign.

**Return formula.** With the same split IC input as (1), the value is

$$
 R_{h,\phi}(su)=\varepsilon_h q^{e_h}
 \sum_{\psi\in\mathrm{Irr}(W_m)}
 \left(\sum_{[x]\subset W_m}\frac{\phi(d(x))\psi(x)}{|C_{W_m}(x)|}\right)
 Z_{h,\psi}(u;q^2).                                               \tag{4}
$$

In particular the operation on each symmetric-function alphabet sends
$p_i$ to $p_{2i}$. This follows by applying the signed characteristic
map to $p_i(X)\pm p_i(Y)$, and gives the two Adams coefficients used
in the implementation. Evaluate any further local induction in this
return group before substituting $q^2$.

**Proof of the normalization.** We spell out the comparison needed for
the unipotent series. Use the regular embedding into split GSp and the
central-trivial sheaf from the adjoint group. The published inputs are
[Sh, §§1–4, Theorem 6.2 and Remark 6.4], [G, Theorem 2.7 and §§3.2–3.4]
and [TT, §§1.9–1.12]. They supply the indexed unipotent sheaves, the
clean cuspidal support, common scalar for relative induction and
compatibility with powers of the split Frobenius. The connected-centre
comparison is applied to the ambient group. We use the symplectic IC
calculation in its centralizer.

At residual rank $2t_h$ the cuspidal support up to scalars has the same
partition $(2h,\ldots,2)$ on both signs. Each local system is $\xi_h$,
of central value $(-1)^{t_h}$ since it uses the odd indices. Their product
descends through the common diagonal central involution.
The support has codimension $2e_h$ (the extra central dimension in GSp
occurs in both the centralizer and the scalar family). Normalize the
ordinary stalk trace at two identical split representatives to $q^{e_h}$.
For support dimension $d$ the perverse trace has the shift $(-1)^d$,
canceled by the comparison sign $(-1)^{\dim G}(-1)^{\dim G-d}$ of [G].
The normalization agrees with (2) for equal heights. It is coherent under
iteration. At that same rational point the iterated stalk scalar is
$q^{l e_h}$, which determines the isomorphism on a simple sheaf by
Schur's lemma. Hence the comparison scalar at $q^l$ is the $l$-th power
of the base scalar by [G, Proposition 3.4]. For two sufficiently large
odd exponents $l,l+2$ both powers are 1 by the split comparison (3)
and regular embedding. Their gcd is 1, so the scalar is 1. This supplies
an alternative normalization proof for all unipotent defects.

On the adjoint support the plain basis exchange $P$ has order two
and stabilizes the image of the split pair. The two extensions of the
rank-one local system have values $\pm1$ there [Sh, §3.1(a), Lemma 3.2].
Write $\varepsilon_h$ for the actual value. For a fixed characteristic
this is the action on a single geometric local system, independent of
the power of Frobenius by [G, §§3.2–3.3]. Changing the Frobenius
isomorphism scales both stalk traces together. Lang's theorem realizes
the exchange by $z^{-1}F(z)=P$ with $F^2(z)=z$, so the return label is
split at the pure exchange. For a twist $(b,c)P$ in the two component
groups, two steps give $bc$ on the first member and $cb$ on the second.
They have the same character and changing both by the central image
leaves it unchanged. The cuspidal value is therefore
$\varepsilon_h q^{e_h}\xi_h(bc)$. This compares two stalks at each field,
without supposing that a nonsquare remains nonsquare under even extension.

**Proof of localization.** Induce the cuspidal almost column with trivial
torus of signed type $w\in W_{2m}$. Its coefficients on the ambient
almost columns are $\nu_W(w)^h\phi(w)$ by the relative induction theorem
[Sh, §§1.7–1.9, 2.1, 6.4] and the longer-first conversion in (1).
The conversion can also be seen on the split section with one factor
exactly the seed, where all extra torus slots have to go to the other
factor. Equation (3) then isolates (1) after division by $q^{e_h}$.

The two seed spaces consume $t_h$ planes apiece. Each remaining slot
must alternate between $a$ and $-a$ around its cycle. The reciprocal
map fixes either root, so every cycle must have even length and permits
two starts independent of sign. For $w=d(x)$ the number of starts
is $2^{\#\text{cycles}(x)}=|C_{W_{2m}}(w)|/|C_{W_m}(x)|$ by the signed
centralizer formula. Each gives one local induction. To see there
is no further sign, delete the common multiplier as in the local calculation.
Write $F(x,y)=(F_2(y),F_1(x))$ on the exchanged product and choose
radicals with $U_1=F_2(U_2)$. Then $y=F_1(x)v$, $v\in U_2$, and
$x^{-1}F_2F_1(x)\in U_1$. Projection to $x$ identifies the induction
variety with the return variety times the affine fibre $U_2$. Only even
top compactly supported cohomology of the fibre occurs and group
isomorphisms act there by degree one. Thus the local trace is the
return induction. Inverting the ambient character average leaves exactly
the weights in (4), since $\nu_W(d(x))=\nu_W(x)$ cancels the two twists.

### Determining the exchange sign

The principal case is $\varepsilon_0=1$. At $h=1$ take the upper
transvection $J_b$ over $K$, with $b\ne0$, and $g=aJ_b$.
For the negative two-cycle the flag bitrace [Sh, §6.5] counts lines
$\langle v\rangle$ whose plane is $\langle v,gv\rangle$ with
$B(v,gv)=0$, $B(v,g^2v)\ne0$. Indeed the two successive flags
have distinct lines, and the Lagrangians meet in the intermediate line,
the two simple moves of this Coxeter word. The second condition ensures
the motion is nondegenerate. For $v=(x,y)$ these conditions are
$\mathrm{Tr}(ab y^2)=0$ and $\mathrm{Tr}(2\mu b y^2)\ne0$,
equivalently $b y^2\in\mathbb F_q^\times$. For square $b$ this gives
$2(q-1)$ choices of $y$, $q^2$ choices of $x$ and division by $q-1$
for lines. For nonsquare $b$ it gives zero.

The four one-dimensional Hecke traces of the word are $q^2,-q,-q,1$.
The two-dimensional trace is zero (the normalized Coxeter eigenvalues
are opposite, or use (5.5) of [OP]). In the four-member family the
Fourier matrix has positive first row and column, positive diagonal
and other entries negative, all divided by 2. Thus the bitrace is
$q^2-q R_{\rm refl}+\mathrm{St}+q R_{\rm cusp}$.
The reflection trace on a doubled singleton vanishes, and Steinberg
vanishes off the semisimple set. On the split label $2q^2=q^2+qR_{\rm cusp}$,
giving $\varepsilon_1=1$.

For $h\ge2$ take the split return seed in rank $2t_h$. The cuspidal
symbol's singles are $0,\ldots,2h$. Every other column of the family
has smaller defect. Write $A_h(q)$ for their sum at that point,
computed recursively by (4). The special Fourier row is positive
throughout. Its ordinary value is the rational algebraic integer
$(A_h(q)+\varepsilon_h q^{e_h})/2^h$. Fix an odd prime $p$ and use
$q=p^{2^i}$ tending to 1 in $\mathbb Z_2$. All the lower contributions
are rational Laurent polynomials independent of $p$ by induction and
are continuous at 1 in $\mathbb Q_2$. The sign is constant for this
prime. Consequently select the sign for which

$$
 (A_h(1)+\varepsilon_h)/2^h\in\mathbb Z_2 .
$$

Existence follows from the ordinary character. The two candidates differ
by $2^{1-h}$, which is not 2-integral, proving uniqueness and independence
of $p$. This is an exact recursion. It entails no interpolation at a
numerical field size.

## Similitude series and descent

Here $q$ is odd. In $S$ the center acts on the ordered row by
$\epsilon\delta^j(-1)^{\sum m_i k_i}$ at $-I$, where
$\epsilon=(-1)^b$ is the Witt sign of the negative space and $b$ is the
signed half-defect of its symbol. Indeed [W, §4.11] gives the core
sign and each determinant acquires $(-1)^{m_i}$ on that scalar.
This sign must be positive for evaluation on the finite image PSp.
The test is on the whole row. It also covers $j=0$ with sign $\epsilon=1$.

For $C$, take the dual group GSpin. Its derived group is simply connected,
so its semisimple centralizer is connected. In its projection to odd SO
the connected negative factor has type $\mathrm{SO}_{2j}^\epsilon$.
The full inverse image of the **connected** projected centralizer
centralizes the lift. Indeed the commutator with the lift lies in the
central kernel and in the derived group, hence in a finite group, and
the inverse image is connected since the kernel is a torus. The image
cannot meet another component by connectedness. The rational Jordan
correspondence is [Li, Theorem 2.3]. One negative plane is toral, so it
can be entered as an isolated degree-one quadratic coordinate of size
one, for the appropriate torus sign. Two such planes together require
the orthogonal label. Positive rank zero and trivial factors are allowed.

**Choice of lift.** Write $b_0$ for the independent multiplier exponent,
$e=(1-\epsilon)/2$. On a signed torus of the negative factor write
$(d_l,\tau_l)$ for the cycles, $t$ for the number of negative cycles
and $K_l=(q^{d_l}-\tau_l)/2$. The lift contributes

$$
 [\mu]^{(e-t)/2}\prod_l [x_l]^{K_l}.
$$

To check coherence use the character lattice on the isometry coordinates
$e_i$ and the multiplier $e_0$. The dual torsion mark has coefficient
$1/2$ on the negative space coordinates and
$e/(2(q-1))-e/2$ on $e_0$. Apply $q\phi-1$ where $\phi$ sends each
coordinate after the first in a cycle to its predecessor and the first
to the last or its complement $e_0-e_d$. Evaluate at
$x,x^q,\ldots,x^{q^{d-1}}$. A positive cycle gives $K_l$. A negative
cycle gives $-K_l$ and adds $q/2$ to the multiplier exponent.
Replacing $-K_l$ by $K_l$ subtracts one multiplier since
$x^{q^d+1}=\mu$. The total exponent is
$t(q/2-1)+e/2-e(q-1)/2$, congruent to $(e-t)/2$ since $t\equiv e\bmod2$.
The exponent is integral. Changing the frame by one coordinate inversion
adds $1/2$ to the multiplier mark modulo integers, hence the quadratic
multiplier to the answer. In particular one retains the two fork
orientations of a split Weyl class consisting of positive even cycles.

At $cI$, $K_l\equiv d_l(q-1)/2+[\,\tau_l=-1\,]\bmod(q-1)$.
Any supporting torus therefore gives the same scalar exponent

$$
 E_D=\frac{j(q-1)+1-\epsilon}{2},\qquad
 E=E_D+\sum_i m_i k_i+2b_0 \pmod {q-1}.                            \tag{5}
$$

Count the isolated plane in just one of the two lists. The determinant
formula gives $[c]^{m_i}$ on each free block since both halves equal $c$.
Centrality in the induction variety passes this action to its constituents.
Thus PGSp requires $E=0$ and one uses any single lift of a projective class.

**Uniform negative factor.** In the signed coset of product $\epsilon$
let $a_w$ be the scalar product of the selected SO unipotent with its
trivial-character torus induction. Use coefficients $a_w/|C_{W(D_j)}(w)|$,
where the denominator means the centralizer in the even signed subgroup
of the total signed action. It is half the full signed centralizer unless
all cycles are positive of even length. Indeed a negative cycle supplies
an odd commuting element, as does reversal of all signs on a positive odd
cycle. In the exceptional case all rotations, block sign changes and equal
cycle permutations are even. There are then two separate orientations.
The projection is exact when $\sum a_w^2/|C_{W(D_j)}(w)|=1$ by
orthogonality. This includes degenerate labels and families with two
singles by the classical Fourier matrix [P2]. The norm is also checked
in the calculation.

For each such torus append its marked cycles to the rational induction
with the given positive unipotent label. To justify this substitution,
apply connected-center Jordan compatibility with Lusztig induction
[GM, Theorem 4.7.2] to the Levi retaining the positive factor and a
torus on the negative part. In the dual centralizer the operation
induces from that torus on the D factor and is the identity on the
positive unipotent. The relative sign is the product of the split-rank
signs of the ambient group and the dual centralizer, since the two
Levi signs cancel. The negative factor thus contributes $\epsilon$.
The free primary signs are those of the local calculation. Linearity
and the norm-one expansion above prove the formula even for a nonuniform
positive factor.

**Unequal rows of the negative symbol.** Write $\sigma B$ for row
exchange. The regular-embedding stabilizer [Li, Remark 2.4(2a)] is
the order-two subgroup of multiplier characters because the graph
automorphism fixes the unordered nondegenerate symbol. It exchanges
the degenerate labels, so the hypothesis matters. In particular
$X=(\kappa\circ\nu)X$. This proves vanishing for nonsquare multiplier.
By reciprocity the squared restriction norm is
$\sum_{\eta\in\operatorname{Irr}(C/S)}\langle X,\eta X\rangle=2$.
Hence restriction is a sum of two different rows, exchanged by
nonsquare similitude by Clifford theory. The answer on the square coset is

$$
 X(g)=[c]^E\big(\pi_{A,B}(g/c)+\pi_{A,\sigma B}(g/c)\big),
 \qquad c^2=\mu .
$$

Here $\pi$ includes the same free factors by signed induction. To check
the labels, restriction of a torus induction to $S$ is induction from
the intersection torus with restricted character. This follows from
the multiplier fibres used above, or the restriction formula for regular
embeddings [GM]. Conversely inducing that restricted torus function to
$C$ sums its extensions by the tensor identity. On the projected
negative space with unequal rows the two matching extensions differ
by the quadratic multiplier. Hence reciprocity gives twice the Jordan
torus scalar product for the pair. In the ordered transform transposing
the input multiplies a column by $(-1)^{b'}$, by complementing its set
of singles. This doubles even $b'$ and kills odd $b'$. For $2d$ singles
the balanced columns have coefficients
$2^{1-d}(-1)^{|J(B)\cap J(B')|}$. Reversing a balanced output order
adds the sign $\epsilon$ and twists its Weyl character by $\nu_W$.
Combining the two orders thus selects the coset $\nu_W=\epsilon$,
halving the Weyl group denominator. The remaining coordinate sign gives
the Jordan rank sign $\epsilon$. These are precisely the SO torus
coefficients [P2, §§3.2–3.4], with the factor two for restriction.
They determine the pair. Different similarity families have disjoint
principal supports, and differences of balanced subsets include every
two-element vector. Equal signs force the input subsets to differ by
the empty or full set. The same exchange argument with top size
$(s+1)/2$ works for the odd symbol. Free factors retain their labels
by the rational Levi reduction. For at least four singles there are
also columns with $|b'|=2$. The restriction formula retains these,
which the preceding torus comparison alone could not evaluate.

Finally $(-1)^E$ equals the central sign of either summand, so the
choices $c,-c$ agree. A simultaneous change of rational lift interchanges
the summands. To avoid introducing a square-root variable when neither
fixed root is present, evaluate the free determinants on the original
point and combine repeated quadratic powers modulo two. For each retained
$[x]^K$ the normalization subtracts $K$ from $E_D$. Only zero-size
seeds can contribute here. On the surviving signed coset the product
of the quadratic characters at $-1$ is $\epsilon\delta^j$.
Consequently $E_D-\sum K$ is even and its remaining scalar power is
$[\mu]^{(E_D-\sum K)/2}$. This expression is used on the square branch only.

## Oscillator and four-symbol values

Assume $q$ odd. First let $g\in S$. Denote its two fixed blocks by
$X\perp(-Y)$ for unipotent $X,Y$ of ranks $r_+,r_-$ (ranks here are
half the space dimensions). Write $(d_i,\sigma_i,m_i,u_i,x_i)$ for
the other primary data on the **element** side. Set
$k=\sum d_i m_i$, $s_\ast=\prod\sigma_i^{m_i}$ and
$P=\prod [x_i]^{m_i(q^{d_i}-\sigma_i)/2}$.

For a symplectic unipotent $U$ put $l_U=\dim\ker(U-1)$, the number of
Jordan blocks. Let $\eta_U$ be the product, over distinct even sizes, of
the determinant signs of their multiplicity forms relative to the split
origin above. Define

$$
 E(U)=[l_U\text{ even}]\,\eta_U q^{\lfloor l_U/2\rfloor},\qquad
 O(U)=[l_U\text{ odd}]\,\eta_U q^{\lfloor l_U/2\rfloor}.
$$

The empty block has $E=1$, $O=0$ and $l=0$. In the full component
basis the product character has a one on every generator, hence is the
first row in sign-first order. An upper transvection with entry $b$
has $O=\kappa(b)$ in dimension two.

### The oscillator calculation

In the normalization of [L, Theorems B–C and Corollary 11.5], write
$\tau=\pm1$ for the phase determined by the trace $\tau D_q$ on the
split rank-one transvection. The trace on $U$ is $E(U)+\tau D_q O(U)$.
Indeed the Wall determinant uses the induced form
$B(v,(1-U)w)$ on the quotient by the fixed space. On a chain of length
$2i$ use $v_2,\ldots,v_{2i}$ in that quotient. The first antidiagonal
entry is $(-1)^{i+k'}$ at chain index $k'$ counted from the largest,
since the first term is $-B(v_2,v_{2i-1})$. Higher powers of $X_0$
affect only the entries beyond this antidiagonal. The alternating product
cancels the sign of reversal except for that first entry. Including the
Gauss factor $\gamma^{2i-1}$, $\gamma^2=\delta$, the resulting phase is
$\gamma\delta^{k'-1}$. Changing the multiplicity form multiplies the
phase by its determinant sign to the odd power $2i-1$. For two paired
odd chains of length $d$ the two off-diagonal Wall blocks have size
$d-1$ and their determinants agree modulo squares, by
$1-U^{-1}=-U^{-1}(1-U)$. Both the block interchange and the combined
Gauss phase give one. Consequently every two consecutive even chains
cancel in the split phase. The remaining magnitude is $q^{l_U/2}$
and the possible last Gauss factor is $\tau D_q/\sqrt q$. This proves
the claim with the stated rational signs.

On a fixed-point-free summand of rank $r$, [L] gives
$\delta^r\kappa(\det(1-g))$. The negative unipotent block gives
$\delta^{r_-}$ since $\det(1+Y)=2^{2r_-}$. A positive reciprocal pair
over the return field contributes the quadratic sign of $x$ by
$(1-x)(1-1/x)=-(1-x)^2/x$ and norm compatibility. For negative return
write $Q=q^d$. Then $(1-x)^{Q-1}=-1/x$ and the quadratic character of
the norm of $1-x$ equals
$(-1/x)^{(Q+1)/2}=-\delta^d[x]^{(Q+1)/2}$.
The signs $\delta^d$ cancel. Multiplicities count copies since the
nilpotent off-diagonal entries do not affect the determinant. Replacing
$x$ by $-x$ adds the factor $\sigma\delta^d$ per copy. Thus

$$
 \omega_\tau(g)=s_\ast P\delta^{r_-}(E(X)+\tau D_q O(X)),\qquad
 \omega_\tau(-g)=P\delta^{r_++k}(E(Y)+\tau D_q O(Y)).
$$

The even and odd constituents, indexed by $\lambda=+1,-1$, have value
$(\omega_\tau(g)+\lambda\delta^n\omega_\tau(-g))/2$ by the parity
idempotent since $-I$ acts as $\delta^n$ times reflection of the
argument in the function model. They have degree $(q^n+\lambda)/2$.
For the central-trivial parity $\lambda=\delta^n$, nonsquare similitude
interchanges the phases, as seen at a transvection. Induction from PSp
to PGSp is therefore irreducible by the index-two inner product.
It vanishes on the other coset and on the image is the sum over the
two phases. The $O$ terms cancel and the degree is $q^n+\delta^n$.

### Four ordinary unipotent characters on every rational Jordan class

**Theorem.** Let $n\ge2$ and $q$ be any odd prime power. Take the four
symbols in the order

$$
 (0,n\mid1),\quad (1,n\mid0),\quad (0,1\mid n),\quad (0,1,n\mid\varnothing).
$$

Write $[l]_z=\sum_{i=0}^{l-1}z^i$, zero when $l=0$, and
$f(l)=\sum_{1\le i\le\lfloor l/2\rfloor}q^{2i-1}$.
Let $l_i$ be the length of the partition of $u_i$. Define

$$
 \begin{aligned}
 A&=f(l_X)+f(l_Y)+\sum_{d_i=1}\sigma_i[l_i]_{\sigma_i q},\\
 B&=[l_X]_q+[l_Y]_q+2\sum_{d_i=1,\ \sigma_i=1}[l_i]_q-1-A,\\
 C_0&=s_\ast E(X)E(Y),\\
 D&=s_\ast q\,O(X)O(Y).
 \end{aligned}                                                     \tag{6}
$$

The four individual ordinary values, in the displayed order, are

$$
 \frac12
 \begin{pmatrix}
  1&1&1&1\\
  1&1&-1&-1\\
  1&-1&1&-1\\
  1&-1&-1&1
 \end{pmatrix}
 \begin{pmatrix}A\\B\\C_0\\D\end{pmatrix}.                        \tag{7}
$$

For the uniform projections put $D=0$ in (7). This convention is the
projection in the ambient group, even if a particular value is zero.

**Proof.** The three defect-one symbols give the signed reflection
representation, the inflated standard representation of the permutation
group and the product of coordinate signs, respectively. This follows
by subtracting the staircases, giving
$((n-1),(1))$, $((n-1,1),\varnothing)$ and $(\varnothing,(n))$.
The defect-three symbol gives the trivial relative character in rank
$n-2$. The three singles are $0,1,n$. The alternating subset is
$\{0,n\}$, and the differences for the other three rows are the three
nonzero elements modulo complements. Their alternating form pairs
different nonzero elements to one. Substitution in the symbol Fourier
rule gives exactly (7). The torus span consists of the defect-one
columns by ordinary Weyl orthogonality [P2], proving the projection claim.

We compute the columns explicitly. The following is the spectral
restriction proof written in the almost basis. In the principal
average, intersect a marked rational torus with the section of $s$.
Equivalently average over the rational torus types of $H$, weighting
their local Green functions by the ambient Weyl character of their
total action. Indeed for each type of $H$ the number of ambient
identifications modulo local ones is the ratio of their rational Weyl
centralizers. This follows by taking one conjugating element, composing
with the rational ambient normalizer and identifying elements differing
by the local normalizer. Both contain the same torus, and the resulting
orbit is exactly the marked points of that local type. This cancels
the ambient denominator. For the fourth column the same argument
applies after reserving one plane on each fixed sign for the two
seeds in (2). Equivalently the remaining signed cycles are assigned
as in the local rule. For $c$ identical relative cycles of length $l$
in a free primary, the ambient denominator contains
$(2d_i l)^c c!$. Each cycle admits $2d_i$ starts. Multinomial choices
of slots between primaries thus leave $l^c c!$, the type A denominator.
A relative permutation $v_i$ with cycle lengths $l$ gives signed cycles
$(d_i l,\sigma_i^l)$. These are exactly the GL and unitary factors
of the spectral Levi, over $q^{d_i}$. Their trivial-character Green
averages are one, on **every** unipotent partition.

The trace of the signed reflection representation is additive across
the blocks. On the two fixed blocks it gives $f(l_X)+f(l_Y)$ by the
type C Springer reflection multiplicities [So, §3.6]. All these
multiplicity spaces have trivial component action. On a free block the
trace is zero for $d_i>1$, otherwise $\sigma_i$ times the number of
fixed letters of $v_i$. The linear Green average weighted by that
number is $[l_i]_Q$ at $Q=q^{d_i}$, by inducing the trivial character
from the line parabolic and counting invariant lines. Indeed the
permutation character on the Weyl side is induced from the stabilizer
of one letter, so transitivity gives this parabolic average.
The unitary Green polynomials on a cycle partition are the same
polynomials at $-Q$ [TV, §4]. This proves the first line of (6).

On signed letters the Weyl permutation character is the sum
of the trivial, reflection and inflated standard characters. Split
functions on the signed letters into their even and odd parts to see
this decomposition. Induction from the line parabolic again gives the
permutation action on rational lines. Every line is isotropic, and a
stable one must be an eigenline with rational eigenvalue. Thus each
fixed block contributes $[l]_q$ and only positive degree-one pairs
contribute another $2[l_i]_q$. Subtracting 1 and $A$ gives $B$.

The coordinate sign on a free primary is always $\sigma_i^{m_i}$.
On a symplectic unipotent, [P1, Proposition 4.9 and Corollary 4.11]
identifies the coordinate-sign average with the mean of the two full
oscillators. The quadratic torus characters there are evaluated at
identity on this section. The mean is $E$, proving the third line.
In rank one the same calculation is the average and half-difference
of the split and nonsplit rank-one Green functions, giving 1 and the
Steinberg value, respectively.

For the last line we need $Z_{1,\mathrm{triv}}(U;q)=O(U)$ in every
positive rank $r$. Here is a sign check independent of the choice of
name for one oscillator. The two even Weil constituents have dual
positive rank zero and ordered negative symbols $(r\mid0)$ and
$(0\mid r)$ by [P1, proof of Proposition 4.9, (4.10)] and the
torus identification above (in rank one these are the two halves of
quadratic split induction). Subtract these ordered rows on a unipotent.
In the two-single Fourier transform only the two columns of half-defect
$\pm1$ survive, each with coefficient of magnitude one. Only $b'=-1$
can place the seed in the positive space. Its relative character is
trivial in rank $r-1$. Its coordinate sign cancels (1), and (2) is
$\delta D_q$. On the oscillator side the difference is
$\pm D_q O(U)$ by parity projection. Hence $Z_{1,\mathrm{triv}}=\pm O$
with a single sign for that rank. On the split regular class the sign
is positive. Indeed in the split Springer symbol rule for type C
the two pairs on $(2r)$ are the singleton entry $r$ in the upper
or lower row. The lower placement gives the nontrivial component
character and, after removing the lower offset one, the relative
bipartition $((r-1),\varnothing)$. Its IC diagonal is 1, the height-one
shift is zero, and the split component is identity. Also $O=1$ there.
This fixes the sign without comparing different ranks.

Thus (3) for the trivial relative character gives $qO(X)O(Y)$.
If either space is empty there is no allocation and the expression
is zero as required. The coordinate twist of the remaining cycles
is $\nu_W$ by $h=1$. It cancels locally on both fixed blocks and
contributes $\prod_i \sigma_i^{m_i}$ on the free ones. This proves
$D$ and completes the proof of (6)–(7).

**Rational signs and variants.** On two upper transvections the last
column is $q\kappa(bd)$ and $A=C_0=0$, $B=1$. The fourth row is
$(q\kappa(bd)-1)/2$. Twisting just one plane reverses $D$ and is
invisible to all three uniform columns. On larger transvection blocks
with no free primaries the corresponding magnitude is $q^{n-1}$.
For PSp all four rows descend, since the central sign of a unipotent
row is one. For GSp the unipotent extensions restrict to those four
rows by regular embedding [G, Lemma 4.4]. The center acts trivially so they
descend to PGSp. On the square coset apply (6) to $g/c$ and any
simultaneous rational lift. Replacing $c$ by $-c$ interchanges the
blocks. Simultaneous nonsquare scaling changes each $\eta_U$ by
$(-1)^{l_U}$ since odd Jordan sizes have even multiplicity. Hence
neither of the nonzero products changes.

On the nonsquare coset use the actual $\mu$-reciprocal pairs. In (6)
replace the two $f$ terms and the two fixed line counts by zero.
Replace $E(X)E(Y)$ and $O(X)O(Y)$ by $E(U;q^2)$ and $O(U;q^2)$ on
the single return label, using the empty convention if necessary.
Indeed every doubled cycle has length greater than one and unchanged
sign. It contributes no rational eigenline or reflection trace.
Its sign average is the coordinate-sign average at $q^2$. For
the fourth column (4) with $h=1$ and trivial $\phi$ gives exactly
$qO(U;q^2)$, and the free factors have the same twist as before.
This proves the assertion on the additional rational coset.

## Scope and checks

Use the [character guide](unipotent-mixed-values.md) for the typed
entry points. The statements concern supplied parameters of the split
groups. A degree, orbit size, sign, partition or residue in these formulas
must satisfy its class or character condition. In particular Sp marks
its two rational roots literally by $1,-1$. A projective mark carries
a compatible scalar frame. The same representative expressed in a
different chart requires transforming the eigenvalues as well as the
label. No class enumeration at a chosen field size is required for
the symbolic formulas.

**Coverage argument.** In the quotient of the eigenvalue set by reciprocal
pairing every orbit is either free, a fixed root, or the exchanged pair
of fixed roots. The product of the indicated local labels, modulo exactly
the actions in the first section, therefore supplies the element cases.
On the dual side, removal of all free primaries leaves only the positive
factor in characteristic two. In odd characteristic use the positive
symbol and all ordered even symbols for Sp, including both orders at
defect zero unless identical. For GSp use the projected positive factor,
the empty, toral or larger negative factor, and the multiplier character.
Every lift is obtained this way since the rational central torus acts
transitively on the set of lifts of a fixed rational dual point. Stabilizers
can give duplicate parameterizations. For central quotients, inflation
identifies the irreducibles precisely with those trivial on the kernel.
These arguments prove the case division. They do not assert uniqueness
of the supplied coordinate tuples.

**Finite checks.** The following are regression targets for small
label inventories. Each entry counts ordinary rows and rational classes.
The last column separates classes by multiplier square class in PGSp.

| $q$ | Rank | Sp  | PSp | GSp | PGSp | Square + nonsquare |
| --- | ---- | --- | --- | --- | ---- | ------------------ |
| 2   | 2    | 11  | 11  | 11  | 11   | 11 + 0             |
| 2   | 3    | 30  | 30  | 30  | 30   | 30 + 0             |
| 3   | 2    | 34  | 20  | 38  | 25   | 15 + 10            |
| 3   | 3    | 141 | 74  | 138 | 76   | 50 + 26            |

The audit evaluates identity degrees and their sums of squares, tests
central-trivial selections and compares the catalog totals. Counting
symplectic bases gives order $q^{n^2}\prod_{i=1}^n(q^{2i}-1)$ for Sp
(choose a nonzero vector, a partner of pairing one, then a basis of
the perpendicular). Divide by $\gcd(2,q-1)$ for PSp, multiply the Sp
order by $q-1$ for GSp, and use the Sp order for PGSp.

A mixed check of (6) uses a two-dimensional transvection on each sign,
a positive degree-one primary of partition $(1,1)$ and a negative
degree-one singleton. In rank five the columns are
$(q,q+3,0,\mp q)$. With a single exchanged return transvection the
corresponding answer is $(q,q+1,0,\mp q)$. The top sign uses the split
mark. In characteristic two the rank-three test at $q=4$ compares
both projective routes for a residual cuspidal row with a degree-one
unitary factor. The two marks on partition $(4)$ give
$1\pm2(\zeta_5+\zeta_5^{-1})$ for the marked primitive argument.

See the [two Sp₄ checks](unipotent-mixed-values.md#two-symbolic-checks-in-sp₄)
for the published transvection value and the independent derivation
from the anisotropic-plane model. The guide also records the scope of
[ordinary table checks](unipotent-mixed-values.md#reduction-and-independent-checks).
Those comparisons test particular rational columns. Neither label counts
nor internal consistency checks identify all entries with an independently
numbered ordinary table. The field comparison fixes a continuation of
the ordered cuspidals. A comparison with any other pinning needs its own
normalization argument.

## Ordinary checks with an exchanged return factor

These checks concern supplied odd-characteristic GSp and PGSp classes.
They add independent parabolic deductions to the tests, rather than a new
runtime formula or a correspondence with external ordinary-row numbers.

### Which class-side factors occur

Let s have nonsquare multiplier μ. The involution on its eigenvalues is
x ↦ μ/x. A nonfixed pair and its Frobenius orbit give a GLₘ(qᵈ) or
Uₘ(qᵈ) factor. A fixed eigenvalue satisfies x²=μ. There is no such
eigenvalue in the base field: the two roots ρ,−ρ form one quadratic orbit. Their
eigenspaces are symplectic, have equal even dimension 2r, and Frobenius
exchanges them. Choosing the first member identifies the rational isometry
centralizer of that pair with Sp(2r,q²). Thus

$$
 C_{\mathrm{Sp}}(s)^F =
 \prod_i\mathrm{GL}_{m_i}(q^{d_i})
 \times\prod_j\mathrm U_{m_j}(q^{e_j})
 \times\mathrm{Sp}_{2r}(q^2),                                      \tag{8}
$$

with the last factor optional. This is also
[Feng–Li–Zhang v2, §3.2 and Lemma 3.1](https://arxiv.org/pdf/2011.08476v2#page=8),
translated from polynomial degrees to the trace-orbit degrees used here.
In GSp there is one common multiplier, not an independent multiplier on
each factor. In particular there is no orthogonal **class-side** factor
to supply on this branch. The even orthogonal factor in an ordinary
character parameter is on the dual, character side.

Every base-field scalar is a square over F\_(q²). Consequently the common
base-field similitude does not fuse the two discriminants of a rational
Sp return label. The existing q² return labels must be retained.

### Line induction in every return rank

Let r≥1. On a (4r+2)-space take a paired pair of eigenlines with
distinct $x,y\in\mathbb F_q^\times$, xy=μ, and an exchanged 4r-space as above, carrying
an arbitrary rational unipotent return class v∈Sp(2r,q²). Let χ₀ be
a unipotent character of GSp\_(4r) in its stated extension convention.
For a determinant character η and multiplier character ω, assume the full
dual centralizer is the inducing Levi. Equivalently use the existing
full-or-isolated-quadratic condition for its single free plane.
Then the ordinary row induced from η⊗χ₀ at the line parabolic has value

$$
 \omega(\mu)\bigl(\eta(x)+\eta(y)\bigr)\,\chi_0(s_0v).                \tag{9}
$$

**Proof.** The character-side reduction in the local calculation identifies
this ordinary row with Harish–Chandra induction; the split-Levi sign is
positive. The finite induced-character formula sums over stable isotropic
lines. The exchanged space has no rational eigenvalue, so contributes no
such line, even with nonidentity v. The only two lines are the x and y
lines. Their perpendicular quotients both carry s₀v. The two determinants
are x and y, proving (9).

For χ₀ trivial the last factor is 1. For χ₀ Steinberg it is zero when
v≠1, and otherwise it is

$$
 (-1)^r q^{2r^2}.                                                  \tag{10}
$$

Indeed Steinberg vanishes on nontrivial unipotence. Its semisimple value
is $\epsilon_G\epsilon_C$ times the p-part of the centralizer order. The split ranks,
including the common scalar torus, are 2r+1 and r+1; the p-part of
Sp(2r,q²) is q^(2r²). This proves the sign and power in (10).
The exact tests use return ranks two and three, including both
transvection marks. This is an ordinary nonunipotent series after η
is selected, rather than just another unipotent-row identity.

### A nonuniform cuspidal family in every ambient rank

Let τ be the canonical GSp₄ extension of the cuspidal unipotent B₂ row.
On an exchanged regular Sp₂(q²) return its two values, in the native
labels 2(11),2(2), are

$$
 c_+(q)=(1+q)/2,\qquad c_-(q)=(1-q)/2.                              \tag{11}
$$

The ordered input (11) follows from the height-one bitrace and Fourier
calculation in [the exchange-sign proof](#determining-the-exchange-sign).
It is not selected by fitting an unordered ordinary-table pair.

For m≥1 use the split Levi GL*m×GSp₄ in GSp*(2m+4). Induce
(η∘det)ν⊗τ, and twist by ω∘μ, where ν is a GL_m unipotent character.
Assume again that the full dual centralizer is this Levi, as enforced by
the character domain. On the class take a paired x,y primary, xy=μ,
with unipotent partition λ on the x-space E and the inverse transpose
on its paired space, together with the exchanged return in (11). Then

$$
 c_\pm(q)\omega(\mu)
 \sum_{k=0}^m\ \sum_{\substack{U\le E,\ uU=U\\\dim U=k}}
 \eta(x^k y^{m-k})\
 \nu\!\left(xu|_U\ \oplus\
       y(u|_{E/U})^{-t}\right).                                   \tag{12}
$$

**Proof.** Apply the induced-character formula to stable isotropic
m-spaces W. Primary decomposition splits W into its x, y and exchanged
parts. An exchanged part has even rational dimension and is isotropic,
so has dimension zero or two. In the latter case the residual four-space
has only the x and y primaries, each of dimension two. Its semisimple
centralizer is contained in the proper split GL₂ Levi. The spectral
restriction identity proved in the local calculation expresses τ on that
section by its Harish–Chandra restriction, which is zero by cuspidality.
Thus these spaces contribute zero.

When the exchanged part is zero, maximal isotropy in E⊕E\* gives exactly
W=U⊕Ann(U), for a unique invariant U≤E. The quotient four-space retains
the same exchanged return and rational mark. On W the matrix is the
one displayed in (12), and its determinant's semisimple part is
x^k y^(m−k). The unipotent determinant is one. Substituting (11) proves
(12), with no additional multiplicity.

For ν trivial, the inner factor is the number N\_(λ,k)(q) of invariant
k-spaces. At λ=(1^m) it is the Gaussian binomial; at λ=(m) it is one,
since a single Jordan block has one submodule of each dimension.
At λ=(2,1) the four numbers are 1,q+1,q+1,1: the middle two counts
are the projective lines in a two-dimensional kernel and its dual.

For ν Steinberg and λ=(1^m), multiply the Gaussian binomial by
q^[k(k−1)/2+(m−k)(m−k−1)/2], the p-part of the split $\mathrm{GL}_k\times\mathrm{GL}_{m-k}$
centralizer. For λ=(m), Steinberg vanishing leaves only k≤1 and
m−k≤1. These give independent expected polynomials for a second row
and exact zero tests.

The tests compare typed character arguments and all polynomial
coefficients before choosing a field. They use m=1,2,3,4 and both marks,
as well as the mixed free partition (2,1). The q=3,5,9,25 specializations
are secondary phase checks; there is no extra field-size hypothesis.
The full-orbit and descent conditions may make a particular row family
empty in a small field; that is its character domain, not an added bound
on the formula.

### Projective descent and the audit boundary

The row in (12) has scalar character η(z^m)ω(z²), since ν and τ are
central-trivial. It descends to PGSp exactly when this character is trivial.
For calibrated exponents k,s this is mk+2s≡0 (mod q−1). The quotient
value is the value on one lift, with no sum over scalar lifts.

In the test at q=5 take x=1, μ a marked generator with phase 1/4,
ρ of phase 1/8, and exponents (k,s)=(1,1), with m=2. At λ=(1,1)
the two values are −18 and 12; at λ=(2) they are −3 and 2. The
symbolic comparisons precede these checks. Relifting by a scalar of
phase 1/4 preserves both values and the common descent condition.

No additional formula or dispatch gap was found on this tested domain.
This does not independently verify every ordinary entry in higher-defect
series. In particular, independent values with both a nonprincipal
higher-rank residual row and nontrivial allocated GL or unitary cycles
remain a verification target. External GGGR/table label calibration and
enumeration of ordinary row families are separate from evaluation of
the supplied internal labels.

## Higher-defect ordinary induction from a known unipotent column

This check uses a **degree-one** symplectic return and a split GL factor.
The quadratic-exchanged trace remains outside this independent comparison.
The ordinary evaluator, its class adapter and the supplied-label domain
are unchanged.

### Independent input and ordinary labels

Let τ be the unipotent cuspidal character B₆ of Sp₁₂(q), for odd q,
and its unipotent GSp₁₂ extension. Its symbol is (0,1,2,3,4 | empty),
of defect five. The extension is central-trivial and restricts
irreducibly; see [G, Lemma 4.4] and the regular-embedding discussion above.

The tests take these values directly from the committed
[CHEVIE reference](https://github.com/darkl/TsChevie/blob/50cdf01665a8b634d77692c3f554538719d0316c/test/fixtures/oracles/classical-sp.json),
generated by `scripts/oracles/classical-sp.jl` from Chevie.jl revision
`a0a6890387c924be4e12cf6857c9ede87456be10`:

| Rational unipotent label of u₀ | τ(u₀)            |
| ------------------------------ | ---------------- |
| `4422(11,2)`                   | 0                |
| `4422(2,2)`                    | q⁷               |
| `422211(11,11)`                | q⁷(q−1)²/4       |
| `422211(11,2)`                 | q⁷(q−1)²(1−2q)/4 |

These are externally computed unipotent inputs. The propagation formula
below is a separate proved deduction. The reference encodes q=v²:
for example its v¹⁴ term is q⁷, not q¹⁴. Tests pin the source symbol,
named columns, coefficient basis and revision before comparing an
ordinary value. They do not call a production value, induction,
Fourier or local-trace helper to construct the expectations.

### A cuspidal parabolic propagation formula

**Statement.** More generally let τ be any central-trivial cuspidal
unipotent character of $\mathrm{GSp}_{2r}(q)$ for which its unipotent values are
supplied. Put $G=\mathrm{GSp}_{2r+2m}(q)$ with m≥1 and use the split Levi
$\mathrm{GL}_m\times\mathrm{GSp}_{2r}$. Take a GL_m unipotent character ν, a determinant
character η and multiplier character ω. Assume the full dual
centralizer is this Levi, with the recorded full-orbit condition.
Then

$$
 \chi=\operatorname{Ind}_{P^F}^{G^F}
       ((\eta\circ\det)\nu\boxtimes\tau)\,(\omega\circ\mu)             \tag{13}
$$

is the corresponding ordinary irreducible by [DM, Theorem 13.25].
Here the inducing character is inflated from the Levi.

On the element side, let E have dimension m, let u_E be unipotent,
and choose distinct x,y,ρ∈F_q^× with xy=ρ²=μ.
In the orthogonal direct sum of E⊕E\* and a symplectic 2r-space put

$$
 g=(x u_E)\oplus(y u_E^{-t})\oplus(\rho u_0).
$$

Then, with k=dim U,

$$
 \chi(g)=\tau(u_0)\omega(\mu)
 \sum_{\substack{U\le E\\u_EU=U}}
   \eta(x^k y^{m-k})
   \nu\!\left(xu_E|_U\oplus y(u_E|_{E/U})^{-t}\right).              \tag{14}
$$

**Proof.** The finite induced-character formula sums over stable isotropic
m-spaces W. Primary decomposition splits W into its x, y and ρ parts.
Write j for the dimension of the ρ part. If j>0, the residual symplectic
2r-space has an x,y pair of multiplicity j and a ρ space of rank r−j.
Its semisimple centralizer is contained in the proper split Levi
$\mathrm{GL}_j\times\mathrm{GSp}_{2r-2j}$.

Here is a direct explanation of the required cuspidal vanishing. Write
h=sv in that Levi and V for its parabolic unipotent radical. Since the
semisimple centralizer lies in the Levi, s has no eigenvalue one on
any root space of V. On each quotient of a Levi-stable central filtration
of V, the linear operator 1−Ad(sv) is therefore invertible: s and v
commute, with v unipotent. Solving along the filtration shows that
every h z, z∈V^F, is V^F-conjugate to h. The defining average for
Harish–Chandra restriction at h is consequently τ(h). Cuspidality
makes that restriction zero. Thus the terms with j>0 vanish.

For j=0, maximal isotropy in E⊕E\* gives W=U⊕Ann(U), with a unique
u_E-stable U. The residual symplectic quotient retains exactly u₀ and
its rational label. Its scalar ρ acts trivially in τ. The source
GL_m matrix is the one in (14), and its determinant's semisimple
part is x^k y^(m−k); the unipotent determinant is one. Each U occurs
once. This proves (14) without any large-field hypothesis.

For ν trivial, the inner weight counts invariant subspaces. For m=2
the counts are (1,q+1,1) at identity unipotence and (1,1,1) at a
single Jordan block. For ν Steinberg the corresponding weights are
(q,q+1,q) and (0,1,0). Indeed the split regular GL₂ trace is one,
whereas at a scalar its Steinberg degree is q; it vanishes at
nonidentity unipotence. These four small count vectors give the
literal expected coefficients in the tests. In particular the
middle Steinberg weight at identity unipotence includes all q+1
stable lines.

### Checked scope and scalar descent

The tests apply (14) with r=6 and m=1,2 to the four named columns
above and the trivial/Steinberg GL rows. Thus they test positive
GL₂ cycles allocated both into the free primary and into the
symplectic return; cuspidality cancels the latter allocations.
All determinant arguments and every rational q coefficient are compared
before choosing a numerical field. Only elementary base-field identities
$F(x)=x$ and $N_{\mathbb F_{q^d}/\mathbb F_q}(x)=x^d$ are used to group the typed arguments.

Since ν and τ are central-trivial, the scalar character is again
η(z^m)ω(z²). For m=2, calibrated exponents (1,−1) give trivial
scalar character at every compatible field. The PGSp test checks one
lift and its scalar relift, without multiplying the value by the
size of a scalar stabilizer.

For example take q=5, μ=ρ=1, and x of phase 1/4. With
u₀ labeled `4422(2,2)`, the ordinary GL₂-trivial row has value
4·5⁷ at identity of the free primary and −5⁷ at its regular class.
The GL₂-Steinberg row has the opposite two values. The q=7,9,25
controls retain exact cyclotomic character phases and use the same
symbolic formula. A positive degree-one free primary is absent at
q=3; its zero availability is checked separately from the valid
zero value on `4422(11,2)`.

This verifies one higher-defect ordinary series using an independent
unipotent input and finite parabolic construction. No missing runtime
case was found in this domain. It does not calibrate external
ordinary-table numbering, GU induction, or a new quadratic-exchanged
B₆ value. The separate [outer O₈⁺ computation](outer-orthogonal-traces.md#the-positive-three-cycle-on-a-four-chain-with-split-fixed-complement)
also uses rational parabolic induction, with a cubic cuspidal GL factor.

## Two-transvection S8(3) regression

For $g=T(1)\perp I_2\perp I_2\perp(-T(b))$, where $T(b)$ is
the upper transvection, the ordered symbols $(0,4|1)$, $(1,4|0)$,
$(0,1|4)$ and $(0,1,4|\varnothing)$ give respectively
$(74,47,-44,-17)$ at $b=1$ and $(47,74,-17,-44)$ at $b=2$.
They correspond to rows 9, 8, 7 and 4 of
[CTblLib 1.3.11, S8(3)](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctosymp2.tbl#L12691).

The column pairs are anchored without comparing those row values.
The mixed centralizer has order 75,582,720 and the cube is the
6+2 involution in column 2. The squares have centralizers
36,733,201,920 and 18,366,600,960 for $b=1,2$, respectively,
selecting square targets 7 and 8, hence column pairs 30–31 and 28–29.
The first centralizer is the product of the two transvection
centralizers, divided by the scalar centre. On squaring, the
$(2,2,1,1,1,1)$ centralizer has radical order $3^{11}$ and
reductive factor $\mathrm{Sp}_4(3)\times\mathrm O_2^-(3)$ or
$\mathrm{Sp}_4(3)\times\mathrm O_2^+(3)$ before that same quotient.

`test/sp8-two-transvection-regression.test.ts` records this alignment
and checks the full symbolic coefficient polynomials from (6)–(7)
before the q=3 table values, for both Sp and PSp. The comparison
includes both negative entries.

## References

Labels in the proofs identify the inputs used. Section and theorem
numbers refer to the linked versions.

- **Taylor** — D. E. Taylor, [Conjugacy in conformal symplectic groups](https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf), primary spaces and simultaneous similitudes.
- **DL** — P. Deligne and G. Lusztig, [Representations of reductive groups over finite fields](https://doi.org/10.2307/1971021), Annals of Mathematics 103 (1976), especially §7.
- **DM** — F. Digne and J. Michel, _Representations of Finite Groups of Lie Type_, Cambridge University Press (1991), Theorem 13.25.
- **GM** — M. Geck and G. Malle, [The Character Theory of Finite Groups of Lie Type](https://doi.org/10.1017/9781108779081), Cambridge University Press, §§3.2–3.4 and 4.7. The classical cases of the Mackey and Jordan comparison theorems are the ones used here.
- **BM** — C. Bonnafé and J. Michel, [Computational proof of the Mackey formula for q > 2](https://arxiv.org/abs/1003.4922), including the classical cases recalled there.
- **MR** — G. Malle and E. Rotilio, [The 2-parameter Green functions for 8-dimensional spin groups](https://arxiv.org/abs/2003.14231), Theorem 2.1.
- **FT** — A. A. Schaeffer Fry and J. Taylor, [Galois automorphisms and classical groups](https://arxiv.org/pdf/2005.14088v3#page=43), Theorem 16.4 and §16.6.
- **Li** — C. Li, [The inductive blockwise Alperin weight condition for symplectic groups](https://arxiv.org/pdf/2005.03916#page=8), §2.F, Theorem 2.3 and Remark 2.4.
- **TV** — N. Thiem and C. R. Vinroot, [On the characteristic map of finite unitary groups](https://arxiv.org/pdf/math/0511220), §4.
- **W** — J.-L. Waldspurger, [Une conjecture de Lusztig pour les groupes classiques](https://www.numdam.org/item/MSMF_2004_2_96__1_0/), Mémoires de la SMF 96 (2004), §§1–5 and 13.
- **S** — T. Shoji, [Generalized Green functions and unipotent classes for finite reductive groups, II](https://arxiv.org/pdf/math/0611415v1), §§2–4, including the combinatorial Springer correspondence.
- **B** — C. Bonnafé, [Actions of relative Weyl groups I, II](https://arxiv.org/pdf/math/0304500#page=30), Corollary 6.5 and Example 6.6.
- **T** — J. Taylor, [Evaluating characteristic functions of character sheaves at unipotent elements](https://arxiv.org/pdf/1403.7606v2), Proposition 5.6 and Theorem 9.4.
- **Sh** — T. Shoji, [Lusztig’s conjecture for finite classical groups with even characteristic](https://arxiv.org/pdf/0712.2296), §§1–4, 6.2–6.5. Remark 6.4 specifies the odd-characteristic application.
- **G** — M. Geck, [On the values of unipotent characters in bad characteristic](https://arxiv.org/pdf/1711.05778v2), Theorem 2.7 and §3. Also [On the computation of character values for finite Chevalley groups of exceptional type](https://arxiv.org/pdf/2105.00722#page=16), Lemma 4.4 on regular embeddings.
- **TT** — J. Taylor and P. H. Tiep, [Lusztig induction, unipotent supports, and character bounds](https://arxiv.org/pdf/1809.00173v5#page=3), §§1.9–1.13.
- **BC** — S. Cotner, [Base change and the Mackey formula in Deligne–Lusztig theory](https://arxiv.org/pdf/2609.22331v1#page=2), preprint v1, Theorem 1.2.
- **GG** — M. Geck, [Character sheaves and Glauberman correspondence](https://arxiv.org/pdf/2612.10910v1#page=3), preprint v1, Lemma 2.2 and Proposition 3.3.
- **OP** — O. V. Ogievetsky and L. Poulain d’Andecy, [On representations of cyclotomic Hecke algebras](https://arxiv.org/pdf/1012.5844), §§5–6.
- **L** — F. Ladisch, [The character of the Weil representation of a finite abelian group of odd order](https://arxiv.org/pdf/2303.09676), Theorems B–C, Corollary 11.5 and §12.
- **P1** — S.-Y. Pan, [Lusztig correspondence and Howe correspondence for finite reductive dual pairs](https://arxiv.org/pdf/1906.01158), §4.
- **P2** — S.-Y. Pan, [Decomposition of the uniform projection of the Weil character](https://arxiv.org/pdf/2007.15768), §3, for the classical symbol multiplicities in Lusztig’s [unipotent character theorem](https://doi.org/10.1007/BF01389170).
- **So** — E. Sommers, [Exterior powers of the reflection representation in Springer theory](https://arxiv.org/pdf/1008.1180), Theorem 2 and §3.6.
