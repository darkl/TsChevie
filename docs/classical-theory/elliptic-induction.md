# Ordered cuspidal inputs for spinor restriction

The article `manuscript/values.pdf` in the source tree gives the proofs,
including descent to the given field size. There are two entry
points, both on actual spin elements $x=su$ in odd characteristic.
Either supplies the difference $\Delta(x)$ needed by the
[signed recursion](signed-induction.md) and the full convolution
$\Delta(x)\overline{\Delta(y)}$ of (16.2). For a row trivial on
the covering kernel, evaluate on any rational spin lift of an
element of $\Omega$. For a covering row keep the lift. For
a scalar times a spin element multiply by the specified scalar
character, whose restriction to the common kernel must agree.

| Entry point                       | Jordan label                                                                                                              | How the order is fixed                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Theorem 17.4 and Corollary 17.6   | Any rational adjoint dual parameter, semisimple or regular character. All rows if the connected centralizer is a torus.   | Pinned Gelfand–Graev character, diagonal translate and duality                               |
| Theorem 18.2 and Proposition 18.3 | Negation preserves the decorated similitude spectrum and $x_i^2\ne\pm\mu$ on every slot. Arbitrary compatible partitions. | Scalar extension on the marked Levi and tensor product of normalized determinant involutions |

## Two uses of the central sign

Keep the dual parameter with its torus marking, rational structure,
multiplier $\mu$ and actual end node. Let $A$ be the fixed points
of its geometric component group, $C$ the connected centralizer
and $W$ its Weyl group. Let $B=H^1(F,Z(\mathbf G))$ for
$\mathbf G=\mathrm{Spin}_N$. Compute the surjection
$\pi:B\to\widehat A$ by the commutator and dual lattice pairing
of §17.2. Write $z$ for the sign above the identity of the
vector group and $b_z$ for its class in $B$.

- Multiplication of the argument by $z$ multiplies the answer
  by $\kappa(\mu)$. Here $\kappa$ is quadratic on the ground
  field. Equivalently check the torus weight on $z$.
- Conjugation by a nonsquare spinor isometry translates the
  index $\xi$ of Theorem 17.4 to $\xi\pi(b_z)$. There is a
  split restriction for this pair exactly when $\pi(b_z)\ne1$.
  Keep precisely the terms with $\lambda_a(b_z)=-1$ in
  the subtraction, where $\lambda_a(b)=\pi(b)(a)^{-1}$.
  These components negate the similitude lift. There can be
  two primitive order-four terms.

## Semisimple and regular labels

Fix one nontrivial additive character per orbit of simple roots.
The regular unipotent $u_*$ has all simple coordinates one.
The first regular row occurs in this Gelfand–Graev character,
and the first semisimple row is its positive-degree Alvis–Curtis
dual. For the chosen $a$ average over $w\in W^a$, retaining
the Frobenius $wF$ and taking the Levi centralizing the connected
fixed torus of $a$ on the dual side. Use its marked primal
counterpart $L$ and inducing torus character $\theta$.

For $a=1$ use the ordinary torus term. Otherwise compute $c_a$
by (17.1), a product of simple-root Gauss sums. In the minimal
Levi take any regular mark and its normalized component trace $Y$.
For $H=C_G(s)$ compute

$$
 K(x)=\sum_{t\in Z(\mathbf L)^F\cap s^G}
   \theta(t)\,(R_{{}^{h_t}L}^{H}\,{}^{h_t}Y)(u),
             \qquad h_t t h_t^{-1}=s.
$$

Use **distinct points** in the orbit intersection and transport
the trace with the Levi. In particular two conjugate spin lifts
may both enter. The normalized term is
$P_{a,w}(x)=\epsilon_G c_a K(x)/K(u_*)$. The denominator is
a root of unity. With $\epsilon$ the rational rank sign, the
semisimple and regular rows are respectively the averages

$$
 \frac{\epsilon_G\epsilon_C}{\lvert A\rvert}\sum_a
    \xi(a)\operatorname{Avg}_{w\in W^a}P_{a,w}(x),
 \qquad
 \frac{1}{\lvert A\rvert}\sum_a \xi(a)
    \operatorname{Avg}_{w\in W^a}
        \epsilon_G\epsilon_{Z(\mathbf L)^\circ}P_{a,w}(x).
$$

For a semisimple difference one of the regular unipotent
classes is a nonzero anchor. This assertion need not hold
for the regular difference.

## Local Green functions

Pass to the simply connected derived cover and connected centre
of $H$ on unipotents by (17.6). Use the return group of each
cycle. Normalize each local source at a supplied regular point
and multiply once by the original transported trace on the image
of the tuple. The needed factors are as follows.

- Use the ordinary Green function for torus induction.
- For equal two-blocks in type A use (17.7) with the actual
  permutation of blocks, including the unitary reversal.
- For the spin factors use the specified series of two-blocks
  with residual dimension $0,1,3,6$, or one-blocks with residual
  dimension $4$. Keep the geometric regular correction
  $\sigma(h)$ of §17.5 for each twist and the regular mark
  obtained with the connected-centralizer lift of $h$.

