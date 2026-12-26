# Ordinary values at a quadratic symplectic return

Theorem 22.6 gives the complete
ordinary value for the family below. This supplies the missing
common term in Section 20. The
proof uses the generalized Green comparison of Proposition 17.2,
the symbol induction in Proposition 20.2 and the connected-centre
Jordan decomposition. The article `manuscript/values.pdf` in the source tree
gives the proofs, citations and rational frames.

## Inputs and outputs

Use any odd prime power $q$. In standard general spin of type B
mark a rational dual similitude of nonsquare multiplier $\mu$.
Assume the two eigenspaces for $c,-c$ with $c^2=\mu$ have dimension
$2r$ each. Their Frobenius return is a single symplectic factor of
rank $r$ over $q^2$. Supply its odd-defect unipotent symbol $U$.
The pure group is $\mathrm{GSpin}_{4r+1}(q)$. Additional type A
slots are allowed as described below. Retain the marked semisimple
class lift $s$ and the rational unipotent class $u$ in its centralizer.

- The result $J_r(U)(su)$ is the ordinary general spin character
  of the **positive** Jordan label. It uses the original central
  character. Multiplying the class by the covering sign negates the
  result.
- On spin in the pure case, or with additional slots paired under
  negation with equal partitions as in §20, the result is the whole
  pair sum $S$. At absolute defect one use the
  [signed calculation](exceptional-slots.md) of Theorem 20.1
  to get $(S+\Delta)/2,(S-\Delta)/2$ in that order.
- The sum uses all odd defects. For the pure cuspidal symbol use
  the [signed cuspidal difference](signed-cuspidal.md) of §23.
  [Section 24](relative-signs.md) gives all higher-defect
  differences under the slot hypotheses of §20. A general
  spin calculation with arbitrary type A slots does not assert
  splitting on restriction.

For Spin with these paired slots, the [quadratic return guide](../quadratic-spin.md)
gives the ordinary sum API and the marking convention on mixed classes.

## Coefficients from symbols

Set $r_k=k(k+1)$, $D=2k+1$, $M_D=(D^3-D)/6$. For all
$0\le r_k\le r$ use

$$
 N_k=2^{-k}\sum_{\{A,B\}}(-1)^{\sum_{i\in B} i+k|B|}U_{A,B}.
$$

Distribute $0,\ldots,2k$ once each, taking one representative
modulo row exchange. In particular $N_0=1$. This fixes the sign
on the line of Proposition 20.2. It is a linear combination of
actual unipotent labels. The highest-defect cuspidal label alone
does not give this vector.

Enumerate signed cycle types $w$ of total size $r-r_k$, with
$m_{j,\tau}$ cycles of length $j$ and sign $\tau$. Put

$$
 z_w=\prod_{j,\tau}(2j)^{m_{j,\tau}}m_{j,\tau}!,\qquad
 a_{k,w}(U)=z_w^{-1}\left\langle U,
                  \prod_{j,\tau}(H_j^\tau)^{m_{j,\tau}}N_k\right\rangle.
$$

Here $H_j^+$ adds a hook and $H_j^-$ adds a cohook, with the signs
in §20.2. Equivalently use signed removals on $U$ and pair the
result with $N_k$. Use the denominator for $w$ **before**
doubling lengths. In the ambient Levi put
$w^{[2]}=((2j,\tau)^{m_{j,\tau}})$. This is distinct from the
permutation square in the parity argument of §20.3.
Write $\nu$ for the product of cycle signs.

## One sign test for each positive source rank

First set $\sigma_0=1$. To find $\sigma_h$ set $r=r_h$,
$d=2h+1$. Use $U_*$ with rows of even and odd entries respectively
from $\{0,\ldots,2h\}$. On the positive odd space of dimension $d^2$
scale the form to discriminant sign one as in §6. Use the staircase
$(2d-1,2d-3,\ldots,1)$ with primitive line signs
$\epsilon_0=\epsilon_2=-1$ and all other signs $+1$, indexed by
chain length $2i+1$. Write $u^\flat$ for its unipotent lift. In
the notation of §6, $\epsilon_i=\kappa(-1)^i\eta_{2i+1}$.
Compute

$$
 A_h(q)=2^h\sum_{k<h}\ \sum_{|w|=r_h-r_k}
       a_{k,w}(U_*)\sigma_k(q)\nu(w)^k
                   \mathcal G_{2k+1}(w^{[2]},u^\flat).
$$

Here $\mathcal G_D$ is the **shifted** odd SO generalized Green
row of defect $D$. Take the unique sign satisfying

$$
           A_h(q)+\sigma_h(q)q^{M_d}\equiv0\pmod{2^{h+1}}.
$$

The expression $A_h(q)$ is integral. For symbolic residue branches
one may clear a common denominator $b$ in $A_h$ and use modulus
$b2^{h+1}$ on the numerator, keeping the square class of $-1$.
Never divide by an even denominator in the residue ring. The
test has no dependence on the choice of nonsquare multiplier.
Tabulate the signs once in increasing order of $h$.

The reason for the test is that two chains of opposite primitive
sign provide a rational centralizing conjugator of nonsquare spinor
norm. The two constituents have equal values on $u^\flat$. Their
common value is a rational algebraic integer, so the sum is even.
The coefficient of $N_h$ in $U_*$ is exactly $2^{-h}$. The two
possible numerators thus differ by twice an odd number.

