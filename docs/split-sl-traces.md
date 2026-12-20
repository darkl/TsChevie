# Ordered traces for split SL and PSL

This note gives a reduction to ordinary GL values on smaller Jordan data.
It concerns supplied labels for split groups over every finite field.
The [runtime coverage table](type-a-character-values.md#coverage) describes
the runtime domain and explicit constituent selection. The deductions below combine the
cited results. No claim of priority is intended.
For an independently defined external order, see the
[cubic SL₃ label audit](sl3-split-labels.md), which matches Bonnafé's
Gelfand–Graev labels and records the remaining printed-table ambiguity.

## Formula

Write $G=\mathrm{GL}_n(q)$, $S=\mathrm{SL}_n(q)$, and let $\chi$ be
an irreducible complex character of G with representation $\rho$. Write p for the characteristic. Use Green's
labels in the [GL convention](type-a-character-values.md#the-gl-formula-and-its-normalization)
of this library. A row is a q-stable set of distinct dual eigenvalues
$\beta\in(\mathbb Q/\mathbb Z)_{p'}$, each decorated by a partition
$\lambda_\beta$, constant on Frobenius orbits. The residue k for a dual
orbit of degree e means $\beta=k/(q^e-1)$, with compatible generators
under norm. The sum of the sizes over **all** eigenvalues is n.
The one-row unipotent partition is trivial.

Choose a generator $\gamma$ of $\mathbb F_q^\times$ and a nontrivial
additive character $\psi$ of $\mathbb F_q$. The determinant self-twists
of $\chi$ form a cyclic group of order h. They are exactly the
translations by $j/h$ preserving the decorated set. Write
$\omega(\gamma)=\zeta_h=\exp(2\pi i/h)$. Use upper unitriangular U,
and consecutive intervals of lengths

$$
 r_j=\sum_\beta (\lambda_\beta)'_j .
$$

Use the character $\Psi$ obtained by applying $\psi$ to the sum of
$u_{k,k+1}$ **inside** these intervals. Normalize A by

$$
 A\rho(x)=\omega(\det x)\rho(x)A,\qquad A|_{V_\Psi}=1.
$$

Here $V_\Psi$ is a line, as proved below. Label constituent j by the
$\zeta_h^j$ eigenspace of A. In particular row zero contains that line.

For $g=su\in S$ in multiplicative Jordan decomposition write the
primary data as $(x_f,e_f,\lambda_f)$, one eigenvalue representative,
degree and Jordan partition per q-orbit. Put $T_i(g)=\operatorname{tr}(A^i\rho(g))$.
Then $T_0=\chi$ and

$$
 \chi_j(g)=\frac1h\sum_{i=0}^{h-1}\zeta_h^{-ij}T_i(g).
 \tag{1}
$$

For $i\ne0$ put $\alpha=\omega^i$, $d=\operatorname{ord}\alpha$ and $m=n/d$.
If any individual part of any $\lambda_f$ is not divisible by d, then
$T_i(g)=0$. Otherwise perform the following operations.

1. Divide each **part** by d, keeping the eigenvalues. This gives the
   class y of $\mathrm{GL}_m(q)$ with partitions $\mu_f=\lambda_f/d$.
   Put $m_f=|\mu_f|$, $D=\sum_f e_f\sum_j ((\mu_f)'_j)^2$
   and $b=\sum_f(e_f-1)m_f$.
2. For each orbit of the translations by $1/d$ on the dual spectrum,
   keep its common partition **unchanged** and replace the orbit by
   its product, in additive coordinates
   $\bar\beta=d\beta+(d-1)/2\bmod 1$. Regroup by q-Frobenius to
   obtain a row $\bar\chi$ of $\mathrm{GL}_m(q)$. This map is injective
   on translation orbits and commutes with Frobenius. The shift for
   even d is essential.
3. Choose a rational Jordan basis P for the actual u, so
   $u=P\operatorname{diag}(J_k(1))P^{-1}$ with upper Jordan blocks.
   Put $\delta_\alpha(u)=\alpha(\det P)$. Chain order is immaterial.
   With a marked origin $g_0=s_0u_0$ and determinant label power t use
   $\delta_\alpha(u_0)\zeta_h^{it}$. One may take a primary model in
   which the chains of $u_0$ are already concatenated in rational
   Jordan order, giving origin phase 1. A companion or an additive
   Jordan model needs its own conversion.

**Ordered trace.** In these conventions,

$$
 T_i(g)=\delta_\alpha(u)\,
 (-1)^{(d-1)b}
 q^{(d-1)(D-m)/2}\, B_d^m\,\bar\chi(y),
 \qquad
 B_d=\prod_{j=1}^{d-1}\sum_{t\in\mathbb F_q^\times}
          \alpha^j(t)\psi(t).
 \tag{2}
$$

All exponents of q outside the Gauss sums are integral, since
$D-m=2\sum_f e_f\sum_j(j-1)\mu_{f,j}$. Pairing inverse characters
gives $B_d=q^{(d-1)/2}$ for odd d. For $d=2k$ it gives

$$
 B_d=q^{k-1}\alpha(-1)^{k(k-1)/2}\,
      \sum_{t\ne0}\eta(t)\psi(t)
$$

with $\eta$ the quadratic character. Indeed $G(\xi)G(\xi^{-1})=
\xi(-1)q$ follows by substituting $x=ty$ and summing over y.
Keep the additive character on the last Gauss sum. Its square is
$\eta(-1)q$, which alone does not order the two square roots.
Thus (2) uses the existing GL expression, a monomial and a specified
quadratic Gauss sum at most. Replacing $\psi(t)$ by $\psi(ct)$ multiplies
(2) by $\alpha(c)^{-md(d-1)/2}$, consistent with changing the line.

The lift to GL can be replaced by any determinant twist. It leaves U
and A unchanged and twists $\bar\chi$ by the d-th power of the twisting
character on the smaller determinant. This gives 1 at y since
$(\det y)^d=\det g=1$.

## The line, the labels and an independent finite formula

Harish–Chandra induction from the interval Levi of the product of the
ordinary Gelfand–Graev characters is $\operatorname{Ind}_U^G\Psi$ by
transitivity. In the GL parametrization the generic rows have all
partitions single columns and occur once. This is the alternating Weyl
sum for the regular row and the Gelfand–Graev decomposition in
[Bonnafé, §15, especially (15.7)–(15.10)](https://arxiv.org/pdf/math/0504078#page=55).
The GL characteristic map turns parabolic products into products of
Schur functions in each orbit, by
[Andrews–Thiem, Theorems 2.2–2.3](https://arxiv.org/pdf/1505.00763#page=4).
Simultaneously transposing their Schur labels if needed preserves the
product rule. Thus multiplication by a column adds a vertical strip
with coefficient one. Remove the strip of total degree $r_1$ first.
It must take one box from every row of every partition, since this is
the largest possible degree. Iteration forces all strips and proves
multiplicity one.

Schur's lemma gives the intertwiner up to a scalar. It preserves the
line, so the normalization exists and $A^h=1$. Conjugation by a
matrix of determinant $\gamma$ cycles the h eigenspaces. Frobenius
reciprocity gives $\langle\chi|_S,\chi|_S\rangle=h$ by inducing the
restriction back to G. Thus these spaces afford distinct irreducibles,
giving (1). Cyclicity of trace gives

$$
 T_i(xgx^{-1})=\alpha(\det x) T_i(g).
 \tag{3}
$$

On a primary block of length k the centralizer acts on its multiplicity
space with determinant raised to k and then normed to the base field.
The radical has determinant one, and each norm is onto. This follows
by taking successive layers of the primary module, or by the
[centralizer calculation in the class guide](type-a-character-values.md#determinant-fibres-and-the-unipotent-part).
Thus (3) forces the stated vanishing, and proves independence of P.
The same determinant image occurs for u because each part is repeated
$e_f$ times. In particular the phase is attached to the rational
unipotent part, including for a mixed element.

For clarity the following finite formula uses only ordinary GL values.
Let $E=|U|^{-1}\sum_{v\in U}\Psi(v)^{-1}\rho(v)$. It projects onto the
line and $A^i E=E$. By Schur averaging,
$\sum_x\rho(x)E\rho(x)^{-1}=|G|I/\chi(1)$. Multiplication on the left
by $A^i$ and taking the trace against $\rho(g)$ gives

$$
 T_i(g)=\frac{\chi(1)}{|G||U|}
 \sum_{x\in G,\,v\in U}
 \alpha(\det x)^{-1}\Psi(v)^{-1}
 \chi(xvx^{-1}g).
 \tag{4}
$$

This will also let us descend a large-field proof of (2) without any
choice of a Shintani extension.

## A unipotent induction lemma

Over a field of size Q, let $\xi$ have order d. Use functions supported
on unipotents in $\mathrm{GL}_{dk}(Q)$ satisfying (3) with $\xi$.
In degree k define a map from ordinary unipotently supported class
functions on $\mathrm{GL}_k(Q)$ by

$$
 (\mathcal D f)(u_{d\lambda})=
 Q^{(d-1)c(\lambda)/2} f(u_\lambda),
 \qquad c(\lambda)=\sum_j(\lambda'_j)^2 ,
 \tag{5}
$$

on concatenations of standard upper blocks. Extend by covariance and
zero elsewhere. Use normalized counting inner products on the full GL
groups. This is an isometry onto the indicated space. Indeed the two
centralizer orders differ by $Q^{(d-1)c(\lambda)}$, since multiplying
parts by d preserves all multiplicities and multiplies the commuting
algebra dimension by d. The unit proportion in that algebra is
$\prod_{k}\prod_{i=1}^{m_k}(1-Q^{-i})$ for multiplicities $m_k$.

**Lemma.** The map (5) intertwines ordinary parabolic multiplication
with determinant-weighted parabolic multiplication and intertwines their
adjoint restrictions.

Here the product sums over stable subspaces, evaluating on subspace and
quotient in an adapted basis x and multiplying by $\xi(\det x)$.
Changing the basis cancels the factor by covariance. Equivalently sum
over determinant-one adapted bases modulo the parabolic in SL. The
adjoint restriction is averaging over the upper off-diagonal block.
The definitions follow directly by counting bases. They apply to
products of extension-field groups with a common norm-determinant-one
constraint as well, using $\xi$ composed with the respective norms.
Indeed a norm determinant can be prescribed in any nonempty factor.
The unipotent sets are unchanged by the constraint.

Here are details proving the lemma.

- The block coproduct obeys the usual matrix Mackey rule. In the
  comparison of two flags, take the intersections of their successive
  subquotients as the cells of the relative position matrix. Averaging
  over the off-diagonal blocks first restricts each input along its
  cells, then induces along the output rows. This is the rational
  parabolic Mackey formula, also [Bonnafé, Theorem 10.12(a1)](https://arxiv.org/pdf/math/0504078#page=36).
  For the weighted rule use determinant-one representatives, or keep the
  determinant of the permutation from column to row order of cells.
  Covariance forces the restriction to vanish if any nonzero cell size
  is not divisible by d, by the scalar matrices in that cell.
  Interchanging surviving cells has determinant a sign to the power
  of a multiple of $d^2$, on which $\xi$ is trivial. Thus after dividing
  cell sizes by d the rule has exactly the ordinary coefficients.
- Let $e_k$ be the indicator of the identity in degree k. For
  $\mathcal D e_k$ the only possible nonzero restriction in bidegree
  $(i,j)$ is at $(d^i,d^j)$ in partition notation, since no part can
  exceed d. For the ambient type $d^k$ the corresponding subspaces
  are free direct summands of rank i over $\mathbb F_Q[t]/t^d$
  (the quotient is free). Their count is
  $Q^{(d-1)ij}{k\brack i}_Q$, by lifting a subspace modulo t and
  taking graphs into a complementary summand. All weights are 1,
  since changes of free basis have determinant a d-th power.
  Pairing against $\mathcal D e_i\otimes\mathcal D e_j$ therefore gives
  exactly the ordinary pairing by (5) and $k^2=i^2+j^2+2ij$.
  In detail the factor $Q^{(d-1)ij}$ times the two input scales
  equals the output scale. The output norm squared cancels its
  square by the centralizer ratio. Consequently these generators
  have the same coproducts under (5).
- Products of the $e_k$ indexed by the column lengths of $\lambda$
  are triangular with top partition $\lambda$ and top coefficient
  one. For the weighted products the condition on the flag is that
  the nilpotent operator to the power d lowers each step. Hence the
  $jd$-th kernel has dimension at least d times the first j column
  sum, giving the same dominance bound on the surviving partitions.
  At equality the flag is the sequence of these kernels. Its basis
  differs by shuffles of d-blocks, of weight 1, and the normalization
  equals $Q^{(d-1)c(\lambda)/2}$. The ordinary argument uses $d=1$.
- These two triangular bases have identical Gram matrices. To see this,
  move products across the pairing using the adjoint restriction,
  apply the Mackey rule and the just computed generator coproducts.
  This reduces by degree to generator norms, identical by isometry.
  More explicitly, pair a product with a product of two or more
  generators by restricting the former into the degrees of the latter.
  If only the first is a product swap the pairing. Thus the linear
  map sending each ordered product to its weighted product is an
  isometry. Products commute here as well. For example, the generator
  coproducts are symmetric, so the same pairing recursion is unchanged
  by permuting factors, and the triangular products span.
  After (5) is inverted this is a unitriangular isometry in an orthogonal
  basis of indicators, hence the identity. This proves the lemma.

For the full upper-unitriangular character define the functional W by
averaging against its inverse. Over the base field it satisfies

$$
 W(\mathcal D f)=
 (q^{-(d-1)/2}\overline{B_d})^k W(f).
 \tag{6}
$$

In fact W is multiplicative by the open Bruhat cell. In the parabolic
flag sum every other cell has a simple root subgroup in the
conjugated parabolic radical on which the character is nontrivial.
In the open cell the block reversal has weight 1, the off-block
average cancels the number of flags and the two diagonal averages
remain. The indicators of single regular blocks generate by parabolic
multiplication. Products have least partition the sorted union of
the parts, attained by a direct sum, with nonzero coefficient,
since kernels in an extension have dimension at most the sum of
the two kernel dimensions. By the lemma it suffices to check (6)
on one regular block. For size dk the $dk-1$ simple coordinates
must be nonzero. The Jordan determinant contributes
$\prod_{j=1}^{dk-1}\alpha(t_j)^j$ by diagonal conjugation.
Multiples of d give the $k-1$ ordinary factors $-1$ from the
additive sum. The others give $\overline{B_d}^k$.
Dividing by the two averaging orders on simple coordinates and
including (5) gives (6). By the adjoint statement the same ratio
holds for interval characters with lengths $dr'_j$ upstairs and
$r'_j$ downstairs, by first averaging over the interval radical.

## From rational series to a smaller GL row

First suppose q sufficiently large for the root datum, in the sense of
[Bonnafé, Theorem 14.11](https://arxiv.org/pdf/math/0504078#page=54).
Type A has no bad primes. We use both regular restriction identities
there and the type A parametrization in the same paper. We remove this
hypothesis below.

### The Weyl average

Here are details of how we use the parametrization. Write $\tilde t$ for
the GL dual semisimple label and t for its projective image. The component
group of the dual centralizer identifies with the scalars preserving
the spectrum with multiplicities, via the commutator with a lift. Indeed
its kernel is the image of the connected GL centralizer, and matching
eigenbases realizes every such scalar. Its rational subgroup C consists
of the q-fixed scalars. The subgroup fixing the partitions is the
determinant stabilizer of size h. The connected Weyl group W is the
product of the symmetric groups on multiplicity spaces, one per
geometric eigenvalue. Choose compatible bases so Frobenius and scalars
permute equal factors. This is the split case of
[Bonnafé, §§23.A–C](https://arxiv.org/pdf/math/0504078#page=77).

The Fourier component of the row in (3) is, up to a single nonzero
scalar independent of the class, the following average. Take the element
a of C corresponding to the covariance in (3). It has order d.
Either convention for the inverse pairing generates the same order-d
subgroup. Average over $w\in W^a$ the terms

$$
 R_L^S \dot\rho^L_{t_w,a}
 \tag{7}
$$

with the permuted-factor Weyl character on $wF$ for the common
partitions on the a-orbits. Here L has geometric d-blocks indexed by
the m orbits on the eigenvalue **slots**, cut out by the cycles of a
on the natural coordinates. The rational structure on these blocks
is the action of $wF$. In dual terms the fixed torus of that permutation
is constant on each d-block and its connected centralizer is precisely
the block Levi of [§8.D and §17.C](https://arxiv.org/pdf/math/0504078#page=60).
Its dual semisimple parameter has distinct eigenvalues within each
block.

For justification, use [Theorem 23.9, (23.14), Proposition 23.15
and Corollary 23.18](https://arxiv.org/pdf/math/0504078#page=81).
The h restricted rows come from inducing the permutation extension
of the partition character times each linear character of its stabilizer.
Their overall sign is common. By (23.6) the order-d determinant
component selects precisely the corresponding component coset a in
this induction. Equivalently the span of the h rows is the regular
representation of the cyclic quotient under conjugation, so a nonzero
vector of the specified covariance in this span gives the required
line. On the coset the induced character is a sum over translates of
the extension, times the stabilizer character at a. These translates
give identical averages by (23.4). The extension trace on a cycle of
permuted tensor factors is the ordinary character on their ordered
product. Applying this first for a and then for F gives exactly the
trace on the common partition per joint orbit. This is the permutation
isometry of §§23.C, 27. There is no cycle-dependent extension sign.
In particular, if $O$ is a q-orbit of the compressed dual
eigenvalues of degree e and multiplicity k, the e components
of $W^a$ give a tuple in $(S_k)^e$. Its cyclic product has uniform
distribution in $S_k$ when the tuple is uniform. A cycle of length r
of the product gives a cycle of length er on the d-blocks. These are
exactly the cycle weights and lengths in the smaller GL expansion.
The definition in §17.F now gives (7) with a common factor. In
particular W fixed by a is the GL Weyl product for the compressed
dual label, with its q-permutation of factors.

The source in (7) is the signed semisimple Fourier sum of §17.A. It
is absolutely cuspidal by Proposition 17.4. One can see the needed
support directly. Conjugation by the product of the full rational GL
blocks acts by $\alpha$ on the product of norm determinants, by
(10.4), (17.2) and the common determinant quotient. In a rational
factor of dimension d over an extension field every Jordan part
must therefore be divisible by d. This forces a scalar times one
regular block in that factor. On the center z of L, multiplication
of the argument multiplies the function by the ordinary torus character
of the dual lift, since all the constituents have that central character.
On a d-block the dual of the scalar inclusion is the product of the d
coordinates. This remains true for a Frobenius cycle of blocks by
equivariance of that lattice map. It is precisely the character with
parameter $\bar\beta$, including the product of all d-th roots of unity.
A different GL lift changes the central character by a determinant
twist trivial on L.

### Unipotent values of (7) and the common normalization

For use below let H be S itself or the connected centralizer in S of
a rational semisimple element with dimensions $d m_f$ over the
respective degree-$e_f$ fields. It is the product of the GL factors
subject to one norm-determinant condition, a rational Levi. Suppose
L is embedded in H by rational conjugation in S, and use the
correspondingly conjugated source in (7). We determine the unipotent
restriction of its induction to H.

Group the d-blocks first by their Frobenius cycles inside H, forming
a rational parabolic Levi M of H with one factor per cycle. For a
cycle of length k over a local field of size Q the M factor has
dimension dk over that field. On unipotent elements a function of
the common covariance is a tensor in the product of the spaces (5),
using the norm pullback of $\alpha$ in each field. To see this,
conjugate to standard blocks independently. Each change of basis
contributes its norm determinant character, and the standard values
are free coordinates indexed by the remaining tuples of partitions.
Induction preserves this covariance by (10.4). Parabolic induction
from M to H is the weighted multiplication of the lemma. Only
unipotent values enter it at unipotents.

Induce first to M. Restricting along any proper rational parabolic
in one of these factors gives zero by the type A Mackey formula
(Theorem 10.12) and absolute cuspidality. For a surviving Mackey
term the whole conjugated L must be contained in the target Levi.
This would split a transitive orbit of d-blocks into proper rational
subsets. More explicitly, a subspace stable under the entire geometric
block Levi is a sum of its natural blocks, and a rational such sum
is a union of cycles. Within M each factor has just one cycle.
Parabolic restriction at unipotents averages only unipotent arguments.

After (5) is inverted, this leaves in each factor the one-dimensional
space orthogonal to products of smaller positive degrees. Indeed
the triangular monomials of the lemma give a polynomial algebra
with one generator per positive degree. The ordinary Coxeter Green
function $Q_{(k)}$ spans the orthogonal line, by the same Mackey
argument for a transitive torus and its value 1 at a regular
unipotent. The latter follows also from Green's single-cycle formula
$\prod_{i=1}^{\ell(\lambda)-1}(1-Q^i)$.
By transitivity, multiplying these factors gives the ordinary Green
function $Q_{\tau_f}$ for the resulting partition of cycle lengths
over each local field, transferred by (5). It has regular value 1
before transfer, by the unique stable flag of each type on a regular
block. This determines the whole unipotent function up to scale.

We now compare scales. Let J be the standard regular unipotent of S,
$\Gamma_S$ its Gelfand–Graev character and $D_S$ Alvis–Curtis duality
(trivial goes to Steinberg). All (7) have the **same nonzero value**
C at J. Their pairing with $D_S\Gamma_S$ is 1 by the following argument.

- By regular restriction (Theorem 14.11, conjecture G there),
  $^*R_L^S\Gamma_S=\epsilon_S\epsilon_L\Gamma_L$ with the transported
  regular datum. Duality commutes with induction up to the same
  rational-rank sign, so the two signs cancel. See
  [Dudas–Michel, Theorem 14.5](https://webusers.imj-prg.fr/~jean.michel/papiers/lectures_beijing_2015.pdf#page=63)
  for the Mackey argument. Equivalently, on an absolutely cuspidal
  source the duality on L acts by its semisimple-rank sign.
- In the remaining pairing of $\dot\rho^L$ with $D_L\Gamma_L$,
  exactly the trivial component character is selected. The sign
  converting the semisimple to the regular row is precisely the
  prefactor of $\dot\rho^L$ by (15.7), Corollaries 15.11 and 15.14
  and §17.A. Hence the answer is 1.
- $D_S\Gamma_S$ is supported on regular unipotents by Theorem 14.7.
  All restrictions to that set have the same covariance and belong
  to a single line, determined by the value at J. Thus the common
  pairing proves the assertion, including nonvanishing.

The other regular restriction identity, conjecture G′ in Theorem
14.11, says that the value at J after induction to S equals the value
at the transported regular class in H before that induction. It applies
to every H here, by transitivity. In particular the value at that
transported class is C independently of the cycles. The transport
uses **dlm**, including its translation, as follows.

Choose extension-field bases in the H factors, ordering rational
chains consecutively with the bottom first. First choose a frame whose
concatenated rational basis has determinant one relative to the
ambient frame. Such embeddings can be chosen for any spectrum.
Any two embeddings differ by rational GL conjugacy, and for a
comparison up to S conjugacy a centralizer determinant cancels
the determinant of the conjugator. For this choice the untranslated
regular class in H has the mark of one standard regular block
per local GL factor, modulo the kernel of $\alpha$. Indeed the map res in §14.E first cuts J
into equal pieces of length l, where l is the prime-to-p part of
$\gcd_f(d m_f)$. The minimal Levi preserving the geometric component
group has precisely these l-blocks, by the gcd description of
the center. A rational regular block over the extension projects
to the same pieces, one per rational chain. The shuffle of the pieces
can change the determinant only by a sign of weight 1 under
$\alpha$ since d divides l. Thus this description suffices modulo
the kernel of $\alpha$, even if the finer class mark changes.

By [Bonnafé, Actions of relative Weyl groups, Table 12.5 and
Theorem 15.12](https://arxiv.org/pdf/math/0304500#page=55),
each transposition of the l-blocks contributes $(-1)^{l-1}$
in the geometric center component group $\mu_l$. Frobenius has
$d m_f/l$ cycles of length $e_f$ from f. An order-d character of
$\mu_l$ evaluates the resulting translation as

$$
 (-1)^{(d-1)\sum_f (e_f-1)m_f}.
$$

For odd d it kills all 2-torsion. For even d its exponent in a
generator of the dual of $\mu_l$ is $l/d$ times an odd integer.
This gives the displayed parity, also when l has extra powers of 2.
The identification with the determinant character has order d
because $H^1(F,Z(H))$ is the norm-determinant quotient by the
$\gcd_f(d m_f)$-th powers. Indeed the product of the full GL factors
maps onto the base determinant group by norms. Its center maps to
the product of the $(d m_f)$-th power subgroups. The quotient by
this center and H is $H^1(F,Z(H))$ by Lang's theorem on the
connected center of the full product. Passing from the geometric
component group to Frobenius coinvariants is surjective, so pullback
retains order d. This calculation is in the geometric component
group. Evaluating at the field scalar $-1$ instead can give the
wrong sign.

For an arbitrary local Jordan type the normalization of (5) relative
to the local regular input changes by
$q^{(d-1)(D-m)/2}$. In a fixed rational frame the remaining determinant
phase is exactly $\delta_\alpha(u)$. To check the frame assertion,
split each extension-field chain into rational chains using the
same field basis for each level. A change from one regular block
to several local Jordan blocks only reorders segments of lengths
divisible by d. Their shuffles have weight 1. Changing an extension
basis in the multiplicity space contributes its norm determinant,
as in (5). Changing the initial rational frame contributes the common
determinant once by (3). Thus the local unipotent value is C times
the product of the ordinary $Q_{\tau_f}$, times the determinant
phase, the translation sign and the relative q-power above.

### Mixed elements and the last scalar

Apply the [local induction formula, Malle–Rotilio, Theorem 2.1](https://arxiv.org/pdf/2003.14231#page=2)
to (7) at su. Only conjugates putting s in the center of L contribute,
by the support just proved. Each such central element z conjugate
to s is one assignment of eigenvalues to the d-blocks consistent with
Frobenius. Every assignment is attained in S, since the determinant
of the GL centralizer of s is onto. For fixed z the conjugators form
a torsor under the rational centralizer H. Their number cancels the
centralizer denominator, and the local Levi centralizer is L itself.
The other denominator is just the one in the two-variable Green
formula for induction to H. Thus each assignment contributes exactly
once, with its central character and the local value just computed.

These are precisely the assignments to a torus of $\mathrm{GL}_m$
at y, with the same local ordinary Green factors and with dual
coordinates $\bar\beta$. Their Weyl average is therefore
$\bar\chi(y)$ up to the overall GL rational-rank sign by the
[GL character formula](type-a-character-values.md#the-gl-formula-and-its-normalization).
All factors still undetermined are a single scalar, independent of g.

On unipotents this says that $T_i$ is a scalar multiple of
$\mathcal D(\bar\chi|_{\rm uni})$. The compressed interval lengths
are $r_j/d$ by construction, so the compressed Whittaker functional
is 1. Upstairs the corresponding functional on $T_i$ is
$\operatorname{tr}(A^i E)=1$. Equation (6) now fixes the scalar to
$(q^{-(d-1)/2}B_d)^m$ because $|B_d|^2=q^{d-1}$.
Inserting (5) proves (2) in the large-field range.

## Removing the large-field hypothesis

Fix the data over $\mathbb F_q$. Choose arbitrarily large primes
$\ell\equiv1\bmod M$ by Dirichlet's theorem, with M divisible by
$p$, $n!$, $|G|$, and every $q^j-1$ for $1\le j\le n$.
Use the same dual eigenvalues over $Q=q^\ell$, equivalently lift the
characters by norm. Use the trace lift of $\psi$ and norm lift of
$\alpha$. The action of $Q$ on every relevant orbit is the original
q-action. In particular the dual partitions, the compression and the
class degrees of any base matrix are unchanged. No new scalar stabilizer
appears. Any possible stabilizing translation is the difference of
two of the original eigenvalues, and being Q-fixed among such
differences is the same as being q-fixed. The trace lift of $\psi$
and the norm lift of $\alpha$ agree with their originals on base
elements. The norm lift corresponds to the same translation on the
dual side.

At every base matrix the GL character over Q is congruent to the
original modulo a prime above $\ell$. Indeed in the GL formula the
symmetric-group denominators are units, the Green polynomials
specialize congruently since $Q\equiv q\bmod\ell$, and all torus
phases at base elements agree. For the last assertion a length-j
coordinate lies in $\mathbb F_{q^j}^\times$ and the norm from
$\mathbb F_{Q^j}$ restricts to the $\ell$-th power on that group.
The q-Frobenius permutations also agree. The same reasoning applies
to the compressed row and the identity degree.

Apply (4) over Q to the base g. Simultaneous q-Frobenius on $(x,v)$
has orbits of length 1 or $\ell$. The summand is constant on each
orbit, since the lifted GL label is Frobenius stable and the additive
and determinant characters factor through trace and norm.
Only base pairs survive modulo $\ell$. Both denominators reduce to
the base denominators and are units. Thus the left side of (2) reduces
to its base value. On the right side one can reuse P, and the lifted
Gauss sums reduce by the same orbit argument. Hence the difference
of the two **base** expressions is zero modulo a prime over each of
infinitely many rational primes. The base difference belongs to one
fixed number field with fixed denominators by (4). A nonzero numerator
would have a nonzero integral norm with infinitely many prime divisors.
This proves (2) for every q. No assertion identifying arbitrary
preferred extensions under base change is needed.

## PSL and implementation details

The center of S has order $\gcd(n,q-1)$. It acts by the central
character of the original GL row on every constituent. Thus all
constituents descend to PSL precisely when
$\sum_O |\lambda_O|k_O$ is zero modulo $\gcd(n,q-1)$, summing once
per dual q-orbit O with residue $k_O$. The value on a projective
class is then the same value at any SL lift. Multiplying by a central
scalar leaves u fixed and preserves the determinant mark, as in the
[class guide](type-a-character-values.md#determinant-fibres-and-the-unipotent-part).
Equivalently the product of dual slots preserves central action in
(2). There is no scalar-orbit multiplicity.

For an implementation using the same origin for every trace, set
$\delta_{\omega^i}(u)=\zeta_h^{i t}$ at the standard-chain origin
translated by determinant $\gamma^t$. A pre-existing origin with
Jordan determinant $\gamma^c$ requires $t+c$ instead. Only residues
modulo the class splitting index matter for surviving terms.
If a user supplies abstract eigenvalues one can define the origin
using the standard-chain model. Realizing an arbitrary input matrix
in that convention requires a Jordan determinant in addition to the
primary data.

One smaller GL call per nontrivial divisor d of h common to the
Jordan parts suffices. All indices i of order d share the same
compressed data and $B_d$. The sum of their phases in (1) is the
Ramanujan sum $\sum_{k\in(\mathbb Z/d)^\times}\zeta_d^{k(t+c-j)}$.
When d is even the exponent in $\alpha(-1)$ is determined by the parity
of $(q-1)/d$. An implementation may retain a formal quadratic
Gauss sum for the selected $\psi$. Computing a decimal square root
or using the same sign on both split labels would lose information.
For symbolic inputs, the self-twist subgroup and the Frobenius
orbits after compression are conditions on the supplied character
parameters. They do not follow from the degrees alone.

## Two independent checks

**SL₂(3).** Take the degree-two character with residue 2 modulo 8.
The stabilizer has order two and the center acts trivially.
The quotient is $A_4$ by the action on the four lines. Its two
nontrivial linear characters give the split pair, since restriction
has two equal degree-one constituents conjugate under GL. The
upper transvection maps to a 3-cycle. With $\psi(1)=\zeta_3$ the
line orders its values as $\zeta_3,\zeta_3^2$. Conjugating by
$\operatorname{diag}(-1,1)$ reverses the cycle. Formula (2) gives
$B_2=\zeta_3-\zeta_3^2$ and the GL sum is $-1$, as required.

**Repeated quadratic in GL₄(3).** Let x be a root of $X^2-X-1$,
of order eight, and take $\theta(x)=i$. The rows [2] and [1,1]
over its dual orbit are Speh and its complement in the equal
cuspidal parabolic product. Put $a=\theta(x)$, $b'=\theta(x^q)$.
[Zelingher, Appendix B, Table 1](https://arxiv.org/html/2507.06394v2#A2)
gives Speh on mixed [2] and semisimple [1,1] respectively as
$a^2+(b')^2+ab'$ and $a^2+(b')^2+(q^2+1)ab'$.
The complement subtracts the single four-cycle function from Speh
by the two symmetric-group characters. These give GL sums $-1,1$
on the mixed element and $8,-8$ on the semisimple one.

In the ordered basis (bottom 1, top 1, bottom 2, top 2), take
$u=J_2(1)\oplus J_2(1)$ and let s act by the companion on the chain
index. Both rows have h=2 and descend on restriction through PSL.
At su the compressed rows are the trivial and Steinberg rows of
$\mathrm{GL}_2(3)$, because $2(2/8)+1/2=0\bmod 1$.
The smaller class is elliptic regular. Here $D=m=2$, $b=1$ and
$B_2^2=-3$. Hence the traces are $3,-3$. The ordered values are
$(1,-2)$ and $(-1,2)$, reversed on the other determinant class.
At s, d does not divide the class parts, so the individual values
are $4,4$ and $-4,-4$.

Run the independent finite calculation from the repository root.

```sh
node scripts/check-split-sl-traces.ts
```

It uses only the GL table and elementary matrices in (4).
It traverses all $24\,261\,120/72=336\,960$ conjugates of the marked
mixed matrix, remembering the determinant sign of each conjugator.
The upper simple transvections and a cyclic permutation generate GL
by elementary commutators and the determinant. The inner projected
sum is constant on U-conjugacy orbits, so it is evaluated once per
orbit. The computation uses integer coefficients of $1,\zeta_3$
and checks that the imaginary part vanishes after summing. It gives
$3,-3$ without using (2).

The script also checks the companion c of $(X^2+1)^2$ with ones
below the diagonal. Here $u=c^4$ and $u-I=c^2+I$. Its concatenated
upper-chain basis $(e_1+e_3,e_1,e_2+e_4,e_2)$ has determinant $-1$.
The compressed GL rows still have values $1,-1$ on the new elliptic
class, and the determinant mark now reverses the signs. The direct
calculation gives $-3,3$, with GL sums $3,1$, so the ordered pairs
are $(0,3)$ and $(2,-1)$ at the companion itself. The change of
origin matters even when its relative label power is zero.

The focused test
`test/split-sl-traces.test.ts` checks the symbolic GL inputs and
the two ordered predictions. The public evaluator now implements (1)–(2)
through `specialLinearCharacterExpression(...).orderedConstituent(...)`,
with the explicit domain and origin convention described in the
[class-to-value guide](type-a-character-values.md#ordered-constituents-of-a-splitting-restriction).

The order-three test uses SL₃(4), a principal GL row with determinant
residues (0,1,2), and a standard regular upper unipotent. Its GL degree
is 105 and both nonidentity traces are 4. The ordered values are
(3,−1,−1), rotated by the determinant mark. The independent fixture
`test/fixtures/finite-field/Sl3FourProjector.ts` realizes the GL character
on the 105 full flags over F₄. On a fixed flag it evaluates the cubic
character of the quotient eigenvalue divided by the line eigenvalue.
It computes (4) over all 3780 conjugates, using the absolute-trace
Whittaker character and exact third roots of unity.

A composite-order check uses SL₄(5), dual residues (0,1,2,3), and
standard upper J₂⊕J₂. Only the quadratic trace survives. Its value
is 150, independently given by 30 free stable planes times the
square of the rank-two quadratic Gauss trace. The ordinary flag
count is 66, including 36 flags from the kernel plane. Formula (1)
therefore gives (54,−21,54,−21), interchanged at odd determinant
marks. This row fails PSL descent since −I acts by −1.

These finite computations check specific labels and phases. The
family-wide coverage uses the proof above. The API requires a chosen
self-twist permutation domain and the Jordan determinant of the class
origin. It validates the domain at specialization and keeps the
unselected split-row guard.
