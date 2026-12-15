# Characteristic-two twisted D normalization

## All cuspidal sources

Let $q=2^a$, $a\ge1$. Work in connected even special orthogonal groups.
A non-torus generalized Springer source in this calculation has XSP
defect $m=2j>0$, source rank $n=m^2$, and almost-symbol defect $2m$.
At ambient rank $r\ge n$ its relative Weyl group is $B_{r-n}$.
Write $E$ for a bipartition of $r-n$, $A^-_{r,E}$ for the ordered
nonsplit almost character and $\Gamma^-_{r,E}$ for its generalized
Green function. We use the split-element stalk convention and include
the cuspidal shift $q^{n/2}$ in $\Gamma$.

**Comparison in the library's order.** At every such rank and field,

$$
 A^-_{r,E}|_{\mathrm{uni}}=(-1)^{j-1}\Gamma^-_{r,E}.
$$

At the source the supporting partition is
$(4m-2,4m-6,\ldots,6,2)$ with all refinements one. Put
$D=m(m-1)(m+1)/3$. On Shoji's split representative $u_0$ in the
nonsplit group the two values are $(-1)^{j-1}q^D$ and $q^D$,
respectively. In particular **the ordered D₁₆ value is $-q^{20}$**.
The D₄ value is $+q^2$, agreeing with
[Geck, §§3.8–3.9](https://arxiv.org/pdf/2403.02434v2#page=10).
The change of sign belongs to the comparison with the ordered almost
row. The IC matrix, rational component characters and ordinary
Deligne–Lusztig rows keep their normalizations.

The formula is a deduction below. [Shoji, Theorem 1.5, Lemma 1.8 and
§§3–4](https://arxiv.org/pdf/0712.2296#page=3) supply the comparison up
to scalar, the cuspidal data and induction conventions. His scalar
calculation in Theorem 6.2 and Corollary 6.3 concerns split groups.
For the nonsplit scalar we count rational flags on a single geometric
orbit, then evaluate a folded Hecke trace. This works directly in
characteristic two. The center of even SO is connected here, with
trivial geometric points. The central isogenies with infinitesimal
kernel give the same finite groups and flags.

### Ordered Fourier rows and stalks

We spell out both choices that can introduce a sign. For the classical
family pairing see Lusztig, _Characters of Reductive Groups over a
Finite Field_, §§4.6, 4.18, 4.24, and the even/odd subset realization
in [Aubert–Ciubotaru–Romano, Example 6.5](https://www.cambridge.org/core/journals/compositio-mathematica/article/nonabelian-fourier-transform-for-tempered-unipotent-representations/56A57AF9F70E53984F1E081DFFAF20EA).
We use the ordered beta-set convention of
[Waldspurger, §§2.1–2.2](https://www.numdam.org/item/10.24033/msmf.409.pdf#page=22)
for the combinatorics. Within a family, let $s_0<\cdots<s_{2h-1}$
be the entries occurring just once. Write

$$
 J(\Lambda)=\{i:\ \mathbf1_{\{s_i\text{ in the second row of }\Lambda\}}
                    \ne\mathbf1_{\{i\text{ even}\}}\}.
$$

For almost row $\Lambda$ and actual character $\Sigma$, the Fourier
entry is $2^{1-h}(-1)^{|J(\Lambda)\cap J(\Sigma)|}$. Indeed the
alternating reference row assigns the even positions to the second
row, so moving singles gives these sharp subsets. The parity correction
$|J(\Lambda)|\,|J(\Sigma)|$ in the symbol pairing vanishes because the
almost subset has even size. Actual twisted symbols have defect
$2\bmod 4$ and odd subsets. Complementing their subsets leaves the
entry invariant. Exchanging the almost rows negates it. This also
explains the choice of representative needed to turn the pairing up
to sign into an ordered row. For defect $2m$ the longer row is first
for even $j$, second for odd $j$. The relative bipartition is attached
longer row first before this ordering.

At rank $n$ the cuspidal almost symbol has a single nonempty row
$0,\ldots,2m-1$. Its geometric sheaf is the unipotent cuspidal sheaf
in Shoji's classification, fixed by the graph action. Passing from
split to twisted Frobenius leaves this geometric sheaf unchanged.
The extension ambiguity is precisely why we compute the scalar.
By [cleanness, Lusztig, Theorem 1.2](https://arxiv.org/pdf/1101.0752),
the almost character is supported on this single geometric unipotent
class $C$. There is no extra central translate. Its centralizer has
dimension $2D$, so the Borel fiber has dimension $D-n/2$. The
normalized source function is therefore $q^D Y$, with $Y(u_0)=1$.

Here is the rational labeling in more detail. Number the blocks in
**increasing** size and let $a_i$ be the component acting by the
unipotent block on just summand $i$ in the full orthogonal group.
The parts differ by four, so the connected-group component labels are
the even products, with basis $a_i a_m$ for $i<m$. In the XSP
correspondence of [Shoji, §§3.5(d)–3.7](https://arxiv.org/pdf/math/0611415#page=19)
the entries $(\lambda_i-6)/2+2i=4(i-1)$ for $\lambda_i=4i-2$
give singleton intervals. Moving from alternating rows to all entries
in one row flips every other interval. Thus
$Y(u_{a_i a_k})=(-1)^{i+k}$, with values on products given by the
component character. Complementing all the flips gives the same
character on even products. For $(14,10,6,2)$ its three bits are
$101$. Starting at `[14][10]62(11,11,11)` and using `11`, `2`
as zero and one in binary order, the eight signs of $Y$ are
$+,-,+,-,-,+,-,+$. This fixes the relative signs. Next we identify
the starting point without using a character value.

### A rational flag on the split representative

Put $p_i=2(m-i)+1$, now **largest first**, and take the orthogonal
sum of blocks of dimensions $2p_i$. Use the construction of
[Shoji, §§2.4–2.8 and (2.10.1)](https://arxiv.org/pdf/math/0611415#page=9).
On a block of size $2p$ write $(U-1)e_i=e_{i-1}$, $e_0=0$. The
invariant polar form $B$ has $B(e_1,e_{2p})=1$ and
$B(e_i,e_{2p})=0$ for $i>p$. Invariance gives
$B_{i,k}+B_{i+1,k}+B_{i,k+1}=0$. It yields zero on the last $p$
vectors paired among themselves, ones on the antidiagonal, and
$B(e_p,e_k)=1$ for $k>p$. With $Q(e_{2p})=0$, invariance of
the quadratic form gives $Q(e_i)=B(e_i,e_{i+1})$ for $i<2p$,
equal to one just at $i=p$. These equations are over the prime field.
In particular, for $v=e_{2p}$,

$$
 v,Uv,\ldots,U^{p-1}v
 \quad\text{span a totally singular space of dimension }p,
 \qquad B(v,U^pv)=1.
$$

Indeed the successive leading indices are $2p,2p-1,\ldots,p+1$
and the next vector has coefficient one at $e_p$.

Take $u_0=\bigoplus U$ with the rational structure obtained by
composing split Frobenius with the last block's $U$ alone. The
Dickson invariant of $u_0$ is zero since $m$ is even. The twisting
element has Dickson invariant one, centralizes $u_0$, and exchanges
the two singular lines of the final hyperbolic plane. This is the
smallest-part twist defining Shoji's nonsplit mark in (2.10.1),
expressed by changing Frobenius instead of conjugating by a Lang
element. Thus $u_0$ belongs to the minus form, with precisely the
chosen split mark.

Concatenate the displayed lists from largest to smallest and take the
flag of initial spans, completed by orthogonals. A Borel of connected
even SO is determined through dimension $n-1$, since the two maximal
completions have the same stabilizer in SO. This Borel is rational.
In each block the first $p-1$ pivots shift forward one. The next vector
pairs with the first vector, so its pivot in the self-dual flag is
the opposite of the first. Orthogonality keeps the other blocks out
of that pivot calculation. Hence the relative position of the flag
and its image is the product of consecutive negative cycles of lengths
$p_1,\ldots,p_m$, up to inversion.

### The elliptic flag trace

In $W(D_n)$ the position $w$ is elliptic and of minimal length in
its class. Specifically it is the consecutive-cycle representative
of [Lusztig, §§1.4–1.6, 2.3 and 4.3–4.4](https://arxiv.org/pdf/1003.0412).
Its length and the dimension of the centralizer on the associated
boundary class are

$$
 L=n-m+2\sum_{i=1}^m(i-1)p_i=2D.
$$

The boundary partition in characteristic two is exactly $(2p_i)_i$
with the stated refinements. The determinant of $1-w$ on the
reflection space is $2^m$, since each negative cycle contributes two.
By Theorem 5.2 there, the stabilizer of a pair consisting of an
element of $C$ and a Borel in that position is trivial on geometric
points in the adjoint group, hence also in SO. By
[Lusztig's single-orbit theorem, Theorem 0.2](https://arxiv.org/pdf/1007.5040#page=1),
all such geometric pairs form one orbit. Our flag supplies a rational
point. Between any two rational pairs the unique geometric transporter
is Frobenius fixed. Consequently there is exactly one rational orbit
and it has size $|G^F|$.

Let $t_w(g)$ count rational Borels in position $w$ with their image
under $g$. On $C^F$ it vanishes away from the class of $u_0$ and
$t_w(u_0)=|C_G(u_0)^F|$. With scalar product linear in the first
variable, cleanness therefore gives

$$
 A^-_{n,\varnothing}(u_0)=\langle A^-_{n,\varnothing},t_w\rangle.
$$

This identity isolates the scalar even when many other unipotent
characters have nonzero values on the class.

### Computing the trace at every source

The commuting actions of the finite group and its flag Hecke algebra
on the rational flag module give
$t_w=\sum_\chi \operatorname{Tr}(T_w,E_\chi)\chi$ over actual
principal-series characters. Indeed the trace of the product of the
permutation by $g$ and the orbital incidence matrix counts exactly the
flags in the definition of $t_w$. The inverse orbital gives the same
Hecke traces since each simple incidence matrix is symmetric and
the principal-series Hecke modules have real characters. See also
[Shoji, §6.5](https://arxiv.org/pdf/0712.2296#page=15) for the bitrace
method. In the minus group $W^F=B_{n-1}$. The generator $s_0$ at
the fold expands to the product of the two commuting fork reflections.
Its parameter is $q^2$, and the chain parameters are $q$. This follows
from the two absolute root groups exchanged at the fork and the single
root group at each fixed node.

Read from the folded end. The negative cycles are now $3,5,\ldots,2m-1$.
Each changes the omitted coordinate's sign once, supplying the last
negative singleton since $m-1$ is odd. For a segment of length $h$
following $o$ entries use
$s_o\cdots s_1s_0s_1\cdots s_{o+h-1}$, with empty initial chain
if $o=0$. The segment sends the last coordinate to the negative of
the first and shifts the others. Reversing the coordinate order gives
the flag position up to inversion. The expanded word has length $L$,
so these words are reduced.

The actual principal symbols have defect two. Take the longer beta
set $X$ first, $Y$ second, giving the bipartition of $n-1$ by the
usual staircase subtraction. To see the label alignment, positive
one-hook restriction in [Asai's rule, Lübeck–Malle, Theorem
3.2(a)](https://arxiv.org/pdf/1508.01627v4#page=7) gives exactly the
one-box predecessors of the two Hecke partitions. At type $B_1$
the first component is trivial and the second Steinberg, as seen in
$\mathrm{SO}_4^-(q)\cong\mathrm{SL}_2(q^2)$ for even $q$. At size
two the trivial and Steinberg rows are $((2),\varnothing)$ and
$(\varnothing,(1,1))$, resolving the two possible extensions in each
single component. At size at least three, multiple predecessors recover
the shape by union. A single predecessor comes from a rectangle in one
component and determines that rectangle uniquely. This fixes the order
including which component has $s_0$ eigenvalue $q^2$.

Only $X\sqcup Y=\{0,\ldots,2m-1\}$ contributes to the scalar product,
with $|X|=m+1$, $|Y|=m-1$. Inserting the cuspidal row into the sharp
pairing gives weight

$$
 2^{1-m}(-1)^{|\{y\in Y:y\equiv j\bmod 2\}|}.
$$

Indeed its sharp subset is the even positions for even $j$ and the
odd positions for odd $j$. In the first case the extra complement
within the even positions has even size $m$.

For clarity, the following specialization of the cyclotomic
Murnaghan–Nakayama rule computes the trace without any input from
Green functions. At remaining size $N$, removing the last negative
cycle of length $h$ requires a connected ribbon of that size in one
component $i$. With leg length $\ell$ and bottom-left content $c$
(column minus row), its weight is

$$
 (-1)^\ell u_i q^{N-1+c},\qquad (u_X,u_Y)=(q^2,-1).
$$

Here are the normalization details from [Halverson–Ram, Theorems 2.15
and 2.17](https://arxiv.org/pdf/math/9511222#page=5). Put $v^2=q$.
The segment has one special generator and $2N-h-1$ chain generators,
so rescaling the chain roots from $(v,-v^{-1})$ to $(q,-1)$ gives
$v^{2N-h-1}$. Color one kills disconnected strips. The ribbon factor
is $(-1)^\ell v^{h-1-2\ell}$ times the ratio of the sharp to dull
corner contents with multiplicative content $u_i q^{\mathrm{column}-\mathrm{row}}$.
That ratio is $u_i q^{c+\ell}$. Along the ribbon from bottom left to
top right the additive contents increase by one at every step. In
the alternating sum of corner positions the initial offset contributes
$c$ and the end minus start positions of upward runs contribute their
total length $\ell$. Multiplication gives the claimed weight.

After $t$ removals let $k=m-t$. The next length is $h=2k-1$,
$N=k^2-1$. Both beta sets contain $0,\ldots,t-1$, and the remaining
singles run from $t$ through $2m-1-t$. The only possible move is
$2m-1-t\mapsto t$ within one row. Every smaller target is already
occupied. Thus the trace survives exactly when each of the outer
$m-1$ pairs is split between the two rows. Both middle entries then
belong to $X$. This gives $2^{m-1}$ choices. The leg counts entries
strictly between the endpoints in the moving row, giving $k$ for
$X$ and $k-2$ for $Y$. The bottom-left content is $t+1$ minus that
row's original beta-set length, namely $-k$ or $2-k$. In both cases
the weight becomes

$$
 (-1)^{k+\mathbf1_{\{\mathrm{high\ in\ }Y\}}}q^{k(k-1)}.
$$

Interchanging the two members of a pair changes both the trace sign
and the Fourier sign, since they have opposite parity. Take all high
entries in $X$. Then $Y=\{0,\ldots,m-2\}$, and the Fourier sign is
positive since the number of entries of parity $j$ is $j$ if $j$ is
even and $j-1$ otherwise. The number of choices cancels the Fourier
denominator. This proves

$$
 A^-_{n,\varnothing}(u_0)
 =(-1)^{\sum_{k=2}^m k}q^{\sum_{k=2}^m k(k-1)}
 =(-1)^{j-1}q^D.
$$

At D₁₆ there are $\binom{8}{3}=56$ principal coefficients in the
family. Eight survive, each giving $-q^{20}/8$ after Fourier weighting.
The test computes these traces with the type B Hecke character provider
and checks their group specializations separately. The representative
test constructs the four quadratic blocks over the prime field before
computing any trace.

## Propagation to the relative series

Use [Shoji, Theorem 4.3(i)–(ii) and Corollary
4.4](https://arxiv.org/pdf/math/0611415#page=23) and
[Lübeck–Shoji, Theorem 3.2](https://arxiv.org/pdf/2408.16960#page=30)
for the split stalks. With the prescribed power of $q$ stripped off,
Frobenius acts as the identity on the non-torus relative $B_{r-n}$
modules. Thus there is no further preferred-extension sign on these
modules. The torus source has its own preferred extension, with the
least unpaired entry in the second row. In the perverse convention
of [Shoji, Lemma 1.8](https://arxiv.org/pdf/0712.2296#page=4) the
function used here is
$\Gamma^-_{r,E}=(-1)^{\dim\Sigma}\chi_{A_E}|_{\mathrm{uni}}$,
where $\dim\Sigma=\dim C+(r-n)$. The shift in the Green assembly
is $q^{(r-(r-n))/2}=q^{n/2}$.

**Fourier and branching.** Let $b$ remove a positive one-hook from
either beta set, summing all legal removals. Every such move has sign
+1. The Fourier transform above intertwines $b$ on actual symbols
with $b$ on the ordered almost symbols of fixed nonzero defect.

Here is a local verification. Only the two adjacent integers $x-1,x$
in a removal can change. Denote their multiplicities in the two rows
by $(l,d)$. The possible changes are

| Before  | After   | Fourier calculation                                      |
| ------- | ------- | -------------------------------------------------------- |
| $(0,1)$ | $(1,0)$ | One single changes position with its sharp bit unchanged |
| $(1,2)$ | $(2,1)$ | The same calculation with the complementary row          |
| $(0,2)$ | $(1,1)$ | Sum the two row choices                                  |
| $(1,1)$ | $(2,0)$ | Sum the two opposite-row choices                         |

In the third case the new singles are adjacent and belong to opposite
rows. Their two sharp-bit patterns are 00 and 11. Summing their Walsh
factors gives 2 for the matching patterns and zero for 01 or 10.
The denominator changes from $2^{h-1}$ to $2^h$, canceling the factor
two. The fourth case is the transposed calculation. Same-row singles
give no legal removal and the corresponding sum is zero. All other
multiplicity pairs admit no move. The unchanged singles keep their
sharp bits, since their indices shift by either zero or two. This proves
the identity coefficient by coefficient, including changes of family.
A one-hook preserves the signed row-length difference. Thus the
rows of defect $2m$ remain closed, and the longer-row convention introduces
no additional sign. On the bipartition of the relative B group, this
operator removes one box from either partition.

**Comparison of the two restrictions.** Put
$M=D_{r-1}^-\times\mathbb G_m$ inside the rational line parabolic
of $D_r^-$. Harish–Chandra restriction of $A_{r,E}^-$,
followed by projection to the trivial torus character, is
$\sum_{F\nearrow E}A_{r-1,F}^-$. This follows from the actual
hook rule and the Fourier identity just proved. On the induced
cuspidal character-sheaf complex the same restriction is the relative
Weyl inclusion $B_{r-n-1}\subset B_{r-n}$. Terms in which the cuspidal
source is cut by a proper parabolic vanish by cuspidality. The remaining
multiplicity spaces give $\sum_{F\nearrow E}\Gamma_{r-1,F}^-$.
This is the induction/restriction comparison used in Shoji's Lemma 1.8.
The Frobenius operators introduce no sign on these spaces by
Theorem 4.3(i). The powers from unipotent-radical averaging and the
normalized cohomology cancel. The perverse shift for the removed
one-dimensional torus cancels the change of $(-1)^{\dim\Sigma}$
in the definition of $\Gamma$, leaving positive branching coefficients.
Harish–Chandra restriction at a unipotent
element only uses unipotent values, so both assertions hold after the
displayed restrictions to the unipotent set.

By the comparison theorem write
$A_{r,E}^-|_{\mathrm{uni}}=\zeta_{r,E}^-\Gamma_{r,E}^-$.
The preceding two restrictions and independence of the generalized
Green functions imply
$\zeta_{r,E}^-=\zeta_{r-1,F}^-$ for every box-removal edge.
Independence follows also from their triangular IC transition matrix
and the independent component-character functions.
Every nonempty bipartition has such an edge and every removal path
ends at the source $n=m^2$. The flag trace there gives
$\zeta_{n,\varnothing}^-=(-1)^{j-1}$ since the normalized stalk
takes value $q^D$. This proves the comparison in every relative
rank. The rank-one conversion between the B₁ and A₁ catalog orders
is applied once and introduces no sign.

The remainder of this guide describes independent checks of the first
series. These certificates cover all nonuniform coordinates through
rank nine, including the extra actual cuspidal character at rank nine.

| Rank | Ordinary rows | Actual characters | Nonuniform functions | Certificate                                      |
| ---- | ------------- | ----------------- | -------------------- | ------------------------------------------------ |
| 6    | 31            | 36                | 5                    | 30 explicit mixed-sign exclusions                |
| 7    | 55            | 65                | 10                   | 1,022 explicit mixed-sign exclusions             |
| 8    | 90            | 110               | 20                   | 19 forcing bounds using ten opposite trace pairs |

## Shared affine reduction

Let D be the ordinary Deligne–Lusztig decomposition matrix, G its ordinary
Green values, and N the nonuniform Fourier rows in actual unipotent-character
order. The oriented almost symbols and Springer correspondence identify the
normalized characteristic functions X. Concatenate all nonprincipal almost
Harish–Chandra series in their source order and apply the matching block-diagonal
relative Weyl-character transform. Each block retains its cuspidal-Levi q shift.
At ranks 4 through 9 the extra block has relative type B\_(rank−4) and factor q²;
the reduction selects blocks from their data rather than this rank pattern.

The inputs satisfy `D Nᵀ = 0` and `N Nᵀ = I`. Stacking D and N gives an
invertible square matrix C. With t ordinary rows, write
`U₀ = C⁻¹[:, :t] G` and `J = Nᵀ`. Once the reality conditions below reduce
the unit comparison scalars to signs, every possible comparison has the form

```text
Uε = U₀ + J diag(ε) X.
```

The component-character transform changes columns and commutes with these row
operations. Tests compare all coefficients and recompose every ordinary and
nonuniform row independently in rational-class and local-system bases.

The same rank-parameterized exporter constructs these certificates. For a
Hecke word h and rational class c, its trace factors as

```text
a(h,c) + sum_k ε_k b(h,k) X(k,c),
a = Hᵀ (P U₀),  b = Hᵀ (P J).
```

Here H contains the principal Hecke character values, and P selects the actual
characters in that Harish–Chandra series. The verifier caches each exact affine
polynomial form for the many sign choices that reuse h and c.
The rank-seven record uses eight Hecke-word/class points for its 1,022 mixed
choices. The rank-eight record uses a compact forcing chain. This reduction
separates the reusable computation from the rank's Springer, Fourier and Hecke
inputs. Runtime tables use the existing shared Green solver.

## Principal Hecke projection

Let S list the actual characters in the principal Harish–Chandra series and
P select those rows. Flag traces use

```text
a = Hᵀ (P U₀),  b = Hᵀ (P J).
```

Actual characters outside S have zero Hecke coefficient; the Fourier
reconstruction retains every actual row. At rank nine there are 185 principal
characters, one cuspidal character and 36 nonuniform functions. The omitted
row v of J has six coefficients ±1/4. Since JᵀJ=I,

```text
(PJ)ᵀ(PJ) = I − vᵀv,   |v|² = 3/8,   det(I − vᵀv) = 5/8.
```

Thus every nonuniform direction remains visible. Tests compare the omitted
row with the pinned Fourier fixture and check its exact orthogonality and
norm. This proves visibility for this regression. It supplies neither a
positivity witness nor a comparison sign.

The source Fourier matrix has almost-character rows and actual-character
columns. Reconstruction uses its transpose. Rank nine contains the first
nonsymmetric family in this regression inventory, so an explicit full-matrix
test checks the provider's inverse transform. Earlier symmetric matrices
could conceal a transposition error.

More generally, a reality reduction needs each column of PJ to be nonzero,
not full column rank of PJ. If the X rows are independent, a right inverse of
X isolates each comparison scalar in `PJ diag(ζ) X`. Real principal-series
characters then force every visible unit scalar to be real, hence ±1. The
exporter checks individual visibility, the real Hecke association and its
generic degrees. This conditional reduction does not establish every
higher-rank visibility or normalization assertion.

## Independent comparison signs

[Shoji, Theorem 1.5](https://arxiv.org/abs/0712.2296) identifies almost characters
with corresponding character-sheaf functions up to unit scalars. The
split-element normalization of the geometric inputs is covered by
[Lübeck–Shoji, Theorem 3.2](https://arxiv.org/abs/2408.16960).
At ranks six through eight, all actual characters belong to the real, split
B\_(rank−1) principal Hecke series with parameters `(q²,q,…,q)`. The Hecke characters and
corresponding group characters are real, and the geometric functions are
rational polynomials. Thus the unknown unit scalars are signs. The exporter
checks the Hecke/unipotent association by literal bipartition-to-symbol maps
and every generic degree. Shoji's split-type Theorem 6.2 is not applied to the
nonsplit groups.

For a Hecke basis element T_w and rational class C, use the trace identity
from [Hetz, Appendix 7.3](https://arxiv.org/abs/2403.02434v2) with the normalization
of [Geck, Remark 4.12(a)](https://arxiv.org/pdf/2105.00722#page=21):

```text
sum_φ φ_q(T_w) χφ(u) = |G^F : B^F| |C ∩ B^F w B^F| / |C| >= 0.
```

For u=w=1 the intersection and conjugacy class each have size one, so the
trace is the flag count `|G^F : B^F|`. Tests check this normalization as an exact
polynomial at all three ranks:

```text
(q^rank + 1) product_(i=2,…,rank−1) (1 + q + … + q^(2i−1)).
```

At ranks six and seven, the legacy records retain one Hecke word, one rational
class and the complete trace polynomial for every mixed sign vector. The value q=2 selects candidate pairs;
the proof checks the full polynomial after `q=t+2`. Every coefficient is
nonpositive and the constant coefficient is strictly negative, contradicting the
identity for every q ≥ 2. Tests recompute these coefficients exactly, including
all 1,022 rank-seven exclusions, and reject a corrupted witness.

## Compact rank-eight certificate

For rank eight, the fixture stores ten checked pairs of necessary trace
inequalities `a(q) ± sum_i b_i(q) ε_i >= 0`. The two class columns have identical
bases and opposite sign coefficients. Simultaneous reversal of every sign
exchanges the members of each pair, so one anchor sign can be positive without
loss when testing these necessary inequalities.

Write t=q−2. Given a partial assignment, bound each unassigned polynomial by
the polynomial obtained from the absolute values of its t coefficients:

```text
U(t) = a(t+2) + sum_fixed ε_i b_i(t+2)
       + sum_unassigned coefficientwise_abs(b_i(t+2)).
```

For t ≥ 0 this is an upper bound for every remaining sign assignment. Each of
19 steps temporarily sets one fresh sign to −1. Its exact upper bound has a
strictly negative constant and nonpositive coefficients, contradicting Bruhat
positivity for every q ≥ 2. The sign is therefore +1. After the anchor and
19 steps, all twenty signs agree. This proves the exclusion of 1,048,574 mixed
choices with a 17,805-byte certificate, without storing a record per sign vector.

The independent verifier recomputes each affine form and every bound coefficient.
It checks global reversal symmetry, fresh indices and completeness of the chain.
Sign assignments use arrays, and counts use exact integers. Tests include forty
signs, indices above 31, and a bound that is negative at q=2 but positive later.

## Automatic search and its current boundary

`etd_affine_sign_search` generates opposite trace pairs from the supplied
standard Hecke class-representative words and rational columns in the same
geometric class. It checks equal uniform parts and opposite X columns, then
tries both signs of each fresh variable. Exact q=2 evaluations filter candidate
contradictions; the full shifted polynomial proves every accepted step for all
q ≥ 2. Numeric and polynomial substitutions are promoted to arbitrary-precision
integers before exponentiation. Converting an already evaluated result to an
exact fraction cannot repair overflow. A q⁷⁰ regression compares its exact
q=2 value and all 71 shifted coefficients with the committed Julia output.
Sign arrays have arbitrary width.

The `chevie-affine-sign-search-v2` record contains the relative anchor, the
rejected sign and exact bound of each successful step, and the unresolved
indices. It can certify negative relative signs. An incomplete record retains
zeros for unresolved signs and supplies no unipotent value table. The legacy
rank-eight complete-chain format remains a supported regression.

At rank nine the automatic system generates **4,469 opposite trace pairs** for
36 variables. With the first sign anchored at +1, neither trial sign of any of
the remaining 35 variables has a strictly negative coefficientwise upper bound.
The search therefore stops before its first forcing step. This is the first
unresolved condition: the generated single-trace bounds do not produce a
relative-sign implication from that partial assignment. It does not prove that
the complete inequality system admits multiple sign vectors; combinations of
inequalities or another general construction may be stronger.

The following elliptic construction combines exact linear constraints and
resolves the relative signs for this regression. The unsuccessful single-trace
search remains recorded as diagnostic data.

## Automatically generated elliptic constraints

For each standard Hecke representative, the exporter lifts the relative B word
to an F-fixed signed permutation in the absolute D root system. It selects
elliptic lifts and checks that their expanded word length equals the absolute
root length and the minimum in their absolute conjugacy class. For negative
cycle partition ν with σ parts this minimum is
`n − σ + 2 sum_i (i−1)ν_i`. The boundary Φ(C) has partition 2ν and every even
refinement ε equal to 1. Selection uses these rules for every source word;
it contains no rank-specific list of witnesses.

[Lusztig–Xue, Theorem 1.3](https://arxiv.org/abs/1103.5172) requires any geometric
class meeting this cell to have Φ(C) in its closure.
[Lusztig, Theorem 0.2](https://arxiv.org/abs/1007.5040) makes the boundary pair
variety a single G-orbit. Its pair stabilizer is trivial: by
[Lusztig, Theorem 5.2](https://arxiv.org/abs/1003.0412), its order divides the
prime-to-characteristic part of `det(1−w)=2^σ`, which is 1 in characteristic two.
Lang's theorem then gives a single rational pair orbit. Its projection meets
exactly one rational boundary class, whose flag trace equals its centralizer
order; the other rational boundary traces vanish.

Let L be the checked minimum length and Z_c(q) the rational centralizer
polynomial. The exporter uses the following dimension-certified constraints:

- If `deg Z_c > L`, the class is too small for its closure to contain Φ(C),
  so its trace vanishes.
- If `deg Z_c = L`, the class is Φ(C) or a different orbit of equal dimension.
  Its trace is therefore either Z_c or zero, and its remainder modulo Z_c
  vanishes.
- Classes with `deg Z_c < L` contribute no constraint in this construction.

Ordinary division in Q[q] retains the centralizer's q-adic factor. Laurent
division would invert that factor and discard valid equations. Expanding each
affine trace or remainder coefficient gives exact rational equations `Aε=b`.
The Julia producer performs long division. The Julia-free verifier instead
uses the companion recurrence for powers of q modulo Z_c, checks every emitted
coefficient row, verifies an inverse pivot minor, and recomposes all rows from
that basis. This proves the rank of the emitted system exactly.

The rank-nine regression
`[2,3,4,5,−1,7,−6,−8,−9]` has length 19 and boundary partition `(10,4,2,2)`
with every ε equal to 1. Its equations have rank **23 of 36**. Using all
**ten** automatically selected elliptic minima gives **1,966 equations**
of rank **35 of 36**, with homogeneous right-hand side and kernel spanned
by the all-equal vector. All 36 comparison signs therefore agree. The regular
anchor below selects global plus: the two candidate traces are `2q⁹` and zero.
The source representative for the displayed regression is its inverse, in the
same absolute conjugacy class. Public class tests check the boundary and the
regular label `[16]2(11)`.

This is a rank-parameterized construction and a sound verifier for supplied
exact inputs. A proof that its matrix has a one-dimensional kernel at every
rank remains open in this method. The elliptic flag trace at each source and
propagation above give the normalization independently of that search.
Incomplete certificate systems retain their row space and return no guessed
comparison vector.

## Canonical global sign

For the checked rank-six through rank-nine comparison systems, two global
sign vectors remain after the relative-sign certificate. Use the folded Coxeter word
`(0,1,…,rank−2)`, which expands to all simple generators in D. The regular root
product u₀ has one root element of parameter 1 for each simple root. Its two
spin-root factors commute, so u₀ is F-fixed. An F-fixed lift of the longest Weyl
element conjugates it into the negative simple-root product. That product lies
in the Bruhat cell of the displayed reduced word, so the intersection is
nonempty. This is the root-product criterion used in Hetz's Appendix 7.6.

The positive regular labels are `[10]2(11)`, `[12]2(11)`, `[14]2(11)` and
`[16]2(11)` at ranks six through nine. Projecting the representative to the
standard D₄ Levi gives the positive regular root product of [Geck, Proposition 3.9](https://arxiv.org/abs/2403.02434v2).
A regular unipotent element fixes one parabolic of the prescribed type, so
induction of that positive D₄ function has value +q². This agrees with the
positive regular Green column and fixes a single component representative for
all characters.

The exact trace is **2q^rank** for global plus and **0** for global minus.
Nonemptiness selects plus. The comparisons therefore fix all five, ten or
twenty signs symbolically, and all 36 signs in the separate rank-nine input
certificate. Rank-four/five formulas and the unchanged rank-six
record remain separate regressions; their certificates are not extrapolated to later ranks.
The source-propagation proof supplies the separate argument for every
later relative rank above the D₄ base.

## Verified scope

Characteristic-two ²D unipotent values use the source comparison at
every rank from four, in both column conventions.
The rank-six/seven and rank-eight fixtures check PSO, SO, Spin, CSO with an
integral graph action, and the named gpin datum separately, retaining their paired root
matrices and Frobenius. Tests compare full 36×36, 65×65 and 110×110 tables in
both column bases. Numeric q=2,4,8,16 calls supplement the symbolic comparisons.

The earlier independent GAP Character Table Library comparison at rank six
uses [`O12-(2)`](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/O12-%282%29.html)
(version 1.3.4, GAP 4.12.1). It matches all 1,296 entries on 36 classes of
2-power order under one shared row and column alignment. Degrees, centralizers,
element orders and square-map Jordan partitions agree, as do all 180 values of
the five nonuniform combinations. This finite-field check is separate from the
symbolic certificates. The raw ordinary table and its export are excluded from
the repository.

At rank sixteen the regression computes the entire one-row source
block on all 4,066 rational columns, checking the eight marked entries
and vanishing off the support. This avoids building a dense 4,066-square
table. At rank seventeen it checks both successors in the one-hook
identity. The separate characteristic-two twisted ICC restriction
is unchanged.

Generate ranks six/seven with `npm run fixtures:even-twisted-d-higher` and
rank eight with `npm run fixtures:even-twisted-d-rank-eight`. A warm Julia process
can set `etd_higher_definitions_only=true`, include
`scripts/oracles/even-twisted-d-higher.jl`, and call
`etd_higher_export(io;ranks=[8],symbolRanks=[])` on an isolated stream for the
rank-eight profile. Import saved output with
`npm run fixtures:even-twisted-d-rank-eight -- --from output.ndjson`.
The [oracle guide](oracles.md) records the canonical scalar schema and source pin.

Generate the separate reduction regression with
`npm run fixtures:twisted-d-reduction`. In a warm pinned Julia process, reuse
exact X tables through `etd_higher_data(r; tables=(x=x, xl=xl))`, then call
`etd_reduction_export(io; r=r, data=data)`. Import saved output with
`npm run fixtures:twisted-d-reduction -- --from output.ndjson`. This profile
stores complete rational decomposition matrices, row inventories and partial
search status; its status remains distinct from a normalized value oracle.

Generate the elliptic comparison profile with `npm run fixtures:elliptic-comparison`.
A pinned warm process can include `scripts/oracles/elliptic-comparison.jl` with
`etd_elliptic_definitions_only=true`, then call
`etd_elliptic_comparison_record(data)` for any supplied higher-rank reduction.
`etd_elliptic_export(io; data=data, regression=nothing)` writes an isolated
stream. Import the saved rank-nine profile with
`npm run fixtures:elliptic-comparison -- --from output.ndjson`. The committed
`twisted-d-elliptic.json` contains every coefficient equation, centralizer,
word, affine frame, exact rank minor, and the regular anchor. Routine tests
verify it without starting Julia.
