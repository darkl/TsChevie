# Two exceptional slots in odd characteristic

Section 30 of `manuscript/values.pdf` in the source tree computes the ordered
spinor differences for both covering signs in B and for square
multiplier in D. The ordinary sums in these cases are available.
Section 31 separates the
extensions in the square-multiplier half-spin quotient.
Section 32 computes the
differences also on the nonsquare orthogonal return. Section 32.5
specifies the remaining ordinary input. Section 32.6 gives
half-spin descent on the return.

## Domain and marks

Use odd $q$ with ordinary orthogonal Frobenius, including the
twisted form. Start with a **marked rational** dual similitude
point of multiplier $\mu$. The entire dual spectrum consists of
$c,-c$ of multiplicity $2r$ each and $x,-x$ of multiplicity $a$
each, with $c^2=\mu$ and $x^2=-\mu$. The natural dimension on
the primal side is $4r+2a+e$, with $e=1$ in B, $0$ in D.
Empty slots are allowed with the boundary conventions below.
Keep the covering sign $\omega=\kappa(\mu)$, the actual spin
lift of the argument, and the relative rational frames. A
matrix in the vector image with its lift forgotten is insufficient.

On $x$ use the partition $\lambda$ of the linear or unitary
return according to $\kappa(-\mu)$. Take the staircase
$\delta_k$ as its 2-core, $T_k=k(k+1)/2$, $m=(a-T_k)/2$.
Take the ordered quotient $L$ with runner $k-1$ modulo two
first, using even padding. Use the empty partition at $a=0$.

| Group and multiplier | Spinor pairs for $r>0$                                                                                                                                | Basis on the $c$ slot                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| B, square            | Equal symplectic symbols over $q$                                                                                                                     | Odd total, signed exterior interchange $+1$                                        |
| B, nonsquare         | One symplectic symbol over $q^2$                                                                                                                      | Ordered bipartition at fixed positive odd defect                                   |
| D, square            | Equal Witt sign $\delta$ on the two spaces, common unordered even symbol. Include both relative forks for even $a$ and exclude all forks for odd $a$. | Even total, signed exterior interchange $(-1)^a$                                   |
| D, nonsquare         | One symbol over $q^2$ of Witt sign $(-1)^a$                                                                                                           | Ordered bipartition at fixed absolute even defect with the multiplicity rule below |

In D the required ambient sign is $\kappa(-1)^a$. In particular
odd $a$ permits the twisted ambient form at $q\equiv3\bmod4$.
For $r=0$ in D only even $a$ admits pairs. Keep the pure
orientations. For square multiplier the central sign on vector
minus identity is $\delta\kappa(-1)^r\kappa(2)^a$ with
$\delta=1$ at $r=0$.

## Data used by every word

For a starting defect $d$ set $r_d=(d^2-e)/4$ and

$$
 i=k+d,\qquad j=\max(k-d,d-k-1),\qquad
 \lambda_b=(2b-1,2b-5,\ldots)_{>0}.
$$

Use the chains $\lambda_i,\lambda_j$ on spaces of dimensions
$T_i,T_j$. Their union has natural dimension $d^2+2T_k$.
Write $t$ for the combined number of parts,
$D_b=\sum_h((\lambda_{b,h}-1)/2+(h-1)\lambda_{b,h})$
over positive parts, and $A=2^{t-1}q^{D_i+D_j}$. Treat the
formal initial dimension $e$ separately.

An insertion of length $b$ and sign $\tau$ adds $4b$ natural
dimensions. Keep the $c$ and $x$ signed cycle lists **separate**.
Both use the same regular two-block $g_{q^b}Y$ and tensor
frames as in [Section 28](graph-values.md). On the connected
lift of a returning block scalar of order dividing $q^b-\tau$
use the quadratic character for $c$ and the trivial one for $x$.
Keep $\omega$ on the kernel. Extend by zero off the prescribed
product of rational images. The ordinary linear returns for the
two colours may coincide on the derived group.

For a word $J^c_wJ^x_v$ evaluate the induction once from the
whole tuple by §30.8. Match every scalar and the actual residual
semisimple lift to the argument using rational spin transport.
If a central residual position has two kernel translates retain
both tests. On each enlarged sign space jointly use the two
lists assigned there with the twist
$\operatorname{sgn}(\pi)\nu^b$ for seed $\lambda_b$, where
$\nu$ is the product of the cycle signs. Use the local rules
of [Section 24](relative-signs.md) for the rational marks and
type A factors. For a signed type $w$ write
$z_w=\prod_{b,\tau}(2b)^{n_{b,\tau}} n_{b,\tau}!$.

## Computing (30.5)

1. Use all odd $d$ in the square B case and only the supplied
   defect in nonsquare B. In square D take $d=0,4,8,\ldots$
   for even $a$, $d=2,6,10,\ldots$ for odd $a$. Require
   $r_d\le r$. For an exterior primitive distribute the singles
   $0,\ldots,d-1$ as in §30.2. Nonzero unit coefficients have
   magnitude $2^{-(d-1)/2}$ in B and $2^{1-d/2}$ in D for
   $d>0$. In B start with the representative having an even
   second row at the minimal cutoff. Transport orbit vector
   signs when changing representatives. For fixed defect the
   primitive is the empty bipartition.
