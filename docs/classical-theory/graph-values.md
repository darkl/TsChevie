# Spinor differences with two rational orthogonal factors

[Theorem 28.5 and Corollary 28.6](../../manuscript/graph-values.tex)
compute the missing sum in [Section 26](orthogonal-graph-pairs.md).
The only new matrices needed for the coefficients are in
[Section 27](../../manuscript/abacus.tex). In particular a tensor
product of the two ordinary Fourier matrices alone would omit
the signed cuspidal lines.

## Domain and output

Use odd $q$ and a rational proper similitude lift in the dual
with spectrum $c,-c$, $c^2=\mu$, both multiplicities $2r$.
Normalize by $c$. For a spinor pair the ambient type is split
$D_{2r}$ and both dual orthogonal factors have the same Witt
sign $\delta$. Allow either $\delta$, including the two planes
at $r=1$. There are no such pairs for negative ambient type.
For nonsquare multiplier or a simultaneous self-opposite
slot use the [two-slot formulas](mixtures.md). The kernel sign $z$ is positive, so evaluate on
$N=\Omega_{4r}^+(q)$ after vector projection. The central
sign at $-I$ is $\delta\kappa(-1)^r$.

Use the marked orders of Section 6 for the two SO labels.
Take a reflection $R$ with **quadratic** value a square, and
a proper nonsquare similitude $h_0$ scaling one maximal
isotropic space. Use actual rational conjugation, with the
pullback convention of Section 26.

* For equal nondegenerate symbols $U$, the even difference
  $E_U$ belongs to $\chi_{\kappa(2)}$. This includes the
  factor $\kappa(2)$ converting the outer formula's
  bilinear reflection sign. The other difference is
  $E_U^{h_0}$ under $\chi_{-\kappa(2)}$. Their sum is the
  unscaled Fourier sum $P$ in (26.1). Form $(\chi\pm D)/2$
  on each pair separately, plus first.
* For equal-row symbols $U$ take the connected fork choices
  separately. Put $\lambda=\lambda_b(\partial h_0)$ using
  the matching frames and lattice pairing of Sections 17
  and 26. The differences for matching and opposite forks
  are $(E_U+\lambda E_U^{h_0})/\sqrt2$ and
  $(E_U-\lambda E_U^{h_0})/\sqrt2$. Reversing a matching
  frame changes the component name together with the
  relative fork label.
* These exhaust the spinor pairs in this domain by
  Proposition 26.1. Use the ordinary SO values from
  Section 6, including the nonuniform columns.

## Building the coefficients