For the last step compute a single untwisted flag function by
§17.7. Its rational marks use the original chain forms. The
two-block case iterates the one-column step of §16, keeping
the spinor weight of the frame. Project onto the component
traces on each support. For each coefficient $b_j(X)$ multiply
by $\sigma(h)p_j(h)/p_j(1)$ from the relative signed permutation
matrix (17.8). Cancel over the rational function field before
specializing to the return size. Reassemble on the same component
traces. This eliminates the arbitrary individual Frobenius scalars
of the local systems. One may use a different finite-order
extension in a column if both the projection and reconstruction
use it.

## Repeated eigenvalues

Group the $d$ copies of $x_i$ with those of $-x_i$ and pair
this $2d$-space with its opposite. This gives an $F$-stable
Levi $M$ even when the parabolic moves. The full dual
centralizer lies in the dual Levi. In its general spin
extension lift the parameter, use the torus lattice to extend
the scalar character to a linear character $\alpha$, and remove
it to obtain ordinary linear or unitary rows $\tau_i$ over the
return fields. Retain the extension as part of the order. Put

$$
 S(m)=\alpha(m)\prod_i\tau_i(m_i),\qquad
 D(m)=\alpha(m)\prod_i D_{\tau_i}(m_i).
$$

Here $m_i$ are the vector return matrices. Use Lemmas 16.1
and 18.1 for the full determinant groups. Even when the vector
matrices are unchanged, $\alpha$ detects the central sign.
Induce $S\pm D$ and multiply by $\epsilon_G\epsilon_M/2$.
Full centralizer containment and the irreducibility argument in
§18.2 are essential to this identification with individual rows.

Use ordinary torus transitivity for $S$. For $D$, take **one
representative per Levi class** of $t\in M\cap s^G$, now
including noncentral points. On unipotents of $K=C_M(t)$ expand
$v\mapsto D(tv)$ in induced regular two-block traces.
Skip any odd multiplicity. The system uses one framed element
per tuple of even partitions and one column per tuple of cycle
types in the halved dimensions. Up to invertible row and column
scalings this is a product of ordinary type A Green matrices.
Use the coefficients unchanged with the source tuples transported
into $H$. The local rules above then give the required sum.
There is no extra component denominator. Where the two entry
points overlap, align orders by a single nonzero difference.

## Cuspidal domains and checks

In §17.8 the two negative cycles of length $m\ge2$ give elliptic
pairs in dimensions $4m$ of plus type and $4m+1$ with either
covering sign. The constructions for $4m+3$ and $4m+6$ impose
$\kappa(-\mu)=-1$ and the indicated Witt form. The formulas for
supplied labels themselves work in either form and for every
odd prime power. In §18.3 replacing the entries of the two
negative cycles by multiplicities $d=j(j+1)/2$ with equal
unitary staircase labels gives cuspidal starting pairs in
dimensions $4md$ and $4md+1$.

The following use one-based power maps in T. Breuer's
[GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9. The comparisons in §§17.9 and 18.4 are invariant under
a common reversal of the two rows.

| Table                 | Individual degree | Power map             | Test on the difference                                          |
| --------------------- | ----------------: | --------------------- | --------------------------------------------------------------- |
| <code>2.U4(2)</code>  |                20 | $27^3\to5$            | $\Delta(5)/\Delta(27)=6$ for the covering pair of sum four at 5 |
| <code>S4(5)</code>    |               208 | $17^2\to9$            | $\Delta(17)/\Delta(9)=-1/5$                                     |
| <code>S4(9)</code>    |              2624 | $27^3\to4,\ 16^2\to4$ | $\Delta(4)/\Delta(27)=-72,\ \Delta(16)/\Delta(4)=1/9$           |
| <code>2.O8+(3)</code> |             18200 | $112^3\to22$          | $\Delta(22)/\Delta(112)=-18$                                    |
| <code>2.O8+(3)</code> |            163800 | $112^3\to22$          | $\Delta(112)=0,\ \lvert\Delta(22)\rvert=162$                    |

The last two tests hold also at columns 114, 116, 118 and
their cubes 24, 26, 28, respectively.

## Boundary of the paired Levi calculation

At $x_i^2=-\mu$ the two selected spaces coincide with the
opposite pair. At $x_i^2=\mu$ there can be whole classical
factors exchanged by negation. Outside the semisimple and regular
labels, the paired Levi argument does not resolve these cases.
The [exceptional slot formulas](exceptional-slots.md)
give the individual differences for the indicated minimal
2-cores and for defect-one symplectic labels on the quadratic
return. They separate the remaining ordinary and signed
coefficient problems and give the lifted transport on both
half-spin cosets for the stated labels. On spin the
[relative signs](relative-signs.md) cover every higher defect
for the quadratic return, and the [staircase calculation](staircase-cores.md)
covers the larger cores in the separate self-opposite case.
