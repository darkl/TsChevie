# Ordinary character values on supplied rational classes

**Conclusion.** For the families in the table below, the proof
archive together with the characteristic-two article gives a
value of each individual ordinary irreducible at a supplied
marked rational class, for every prime power in the stated
range. The audit found no further mathematical coefficient
needed for this task. A previously open case, the other
component of an even orthogonal group in characteristic two,
is treated in [Theorems 7.1 and 8.1](../../papers/even/outer.pdf).
The review checks how the reductions and their sign conventions
fit together. It does not certify an implementation or referee
every proof line by line.

A **row** includes its integral dual point, the partitions or
symbols on its centralizer and any rational component, central
character or ordering choices required in its series. A **class**
includes its semisimple point and the unipotent class in its
rational centralizer, with the specified orientation, local
forms, lift, cut or transporter whenever required. Fix the
root-of-unity pairing and any additive character used by the
formula. A central kernel condition on a character and a
lifting obstruction on a point are independent tests. A missing
mark can change a value, so an unspecified mark is never a
reason to return zero.

Section numbers without a paper name refer to the
[proof archive](../../manuscript/values.pdf). The
[two odd-characteristic papers](../../papers/odd/README.md)
give shorter proofs. Statements of open problems in earlier
notes describe the range of those notes. Use the following
map for the combined results.

## Where to start

| Family | Evaluation with internal labels | Important condition |
| --- | --- | --- |
| GL, GU, SL, SU and central images | [§3](../../manuscript/determinant.tex), including the nontrivial determinant self-twists | Keep the conjugator determinant or Hermitian cut mark. |
| Intermediate type A isogenies, including `slmod`, `tgl` and central tori | [§35](../../manuscript/intermediate-a.tex) | Use the finite abelian group $P$ and determinant image $K_0$ described below. |
| Sp and GSp, both characteristics | [§4](../../manuscript/symplectic.tex), [§5](../../manuscript/staircase.tex) | For odd $q$ keep the two-symbol order and Gauss factor, allowing nonsquare exchange. For even $q$ the one-space and the type A returns exhaust the spectral Levi calculation. |
| Vector SO and O, odd $q$ | [§6](../../manuscript/orthogonal.tex) | Keep the two class orientations, negative planes, fork labels and signs on the outer component. |
| GSO and GO, odd $q$ | [§§7–8](../../manuscript/exchange.tex), [§§9–10](../../manuscript/similitudes.tex) | Square scalar transport and nonsquare exchange use different data. For odd dimension the determinant divided by the appropriate power of the multiplier gives a rational scalar. |
| Standard general spin, Spin and $\Omega$, odd $q$ | [§34.1](../../manuscript/assembly.tex) and the decision below | Full Jordan labels, both signs of the covering kernel, both Witt forms. |
| Even-dimensional regular embedding with two central coordinates, odd $q$ | Proposition 34.3 | Retain both torus coordinates and their Frobenius. |
| Split half-spin, odd $q$ | §§34.3–4, including both quotient lattices and both cosets | Use the actual fixed volume $v$ with $v^2=1$. |
| Connected orthogonal forms, even $q$ | [§11](../../manuscript/even.tex) and finite-point transport | Both Witt forms. Only actual local unipotent columns are needed, with the nonsplit comparison in §11. |
| Disconnected even-dimensional O, GO, PGO, even $q$ | [§§12–14](../../manuscript/even.tex) and [the separate article](../../papers/even/outer.pdf) | Take the full family matrix and the returning determinant phases. Choose the order of the extension once per row. |
| Triality in either orientation | [§15](../../manuscript/triality.tex), including Proposition 15.5 for central tori | Keep the paired weights in the actual lattices and the rational phase of the exceptional column. |

For a torus alone pair the integral character with the point in
its actual Frobenius quotient as in [§2](../../manuscript/descent.tex).
This includes dimension-one endpoints. For the isometry group
of a plane use the cyclic rotation torus and its inversion action.
Each nonfixed character pair induces with zero outer value. Each
inversion-fixed character extends by either sign on a rational
reflection. For plane similitudes the index-two subgroup is the
split or quadratic-field multiplicative torus. The involution
interchanges the two coordinates or acts by field conjugation.
Apply the same two Clifford cases with this action.

