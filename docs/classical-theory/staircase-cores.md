# Self-opposite slots with a staircase core

Theorem 25.1 in the
article `manuscript/values.pdf` in the source tree extends the
[domino calculation](exceptional-slots.md) from minimal
2-cores to every partition. It applies in type B and in
split type D of even rank in odd characteristic. Both
central signs occur. In particular its descending case
computes ordered spinor-kernel restrictions.

## Inputs and order

Use a rational dual similitude lift of multiplier $\mu$.
Exclude $x^2=\mu$. Require a negating component preserving
the labels. Apart from additional exchanged slots as in
§18, take only the slot $\{x,-x\}$ with $x^2=-\mu$.
If $x^q=x$ take the linear label, otherwise the unitary one.
Preserve the supplied orientation in type D. Take $e=1$
in B and $e=0$ in D.

- For one-sided multiplicity $n$ let the partition have
  2-core $\delta_k=(k,k-1,\ldots,1)$ and write
  $n=T_k+2m$, $T_l=l(l+1)/2$. For $k=0,1$ use §19.
  For $k\ge2$ use the following rules. In D, $T_k$ must
  be even. The pure spin group has dimension $2n+e$.
- Use even padding length $N$ in $\lambda_a+N-a$.
  Divide the beads into runners by parity, subtract the
  parity and halve. Read as beta numbers. Take the runner
  of parity $k-1$ modulo two **first**. The resulting
  bipartition $(\alpha,\beta)$ has total size $m$.
  The first single row corresponds to extending the top
  row of the staircase by $2m$.
- The kernel character is $\omega=\kappa(\mu)$. The
  diagonal character $\lambda_a$ from §17 always takes
  value $-1$ on the cocycle of the vector kernel $z$,
  including when $\omega=1$. These are different inputs.
  In D compute $\lambda_a$ on the whole centre using the
  actual dual commutator and the covering lattice. For a
  separated residual group use its projected orientation.

## Signed source

Set $i=k+e$, $j=k-e$, and $\lambda_l=(2l-1,2l-5,\ldots)$
with positive terms only. Use the dimensions $T_i,T_j$
with the corresponding partitions. In B the odd dimension
is positive, the even one negative. In D take the first
space positive. Choose constant primitive signs $\sigma$
on the positive space and $\omega\sigma$ on the negative
space. The form determines $\sigma$ in B. In D there are
two patterns, exchanged by a proper rational similitude
of nonsquare multiplier. Retain both.

Choose one spin lift $y_0$ with semisimple part $s_0$.
Over the indicated classes take

$$
 M(z^t\,{}^g y_0)=\omega^t\lambda_a(\partial g)
$$

for a proper rational similitude $g$, zero elsewhere.
Here $\partial g$ is the central cocycle after geometric
scaling to a proper isometry and lifting to spin. For
proper rational isometries use the spinor character
directly. The negative-space volume is rational. Compute
$M(y_0^{-1})$ by negating alternate chain levels and
correcting the determinant if needed, accounting for the
volume square and the determinant on the negative space
as in (25.1) and the paragraph following it.

Write $s$ for the number of chains and $D_l$ for the
centralizer dimension on partition $\lambda_l$, so
$D_l=\sum_a((\lambda_{l,a}-1)/2+(a-1)\lambda_{l,a})$
over positive parts. Put $\xi=1$ for inversion sign one
and $\xi=\sqrt{-1}$ for inversion sign minus one. Then

$$
 C_0=\xi\sqrt{\frac{2^{s-1}q^{D_i+D_j}}{2^{1-e}}},
 \qquad \Delta_{\delta_k}=C_0M.
$$

The divisor two in D counts primitive patterns.

## Arbitrary quotient and additional slots

Use [the relative induction calculation](relative-signs.md)
with these changes.

1. Lengthen the largest chain on $T_i$ by $4m$, adding
   $2m$ hyperbolic planes, to obtain the marked lift
   $y_m$. Keep $C_m=C_0g_q^m$ with the same $g_q$ as
   (24.1).
2. In (24.10) use $s_0,M$ and the two seed indices $i,j$.
   Every connected block scalar now has character **one**
   since $x(-x)/\mu=1$. On a sign space of seed index
   $l$ the twist remains $\operatorname{sgn}(\pi_v)\nu(v)^l$.
   At $l=1$ the one-space contributes one and the spin
   rule is the regular one from §17. For D sum the
   products for the two primitive patterns, evaluating
   the transported mark separately for each.
3. Use (25.3), the signed permutation character average
   of $C_m B_w(y)/B_w(y_m)$. For extra exchanged slots
   use (24.12) and the degree sign on induction as in
   Theorem 24.5. In the ordinary sum keep §19 with the
   actual type A partitions and actual returns, including
   unitary reversal. Take half sum and difference.

## Checks and scope

At $k=2$ in B the support is $(1)$ positive and $(5,1)$
negative. The inversion sign is $\omega\kappa(-1)$ and
$|C_0|^2=4q^3$. The following are independent checks in
[CTblLib](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9, taking each row pair of the indicated degree in
the stated central sector.

| Group   | Degree | Columns         | Difference up to sign |
| ------- | -----: | --------------- | --------------------: |
| O7(3)   |   1560 | 54, 55          |          $6\sqrt{-3}$ |
| 2.O7(3) |   6720 | 84, 85 above 56 |           $6\sqrt{3}$ |
| O7(5)   | 294840 | 47, 48          |            $10\sqrt5$ |

On the 58, 58 and 144 quotient columns respectively,
the ordinary Gram matrix of each pair is the identity
and the two residuals after subtraction of their average
have Gram entries $\delta_{ab}-1/2$. In the covering
test only the 30 columns with two distinct lifts are
eligible. Use weight $1/|C_P(p)|$ on one lift in the
fixed sector. These tests check the phase and size up
to order. At $k=3$ in D both partitions are $(5,1)$
and $C_0=2\xi q^3$. The two-pattern weight and the
rank-one formulas of §24.7 give the same residual Gram
entries by exact arithmetic for $2\le k\le9$ in B and
$k=3,4,7,8$ in D, at $q=3,5,7,9,25,27$.

The spin calculation descends to a central image only
when its central character permits descent. Section 21
gives separate formulas for its stated domains on the
nonlifting half-spin coset. Extending (25.3) there would
require the trace on an exchanged pair of triangular
factors and its order relative to the lifting coset.
The theorem does not make that extension. Orthogonal
dual factors with graph action at $x^2=\mu$ and series
combining the two exceptional types also lie outside
this result.
