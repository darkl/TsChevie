# Ordered Clifford traces for SU and PSU

This research note gives a formula on supplied Jordan data for all prime
powers and all dimensions. The [ordinary character API](type-a-character-values.md#central-and-determinant-descent)
implements (1)–(5) through the SU expression's `orderedConstituent` method.
Supply the complete norm-one self-twist action, row index and Hermitian
cut origin. The unselected `specialize` method retains its guard for
splitting restrictions. These are evaluations on supplied labels.

The main ingredients from the literature are Bonnafé's large-field
parametrization, regular restriction and the type A generalized Springer
correspondence. The reduction below, including the two congruence
arguments and the ordering convention, is a deduction. No priority claim
is intended. The sign of a rational class is specified by a construction
on the actual unipotent part. A class name alone does not specify that sign.

## Data and formula

Write $G=\mathrm{GU}_n(q)$ for the full Hermitian isometry group,
$S=\mathrm{SU}_n(q)$, $K=\ker(N_{q^2/q})=\langle\gamma\rangle$ and
$\zeta_b=\exp(2\pi i/b)$. Use compatible roots and characters on all
cyclic tori. Fix a nontrivial additive character $\psi$ of $\mathbb F_q$.
Use the [GU conventions](type-a-character-values.md#normalization), including
a one-row partition for the trivial unipotent character. Here are the
quantities needed for a GU row $\chi$.

- Each dual orbit of length e with actual residue k and partition
  $\lambda$ gives a $(-q)$-orbit of phases
  $\beta=(-1)^{e-1}k/(q^e-(-1)^e)$ in $\mathbb Q/\mathbb Z$, each
  decorated by $\lambda$. Count multiplicities $|\lambda|$.
- Put
  $$
    \sigma(\chi)=(-1)^{\lfloor n/2\rfloor+
        \sum_{e\ \mathrm{even}}|\lambda|+
        \sum_{e\ \mathrm{odd}}\sum_j\binom{\lambda_j}{2}}.
  $$
  Here each orbit occurs once. This is the sign multiplying the ordinary
  permutation-character Weyl average, from
  [Thiem–Vinroot, Theorems 4.1–4.3 and 5.1](https://arxiv.org/pdf/math/0511220).
- Let h be the number of determinant self-twists, equivalently the order
  of the subgroup of translations by multiples of $1/(q+1)$ preserving
  the decorated spectrum. Then $h\mid\gcd(n,q+1)$. Put
  $\omega(\gamma)=\zeta_h$. Write $A\rho(x)=\omega(\det x)\rho(x)A$
  for the intertwiner on a representation affording $\chi$.

For $g=su\in S$, with commuting semisimple and unipotent parts, write its
primary data as $(x_f,e_f,\lambda_f)$ for the orbits of $x\mapsto x^{-q}$.
The index j of the constituent is the exponent of its A-eigenvalue
$\zeta_h^j$. Use the row origin specified below. Then

$$
 \chi_j(g)=\frac1h\sum_{i=0}^{h-1}\zeta_h^{-ij}T_i(g),\qquad
 T_i(g)=\operatorname{tr}(A^i\rho(g)),\qquad T_0(g)=\chi(g).
 \tag{1}
$$

For $0<i<h$ set $\alpha=\omega^i$, $d=h/\gcd(h,i)$, $m=n/d$.
The trace is zero unless d divides **every part** of every $\lambda_f$.
In the remaining case perform two different compressions.

1. On the row take the product within each orbit of translation by
   $1/d$. In additive coordinates this is
   $\bar\beta=d\beta+(d-1)/2$. Keep the common partition unchanged
   and regroup by $-q$, converting back to actual residues. This
   gives a row $\bar\chi$ of $\mathrm{GU}_m(q)$. The product map is
   injective on translation orbits and commutes with $-q$ since
   $(q+1)(d-1)$ is even when d divides $q+1$.
2. On the class keep the same eigenvalues and divide each part by d,
   writing $\mu_f=\lambda_f/d$, $m_f=|\mu_f|$. The resulting class y
   belongs to $\mathrm{GU}_m(q)$. Only $(\det y)^d=1$ is required.

Define $n(\mu)=\sum_j(j-1)\mu_j$ and

$$
 k=\sum_f e_f n(\mu_f),\qquad
 b=\binom m2+\sum_f\left((e_f-1)m_f+
                         e_f\sum_j\binom{\mu_{f,j}}2\right).
 \tag{2}
$$

Use the following ordering. In Bonnafé's large-field parametrization
[§§23.A–F and 27](https://arxiv.org/pdf/math/0504078#page=78)
start at the trivial character of the partition stabilizer, with the
regular datum $\Psi$ below. For each geometric dual eigenvalue with
partition $(1,1)$ count one toward N. If h is even and $N/h$ is odd,
move the origin by $h/2$. This converts the convention for factors
$S_2$ to the slot permutation convention. Index j means conjugating
row zero by determinant $\gamma^j$, so
$\chi_j(g)=\chi_0(x^{-j}gx^j)$ for $\det x=\gamma$.
At all field sizes the same ordering is specified intrinsically by
(1)–(3), proved below to give distinct irreducible rows. Equivalently,
use the idempotent descent below. The choice is a normalization, with
no identification of an unspecified table's first column or row.

**Ordered trace formula.** With $\delta_\alpha$ and $C_{n,\alpha}$
defined in the next two sections,

$$
 T_i(g)=
 \sigma(\chi)\sigma(\bar\chi)\,
 C_{n,\alpha}\,\delta_\alpha(u)\,
 (-1)^{(d-1)(b+k)}\,q^{(d-1)k}\,\bar\chi(y).
 \tag{3}
$$

A twist of the GU lift translates every $\beta$ by the same phase.
The resulting twist downstairs is its d-th power on the determinant,
hence trivial at y. Neither sign nor the ordering changes. For PSU,
test $\sum |\lambda|\,k_{\rm actual}=0\bmod\gcd(n,q+1)$ once over
the dual orbits. This tests the center of S, which acts by the GU
central scalar on every summand. Multiplying g by such a scalar fixes
u and changes the compressed character by the original central scalar,
by the product construction. The same rational labels therefore work
on every lift of a PSU class. See also the
[determinant-fibre proof](type-a-character-values.md#determinant-fibres-and-the-unipotent-part).

### Comparison with split SL

The [split reduction](split-sl-traces.md#formula) uses the same
Fourier projection, divisibility test and two compressions. Its exponent
$(d-1)(D-m)/2$ is exactly $(d-1)k$ here. Four differences affect the
ordered trace.

- Frobenius on both spectra is $-q$. The norm-one determinant gives
  the self-twist group and the signed residue conversion above.
- Rational chains carry Hermitian pairings. The cut in (4) compares
  them with a fixed regular frame.
- The split origin uses a degenerate Whittaker line. Here the regular
  pairing in (5) and permutation extensions fix the origin. Paired
  simple coordinates give sums over the quadratic extension, with
  only the middle coordinate able to contribute a quadratic Gauss sum.
- Reversal in the two flag actions gives the extra binomial terms
  in b. The sign involving k comes from the congruence at
  $Q\equiv-1$ below. The two GU signs convert the Weyl averages
  to ordinary rows. These changes explain why formal substitution
  in the split polynomial would leave ordering data undetermined.

## A determinant mark for the class

Here and below all matrices and isometries used to compare representatives
are rational. Use a nilpotent model to avoid a choice of higher entries
of a unitary Jordan block. Fix $c\in\mathbb F_{q^2}$ with $c+c^q=1$.
For a skew-adjoint nilpotent X put

$$
 f(X)=(1+cX)(1-c^q X)^{-1},\qquad X=(u-1)(c+c^q u)^{-1}.
$$

These maps are inverse, preserve Jordan lengths and are compatible with
conjugation and passage to invariant subquotients. Taking adjoints gives
$f(X)^*=f(X)^{-1}$ and the inverse identity. The linear term is X,
including in characteristic two. Changing c preserves all simple entries
and Jordan chains up to a triangular change with diagonal 1.

On a chain of length l use the upper shift and the Hermitian matrix with
entry $(-1)^{j-1}a_l$ at $(j,l+1-j)$, all other entries zero.
Take $a_l=1$ for odd l and any fixed nonzero trace-zero element for even l.
The shift is skew-adjoint. Use this frame of length n for the ambient
space and write J for f of its shift. Any rational unipotent of
partition $\lambda$ can be put in the orthogonal sum of these chain
models by an isometry. Indeed all nondegenerate Hermitian forms of
one dimension over the field extension are isometric by the norm,
and the full unitary group has one unipotent class per partition
([De Franceschi–Liebeck–O'Brien, §2.3](https://arxiv.org/abs/2401.07557)).
Here $\lambda$ repeats $\lambda_f$ exactly $e_f$ times.

If d divides all lengths, cut each chain from the bottom into consecutive
segments of length d by deleting the arrows across cuts in X. Opposite
arrows are deleted together, so the result is still skew-adjoint.
Apply f to the cut operator, calling the result $u^{[d]}$. It has
partition $(d^m)$. Choose an isometry P with
$P J^{[d]} P^{-1}=u^{[d]}$ in the ambient frame. Set

$$
       \delta_\alpha(u)=\alpha(\det P).
 \tag{4}
$$

The determinant image of the centralizer of type $(d^m)$ is $K^d$.
Changing the original chain isometry amounts to a centralizer of u,
also with determinant in $K^d$. These assertions follow from the
determinant-fibre calculation. Thus (4) is independent of both
choices. In particular the determinant of an arbitrary linear Jordan
basis over $\mathbb F_{q^2}$ would be the wrong input.

A useful equivalent prescription works for all d at once. Put
$r=\gcd(q+1,\lambda_1,\ldots)$ and choose as origin in this GU class
the unique S-class whose r-cut is S-conjugate to $J^{[r]}$.
Existence and uniqueness follow from equivariance of the cut on
class fibres and equality of their determinant quotients $K/K^r$.
Cutting first to r and then to d gives the same mark as cutting to d
directly. Indeed after the first cut the chains of length r have
Gram matrix a tensor of their standard chain form with a nondegenerate
Hermitian multiplicity form. This follows immediately from the
anti-diagonals, with opposite segments paired. Diagonalizing that
multiplicity form uses the same matrix at each level and commutes
with every further cut. The argument also permits nonorthogonal
paired chains whose Gram matrix has this tensor description.
Consequently if the supplied origin has r-cut mark $\gamma^a\bmod K^r$
and the class has relative determinant power t, then
$\delta_\alpha(u)=\zeta_h^{i(a+t)}$. The choice $a=0$ is available
abstractly. The marked-unipotent-part bijection transports it to each
mixed fibre. A concrete matrix with a different origin needs (4).

## The regular datum and its scalar

Take the upper unitriangular group U in the ambient frame. Its simple
coordinates $t_j$ have $t_{n-j}=t_j^q$ and in even dimension
$t_{n/2}\in\mathbb F_q$. Normalize by

$$
 \Psi(v)=\psi\left(\sum_{1\le j<n/2}
                \operatorname{Tr}_{q^2/q} t_j+
             [2\mid n]\, t_{n/2}\right)
$$

where the last summand is omitted in odd dimension. All coordinates
of J equal 1 on this quotient. Put $\Gamma=\operatorname{Ind}_U^S\Psi$.
For $1\le j<n/2$ put

$$
 G_j=\begin{cases}
 -1&d\mid j,\\
 q\,\alpha(-1)^j&d\nmid j.
 \end{cases}
$$

Put $M=1$ in odd dimension. In even dimension take $M=-1$ if
$d\mid n/2$, otherwise take
$M=\sum_{a\in\mathbb F_q^\times}\eta(a)\psi(a)$ with $\eta$ quadratic.
The latter case requires odd q and even d. Then

$$
 C_{n,\alpha}=(-1)^{\lfloor n/2\rfloor}\, M\prod_{1\le j<n/2}G_j.
 \tag{5}
$$

This retains the additive character on the Gauss sum. Its square alone
would leave two choices. Its absolute square is q, and
$|C_{n,\alpha}|^2=q^{n-m}$.

To verify the scalar, use the function D supported on regular
unipotents with $D(xJx^{-1})=\alpha(\det x)$. The regular elements of
U have all simple coordinates nonzero. The higher coordinates can be
removed by conjugation in U by [Bonnafé, Proposition 14.1 and Lang's
theorem](https://arxiv.org/pdf/math/0504078#page=51).
On the simple quotient the diagonal unitary torus acts transitively.
A pair of simple positions j and $n-j$ contributes
$\alpha(t_j^{1-q})^j$ to D by scaling the first j basis vectors by
$t_j$ and the last j by $t_j^{-q}$. For the middle position use
$z^{q+1}=t_{n/2}$ and scale the two halves by z and $z^{-q}$.
The determinant character is trivial or quadratic as in M.

Use inner products linear in the first entry. The product P in
$q^{n-1}\langle D,\Gamma\rangle=P$ is the product of the simple
additive sums with inverse additive character. Its conjugate is
$M\prod G_j$. Indeed for a nontrivial multiplicative character of
$t^{1-q}$ the weight is constant on each nonzero base-field multiple.
On the unique trace-zero line this weight is $\alpha(-1)^{\pm j}$
and the additive sum is $q-1$. On every other line it is $-1$.
The sum of the weights over the lines is zero. A trivial multiplicative
character gives $-1$ on the whole punctured field. This proves the
paired factors, and the middle factor is the ordinary quadratic sum.

There are $b_0=\gcd(n,q+1)$ regular classes with centralizer order
$b_0 q^{n-1}$ in S. Hence D has norm squared $q^{1-n}$ and the
coefficient of D in the restriction of $\Gamma_z$ to regular classes
is $\overline P\alpha(z)^{-1}$ for the conjugate by determinant z.
By [Bonnafé, Theorem 14.7](https://arxiv.org/pdf/math/0504078#page=53),
Alvis–Curtis duality $\mathsf D$ gives a function $\mathsf D\Gamma$
supported on these classes with
$\langle\Gamma_z,\mathsf D\Gamma\rangle=(-1)^{\lfloor n/2\rfloor} b_0$
for $z\in K^n$ and zero otherwise. Fourier summation over $K/K^n$
therefore gives $\langle D,\mathsf D\Gamma\rangle =
(-1)^{\lfloor n/2\rfloor}/\overline P$. A covariant function pairing
to 1 with $\mathsf D\Gamma$ must have value (5) at J.

## From rational series to an average

For the next three sections take q sufficiently large in the sense of
[Bonnafé, Theorem 14.11](https://arxiv.org/pdf/math/0504078#page=54)
and [Lusztig's comparison as stated in Bonnafé, Theorem 8.4](https://arxiv.org/pdf/math/0304500#page=36)
for all the finitely many Levi types used at fixed n. Type A has no bad
primes. At the end we construct the rows at every q.

First, restriction to S is multiplicity free with h constituents by
cyclic Clifford theory. Indeed a constituent extends to its inertia
group by rescaling the operator of a cyclic generator, and the
restriction norm squared is h by reciprocity. Conjugation by determinant
$\gamma$ cycles these constituents. Thus once an origin is fixed the
operator acting by $\zeta_h^j$ on summand j gives (1) and

$$
 T_i(xgx^{-1})=\alpha(\det x) T_i(g).
 \tag{6}
$$

The determinant image of the centralizer forces the stated vanishing.

Here is the precise Weyl expansion used to compute the remaining
components. Refer to [Bonnafé, §§8.D, 17.A–F, 23 and 27](https://arxiv.org/pdf/math/0504078).
The component group in the projective dual centralizer is the group
of scalars preserving the spectrum with multiplicities. Its rational
subgroup C consists of those in K. Indeed, the commutator with a lift
has connected kernel in the centralizer and matching eigenbases
realizes each such scalar. The subgroup preserving the partitions has
order h. Let W be the product of the symmetric groups on the individual
geometric multiplicity spaces. Choose ordered slots at each eigenvalue
so scalar translations preserve slot indices. On the slots the
Borel-preserving dual Frobenius moves the eigenvalues by $-q$ and
reverses each ordered multiplicity space. This is the inverse-transpose
graph action on diagonal matrices with opposite flags.

For character $\alpha$ take the component a selected by (6). More
precisely (23.6) uses precomposition by inverse conjugation. Thus the
pairing of a with the determinant class of x there is
$\alpha(\det x)^{-1}$. Its order is d. The element or its inverse gives
the same d-blocks. Put one geometric block of dimension d on each
a-orbit of slots. In the dual group the connected centralizer of the
torus constant on these blocks is the corresponding block Levi.
For a tuple $w\in W^a$ the block permutation is the one induced by
$w\phi_1$ with $\phi_1$ the above Frobenius. Write L for the rational
Levi on the original side and

$$
       R_w=R_L^S\dot\rho^L_{s_w,a}
 \tag{7}
$$

in the notation of §17.C, where $s_w$ is the dual parameter.

**Expansion.** $T_i$ is $\sigma(\chi)$ times the average of (7) with
the symmetric-group weights of $\bar\chi$, evaluated on the actual
slot permutations of the d-blocks.

To see the normalization use Theorem 23.9, (23.14), Proposition 23.15
and Corollary 23.18. Before the adjustment of the origin, start with
the permutation extension of the tensor product of the partition
representations, times the trivial character on its stabilizer.
All h constituents have the same sign. The Fourier sum selects the
one component a, with multiplier h. The induced coset character there
adds $|C|/h$ translates, with equal averages by (23.4). These factors
cancel precisely the $|C|$ in §17.F. By (27.5)–(27.6) the permutation
trace is the ordinary trace of the ordered product around each cycle.
Applying the isometry of §23.C leaves one partition per joint orbit
of a and Frobenius. For each length-E orbit of compressed eigenvalues
with multiplicity l, a uniform tuple in $(S_l)^E$ has uniform product.
Its cycles of lengths r give block cycles of lengths Er.

For clarity, the coordinates for that calculation are $w_s\phi_1$ in
§23.A. For $l\ge3$ the required $w_s$ reverses the slots to undo the
graph action. Thus the tuple products just computed use the actual
slot permutation. For $l=2$ the paper takes the component of $w_s$
to be 1, since reversal is central. The actual product then includes
E extra reversals. The sign representation $(1,1)$ contributes a
correction $(-1)^E$. The total correction is $(-1)^{N/d}$.
At $a=1$ the ordinary GU formula therefore fixes the overall sign
of the parametrization to $\sigma(\chi)(-1)^N$. The remaining factor
$(-1)^{N+N/d}$ is 1 for odd h and $(-1)^{i N/h}$ for even h, since
$h/d=\gcd(h,i)$. This is exactly cancelled by the stated single
origin shift. In particular different powers of A use compatible
extensions.

**Source and scale.** In (7) the source has covariance (6) for
the full unitary block centralizer by (10.4), (17.2) and the common
determinant quotient. A block orbit of length E gives a full unitary
factor over $q^E$ for odd E and a general linear factor over $q^E$
for even E. Its determinant map to K is the product of the successive
$-q$ conjugates, a surjective signed norm. Its pullback of $\alpha$
still has order d. Thus in dimension d the support requires a scalar
times one regular block in that factor. The scalar character evaluates
the product of the dual slots, by restriction of the dual torus pairing
to the diagonal scalar. This is $\bar\beta$, also for a cycle of blocks
since the product map commutes with Frobenius. Changing the dual lift
only introduces a determinant character trivial on the determinant kernel.

All the functions (7) pair to 1 with $\mathsf D\Gamma$. Indeed
regular restriction (Theorem 14.11, conjecture G) and commutation with
duality (Corollary 10.13) give the same pair of rank signs, cancelling.
On L the Gelfand–Graev character selects the regular row with trivial
component character. Its dual selects the semisimple row with the same
index. The prefactor of the Fourier sum in §17.A cancels the duality
sign by (15.7), Corollaries 15.11 and 15.14. This proves the assertion
and hence $R_w(J)=C_{n,\alpha}$. For the duality signs throughout one
can use the convention $\mathsf D(1)=\mathrm{St}$. In particular the
sign in the regular pairing above also follows by summing it over z.
The sum of the $\Gamma_z$ on the regular set is
$b_0(-1)^{\lfloor n/2\rfloor}$ by the trivial multiplicative character
calculation, and $\langle\mathsf D\Gamma,1\rangle=1$ by the Steinberg
multiplicity. This fixes the sign without a notation choice for ranks.

## The local Green column up to a bounded root of unity

Fix s with all $d\mid\lambda_{f,j}$ and let $H=C_S(s)$, writing
rational groups for the fixed points of the algebraic groups when
unambiguous. It is a connected rational Levi, the kernel of the
product determinant in the full block centralizer. Each geometric
factor has size $d m_f$ and the factors occur in cycles of length
$e_f$. Let $J_H$ be the transported regular class
$\mathrm{dlm}_H^S(J)$ in [Bonnafé, §14.E](https://arxiv.org/pdf/math/0504078#page=53).
By transitivity and regular restriction G′, induction of the transported
source of (7) to H has value $C_{n,\alpha}$ at $J_H$ for every
assignment of the d-blocks. This includes the embeddings obtained by
S-conjugation in the mixed value formula.

We need the **ratio** of the value at u to this regular value.
For the d-block permutation inside H, let $\tau_f$ be its return
permutation over f. The ratio is

$$
   q^{(d-1)k}\,Y_H(u)
          \prod_f Q^{(f)}_{\tau_f}(\mu_f),\qquad
   Y_H(J_H)=1,\qquad Y_H(u)^{2d\operatorname{lcm}_f(e_f)}=1 .
 \tag{8}
$$

Here the ordinary Green functions are for the isometry group of
dimension $m_f$ over $q^{e_f}$ if $e_f$ is odd, and for the linear
group if $e_f$ is even. The crucial assertion is that $Y_H(u)$ is
independent of the torus permutation and of the dual row.

Here are details proving (8). They allow one to determine the
rational phase below without assigning an implicit class representative
to a generalized Green table.

1. On the unipotent set of L the source is a scalar times the
   function from the regular cuspidal local system of order d.
   Indeed the regular determinant classes in L are $K/K^d$, and
   the character is specified by (6). The order-d geometric
   character is fixed by Frobenius since $d\mid q+1$.
   Only unipotent arguments of the source enter at unipotents.
   By [Bonnafé, Theorem 8.4, Proposition 8.5 and §15.B](https://arxiv.org/pdf/math/0304500#page=36),
   inversion on the relative Weyl group gives the generalized Green
   column up to a scalar. Each source normalization, including the
   Weyl twist of the local system, cancels in the ratio at $J_H$.
   In the Springer expansion only the trivial relative representation
   contributes on the regular set. Hence dividing by the regular value
   fixes one common normalization for all permutations.

2. Compare this series with the torus series of the determinant kernel
   for sizes $m_f$ with the same factor cycles and return Frobenius.
   Use [Lübeck–Shoji, (1.1.3), (1.4.1)–(1.4.5), §1.6, §1.16 and §2.2](https://arxiv.org/pdf/2408.16960).
   The correspondence is $d\nu\leftrightarrow\nu$ with a single
   rank-one system per partition for the fixed central character.
   This also follows by passing to the product of the simply connected
   derived factors, as in [Shoji I, §§1.5 and 3.2](https://arxiv.org/pdf/math/0507057).
   In detail the component of the center of the d-block Levi is
   $\mu_d$, given by the product of the scalar entries on the
   d-blocks. On each derived factor the corresponding component map
   is the identity on $\mu_d$. Thus the pullback has order d on
   every factor. In a class with parts divisible by d the required
   system descends, since its character on the product of components
   factors through that same product map. The relative group is the
   product of the $S_{m_f}$ on the geometric factors. An F-stable index
   is a tuple $\nu=(\nu_f)$ constant around each cycle. The preferred
   extensions are identical on the two sides. In particular the
   reversal on unitary return factors occurs in both.

3. Put $k_\nu=\sum e_f n(\nu_f)$. The exponent $(a_0+r)/2$ of (1.4.2)
   is $d k_\nu$, since
   $\sum_j((d\nu)'_j)^2=d\sum_j(\nu'_j)^2$ and the regular centralizer
   dimension is subtracted. The connected centers of the two inducing
   Levis are the same tori with the same action for each Weyl twist.
   In block scalar coordinates their connected equation is the product
   equal to 1, after taking the connected kernel of the d-th power.
   Thus in the notation of (1.16.2)–(1.16.4),

   $$
    \Omega_d=c_0 D\Omega_1 D,\qquad
    D_{\nu\nu}=q^{-(d-1)k_\nu},\qquad
    P_d=D^{-1}P_1 D .
   $$

   The scalar $c_0$ is independent of the two indices. The last
   equality follows by uniqueness of triangular factorization with
   diagonal 1, absorbing $c_0 D^2$ in the diagonal form. Dominance is
   unchanged by scaling the parts. In (1.4.4) the net column factor
   is therefore $q^{(d-1)k}$, since the entry with indices $\mu,\nu$
   contributes $q^{(d-1)(k-k_\nu)}$. The shift sign there is constant
   since orbit dimensions are even. Take the ratio of the order-d
   and ordinary local-system traces on the corresponding classes,
   and divide by this same ratio at the regular classes. This is
   $Y_H(u)$. There is one system at each support in either series,
   so the ratio is common to all the Weyl terms. This comparison
   does not require each separate ordinary trace to be 1.
   The ordinary Green sum is unchanged on removing a central torus,
   since the unipotent flag varieties and Weyl actions are unchanged.
   Taking cyclic traces gives precisely the indicated product of
   return-field Green functions.

4. For an explicit bound on the remaining scalar, raise Frobenius to
   $l=2\operatorname{lcm}_f(e_f)$. All factors are now split, the
   preferred extension raised to l is the identity and the inducing
   local system, normalized to have trace 1 at a rational regular
   point of the inducing Levi, still has trace 1 there. On the
   rank-one stalk at u the normalized scalar is raised to l, by the
   definition in (1.4.1)–(1.4.5). For split Frobenius the scalar on
   standard split Jordan blocks is 1 with standard source by
   [Shoji I, Theorem 3.4](https://arxiv.org/pdf/math/0507057#page=20),
   valid for arbitrary p. A different source or evaluation point
   contributes only a d-th root by the component character. This also
   holds for a product with the common determinant constraint by the
   component maps in step 2. The same proof for the ordinary series
   uses d equal to 1. Taking both ratios gives the bound in (8).

This uses the published split scalar theorem and the general matrix
algorithm. In particular we do not need a replacement rule for
representatives in the nonsplit comparison of Lübeck–Shoji §2.20–21.

At $su$ use the [local value formula, Malle–Rotilio, Theorem 2.1](https://arxiv.org/pdf/2003.14231#page=2).
The support of the source requires s to become central in L. Each
Frobenius-compatible assignment of eigenvalues to d-blocks with
the prescribed multiplicities occurs once. Indeed the full
centralizer determinant onto K makes rational conjugators available
in S. For any given central element the conjugators are an H-torsor
and cancel the centralizer denominator. The remaining source scalar
is its central character at the assignment. Thus the assignments and
their character arguments are exactly those of the compressed GU
torus formula. Its Weyl average is $\sigma(\bar\chi)\bar\chi(y)$.
Combining (7) and (8) proves (3) with the phase
$\delta_\alpha(u)(-1)^{(d-1)(b+k)}$ provisionally replaced by $Y_H(u)$.

## Determining the phase by separating the chains

We first compute on a regular element of the local group, then
use an auxiliary prime to reach **every** partition. It suffices to
do this for arbitrarily large extensions of the desired field.
The next section explains why.

**One chain per primary.** Suppose that each $\mu_f$ has one part.
Take as L the Levi obtained from an F-stable parabolic of H by
cutting each chain into d-segments. On the geometric eigenspaces
the flags are taken in chain order. Frobenius carries a flag to
the opposite annihilator flag in the next eigenspace. To see these
choices directly, model an orbit of size e and chain length j by
the tensor product of the Hermitian chain of length j and the
Hermitian space of dimension e carrying the regular torus point
of that orbit. Use f of the shift on the first tensor factor.
The d-segments are paired from opposite ends. This gives the desired
flags, the projected unipotent is the cut in (4), and every other
mark follows by GU conjugation. In particular paired eigenspaces
when e is even are included. The parabolic and projection are
rational even when individual eigenspaces are not.

For this computation take the term of (7) with that Levi and that
block permutation. Equivalently compute the normalized local Green
ratio for that choice of L. The ratio at a local regular element is
independent of the block permutation, by (8) and the ordinary regular
Green value 1. In applying this to an arbitrary H it is enough to
use an auxiliary row whose compressed Weyl group is the entire
$S_m$, as constructed below. Since L is parabolic in H, induction
at a regular unipotent uses its unique flag of this type. Thus we
compare the source at the projection of u with its value at
$\mathrm{dlm}_L^S(J)$.

For the untranslated restriction $\mathrm{res}_L^S$ of §14.E of
Bonnafé the answer is $J^{[d]}$ up to S-conjugacy. Indeed the geometric
center component of L has order d and no proper refinement preserves
this order. The defining operation projects J to the Levi of consecutive
d-blocks and intersects its S-class with L. The intersection is one
rational L-class by [Bonnafé, Corollary 8.2](https://arxiv.org/pdf/math/0304500#page=35).
The translation from res to dlm evaluates under $\alpha$ as the sign
of the relative permutation to the power $d-1$. More precisely,
[Table 12.5 and Theorem 15.12](https://arxiv.org/pdf/math/0304500#page=55)
assign $(-1)^{d-1}$ in the **geometric** component group $\mu_d$
to each adjacent block transposition. The pullback of the determinant
character to that group has exact order d. Indeed the determinant
map of the full rational block group is onto K and its center maps
onto $K^d$ by the signed norms. The resulting quotient is
$H^1(F,Z(L))$ by Lang's theorem and is the coinvariant quotient of
$\mu_d$. Thus a transposition contributes $-1$ for even d regardless
of the value of $\alpha$ on the field scalar $-1$.

In the reference Levi the permutation is reversal of m blocks. In the
local Levi each orbit of length e permutes e lists of length $m_f$,
reversing each list. Its parity is
$(e-1)m_f+e\binom{m_f}{2}$. The ratio of signs with the reference
permutation is $(-1)^b$ of (2). We conclude

$$
       Y_H(u)=\delta_\alpha(u)(-1)^{(d-1)b}
       \qquad\text{when every primary has one chain}.
 \tag{9}
$$

**Choice of field.** Keep n, q and the original data fixed. Work over
$Q=q^A$ for arbitrarily large odd primes $A\equiv1\bmod M_0$.
Here $M_0$ is divisible by $p,n!,|G|$ and $q^{2j}-1$ for
$1\le j\le n$. Dirichlet's theorem suffices. All the large-field
theorems now apply. Choose an auxiliary prime l dividing
$(q^A+1)/(q+1)$. The quotient exceeds 1. Its gcd with $q+1$ divides
A by the alternating geometric sum, so for $A>q+1$ the gcd is 1.
Hence $-q$ has order A modulo l and $l>A$. In particular l is odd,
$Q\equiv-1\bmod l$ and l exceeds all fixed bounds below. We apply
the next argument inside this large unitary group, using Q in
place of q throughout (2)–(9).

**Auxiliary row.** For the chosen d take all d phases
$-(d-1)/(2d)+j/d$ for $0\le j<d$, all with partition $(m)$.
They form a stable decorated spectrum since $d\mid Q+1$.
Its self-twist group has order d and compression gives the **trivial**
row of dimension parameter m. Use the Fourier component of character
$\alpha$, which is a generator of this self-twist group. Thus (8)
and the mixed formula give the component at g as
$\sigma(\chi) C_{n,\alpha} Q^{(d-1)k}Y_H(u)$.
Crucially $Y_H$ is the same for every row with this covariance.

**Separation.** Realize the class by the orthogonal sum of the tensor
models above, one per chain, followed by the required conjugation for
the rational label. Let $\xi$ have order l in the norm-one group of Q.
On the summand for part $\mu_{f,j}$ multiply the semisimple element
by $\xi^{a_{f,j}}$. The determinant condition is

$$
       \sum_{f,j} e_f d\mu_{f,j}a_{f,j}=0\bmod l.
$$

Choose exponents distinct within each primary. For at least two
summands the determinant hyperplane is not contained in any forbidden
equality, since the sum of its weights is $n\not\equiv0\bmod l$.
A union of fewer than l proper subspaces cannot cover it. With one
summand no separation is necessary. For a fixed base element different
original eigenvalues cannot collide, since their orders are prime to l
for large A. The multipliers are fixed by $-Q$, so the orbit sizes
are unchanged. The new element $g'$ has exactly one chain per primary,
the very same u, and exactly the b in (2).

The two elements differ by a commuting element of order dividing l.
Every ordinary character agrees on them modulo a prime over l by
simultaneous diagonalization. The same holds for their integral
root-of-unity Fourier combination. The factor $C_{n,\alpha}$ is a
unit there by (5). Consequently

$$
       (-1)^{(d-1)k}Y_H(u)
       \equiv \delta_\alpha(u)(-1)^{(d-1)b}\pmod{\mathfrak l}.
$$

All roots on the two sides have order prime to l by (8). Reduction
is injective on roots of such order, so this is an equality. This
establishes (3) over these extensions on the base classes. The same
argument works on **all** classes of the large group: for primary
collisions from different original orbits, forbid also
$a_{f,j}-a_{f',j'}=c$ whenever two original geometric eigenvalues
have ratio $\xi^c$. These are fewer than $n^2$ additional proper
affine hyperplanes. Within a single original orbit common scalar
multiplication preserves exact degree. We only need the base classes.

## Descent of the ordered rows

Consider (1)–(5) now simply as definitions of functions $f_j$ on the
original group S. They are class functions since (4) is invariant
under S. The following argument proves irreducibility without a
comparison of two choices of Shintani extensions.

Use the same extension degrees A, this time reducing modulo primes
over **A**, disjoint from the auxiliary primes above. Use the same
geometric dual phases and the trace lift of $\psi$. All orbit lengths
and partition data are unchanged since $A\equiv1\bmod M_0$.
A scalar stabilizing the spectrum must be a difference of two
of its phases. Being fixed by $-Q$ on the differences is equivalent
to being fixed by $-q$ (take the lcm of the two orbit lengths).
Thus both stabilizers and all subgroup orders used here are unchanged.
Use the norm lift of the determinant character, with a compatible
generator. Its restriction to K is the original character since
$A\equiv1\bmod(q+1)$.

On any base element the GU value and the compressed GU value over Q
reduce to their originals. Indeed the signed norms of a cycle of
length e over the extension restrict by the A-th power on its base
cyclic group. In residue notation the lift multiplies the exponent
by $(Q^e-(-1)^e)/(q^e-(-1)^e)$, congruent to A modulo
$q^e-(-1)^e$ when raising the same coordinate. Here the ratio is
the sum of A powers of $(-q)^e$ since A is odd. The Frobenius
permutations agree. The Green polynomials reduce by $Q\equiv q\bmod A$
and the symmetric group denominators are units. The same holds at
the identity. The ambient frame, c, the chains and the isometries
for (4) can be kept over the base field for odd A. In (5) the
quadratic Gauss sum reduces by Frobenius orbits of length 1 or A,
using the trace lift and the unchanged quadratic character on the
base field. Thus each upstairs ordered row $f_{j,Q}$ reduces on S
to $f_j$.

Let $\mathcal F$ be the unitary q-Frobenius on the upstairs group.
It has order dividing A with fixed points S. It preserves the GU row
since it acts by $-q$ on eigenvalues and the dual label is stable.
On its h restricted constituents it must fix each since $A>h$.
With $a=\chi(1)/h$ form central elements

$$
    E_j=\frac a{|S|}\sum_{g\in S} f_j(g^{-1})\,g .
$$

Over Q the analogous elements are orthogonal central idempotents.
For each coefficient at a base element in a product of two such
idempotents, simultaneous $\mathcal F$ on the two factors has orbits
of length 1 or A with constant summand. Only the base pairs survive
reduction. Also the group orders reduce to the base orders, units
for large A, by the same orbit count. Therefore $E_j E_k=[j=k]E_j$
modulo a prime over every such A. The base coefficients are in a fixed
number field with fixed denominators. Taking integral norms proves
these identities in characteristic zero.

The identity coefficient is $a^2/|S|$ because all nontrivial
components vanish there. The sum over j is the central projector of
the restriction, since its h constituents each have degree a.
Consequently the h orthogonal nonzero idempotents are exactly the h
primitive projectors in that sum. This proves (1)–(3) at the original
q. Conjugation translates j by (6), so the Fourier components really
are the traces of powers of one operator, even for composite h.

For a semisimple row (every partition one row), the index zero also
has an independent description at all q. It is the constituent pairing
nontrivially with $\mathsf D\Gamma$. Indeed the compressed rows are
semisimple, their regular values equal their GU signs, and (3) on J
is $\sigma(\chi) C_{n,\alpha}$. The same statement at $i=0$ uses
$C_{n,1}=1$. The regular pairing and (1) give
$\langle\chi_j,\mathsf D\Gamma\rangle=\sigma(\chi)[j=0]$.
This point matters when comparing with a Whittaker normalization of
a regular row.

## Independent checks and implementation notes

The exact checks in the source tree are in `test/unitary-clifford-traces.test.ts`.
They check the GU functions, determinant indices and the following realizations.
`test/ordered-su-values.test.ts` compares the implemented ordered SU/PSU API
with them. Each nonidentity trace is retained before Fourier inversion.

### A pair in dimension two

At $q=3$ use the degree-two orbit of residue 1 modulo 8, decorated
by $(1)$. Its GU row is principal series of degree 4. The restriction
of the inducing torus character is quadratic on $\mathbb F_3^\times$.
With the alternating frame times a trace-zero scalar,
$\mathrm{SU}_2(3)=\mathrm{SL}_2(3)$ since determinant-one matrices
preserve the alternating form and the extra isometry condition forces
rational entries. Put $\psi(1)=z=\zeta_3$. The action on the four
Borel cosets has one fixed point and a free orbit under the upper
group. Thus the induced U-spectrum is $1,1,\psi,\psi^{-1}$.
The two degree-two summands are interchanged by the outer determinant,
which swaps the two nontrivial U-characters. Each has one invariant
line, with the inducing quadratic character, by reciprocity.
Rank-one duality (induce those invariants and subtract the row)
interchanges the summands. Thus the dual Gelfand–Graev origin gives
$1+z^{-1},1+z$ at J, reversed on the other class. Indeed (5) gives
$-(z-z^2)$ and the GU sum is 1. The central character is nontrivial
on $-I$.

### Order three and projective descent

At $q=2$ take the three degree-one residues $0,1,2$ on the norm-one
group, with partitions $(1)$. This gives GU degree 3, restriction
index 3 and trivial central action. The regular and semisimple
labels agree upstairs since the dual multiplicities are one.
By [Bonnafé, Corollary 15.11](https://arxiv.org/pdf/math/0504078#page=56)
one of the three linear constituents contains $\Psi$. Its conjugates
restrict on U to the two other nontrivial additive characters of the
first simple coordinate in $\mathbb F_4$. In particular none has
U-invariants, so rank-one duality acts by minus on them and row
zero is the one containing $\Psi$. Conjugation by
$\operatorname{diag}(1,\gamma,1)$ scales that coordinate by
$\gamma^{-1}$. Thus the j-th row at the t-th regular class has value
$(-1)^{\operatorname{Tr}_{4/2}(\gamma^{j-t})}$. At J the values are
$1,-1,-1$. Equations (3) and (5) give $T_1=T_2=2$ at J and the
ordinary sum is $-1$. The three rational labels survive in PSU.

### An independent plane calculation

At $q=3$ take the same residue 1 modulo 8 as in dimension two but
partition $(2)$. The row of degree 112 is induction from the
stabilizer of a maximal isotropic plane of $\theta\circ\det$
on $\mathrm{GL}_2(9)$, where $\theta$ sends the chosen primitive
element to $\zeta_8$. Indeed the trivial unipotent row there uses
the two torus types with weights $1/2,1/2$. By transitivity their
inductions give exactly the two GU types $(2,2)$ and $(4)$ with
the signed norm of the degree-two character and the same weights.
This identifies the row by the ordinary GU formula. Its unique
nontrivial self-twist is quadratic and $\sigma(\chi)=1$.

Choose the frame above with $a_4$ the square of the primitive element.
For ordered bases X,Y of two such planes, written as column pairs,
let $V=[X,Y]$ and H be the Gram matrix. On complementary planes put

$$
             B_{X,Y}=\theta\!\left(
             \frac{\det(V)^2}{\det(X^* H Y)}\right),
$$

and put zero elsewhere. Here star on X is conjugate transpose.
Changing the bases by P and R multiplies this entry by
$\theta(\det P)^{-1}\theta(\det R)$ since $2-q=-1$. Thus this is
a matrix on the induced space with $[XP]=\theta(\det P)[X]$.
Acting by an isometry on both bases multiplies it by
$\theta^2(\det g)$, the quadratic determinant character.
Consequently $B^2$ is scalar. Opposite entries multiply to 1 since
$\det H=1$ and the determinant of the block Gram matrix is
$N_{9/3}(\det(X^* H Y))$. There are 81 complements of any plane
(the graphs of skew-Hermitian matrices relative to a fixed opposite).
So $B/9$ is an intertwining involution up to a common choice of sign.
Its trace against g is the sum of $B_{X,gX}/9$ over planes.

The fixture enumerates the 112 reduced echelon bases and counts
eighth roots exactly. Normalize the sign **once** at J using the
regular datum. For $v=J^{[2]}$ and s swapping the first pair of
coordinates with the last pair, it gives

$$
              T_1(J)=-3,\qquad T_1(v)=-9,\qquad T_1(sv)=-3 .
$$

Here s is an isometry of determinant 1 commuting with v. Its two
eigenspaces at $1,-1$ each carry one length-two block. The compressed
row has phase $2(-1/8)+1/2=1/4$ and is a determinant character.
Both GU signs are positive and $C_{4,\alpha}=-3$. At v we have
$b=k=1$ and the compressed value is 1. At sv we have $b=1,k=0$
and the compressed determinant contributes $-1$. Both cuts have
mark 1. The GU sum at sv is $-1$, giving $-2,1$ on this label and
$1,-2$ on the other. This checks the relative sign between mixed and
unipotent columns with a common operator.

### Implementation sequence

1. Require the supplied cyclic action on the decorated dual phases,
   with exact orbit and stabilizer conditions, as in
   [ordered split SL](split-sl-traces.md#psl-and-implementation-details).
   Use the signed conversion on both sides of compression. For
   symbolic input specify the action of the translation generator on
   individual geometric slots and the Frobenius action. For a subgroup
   generated by i, compute the cycles of Frobenius on the quotient
   slots before assigning compressed character moduli. Validate the
   action against the actual residues at specialization.
2. Keep the lift's determinant-one condition on the original class.
   Keep the original label power t and require the r-cut origin
   exponent a, or document the canonical zero-cut convention explicitly.
   A surviving term of order d reads them only modulo d. A vanishing
   component needs no compressed row.
3. Reuse the ordinary GU evaluator on the compressed data. A compressed
   coordinate at return degree E represents the actual residue
   $(-1)^{E-1}(q^E-(-1)^E)\bar\beta$ modulo $q^E-(-1)^E$. Preserve
   this relation to the original character parameters. The smaller
   determinant may be nontrivial. Multiply by (3) and sum (1).
   Retain the additive character, cyclotomic phases and any quadratic
   Gauss sum symbolically. Check PSU central descent independently.
4. Use `orderedConstituent` with these parameters. Both domains and PSU
   central descent are checked again at specialization, including when
   a Fourier weight is zero. The unselected method still requires
   irreducible restriction. Matching externally named matrix or table
   labels requires the change of origin in (4).

### Cubic projector and a change of Hermitian frame

For $q\equiv2\bmod3$ take the GU row with three degree-one characters
$1,\alpha,\alpha^2$, where $\alpha(\gamma)=\zeta_3$, all decorated by
$(1)$. Its sign is $-1$. The regular datum gives a multiplicity-one
dual Gelfand–Graev constituent as above. For either nontrivial
determinant character, its regular trace is the simple-root sum

$$
 \sum_{t\in\mathbb F_{q^2}^{\times}}
       \alpha(t^{1-q})^i
       \psi(\operatorname{Tr}_{q^2/q}t),\qquad i=1,2.
$$

The multiplicative weight is constant on each $\mathbb F_q$-line.
The weights sum to zero on the projective line. The trace-zero line
has weight $\alpha(-1)^i=1$ and additive sum $q-1$.
Every other line has additive sum $-1$. Hence both sums equal q.
The ordinary regular value is $-1$. Fourier inversion gives
$(2q-1)/3$ in row j=t and $-(q+1)/3$ in the other two rows at
determinant mark t. In particular these values are $(1,-1,-1)$
at q=2 and $(3,-2,-2)$ at q=5, with the exceptional position moved by t.

This agrees with the common antidiagonal model with all three
antidiagonal entries equal to 1. Its upper regular element is
$u(1,b_0)$ with $\operatorname{Tr}(b_0)=-1$ and simple character
$\psi(\operatorname{Tr}(a))$. To compare with our alternating
antidiagonal entries $(1,-1,1)$, choose $\lambda$ of norm $-1$
and use the isometry $\lambda\operatorname{diag}(1,1,-1)$.
It sends this element to f(X) with $c=-b_0^q$, and leaves the
first simple coordinate a unchanged. The additive character, the
regular origin and the determinant of each conjugating matrix are
therefore preserved. This also works in characteristic two.

The test sums the two finite-field expressions exactly at q=2 and q=5.
It then compares the ordered public values and all three rational labels
with the symbolic coefficient q times their Fourier weights.
This checks the ordered regular datum without computing a compressed
GU character as the expected trace. The [marked SU₃ audit](su3-split-labels.md)
adds the norm-one diagonal transport, absolute-trace checks over a
nonprime base field, the intrinsic Bonnafé labels and the precise
remaining ambiguity of the Simpson–Frame row names.

### Typed factors in the implementation

Let $r=\lfloor(n-1)/2\rfloor$ and $a=\lfloor r/d\rfloor$.
There are a factors $G_j=-1$, and the remaining factors have product

$$
 q^{r-a}\alpha(-1)^S,\qquad
 S=\frac{r(r+1)}2-\frac{da(a+1)}2.
$$

Thus the polynomial part of (5) is
$(-1)^{\lfloor n/2\rfloor+a}q^{r-a}$ times the factor M when
M equals $-1$. The remaining typed `regularScalar` stores
S modulo 2 and whether M is a quadratic Gauss sum. At specialization
$\alpha(-1)=1$ for odd d, and equals $(-1)^{(q+1)/d}$ for even d.
This keeps its congruence dependence explicit.

Every generator of a fixed order d gives the same scalar, compressed
row and reversal sign. Summing its determinant and row phases gives
the integral Ramanujan weight
$\sum_{(v,d)=1}\zeta_d^{v(t+\mathrm{originPower}-j)}$.
This justifies grouping the Fourier sum into one component per divisor.
Only the quadratic Gauss sum needs an additive scale. Its absolute-trace
normalization over extension fields uses Hasse–Davenport, as in the
split trace implementation. Its exact cyclotomic value is retained.
