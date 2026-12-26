# Nonlifting half-spin values for every staircase core

Section 29 of `manuscript/values.pdf` in the source tree extends
[Section 25](staircase-cores.md) to both rational half-spin
cosets for the pure self-opposite slot $x^2=-\mu$. Use split
type $D_n$, $q$ odd, $n=T_k+2m$ even and $k\ge3$, with
$T_k=k(k+1)/2$. This includes either covering character
$\omega=\kappa(\mu)$. Section 21 gives the smaller cores
under its own hypotheses. For a simultaneous orthogonal
slot see [Sections 31 and 32.6](mixtures.md).

## Data to retain

- Write $f:\widehat{\mathbf G}\to\mathbf G$ for the quotient
  of spin by the chosen volume $v$, and $z$ for the vector
  kernel. Retain the actual half-spin dual torus point in
  the lattice of Section 21. If the negating component fails
  (21.1), use the ordinary single row. Otherwise use the
  ordinary pair sum $S$ for this precise lift with (21.2).
  Its other lift would give a different extension.
- For a rational argument $su$ take the unique unipotent lift
  and a semisimple lift with $F(\widehat s)=v^e\widehat s$.
  For $e=0$ evaluate the difference by Theorem 25.1 on spin.
  This fixes the order of the two rows on the image. The
  sign test below fixes the relative order for $e=1$.
- Twisting by the nonlifting quotient character takes the
  given rational series to a disjoint one. Pullback to spin
  is isometric on the prescribed series. This is why it
  suffices to calibrate every cycle on a lifting argument.

## At the staircase

For $m=0$ put $t=\lceil k/2\rceil$, even, and
$\lambda_k=(2k-1,2k-5,\ldots)$ with positive parts only.
Use $D_k$ of (25.2), the unipotent centralizer dimension
for this partition. On the nonlifting coset return zero
unless the semisimple vector point is an involution on
two $n$-spaces exchanged by Frobenius. On the positive
space over $\mathbb F_{q^2}$ require $\lambda_k$ and every
quadratic primitive sign equal to $-\omega$. The minus
comes from the nonsquare determinant of the field trace.
Use the conjugate datum on the negative space.

Choose an actual lift $\widehat y$ satisfying the tests.
The mark at $f(z^a\,{}^g\widehat y)$ is
$\omega^a\eta(g)$ for a rational proper vector conjugator
$g$. On this support (29.1) is the mark times

$$
          \pm \xi_1 2^{t/2} q^{D_k},\qquad
          \xi_1=1\text{ if }\omega^{n/2}=1,\quad
          \xi_1=i\text{ otherwise}.
$$

To decide the sign use the unipotent part $u$ of the
reference. Each odd chain length now occurs twice in
the vector group. Take the product of the isometry
groups of the multiplicity planes with product of
determinants one. Lift this algebraic subgroup through
spin, project to half-spin and **then** take fixed points
$K$. Use $T$ for the fixed points of its identity torus.
The plane determinant signs are $\omega$.

Form the actual group $K/T^2$ of order $2^{2t-1}$ by the
half-spin lattice and multiplication of component lifts.
Average $(S+\Delta_\pm)/2$ at $kau$ for $a\in T^2$ as
in (29.2). Retain the unique candidate whose scalar products
on this finite group with every ordinary irreducible are
algebraic integers. The proof uses the difference of the
two candidates, supported on the nonlifting half of the
component with all planes reflected. Its squared norm is
$q^{2D_k}$, odd, whereas integral coefficients paired
by the quotient twist would give an even norm.
Section 29.3 explains how to average the ordinary torus
terms by lattice equations without iterating over the
field. The sign is shared by all classes in the coset.

## Partitions above the staircase

For every signed type $w$ on $m$ letters separate
two-blocks with the same selected coordinates as in
Section 25. Let $\mathbf A$ be the connected torus of
block scalars with determinant-root lift. Write
$v=\alpha(-1)v_0$ with minus one on all blocks.
Project the actual dual point along the dual of (29.3)
to the residual half-spin quotient by $v_0$. Use the
preceding test with that residual lift. The input in the
separating Levi is trivial on $\mathbf A$ and on the
rational image in (29.3) is the product of the rank-one
differences and the residual difference. Extend by zero
off this image.

Use (29.4) with the two-runner order of Section 25.
For a nonlifting argument compute the numerator by
(29.5). The scalar parameters satisfy
$a^{q^j}=(-1)^j a^\tau$ on a cycle of length $j$ and
sign $\tau$. Keep one term per retained block tuple.
There is one residual covering semisimple class. The
block scalar torus gives no additional weight. On the
exchanged sign spaces use one return over $q^2$, the
seed $\lambda_k$ with signs $-\omega$, and the actual
transported mark. Use the existing generalized Green
twist at index $k$. Normalize on the lifting class
$f(y_m)$ and combine the result with $S$ by half sum
and difference.

## Exact checks

At $k=3$ the seed is $(5,1)$, $D_k=3$, $t=2$ and the
magnitude is $2q^3$. At $k=3,4$ the order-eight test
quotient is abelian and four coefficients of the
candidate discrepancy have magnitude $q^{D_k}/2$.
The norm and phase identities from the partition
centralizers hold for $k=3,4,7,8,11,12$ at
$q=3,5,7,9,11,25,27,49,81$ for both signs. Direct
two-dimensional trace-form determinants for all
nonzero coefficients over the quadratic extensions
of $q=3,5,7,9,25$ give the minus in the primitive
test. These are local checks of the formula, without
an external full character table in the higher ranks.