2. In B take the odd dimension positive and constant primitive
   signs $\sigma,\omega\sigma$ on the positive and negative
   spaces. Fix $\sigma$ by the ambient form. In D take $T_i$
   positive and all signs positive. At lift $y$ use the mark
   $M(z^b\,{}^g y)=\omega^b\eta(g)$ for proper rational $g$.
   In D include the central translate using (30.1) at the
   starting rank. Count an equal-dimension assignment just once.
   Use (30.3), with squared magnitude $A/2$ in D for $d>0$,
   $A$ otherwise. The inversion phase is $1$ or $i$ according
   to the mark at $y^{-1}$.
3. Use the smallest available defect for calibration. Hold
   $\lambda$ at its core on the $c$ axis and the symbol at
   a smallest vertex on the $x$ axis. Evaluate the words at
   the class lengthening the largest chain of $\lambda_i$
   by four times the total length. For a formal D vacuum use
   the regular class of §28. Use (30.4) per final sign to
   normalize the distinguished entries. The ratio between
   successive path coefficients gives the actual entry.
   Scale each whole reference insertion by its ratio to the
   reference entry. At an empty D vacuum average the two
   end inductions with denominator $\sqrt2$.
4. Use the integral test (30.6) in increasing defect at each
   later exterior primitive. The testing group contains every
   even product of individual chain negations. Repeated parts
   cannot be collapsed. Exactly one sign gives integral
   coefficients of the finite Fourier transform.
5. In (30.5) sum over $|w|=r-r_d$, $|v|=m$ and compatible
   starting signs. The weight is the designated matrix
   coefficient of the scaled reference words on the primitive
   divided by $z_wz_v$. Keep the D projection orders of §30.1.
   For nondegenerate $U$ the even difference belongs to
   $\chi_{\kappa(2)}$ and the proper nonsquare similitude
   gives the other. Its square acts by minus for odd $a$.
   For forks use Corollary 28.6 on the whole dual point.

The pair sums use §6 in the square cases and
[Section 22](ordinary-sources.md) in nonsquare B, including
the $x$ label. For each pair take half sum and difference.

## Nonlifting half-spin coset with square multiplier

Use §31 for $r>0$, $a$ even and (30.1) positive. For $a=0$
use the empty-residual convention at the end of §32.6. Retain the
rational dual lift for the chosen quotient by $v$. A four-member
packet gives induced irreducibles vanishing off the image.
For equal rows, the relative fork whose exchange pairs negatively
with $v$ does the same. For the other relative fork, each
stable constituent has two extensions.

- Write $r=2l$. Use the split parabolic selecting $r$ isotropic
  coordinates on each $c$ space in frames whose exchange combined
  with the $x$ inversion preserves the dual lift. Label the first
  simultaneous forks at $\mu\vdash l$ by the multiplicity-one
  induction with partition $2\mu$ on each selection.
- For every permutation type $\pi$ of $r$ use the positive
  refinement $F_\pi$, including its sign $e_\pi$ from regular
  linear restriction and its actual lifted torus character.
  In particular extend the product of the scalar quadratic
  characters to the torus modulo the diagonal $-1$. Remove
  that twist before reading the residual dual lift. Use
  [Section 29](halfspin-cores.md) or §21 for the residual
  $x$ term and §31.4 for the combined induction. Changing
  the torus extension changes the residual lift as well.
- Form $Z_{2\mu}=\sum_\pi\chi^{2\mu}(\pi)F_\pi/c_\pi$ with
  $c_\pi=|C_{S_r}(\pi)|$. For descending dominance on
  partitions of $l$ set
  $L_{\mu\nu}=c_{\mu_{\rm odd},\mu_{\rm even}}^\nu d_\nu$.
  Here the subscripts select **alternate positions** in
  $\mu$, the coefficient is Littlewood–Richardson and
  $d_\nu$ is the spin-side sign (31.3). Use $L^{-1}Z$ on
  the nonlifting coset. Negate for simultaneous opposite
  forks. Their restrictions to the image agree. Use the
  ordinary quotient torus sum with the same oriented labels.

## Nonsquare orthogonal return

Use (32.1), including $a=0$ and the case of odd $a$ with a
cyclic group of four components. For a marked volume $V$ keep
$\beta=\chi_Z(V)$, so $\beta^2=(-1)^a$. A square reflection
$R$ exchanges the two orientations. Normalize the volume by
the product of the lifted scalars $-1$ on added blocks. Use
the actual kernel sign minus everywhere.

1. Fix $d$ even with $(-1)^{d/2}=(-1)^a$. Write $(A_1,A_2)$
   for the orthogonal bipartition of size $l=r-d^2/4$.
   Put the longer symbol row first when $d>0$. At $d=0$
   keep both orders for unequal rows and one for equal rows.