Projective scalar quotients of the full linear, unitary and
similitude groups use precisely the scalar-trivial rows. Their
algebraic quotient maps are onto on rational points by Lang on the
central torus. Here $\Omega$ means the image of rational Spin. For the finite
images PSL, PSU, PSp and
$\mathrm P\Omega$ apply the central test on the corresponding
special or spin image. In odd characteristic the finite image
$\mathrm P\Omega$ and the rational adjoint group can differ.
Use the connected similitude quotient for the latter. Apply
the same distinction to PGL versus PSL and PGU versus PSU.
In particular the adjoint symplectic datum gives rational PGSp,
whereas the scalar quotient of the finite Sp group gives PSp.
For even-dimensional vector SO the finite quotient by its
centre can also be smaller than all rational adjoint points.

In characteristic two the geometric kernels of the vector and
central isogenies in types B, C and D have only the identity
point. This gives bijections on finite points, also for an
integral graph twist. The odd orthogonal form uses the usual
symplectic identification. Connected central tori split off
on rational points of these central products by the same
kernel argument. A scalar multiplier has a unique square root.
An extra component in even O is a different operation.

In odd dimension and odd characteristic the full orthogonal
group is the direct product of SO with the central sign. Use
the specified central character. In even characteristic the odd
orthogonal group on rational points is already the symplectic
group described above.

A single spin-node interchange generally fails to preserve a
half-spin lattice. In $D_4$ an involution fixing the chosen kernel
can instead be carried to the usual vector involution by the
diagram permutation taking the fixed node to the vector node.
Transport both lattices, the Frobenius and all marks by that
based isomorphism. A three-cycle preserves neither individual
half-spin lattice.

## Odd characteristic, including free and exceptional factors

Choose a rational dual similitude lift with multiplier $\mu$.
The sign of $z$ is $\kappa(\mu)$. A free slot means
$\{y,\mu/y\}$ with $y^2\notin\{\mu,-\mu\}$. The other two types
are $c^2=\mu$ and $x^2=-\mu$. In the notation of the
[torus interface](faithful-uniform.md) the standard group is
called <code>gpin</code> in odd dimension and <code>gspin</code>
in even dimension. Even <code>gpin</code> is the regular embedding
of Proposition 34.3.

1. **Ordinary general spin.** For square multiplier remove the
   scalar character by a norm twist and inflate the vector row.
   For nonsquare multiplier the $c,-c$ spaces are exchanged by
   Frobenius and have equal even dimension. Use the
   [quadratic symplectic return](ordinary-sources.md) in B and
   the [quadratic orthogonal return](ordinary-return.md) in D.
   Adjoin every other type A label by its torus expansion with
   the full central pairing. No matching under negation is
   needed at this stage. With no $c$ part the ordinary row has
   only a type A centralizer.
2. **Restriction.** Take one row modulo norm twists. Test
   negation on the decorated lift, including the rational
   embedding and extension label. A failure gives one row on
   spin. A success gives exactly two. There is no larger
   stabilizer because the norms of scalars are all squares.
   The positive kernel sector gives exactly the ordinary values
   on $\Omega$ by central descent. When starting with an SO
   row, the stabilizer to test is the spinor self-twist.
3. **Differences.** In a splitting restriction every free
   slot has a distinct mate under negation with matching
   partition. Select the two entries $y,-y$ together as in
   [§18](elliptic-induction.md). With only these factors use
   Theorem 18.2. Otherwise compute each residual pair using
   the [two-slot formulas](mixtures.md), with the ordinary
   sums above. In particular enforce (32.1) for nonsquare D
   with $c$ present. Use Theorem 34.2 for all additional
   matched factors, even at nonminimal staircase cores.
   On the separating spin Levi the product of differences
   vanishes outside the rational product image. Put new
   two-block lists into the same local Green functions as the
   old lists. The induction sign is $\epsilon_G\epsilon_M$.
   The same ordinary induction on the chosen sum fixes the
   attachment in a four-member packet.
4. **Regular embedding.** In the positive sector use the common
   torus cover of Proposition 34.3 if the central Frobenius
   differs from that on the connected similitude group. In
   the negative sector, rows with only type A or a connected
   fork are uniform on this embedding. In the remaining case
   take the sum of the two ordinary general spin rows on
   $CJ$ with the given central character and use zero on its
   other coset. Here $J$ is standard general spin and $C$ is
   the group of rational central points of the embedding.
