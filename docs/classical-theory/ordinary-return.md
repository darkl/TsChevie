# Ordinary values on the nonsquare orthogonal return

[Section 33](../../manuscript/ordinary-return.tex) of the
[article](../../manuscript/values.pdf) evaluates the weighted
class product of §32.5 by ordinary character values. It gives
the total and the graph component $a_0$, then matches the two
pair sums to the [two signed differences](mixtures.md).
It does not require individual unweighted class multiplication
coefficients. All formulas use odd $q$.

## Marked inputs and outputs

Use the standard general spin group in dimension $4r+2a$,
$r>0$. Mark a rational dual proper similitude of **nonsquare**
multiplier $\mu$, with eigenvalues $c,-c$ of multiplicity $2r$
and $x,-x$ of multiplicity $a$, where $c^2=\mu$ and $x^2=-\mu$.
Use the whole marked point, including its orientation. The
orthogonal return is $\mathrm{SO}_{2r}^{\delta}(q^2)$, the
second return is linear or unitary according to
$\alpha=\kappa(-\mu)$. The ambient Witt sign is $\delta\alpha^a$.
Supply an unordered orthogonal symbol $U$ and the partition
$\lambda$ of $a$. Keep the actual rational lift of the argument
$su$ and the unipotent marks in its connected centralizer.

Use **both** signs $\delta$ in computing the ordinary matrices
and sources. A square reflection $R$ transports between dual
orientations, changing the central character on a lift of $-I$.
Transport the argument too. Multiplication by the vector kernel
element $z$ negates a value.

* For unequal symbol rows the two ordinary irreducibles are
  $S_\pm=(X\pm Z)/\sqrt2$. For equal rows there is a single
  ordinary irreducible $X$ and no $Z$.
* On spin, when $\delta=(-1)^a$, each such ordinary irreducible
  gives a pair sum. At unequal rows $P=\sqrt2 X$ is the total,
  and $\sqrt2 Z$ is the difference of sums in the order
  $S_+,S_-$. Use the matching below before forming the ordered
  characters. The orientation in §32 is fixed by the central
  value $\beta$ at the marked volume $V$.
* In the four-member half-spin case of §32.6 use this $P$ on
  the image with $\beta=1$. The graph component cancels there.
  Corollary 32.4 handles equal rows. The pure $r=0$ case is
  separate, as in §32.1.

## Ordinary insertion matrices

Order the rows of every unequal symbol with the highest differing
bead in the first row. Use the two ordered configurations in its
orbit as orthonormal vectors, with **ordinary** row interchange.
For $A^+$ take their unit sum, for $A^-$ their unit difference
(positive on the chosen representative). Retain a fixed
configuration once for $A^+$ only. There is one $A^+$ vacuum,
of sign $+$.

On ordered configurations move a bead $i$ to $i+j$ in the same
row for $\tau=+$ or in the other row for $\tau=-$, only to a
vacant position. The sign is $(-1)^n$ with $n$ the following count.

* For a hook count the intervening beads of its row.
* For a cohook add one to the number of beads below $i$ in the
  departure row plus the number below $i+j$ in the arrival row.

In the unit sum basis these are $A^+_{j,\tau}$. In the unit
difference basis multiply the result by $\tau$ to obtain
$A^-_{j,\tau}$. In particular each distinguished edge of $A^-$
is positive. This is the row convention of Proposition 33.1,
including the cohook correction of Lübeck–Malle, Theorem 3.2.
The actual unsigned Lusztig induction uses $(-1)^j A^+$ on
$X$ and $A^-$ on $Z$. The powers differ from those in the
signed two-block operations $K^c,K^x$.

For $X$ use even $h\ge0$, for $Z$ odd $h\ge1$, with $h^2\le r$.
Take signed cycle types $w$ on $r-h^2$ letters and set
$$
 \delta_0=\delta\nu(w),\qquad
 z_w=\prod_{j,\tau}(2j)^{m_{j,\tau}}m_{j,\tau}!.
$$
Here $\nu$ is the product of the signs. At $h=0$ use only
$\delta_0=+$ and the vacuum $p_{0,+}$. Otherwise distribute
$0,\ldots,2h-1$ once each between the rows, keeping sign
$(-1)^{|B|-h}=\delta_0$ for second row $B$. Choose one
reference distribution with second row $B_*$. The coefficient
of $p_{h,\delta_0}$ is
$$
             2^{1-h}(-1)^{\sum B+\sum B_*}