## The source and its induction

Up to central translation the entire class support of $J_{r_k}(N_k)$
is the staircase in dimension $D^2$. Its value there is

$$
     \sigma_k(q)q^{M_D}
        \left(\prod_{i=0}^{D-1}\epsilon_i\right)^k
        \prod_{i\ \mathrm{odd}}\epsilon_i .
$$

On a scalar translate multiply by the rational scalar character
in the given series. At $k=0$ use the marked torus character.
The proof first localizes absolute cuspidality to the connected
element centralizer. A simultaneous reflection on two nonzero
sign spaces would conjugate the lift to its negative, excluding
every such cuspidal support. Only the displayed alternating
cuspidal trace survives. Its norm fixes the power of $q$.

For each $(k,w)$ use the marked dual Levi separating the line
pairs of $w^{[2]}$ and leaving the two symplectic spaces of rank
$r_k$. In its primal Levi $L$ the residual vector space has
dimension $D^2$. The steps below compute $B_{k,w}(su)$.

1. Enumerate the distinct rational points $t$ of the algebraic
   centre of this Levi conjugate to $s$ in the ambient general
   spin group. A geometric Weyl orbit test plus rationality suffices
   by connectedness of the semisimple centralizer. Keep distinct
   general spin points even if they agree on the vector space.
2. Pair each $t$ with the specified dual point on a marked torus
   of $L$, including the multiplier, to obtain $\theta_L(t)$.
   Carry the Levi to $s$ by a rational transporter.
3. In the vector centralizer of $s$ the residual $D^2$-space
   lies in $V_+$. Read the torus lists $w_+,w_-$ on $V_+,V_-$
   and $T_\gamma$ on the free returns $H_\gamma$. Keep the
   transported torus orientation on the even space. Read the
   unipotent parts in the same frames. Scale $V_+$ to sign one.
4. Sum the following expression once for each $t$, with absent
   factors equal to one.
   $$
    \theta_L(t)\nu(w_+)^k\,\mathcal G_D(w_+,u_+)
          Q^{\mathrm{SO}(V_-)}_{w_-}(u_-)
          \prod_\gamma Q^{H_\gamma}_{T_\gamma}(u_\gamma).
   $$

Only the first Green factor can be outside the principal series.
The power $\nu(w_+)^k$ comes from transport of the **largest**
residual chain. The source scaling $q^{M_D}$ is already included
in $\mathcal G_D$. At $s=1$ this gives
$B_{k,w}(u)=\nu(w)^k\mathcal G_D(w^{[2]},u)$. Proposition 22.5
proves this reduction of the two-variable Green operation for
these specific sources, including nonrational parabolics.

Finally form

$$
     J_r(U)(su)=\sum_{k,w} a_{k,w}(U)(-1)^{r-r_k}
                    \sigma_k(q)B_{k,w}(su).
$$

The pure rank sign compares the split ranks of the ambient and
Levi groups with their two dual centralizers. For extra free
slots $x^2\ne\mu$, expand their unipotent type A labels on tori
in the connected dual centralizer. Multiply their coefficients
into $a_{k,w}$ and append their **ambient** marked cycles to
$w^{[2]}$. Use the enlarged Levi throughout the point sum. In
particular every cycle landing in $V_+$ enters $\nu(w_+)^k$.
Replace the pure rank sign by the product of rank signs for the
ambient group, the Levi and their two dual centralizers, as in
§22.6. A free slot with $x^2=-\mu$ is allowed for this ordinary
calculation.

## Exact checks

For $h=1,2$, the unscaled source vectors have $4,16$ nonzero
entries with absolute value one. Each of the signed removal
matrices for both cycle signs kills its vector. For $h=1$ the
special label has lower term

$$
 A_1(q)=\tfrac12(Q_{(2^+,2^+)}-Q_{(4^-)})(u^\flat)=-q^2.
$$

Hence $\sigma_1(q)=1$ in every odd field. As an independent check,
the stored odd orthogonal Green data in `test/fixtures/oracles/classical-bc.json`
for dimension nine give the following polynomials in column order
531(11,11), 531(11,2), 531(2,11), 531(2,2).

| Type                    | First    | Second  | Third    | Fourth  |
| ----------------------- | -------- | ------- | -------- | ------- |
| Two positive two-cycles | $1+5q^2$ | $1-q^2$ | $1+3q^2$ | $1+q^2$ |
| One negative four-cycle | $1-q^2$  | $1+q^2$ | $1+q^2$  | $1-q^2$ |
| Defect three            | $q^4$    | $q^4$   | $-q^4$   | $-q^4$  |

At $q=3$ in the [GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9 table <code>2.O9(3)</code> take all faithful rows at each
of the degrees $838656,1310400,1074528$. Add the first two degree
sums, subtract the third and divide by two. On the first lifts
of the 218 projective columns, exactly columns $80$ through $84$
are nonzero. The lift numbers are $113,115,117,119,121$ and the
values are $81,81,-81,81,-81$. Their partners have the opposite
values. The squared norm in spin is two. The degree-$1310400$
sum on lift 119 is $36$, agreeing with $(3^4-3^2)/2$.
Section 22.7 derives the first sign independently of the table.