5. **Half-spin.** Retain spin members trivial on $v$. If
   $h_v$ exchanges members, use their sum on the image and
   zero on the other coset. A member fixed by both independent
   diagonal generators uses (34.1), with the two scalar square
   roots giving both extensions. For a stable member of a
   spinor pair use §21 for free factors alone, §§21 and 29 for
   a pure $x$ label, and §§31 and 32.6 for matching forks.
   With both free and exceptional parts use (34.2) below.

These tests distinguish a failure of negation from the absence
of a nonuniform contribution. A uniform projection of an orbit
sum also need not be a projection onto an individual row.

## The common obstruction in (34.2)

Work on the selected Levi in the stable half-spin case. For
each free space of dimension $2j$ lift $aI$ with determinant
root $a^j$. The product at $a=-1$ gives $v_f$, and $v=v_fv_0$.
Both factor characters kill their indicated volumes by
Lemma 34.4. To see the nonsquare parity in coordinates, the
two differences from the negator and Frobenius in the residual
lattice have integral difference of coordinate sum
$$
             r(q-1)/2+a(\alpha q+1)/4,\qquad
                     \alpha=\kappa(-\mu).
$$
This is even at the stable labels. The pure $x$ case uses
$r=0$. Direct integer-coordinate checks of the two words agree
for $r,a=0,2,\ldots,10$, excluding $(0,0)$, at
$q=3,5,7,9,11,13,25,27,49,81$.

Solve $F(d)=v_f d$ in the connected free scalar torus. For a
geometric lift $(y,x)$ on the two summands write
$$
            F(y,x)=(v_f^e z_f^i y,\ v_0^e z_0^i x).
$$
The bit $e$ specifies the half-spin coset. The bit $i$ records
the simultaneous vector-kernel obstruction and can be nonzero
even for $e=0$. If $i=1$ both Levi inputs are zero. Otherwise
the sum is the product of the two extended sums, and the
difference is $\gamma_f^e D_f(d^{-e}y)\bar\Delta_0(\bar x)$.
For a prescribed lift obtain $\gamma_f$ and the residual label
by the two central isogenies in Theorem 34.5. The two possible
extensions of the torus weight change both coset signs and
cancel. Changing just one gives the other pair of extensions.
Allocate the original tuple, including $d^e$, in the local
semisimple position test.

A check independent of the actual Green values works on either
fixed $e$. The two extensions on each factor have Gram $I_2$
on that coset with normalized measure. Indeed they restrict
to distinct irreducibles on the image, so subtract its inner
product from twice the full inner product. The product on the
$i=0$ part pulls back to the product of equal-$e$ cosets with
uniform fibres. In the tensor basis $++,+-,-+,--$ the two
Levi characters have coefficients $(1,0,0,1)$ and $(0,1,1,0)$.
The $i=0$ part has weight $1/2$ at fixed $e$, giving Gram
$I_2$ and residual Gram $(\delta_{ij}-1/2)$. Dropping the
obstruction doubles this contribution if one repeats the same
values on the other half.

## Triality and central transport

The [square and torus tests](triality-marks.md) identify the
exceptional column pair from the centralizer of the square
or a quadratic plane over the cubic field. They also determine
which generator choices remain after any specified pairing
marks. For the derived group use §15.1 for the rational class, §15.2
for positive-rank dual centralizers and §15.3 for regular series.
The primal and dual tori use opposite lattices. The root types
in the semisimple list are the whole group, the torus,
$A_1^3$ on cubic return, $A_1$, $A_2$ and the odd-characteristic
involution with $A_1^4$. The proper positive-dimensional central
tori in the three intermediate types have primitive root spans
in the adjoint frame. For the arms, the highest root, and the
two generators $d,a+b+c+d$ of the $A_2$ span, this follows
by taking a unit minor. Thus the rational unipotent marks
there use ordinary partitions on the returns. The involution
requires the correlated sign
$\kappa_3(-b_3)\kappa_1(b_1)$ on simultaneous regularity.
At $q$ even the extra unipotent coordinate is instead supported
on the two regular unipotent marks of the ambient group.
A torus miss is a value zero only after the row domain and
class mark have been checked.