$$
on these unordered symbols and zero elsewhere. Use this minimal
cutoff in the exponent. Set $b_{0,+}=1$,
$b_{h,\delta_0}=\sigma_{h,\delta_0}/\sqrt2$ otherwise. Then
$$
 X_U=\sum_{h\ \mathrm{even},w}
    (-1)^{r-h^2}\frac{(A^+_w p_{h,\delta_0})_U}{z_w}
          b_{h,\delta_0} B_{h,w},\qquad
 Z_U=\sum_{h\ \mathrm{odd},w}
    \frac{(A^-_w p_{h,\delta_0})_U}{z_w}
          b_{h,\delta_0} B_{h,w}.
$$

## Green values and the sign recursion

For now omit the $x$ slot. Each $(j,\tau)$ in $w$ gives an
ambient **line** cycle $(2j,\tau)$ with successive dual entries
$c,-c,c,-c,\ldots$. Use the original $z_w$ above. Choose frames
to give the prescribed orientation of the whole point. For
$h=0$ take $B_{0,w}$ to be the marked torus induction. Otherwise
leave a residual orthogonal space of dimension $D^2$, $D=2h$,
and sign $\delta_0$ in the vector Levi.

1. For the primal Levi $L$ enumerate the distinct rational
   points of its algebraic centre conjugate to $s$ in general
   spin. Use the geometric Weyl orbit and rationality test
   since semisimple centralizers are connected. Keep distinct
   points over a common vector image.
2. For each such point $t$ use the central pairing $\theta_L(t)$
   with the marked dual point and transport the Levi to $s$.
   The residual space belongs to one eigenvalue $1$ or $-1$
   of the projection of $s$. Write $W$ for its **whole**
   eigenspace and $W'$ for the other. Read the embedded torus
   lists in these spaces and the free factors, retaining frames.