1. Use two beta sets of total size $2K$ as in Section 27,
   with levels shifted by $-K$. Fill both negative tails.
   Order by level and then colour. Swap rows with exterior
   sign $(-1)^{K+\#\text{double levels}}$ at cutoff. Use a
   unit orbit sum per unordered symbol. One reproducible
   choice assigns positive coefficient to the Section 6
   marked order. There is a single unit vector at a fixed
   point. The sign is $\delta=(-1)^{\mathrm{def}/2}$.
2. On ordered sets move one bead up $j$ into a vacancy,
   changing rows iff $\tau=-1$, with sign given by the
   parity of the number of crossed beads. Project to the
   unit orbit sums to get $H_{j,\tau}$. Entries have absolute
   value $1$ or $\sqrt2$, with the latter precisely on edges
   to or from equal rows. Use a cutoff far below all moves.
3. Fix two-block frames as in Section 28.2. On the returning
   linear or unitary two-space use the scalar character
   $\kappa_\tau(a)$ on $a^{q^j-\tau}=1$ and the regular value
   $g_{q^j}$ times the relative determinant sign, (28.2).
   Here $g_Q=\sqrt Q$ for $Q=1\bmod4$ and $i\sqrt Q$ otherwise.
   Always use the same regular reference on the symplectic
   plane. Implement permuted and dual returns by transport
   in the symplectic multiplicity group.
4. For a signed cycle type $w$ on $r>0$ letters compute
   $b_w=L_w(u_r)/g_q^r$ in the first end orientation.
   The regular element $u_r$ has chains $(4r-1,1)$, both
   primitive signs positive in the convention of (16.4).
   Use corrected regular restriction as in Section 17 or
   the local recipe below. This is a sign. Only one type
   of each input rank and Witt sign and its one-cycle
   enlargements are needed for scaling.
5. The distinguished vector $T_k^\delta$ comes from moving
   the bead at level $-1$ to $k-1$ in the vacuum, switching
   colour for negative sign. At zero use just the vacuum.
   Multiply each $H_{j,\tau}$ on input $(k,\delta)$ by a sign
   so the entry from this vector to $T_{k+j}^{\delta\tau}$
   is $b_{w\cup(j,\tau)}/b_w$ for $|w|=k>0$ of sign $\delta$,
   and $\sqrt2 b_{(j,\tau)}$ for $k=0$. Call this matrix
   $A_{j,\tau}$. It includes the trivial-label order and
   commutes with every other such matrix. Use the product
   $A_w$ once per signed cycle type.

## Inputs and sign recursion

Use the vacuum and at every $d=4l>0$ the two unit primitives
$p_{d,\delta}$ of rank $d^2/4$. At cutoff $K=d/2$ distribute
$0,\ldots,d-1$ with one bead per level and sign $\delta$.
Use positive coefficients $2^{1-d/2}$ on the corresponding
unordered symbols in the positive marked convention. All
other coefficients vanish. This is Lemma 27.1 with $K$ even.

For positive initial rank take a marked vector class $y=su$
with dimensions $T_d,T_{d-1}$ and partitions
$\lambda_d,\lambda_{d-1}$ on positive and negative sign spaces.
Use $T_i=i(i+1)/2$ and $\lambda_i=(2i-1,2i-5,\ldots)$.
All primitive signs are positive. Define
$M_\delta((-I)^e\,{}^x y)=\delta^e\eta(x)$ for a proper
rational isometry $x$, zero elsewhere. With $E_d=(d^3-d)/3$
the input function is

$$
 F_p=\zeta_{d,\delta}\,2^{d/2-1}q^{E_d/4} M_\delta .
$$

Determine the sign $\zeta_{d,\delta}$ in increasing initial
rank, using any one of the indicated distributions $U$.
For the two candidates in the final sum below, keep the one for
which
$\chi_{\kappa(2)}(y)+E_U(y)-\chi_{\kappa(2)}(u)-E_U(u)$
is divisible by four in the algebraic integers. The two
numerators differ by twice the odd integer $q^{E_d/4}$ up
to sign. An exact test in an integral cyclotomic basis
suffices. There is no field bound. At $d=4$ the two
partitions are $(7,3)$ and $(5,1)$, the absolute value is
$2q^5$, and the ambiguity in a single constituent at $y$
is $q^5$. The reference and symbol signs set an order.
They do not identify unmarked external table names.

## Class evaluation

Use (28.7),

$$
 E_U=\sum_{p,[w]} \langle U,A_w p\rangle\, J_w F_p/z_w,
 \qquad z_w=\prod_{j,\tau}(2j)^{m_{j,\tau}}m_{j,\tau}!.
$$

Retain the final rank and sign. For vacuum input take the
sum of both oriented block inductions divided by $\sqrt2$,
using (17.2) with the actual regular factors (28.2) before
calibration. Keep both central lifts when conjugate.
For positive initial rank use (28.10). There are two
residual assignments, and only one residual lift class per
assignment. Test every scalar tuple against the actual
semisimple lift. Transport the mark by the same conjugator
as the inducing Levi. The coefficient includes the product
of the block $g_{q^j}$ and the quadratic character of each
scalar. On the covering centralizer use the Section 24
return and flag rules with the two triangular seeds, both
with positive primitive signs. Include both faithful systems
on each even seed. Use $\mathrm{sgn}(\pi_w)\nu(w)^i$ for the
twist on seed $i$. A vector class label alone loses the
proper conjugator sign.

## Exact regression data

* The numbers of unit orbit vectors, including the equal-row
  vectors once, by dual sign from rank zero through eight are
  $(1,0),(1,1),(3,2),(5,5),(12,10),(20,20),(39,36),
  (65,65),(115,110)$. Direct exterior arithmetic gives
  squared norms $z_w$ and zero cross products. The primitive
  distributions at ranks 4 and 16 are killed by all removals.
* Section 28.8 gives the mixed one-cycle projective Gram
  identity for arbitrary $q$. Computing centralizers directly
  from partitions reproduces it for $d=4,8,12,16,20,24$ at
  $q=3,5,7,9,11,25,27,49,81$ for either final sign.
* In CTblLib <code>O8+(3)</code> the projective rows for
  <code>2.O8+(3)</code> are zero on all 34 ineligible columns.
  The $80$ rows give the identity Gram matrix under the
  projective centralizer weights, using exact cyclotomic
  products on the remaining 80 columns. The four-row
  residual Gram tests of Section 28.8 apply to degrees
  $2275,184275$ and $1456,117936$ in the two central
  sectors. The regular columns $68$ through $71$ give the
  predicted difference of magnitude three for the two
  semisimple packets. The test does not choose a triality
  marking.