For <code>3gpin8</code> Proposition 15.5 gives a direct
finite product. In additive point coordinates use
$(R,b;u)=(R,2t;t,t,t,t)$ on the central torus. The displayed
six by six matrix in the twisted datum restricts to the
following matrix on $(R,t)$, and the inverse orientation
restricts to its inverse.
$$
           M=\begin{pmatrix}1&3\\-1&-2\end{pmatrix}.
$$
This follows by multiplying it by the two columns
$(1,0;0,0,0,0)$ and $(0,2;1,1,1,1)$. Set $N=q^2+q+1$,
$c=q-1$ for $M$ and $c=-q-2$ for $M^{-1}$. The generator is
$(c,2;1,1,1,1)/N$. Extract the point exponent
$m=(2^{-1}\bmod N)Nb$ and subtract the central multiple.
For row weight $(A,B;x_i)$ the exponent is
$k=cA+2B+\sum_i x_i\bmod N$. Multiply the derived value
by $\zeta_N^{km}$. This check uses both the scalar coordinate
and the other central direction. For example at $q=3$ the
two choices of $c$ are $2,-5$ modulo $13$. At $q=9$ they are
$8,-11$ modulo $91$. Direct multiplication verifies the fixed
point equations in both orientations at 17 prime powers from
2 to 81. No generator of an external table is inferred.

## Type A beyond special and projective groups