2. Use $K^x=J^x$ and apply $R$ after $J^c_{b,\tau}$ precisely
   if $\tau\kappa(-1)^b=-1$. This keeps the central character
   fixed. Never average the two end orientations in this
   construction. Use a single vacuum at the chosen $\beta$
   or the pure $x$ difference for $d=0$. At $d=0$ normalize $H$
   to act positively on the chosen starting vector. When
   starting from the reflected formal vacuum reverse the
   sign of $H$ throughout, or apply $R$ to the result for
   the first vacuum. For $d>0$ take
   $T_i$ positive with all primitive signs positive there
   and negative on $T_j$. Support (32.3) on this assignment
   and its volume translate with value multiplied by $\beta$.
   Use $(-1)^b\eta(g)$ at $z^b\,{}^g y$. In particular the
   second primitive pattern on the first assignment has zero
   value. Its nonzero difference comes by $H$ of (32.2).
3. Normalize the two axes separately by ratios of values at
   the lengthened class. For the $c$ axis at $d=0$ separate
   the words into two lists by $\nu(w)$ first. Insert the
   resulting signs in (32.5), using the ordinary signed
   permutation characters of $(A_1,A_2)$ and $L$. For $d>0$
   use also the $H$ translate. For $d=0$ the $H$ action
   exchanges the orders of the two partitions. The order
   refers to this construction and the marked lifts.
4. Equal rows give one pair with a uniform connected fork
   sum. Otherwise the signed part supplies two real integral
   combinations of characters, each an actual pair difference.
   Their ordinary sums require the total diagonal orbit sum
   and the component $a_0$ in §32.5, or the indicated class
   product counts on the supports. The convolution identity
   fixes which sum belongs to which difference. It is not
   a symbolic evaluation of these counts. In particular a
   principal torus projection omits the possible nonuniform
   term in the total.

## Nonlifting half-spin coset on the nonsquare return

Set $V=v$ for the chosen quotient, require $\beta=1$ and
use even $a$. With two pairs the constituents exchanged by
the diagonal action of cocycle $v$ induce. They vanish on
the other coset. On the image use half the total of the
four members plus or minus half the sum of the two differences
ordered by that action. Thus the missing ordinary component
$a_0$ cancels here, though a nonuniform term in the total
can still be needed.

At equal rows $r=2l$ use Corollary 32.4. Choose the selected
isotropic $r$-space over $q^2$ and its Frobenius image.
The matching exchange survives exactly in the required
quotient orientation. Use the construction of §31 with one
linear return over $q^2$, and replace (31.3) by

$$
 d_\mu=\sum_{[\pi]}
   \chi^{2\mu}(\pi)e_\pi b_c(\pi^+)\varphi_{\mu,\mu}(\pi^+)/c_\pi .
$$

The Gram and triangular inversion stay the same. For $a>0$
keep the residual twist and kernel sign minus. For $a=0$
use a single chosen end and the character of the full centre
of the refinement times the two-block regular trace in
(21.2). Use the same empty-residual evaluation in the pure
square case with the original diagonal (31.3).

## Exact regression data

- The dimension, distinct bound and common-length tests of §30
  agree on $0\le d,k\le64$ (4,225 indices). With $i>j\ge2$,
  $1\le d\le13$, $1\le k\le12$ subject to the parity tests,
  the mixed one-cycle centralizer calculation gives $2I_4$
  in 672 cases at $q=3,5,7,9,25,27,49,81$.
- At $q=3,r=a=1$ in B use CTblLib projective columns 38 and
  39 of <code>O7(3)</code>. The two exchanged rows of degree
  910 have values $(1,-2),(-2,1)$. In the covering sector the
  exchanged rows of degree 1456 have the same two values.
  The pairs of degrees 8190 and 13104 vanish there. Use the
  fusion to <code>O7(3).2</code> to distinguish the pairs at
  the repeated degrees. Section 30.9 records the Gram check.
- For (31.2), direct rim-hook sums give $KK^{\rm t}$ through
  $l=8$ with $K$ computed independently by the tableau rule.
  In degrees two and three the successive rows of $K$ are
  $(1,0),(1,1)$ and $(1,0,0),(1,1,0),(0,1,1)$.
- For §32 the ordered two-shift parity check agrees for both
  signs in 1,428 cases up to output rank ten, including 52
  equal-row outputs. On positive input size the one-box
  removal columns supported on the addable hooks are
  independent in 1,621 checks through output size sixteen.
  For $d=2,k=1,q=3$ the two degree-224 differences in one
  faithful central sector of <code>4.U4(3)</code> have
  disjoint supports $16,17$ and $18,19$ over the projective
  table. The values are opposite with absolute square 27.
  The four rows give identity Gram over twenty columns.
  These tests do not assign absolute table labels.
- Checking both lifts by integer coordinates in quarters gives
  the coincident Frobenius and exchange tests of §32.6 in
  2,808 cases. These use both orientations, positive even
  $r\le24$, even $0\le a\le24$, and
  $q=3,5,7,9,11,25,27,49,81$.
