# Computing the signed column for a rational parabolic product

Theorem 16.2 and Proposition 16.5 of _Rational classes and ordered
character values in finite classical groups_ give the formulas for
[signed spinor induction](../signed-spin-induction.md). The proof is in
`manuscript/signed.tex` and the full article in `manuscript/values.pdf`
in the source tree. The formulas evaluate a family of signed convolutions in
[Proposition 5](spinor-kernel.md#ordering-the-two-traces-and-isolating-the-missing-calculation).
Compute the trace once at the anchor of the column, then once
per requested element by a smaller-rank recursion. No summation
over the finite group is needed.

## Entry conditions and labels

Use odd $q$, either Witt form, and one of the following pairs of
finite groups.

| Upstairs row $\chi$          | Subgroup receiving the two ordered rows | Twist                                    |
| ---------------------------- | --------------------------------------- | ---------------------------------------- |
| $\mathrm{SO}(V)$             | $\Omega(V)$                             | Quadratic spinor character               |
| Standard $\mathrm{GSpin}(V)$ | $\mathrm{Spin}(V)$                      | Quadratic character of the Clifford norm |

In even dimension a nonsquare determinant of the quadratic form
precludes any self-twist. In fact $-I$ or a central rational lift
of it has twist value $-1$. For the other forms, the input is
an **irreducible** Harish–Chandra product along a rational
isotropic $2m$-space. Supply

1. a $\mathrm{GL}_{2m}$ row $\tau$ with spectrum stable under
   translation by $1/2$, preserving partitions,
2. an ordered self-twist on the residual space $W$ of dimension
   $\dim V-4m$, with its trace $D_0$ and scalar character,
3. the embedding, including which maximal-isotropic family when
   $W=0$.

In residual dimension zero or one take $D_0=1$ in the vector
problem and the specified scalar character in general spin.
Corollary 16.8 on starting pairs
gives explicit initial data in dimensions three to six. For
higher dimensions the [cuspidal inputs](elliptic-induction.md)
include elliptic pairs, semisimple and regular labels and
arbitrary partitions on free paired spectra. Recursive calls
can themselves use this induction.

For the [marked dual labels](faithful-uniform.md) with no
exceptional eigenvalues, a sufficient criterion for the input
product is particularly simple. On the actual dual label of the
upstairs group take multiplier $\mu$ (one for isometries).
Choose a union $\Sigma$ of whole Frobenius orbits, closed under
negation with partitions and disjoint from $\mu/\Sigma$. Use
$\Sigma$ with its partitions as the ordinary linear row. Delete
$\Sigma$ and $\mu/\Sigma$, retaining the multiplier and the
remaining embedding. Proposition 16.6 proves irreducibility of
this product and the self-twist of the residual row for a self-twist
upstairs. A different cut need not give the same first constituent.
Use a fixed cut and ordering, or align two orders at one nonzero
column. For a cuspidal linear input the independent Mackey test
of Corollary 16.7 applies even without the eigenvalue hypothesis.

For example, at **every** odd $q$ and $m\ge3$ one can use the
regular cuspidal phase $1/(2(q^m-1))$ on the linear block with
any of the indicated starting pairs. This gives unbounded families
in types B and D, including the nonsplit form in the field and
dimension branch with square determinant. A faithful starting
pair stays faithful, since the vector kernel sign lies in the
residual scalar factor.

## Evaluation order

Let $x$ be a subgroup element. Keep its actual lift and give its
vector projection $g=su$ with rational primary and primitive
forms. Use $L=(u-1)/(u+1)$. Apply the
[necessary support tests](spinor-kernel.md#the-class-record)
with the actual covering sign. They also apply inside the
recursion. The trace $D$ denotes a **difference** with the
tensor involution order of Theorem 16.2.

1. Assign dimensions $2m_f$ over the individual eigenvalue fields
   $K_f$ of $s$ with $\sum_f [K_f:\mathbb F_q]m_f=m$.
   Include zero dimensions. Distinct reciprocal orbits are separate
   here. Self-reciprocal orbits away from the two fixed eigenvalues
   use a Hermitian space over their return field.
2. Compress the linear character by the two-element translation
   orbits of its spectrum. The resulting phase is $2\beta+1/2$.
   Evaluate this ordinary character at the assigned eigenvalues
   with all partitions of sizes $m_f$. The determinant need not
   equal one, by Lemma 16.1.
3. Convert ordinary values to column coefficients by the
   [ordinary flag matrix below](#ordinary-flag-conversion) and
   Proposition 16.5. For each nonzero coefficient process the
   columns in a fixed primary order and in partition order within
   each primary.
4. For a column of length $d$ select bottom multiplicity subspaces
   of total dimension $d$ in lengths $r\ge2$. Use the first graph
   factor (16.5) and either Gaussian binomials or the isometry
   factor (16.6). Keep a single coordinate model per allowed
   dimension and radical dimension. In length two the selected
   subspace must be totally isotropic for a primitive isometry
   form.
5. Pass to the first perpendicular quotient, or the linear quotient
   on a free positive orbit. The boundary sends a quotient bottom
   $\bar w$ to $Lw$ in the selected space. At each new length only
   complements of its kernel remain. The other shapes cancel by
   Lemma 16.4. Use the second graph factor (16.5) once. Apply the
   complement factors in Sections 16.6–16.8 and take the indicated
   representative subspaces. Keep the two isotropic directions
   in the odd rule separate.
6. Lift each paired frame $(Lw_1,w_1,\ldots,Lw_d,w_d)$ and pass
   to the perpendicular quotient. For a positive free orbit remove
   the chosen subspace on its side and take the annihilator on
   the paired side. All other primaries pass unchanged. At the
   end complete the full frame to a proper isometry $j$. For a
   maximal space a term in the wrong family is zero. Use any
   general spin lift of the completion in the covering case.
7. Multiply the coefficient and local factors by the spinor sign
   of $j$ and $D_0$ of the **Levi projection** of $j^{-1}xj$.
   In general spin remove a scalar with square equal to the
   residual norm, keep its scalar character and evaluate the
   remaining rational spin element. Changing that square root
   has no effect on the product. The unipotent radical of the
   parabolic contributes nothing. The frame sign is already
   present, so there is no second determinant weight.

Sum these expressions to get $D_\chi(x)$. Then

$$
       P_\chi(x,a)=D_\chi(x)\overline{D_\chi(a)},\qquad
       \chi_\pm(x)=\bigl(\chi(x)\pm D_\chi(x)\bigr)/2 .
$$

The signed column is independent of a simultaneous reversal of the
two rows. To label them in a pre-existing order, compare the
trace at a single marked column with nonzero difference.

## Ordinary flag conversion

At a primary of field size $k$ define $F_{\lambda\mu}$ as the number
of invariant flags for a nilpotent of type $\mu$ with zero action on
successive quotients of dimensions $\lambda'_1,\lambda'_2,\ldots$.
This is a triangular matrix, with **rows** indexed by the chosen
column data. For the first column $d=\lambda'_1$ sum over $a_j$
with $0\le a_j\le m_j(\mu)$ and $\sum a_j=d$, shortening $a_j$
chains of length $j$ by one. Multiply the smaller flag count by

$$
       k^{\sum_j a_j\sum_{i>j}(m_i(\mu)-a_i)}
                    \prod_j \binom{m_j(\mu)}{a_j}_k.
$$

The subscript $k$ denotes a Gaussian binomial and the empty entry
is one. This is the first-subspace count
for the kernel filtration in the proof. For example, in orders
$(2),(1,1)$ and $(3),(2,1),(1,1,1)$ one obtains

$$
 F^{(2)}=\begin{pmatrix}1&k+1\\0&1\end{pmatrix},
 \qquad
 F^{(3)}=\begin{pmatrix}
 1&2k+1&(k+1)(k^2+k+1)\\
 0&1&k^2+k+1\\
 0&0&1
 \end{pmatrix}.
$$

The signed matrix multiplies entry $(\lambda,\mu)$ by
$k^{n(\mu)-n(\lambda)}$, where $n(\mu)=\sum_j\binom{\mu'_j}2$.
For example the first off-diagonal entry in size two becomes
$k(k+1)$. On a row of compressed ordinary values use right
multiplication by the inverse of the tensor product of the
ordinary matrices. Rescale by equation (16.12). The two factors
$\kappa(2)^m$ and $\kappa(-1)^{\sum_f m_f\binom{e_f}2}$ there
come from the Cayley convention and expansion of field bases.
Do not absorb either into an independently chosen sign for each
primary assignment.

The signed complement counts are actual character sums. As small
checks, the alternating step with $\dim D=\dim R=2$ gives $q^2$.
The Hermitian step for one norm coordinate of $R$ gives $-Q$ or
$Q^2$ for $\dim D=1,2$, where the extension has size $Q^2$.
In the odd orthogonal two-line step the two nonisotropic product
types contribute $-\kappa(2)$ and zero before the factor $q^l$.
These identities were also checked by direct finite sums at base
field sizes $3,5,7$.

## Independent sign checks

Use the table order of T. Breuer's [GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/),
version 1.3.9, counting from one. The pairs of columns below are
linked by power maps. Thus the ratios are insensitive to a common
sign of the intertwiner. The article gives the marked class
constructions and the proof of each comparison.

| Group table           | Constituent degree | Power map                 | Differences in a consistent order | Ratio   |
| --------------------- | -----------------: | ------------------------- | --------------------------------- | ------- |
| <code>O7(5)</code>    |            1218672 | $45\mapsto15$ by squaring | $-30,750$                         | $-1/25$ |
| <code>S4(9)</code>    |               3280 | $16\mapsto4$ by squaring  | $-30,270$                         | $-1/9$  |
| <code>2.O8+(3)</code> |             232960 | $112\mapsto22$ by cubing  | $-3,216$ up to common sign        | $-1/72$ |

In the first comparison the columns of centralizer order $3000$
are 45, 46 and 67. The fifth power of 67 is not an involution.
In the second comparison the two Galois-translated rows give
the same relative sign. In the last comparison the same ratio
holds at all four regular unipotent columns and their cubes.
The entry is a check on the maximal-isotropic orientation.
The starting pairs were also checked on the rank-one nonprime
tables at $q=9,25$, including both double covers.

## Remaining boundary

This applies to a rational isotropic parabolic product with
factorwise self-twist. It does not give a signed trace for every
self-twisted cuspidal row, nor for a product whose twist can be
matched only by permuting or dualizing inducing blocks. For
example an eigenvalue orbit equal to the reciprocal of its
negative may fail the disjointness test even though negation
fixes the pair label. A Levi stable only up to Frobenius
conjugation can require genuine two-parameter Green functions.
An induction with several irreducible constituents supplies an
operator on the full induction. A further projection would be
needed to select a particular irreducible summand.

For rational half-spin elements outside the spin image,
the [lifted orbit formula](exceptional-slots.md#half-spin-on-the-other-coset)
evaluates the stated semisimple, regular and minimal 2-core
labels. The [separate support test](spinor-kernel.md#half-spin-classes-including-those-without-a-rational-spin-lift)
applies more generally. For actual rational spin points the
transported central sign is retained at every step.

The split element and extension choices in T. Shoji,
[Generalized Green functions and unipotent classes for finite
reductive groups, III](https://arxiv.org/abs/2004.04883), §§2–3,
concern generalized Green traces. In using those choices one must
keep the actual Frobenius action on the volume lift. For example
when $N=10$ and $q=3$, the nonsplit quadratic space has square
determinant, so Frobenius fixes its normalized volume. This follows
by applying Frobenius to the square root of the determinant in
the Clifford product. A rule discarding all nonsplit covering
local systems by diagram alone would fail here. The parabolic
formula avoids any unidentified local-system scalar by transporting
the original frames and the chosen lower-rank involution.