3. Add once per $t$ the expression
$$
    \theta_L(t)\,\epsilon(W)\mathcal G_D(w_W,u_W)
       Q^{\mathrm{SO}(W')}_{w_{W'}}(u_{W'})
       \prod_\gamma Q^{H_\gamma}_{T_\gamma}(u_\gamma).
$$
   Use the sign of $W$ including the added lines. Use the
   shifted generalized Green row of §6 with its nonsplit
   local-system convention. Its shift already includes
   $q^{M_D}$ for $M_D=(D^3-D)/6$. Empty factors contribute one.

Start with $\sigma_{1,\delta}=1$ for both signs. At $h\ge2$
use rank $r=h^2$ and the chosen first distribution of sign
$\delta$. Take a unipotent lift of $(2D-1,2D-3,\ldots,1)$ with
$\epsilon_i=\kappa(-1)^i\eta_{2i+1}=1$ except
$\epsilon_{D-1}=\delta$. Use the bilinear pairing of §6. At this
point form $C_h=2^h(X^{<h}+Z^{<h})/\sqrt2$ keeping only lower
indices. This is an integer. Use the unique sign satisfying
$$
             C_h+\sigma_{h,\delta} q^{M_D}\equiv0\pmod{2^h}.
$$
Clear fixed denominators before reducing, multiplying the modulus
too. Cache the signs in order of increasing $h$. Formula (33.1)
uses the mask $\prod_{i\ \mathrm{even}}\epsilon_i$. It omits the
largest chain, explaining the sign of $W$ in (33.2).

For $a>0$ append the type A torus expansion of $\lambda$,
including the ordinary unipotent signs on unitary return and
the degree sign $\epsilon_J\epsilon_M$ in Proposition 33.4.
A permutation cycle of length $j$ gives an ambient line cycle
$(j,\alpha^j)$ with the selected $x$ entries. Use the central
pairing of the combined Levi, including the multiplier. Allow
these cycles on all factors of the same local formula. No
second cuspidal sign calculation is required.

## Assigning the sums to the differences

At unequal rows in the splitting sector use Theorem 33.5.
Here $d$ is the absolute symbol defect, $k$ the staircase index,
$l=r-d^2/4$ and $m=(a-T_k)/2$.

1. For $d>0$ start at $l=m=0$ with $y=su$ from (32.3).
   For $d=0$ start at $l=1,m=0$ with the first $c$-axis
   lengthening, using $(3,1)$ at the empty vacuum. Use
   **quadratic** primitive signs positive on the positive
   space, negative on the negative space, as in (16.4).
   Convert the signs for (33.1). Count all chains $t$,
   including repeated lengths across the two spaces.
2. Exactly one of the two differences is nonzero at $y$.
   Attach it to the sum satisfying
   $S(u)\equiv 2^{t/2-1}\pmod{2^{t/2}}$. The other sum is
   divisible by $2^{t/2}$. The difference is tested at $su$,
   the sums at **$u$**.
3. Move from this vertex to the target by unit boxes in the
   orthogonal bipartition and in the ordered $2$-quotient of
   $\lambda$. Stay off equal rows. At defect zero a reverse path
   empties a smaller partition first, then reduces the other
   to one box. Each edge matches a permutation of the two
   differences to a permutation of the sums.
4. For the differences use the nonzero positions obtained by
   appending $(1,+)$ to the corresponding words of (32.5) and
   contracting with the target words using half-norm weights
   $z_w z_v$. Keep (32.2) and the reflection correction. For the
   sums use the identity on an $x$ edge. On a $c$ edge use the
   identity if the entry of $-A^-_{1,+}$ is positive, the swap
   otherwise. These instructions fix the attachment along any
   path. They do not change the internal sign of a difference.
5. Return $(S_\Delta+\Delta)/2,(S_\Delta-\Delta)/2$. With the
   normalization in §32.5 the weighted product is $S_\Delta$
   itself, by (33.7). A change of projective lift must transport
   all rows of that sector by the same central character.

## Exact checks

* For both forms the ordered kernel formula gives zero after
  every hook and cohook removal through $h=6$. The two orders
  of normalized shifts, including one adjoint and the prescribed
  central term, agree on 15,736 columns through rank eight.
* At $r=4$ use the four distributions with $0$ in the indicated
  row, listed as $01,02,03,0123$ for split return and
  $0,012,013,023$ for twisted return. The coefficients at $h=2$
  are $(1,-1,1,-1)/2$. The vacuum projections have squared norms
  $3/4$ on $X$, leaving $1/4$. For an independent value check
  use the stored split and twisted adjoint $D_8$ principal Green
  tables on the four columns named
  <code>7531(11,11), 7531(11,2), 7531(2,11), 7531(2,2)</code>.
  In the stored column order the vacuum contribution to
  $\sqrt2 X$ is $q^6/2$ times the following matrix for split
  return, and the same matrix with row order reversed for
  twisted return.
$$
  \begin{pmatrix}1&3&-1&1\\3&1&1&-1\\1&-1&3&1\\-1&1&1&3\end{pmatrix}.
$$
  To reproduce, use cases 24 and 12 (zero based) of
  <code>classical-d</code> and <code>twisted-d-values</code>.
  Keep each doubled type once, using the 12 positive or 10
  negative types on four letters. For ordered move coefficient
  $m_w$ from the ordered empty symbol the weight is $2m_w/z_w$.
  The twisted table uses $\sqrt q$ as parameter. The columns
  fuse some vector marks, so this test concerns the principal
  projection alone.
* At $q=3$, the four projective degree-224 rows of
  <code>4.U4(3)</code> give sums $1,-2$ on each active support
  of §32.5, with the nonzero difference on the odd sum. Their
  Gram is $I_4$ and subtracting the pair averages gives two
  blocks $(\delta_{ij}-1/2)$. The split degree-1456 quartet
  over <code>O8+(3)</code> has total one on each of the four
  projective columns of centralizer order 81, with entries
  $1,1,1,-2$ in varying orders. Its residual Gram after removing
  the whole packet average is $(\delta_{ij}-1/4)$. A table
  isomorphism alone gives no absolute triality labels.
* For the split mixed test of §33.7 take products of the two
  rank-one quadratic pairs. On $\mathrm{SL}_2(q)$ write
  $e=\kappa(-1)$, $b=1,-1$ for principal and cuspidal. At the
  identity the sum and difference are $(q+b,0)$, on a noncentral
  unipotent $(b,\pm g_q)$, and on the regular torus of matching
  sign $(2b\,\kappa_b(t),0)$ with $\kappa_b$ the cyclic quadratic
  character. Use zero on the opposite torus and central factor
  $be$ at $-I$. Use centralizer orders $q(q^2-1),2q,q-b$.
  Pairing over central orbits gives $I_4$ for
  $q=3,5,7,9,25,27$, including mixed arguments. The diagonal
  kernel sign acts by minus.
* The nonsplit mixed test of §33.7 gives the first Gram row
  $(100/147,-32/49)$ at $q=7$ and $(2920/3159,-224/243)$ at
  $q=27$ on the specified projective columns. This is a
  partial scalar product. The independent variable is an
  inversion orbit of a square $b^2\ne\pm1$ and one of two
  regular marks on the residual space.
