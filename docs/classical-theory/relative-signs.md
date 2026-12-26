# Ordered differences for the quadratic symplectic return

[Section 24](../../manuscript/relative.tex) of the
[article](../../manuscript/values.pdf) determines the relative
signs missing from [Proposition 23.2](signed-cuspidal.md).
This gives actual irreducibles, including nonuniform symbols.

## Input

Use the [ordinary calculation](ordinary-sources.md) for the
sum $S$. In odd-dimensional spin, $q$ odd, take the dual
similitude point of nonsquare multiplier $\mu$. The two spaces
at $c,-c$ for $c^2=\mu$ have dimension $2r$ each. First assume
there are no further slots. The return group is
$\mathrm{Sp}_{2r}(q^2)$. Take the longer row first in the
odd-defect symbol, put $d=2h+1$ equal to its absolute defect and
$m=r-h(h+1)$. Read the beta sets as partitions $(\alpha,\beta)$
of total size $m$. At $h=0$ keep [Theorem 20.1](exceptional-slots.md).
For $h\ge1$ use the following construction.

## Reference, order and coefficients

1. Use the [cuspidal reference](signed-cuspidal.md) $x_0$.
   Enlarge the sign space of dimension $T_d$ by $2m$ hyperbolic
   planes. Its eigenvalue may be negative. Lengthen its largest
   chain from $2d-1$ to $2d-1+4m$ and keep the primitive signs.
   Choose a marked spin lift $x_m$. Write
   $C_m=\xi 2^h q^{(d^3-d)/12} g_q^m$ with $\xi$ from §23 and
   $g_q=\sqrt q$ or $i\sqrt q$ according as $q$ is $1$ or $3$
   modulo four.
2. For each signed cycle type $w$ on $m$ letters compute
   $B_w$ below and use $P_w(x)=C_m B_w(x)/B_w(x_m)$.
   The denominator is nonzero. Keep exactly the same reference
   frames at $x$ and $x_m$. The induction multiplicity at
   $((m),\varnothing)$ is one in this normalization.
3. With the signed permutation character having positive colour
   on the first partition, take
   $$
        \Delta_{\alpha,\beta}
          =\sum_{[w]}\frac{\varphi_{\alpha,\beta}(w)}{z_w}P_w,
        \qquad
        z_w=\prod_{j,\tau}(2j)^{m_{j,\tau}}m_{j,\tau}!.
   $$
   The ordered characters are $(S\pm\Delta)/2$. The signed
   convolution on two spin arguments is
   $\Delta(x)\overline{\Delta(y)}$. Reversing the reference
   lift reverses all orders in this defect and rank.
4. For single-cycle induction, choose the Levi difference by
   its restriction to the derived factors as the tensor of a
   fixed rank-one difference and the prescribed residual
   difference. Normalize the entire map to coefficient one from
   row to row. Then insertion of $(j,\tau)$ is multiplication
   by $p_j(X)+\tau p_j(Y)$. Add a rim hook of length $j$ and
   height $a$ with sign $(-1)^a$ in the first partition,
   $\tau(-1)^a$ in the second. All other coefficients vanish.
   This prescription is necessary when composing maps. The
   unmapped Levi orders in Proposition 23.2 were arbitrary.

## Mixed-class evaluation

For $x=su$ use an actual lift and transporter. Separate $m$
isotropic two-blocks with signed Frobenius permutation $w$ and
the residual spin group of dimension $d^2$. For each cycle
$(j,\tau)$ choose a scalar $a$ from the vector eigenvalues of
$s$ with $a^{q^j-\tau}=1$, and complete it by Frobenius and
opposition. Use determinant root $a$ on the scalar block $aI_2$.
Let $t$ be the product of the scalar lifts and the residual
semisimple part of $x_0$. Keep each distinct tuple for which
$t$ is conjugate to $s$. Its scalar weight is
$\prod a^{(q^j-\tau)/2}$, interpreted as signs.

In the Levi centralizer of $t$ take the product of the regular
quadratic two-chain signs and the mark of §23 evaluated on
the residual semisimple lift times the residual unipotent.
Equation (24.10) adds its transported unipotent inductions to
the centralizer of $s$ with the scalar weights. There is no
component or orbit-size divisor. Use the following local rules.

* On free factors use (17.7), with the actual return permutation.
* On the sign space with seed $\lambda_i$, $i=d$ or $d-1$,
  use the faithful Springer series of that seed and the
  factorization (17.8). In the rational flag calculation for
  (17.9), end on the prescribed primitive vector class of
  $\lambda_i$ and use the spinor sign of a proper transporter
  there. Use zero off that class. Project on each applicable
  component system, including both faithful systems in even
  dimension. For local signed permutation $v$ the twist is
  $\operatorname{sgn}(\pi_v)\nu(v)^i$, where $\pi_v$ is the
  permutation and $\nu(v)$ the product of cycle signs. This
  geometric correction is independent of $q\bmod4$. Proposition
  24.4 proves it by comparing the marked induction varieties on
  the longest chain and on the whole space, using
  [Bonnafé](https://arxiv.org/abs/math/0304500), Corollary
  6.12, Proposition 8.5, Proposition 12.3 and Table 12.5.
* Normalize the local product by evaluating the transported
  source on its one reference tuple. This records the actual
  volume orientation. Arbitrarily choosing independent signs
  for the two local factors can change a mixed value.

Additional slots are allowed with $x^2\ne\pm\mu$ when negation
matches the slots and their partitions. Theorem 24.5 groups
them as in §18. On the product of the rational images take
the tensor of the determinant difference of §18 and the pure
difference. Extend by zero outside this product. Use (24.12)
to refine the residual factor **before** the final induction.
For the exterior primary coefficients use Proposition 18.3
and insert those two-blocks in the same local factors. The
norm sign test, scalar adjustment and actual central product
in the theorem apply also to unitary blocks. The result
does not assume that a rational central product lifts.

## Exact checks

In relative rank one §24.7 gives the full support and proves
the half Gram matrix $2I$ of $P_+,P_-$. For each enlarged
sign space the upper and lower entries after division by
$C_1$ are $(1,1)$ and $q^i(q+1,1-q)$, up to one common
sign per class. In particular the two upper signs coincide
after normalization. Free reciprocal pairs have $(2,0)$ or
$(0,2)$. Weight by $q/(|C|/|C_0|^2)$ with $C$ the vector
special orthogonal centralizer. This uses both lifts and the
half scalar product. The ordinary Gram matrix after subtracting
the respective pair averages is two copies of
$\frac12\left(\begin{smallmatrix}1&-1\\-1&1\end{smallmatrix}\right)$.

Computing the centralizers from conjugate partitions and the
reductive factors gives these matrices exactly for all combinations
of $h=1,2,3,4,6,10$ and $q=3,5,7,9,25,27,49,81$.
The stored [odd](../../test/fixtures/oracles/spin-b-values.json)
and [even](../../test/fixtures/oracles/spin-values.json) local
Green data also check both normalized lower-to-upper polynomials
in 18 rows for the supports $(7),(3,2,2)$, $(9,1),(5,2,2,1)$
and $(11,3),(7,3,2,2)$. This includes the nonregular
seed $(7,3)$ in the graph branch at 3 and split branch at 9.
The Green data test the relative coefficients within each
column. They do not determine the orientation across columns.