For arbitrary order $d$ of a determinant self-twist, Lemma 35.1
extends the marked split and unitary cut formulas to arbitrary
determinant. Apply Theorem 35.2 with the central kernel of
$\mathbf T\times\mathrm{SL}_n\to\mathbf H$. On split
$\mathrm{SL}_n/\boldsymbol\mu_m$ the auxiliary scalar group $P$
is cyclic of order $m_{p'}(q-1)$ and $K_0=P^n$. In the unitary
case replace $q-1$ by $q+1$. Keep the finite central kernel test
in addition to the determinant orbit. Supply the same determinant
or Hermitian cut mark as for §3. For the rational conjugacy
choice in $J_0=\det^{-1}(K_0)$ a conjugating determinant matters
modulo $K_0\det C_J(g)$, by comparing any two transporters.
On the quotient also identify central translates in the kernel.

At $(\mathrm{SL}_6/\boldsymbol\mu_2)(19)$ the nonlifting example
of §35 has values $241,-120,-120$. Its determinant in the
linear model is a cube which is not a sixth power. Independently
the flag contribution is the elementary symmetric polynomial
of degree three in the six phases, giving $1+\zeta_3$ before
the central correction and one afterwards. The two cycle
products give $19^2$ after correction. This checks the order
three transform away from determinant one.

## Characteristic two

In the connected twisted orthogonal group the principal
Weyl coset uses a preferred extension. The higher even
defects use identity Frobenius on the relative signed group.
Use the nonsplit origin on each stable support and the
additional almost-character scalar in §11. The conversion to
a normalized intersection cohomology matrix in §10 of the
[even-characteristic article](../../papers/even/outer.tex)
does not put that scalar into the intersection cohomology
transition. A separate guard on a full table or an
intersection cohomology provider need not stop a direct
ordinary column calculation.

For an outer argument follow the [formula guide](outer-even.md).

1. Compute the Witt bit of the **element's** one-space.
   Translate the full vector of cluster marks by the parity
   vector of the cyclic summands times that bit. Drop the
   last bit only after translation. This gives the same local
   Green matrix in both forms (Theorems 2.1 and 3.1).
2. A pair of connected rows exchanged by the graph yields
   an induced character with zero outer value. For a stable
   connected unipotent row use the ordinary beta sets in
   Theorem 7.1. Its columns are all positive odd heights in
   the same family. Convert each column to a bipartition
   before looking up its Springer series. Complementing the
   ordinary row assignment changes the sign of every outer
   value. The rational flag calculation alone misses rows
   already at source rank nine.
3. For a general stable row compute the Witt bit on the
   **dual** one-space separately. Apply its Fourier matrix
   and then Theorem 8.1. Weight each placement by its actual
   determinant character. Retain both the induction sign on
   the added cycles and the placement sign on all cycles
   leaving the one-space. There is no test requiring a
   regular element of the prescribed torus at the base field.
4. On GO multiply by the scalar character at the unique square
   root of the multiplier. On PGO use the trivial character.

The [source audit and exact tests](outer-even-audit.md)
separate the published inputs from the finite extension
comparison. They include repeated unitary eigenvalues and
a degree-two unitary return in rank six. The formulas for
ordinary rows do not require a general disconnected Mackey
theorem or an assertion of parabolic independence for arbitrary
disconnected induction. The individual assertion in Corollary
8.2 is narrower. It uses induction in stages through the
dual centralizer and nontrivial characters on each added cycle.
An extra trivial-character cycle outside the residual factor
is not covered by that assertion.

## Implementation priorities

The following order reflects dependencies between the formulas.
Use the [runtime guide](../coverage.md#remaining-classical-ordinary-character-scope)
for the capabilities of a particular release. A guard records
an unsupported input in that version of the software.

| Priority | Deliverable | Discriminating checks |
| --- | --- | --- |
| 1 | Complete the nonsquare orthogonal return and assemble arbitrary Spin, general spin and half-spin rows. Use [§32](../../manuscript/quadratic-orthogonal.tex), [§33](ordinary-return.md) and [§34](../../manuscript/assembly.tex) together. | Test the graph component of each ordinary sum before attaching its difference. Include a four-member packet, both covering signs, the [mixed slots](mixtures.md), a nonlifting argument and both obstruction bits in (34.2). |
| 2 | Connect the full outer Green and ordinary extension calculations in both Witt forms in characteristic two. Reuse the local kernels, keeping their normalization separate from the connected twisted calculation. | Compare translated rank-six classes at 2 and 4, the $-1/4$ non-flag coefficient at nonsplit rank nine, a defect-three mixed placement at rank ten and the three independent rank-six rows in the [audit](outer-even-audit.md). |
| 3 | Add or verify the type A fiber product and the two central coordinates of triality. Route every certified triality column through the same position test, including misses. | Keep the nonlifting determinant example at 19. Check the two triality orientations, the square criterion and inverse scalings of torus points and characters. |
| 4 | Reconcile projective descent, variant names and direct columns with full table and intersection cohomology interfaces. | Check central translates, individual signs and class measures. Keep the two rational half-spin lattices distinct and distinguish the finite derived image from adjoint rational points. |

The [odd-characteristic full GO transport](../orthogonal-outer-ordinary.md)
and the connected characteristic-two ordinary values are established
routes. They can serve as controls for the common scalar and
isogeny operations.

### Checks on whole characters

On a quotient by a finite central group $Z$, choose a lift $g$
of each projective class $p$. For a fixed central character
$\omega$, the class contributes zero unless $\omega$ is trivial
on $\{z\in Z:zg\sim g\}$. On each eligible class use just that
lift with weight $1/|C_{G/Z}(p)|$. Indeed the product of one
row with the complex conjugate of another in the same sector
is constant on each fiber, and averaging over all elements
gives exactly this measure. For $r$ distinct constituents
subtract their common average row. The resulting Gram matrix
must have entries $\delta_{ij}-1/r$ by orthogonality.
Simultaneous permutations preserve this test. An independent
marked value or an intertwiner convention is needed to test
the order.

## Boundaries of the conclusion

* **Mathematical scope.** The table covers the named classical
  forms with ordinary Frobenius, the specified graph forms
  and triality, including the indicated central variants.
  This does not assert a classification for general disconnected
  reductive groups, arbitrary central couplings of several
  simple factors, exceptional graph endomorphisms or a
  disconnected Clifford Pin group. The connected datum called
  `gpin` is discussed above.
* **Automatic catalogs.** Producing all admissible parameters,
  quotienting them by the correct rational normalizers, removing
  duplicates and attaching class sizes are distinct tasks.
  A supplied-class formula can be used without such a catalog.
* **Recognition.** Recovering a marked Jordan input from a raw
  matrix requires its field, form and lattice conventions.
  The [triality square test](triality-marks.md) fixes the two
  exceptional columns on their specified supports. It also
  gives the exact remaining freedom under coherent changes
  of field generators. Arbitrary external row names, power
  maps without origins and unmarked product-torus bases do
  not in general specify a unique transport. Where the
  stabilizer acts nontrivially, supply the missing mark or
  retain the orbit.
