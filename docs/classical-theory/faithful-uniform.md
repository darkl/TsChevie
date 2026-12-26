# Faithful covering characters from a marked dual centralizer

## The question and the scope of the answer

Write $z$ for the kernel sign of the spin cover, or its image under one
of the central maps considered below. We want the value of a specified
irreducible with $z$ acting as $-1$. Its values at $g$ and $zg$ have
opposite signs. A conjugacy class in the orthogonal vector group by
itself cannot be the input. Even the rational points of a half-spin
group need not lift to rational spin points.

Here is a family for which the answer involves **only ordinary local
Green functions**. The character of the covering kernel is retained
by the torus pairing. We give a criterion for the formula to yield
one row, an explicit test on dual eigenvalues in types B and D, and
a way of identifying precisely what is lost in a splitting restriction.
For a two-member restriction with a compatible linear factor the
[signed parabolic recursion](signed-induction.md) separates the two
rows and preserves the covering sign. The
[twisted Levi formulas](elliptic-induction.md) also separate
semisimple and regular rows and the rows with arbitrary
partitions on free paired spectra. For exceptional slots and
rational half-spin elements outside the spin image see the
[additional formulas](exceptional-slots.md).
All results are for odd $q=p^f$, including $p=3$. They use finite
groups of rational points of connected algebraic groups. Type D has
split or orthogonal graph Frobenius. No triality automorphism is used.

The Jordan correspondence, its torus scalar products and regular
embedding multiplicity theorem are published inputs. The point of
the calculation is to turn them into a value formula with an effective
domain, including a distinction between two integral half-spin
lattices. The domain of the individual formula is specified in
Theorems 1 and 3.

## A sum that sometimes is a single character

Let $\mathbf G$ be connected reductive, $G=\mathbf G^F$ and
$s\in\mathbf G^{*F^*}$ semisimple. Put

$$
 \mathbf C=C_{\mathbf G^*}(s)^\circ,\qquad
 C=\mathbf C^{F^*},\qquad
 A=C_{\mathbf G^*}(s)^{F^*}/C.
$$

Use the rational class of $s$, including its rational structure on
$\mathbf C$. For a unipotent $\lambda\in\operatorname{Irr} C$ set
$\mathcal O=A\lambda$, $\Gamma=A_\lambda$, $d=|\Gamma|$,
$V=\sum_{\nu\in\mathcal O}\nu$. The action is by conjugation.
For each **$C$-class** of rational maximal tori $T^*$ in $\mathbf C$
put

$$
 z_T=|N_C(T^*)/T^*|,\qquad
 m_\lambda(T^*)=\langle\lambda,R_{T^*}^{C}(1)\rangle,\qquad
 m_V=\sum_{\nu\in\mathcal O}m_\nu.
$$

Here $T^*$ denotes the rational points of a specified algebraic torus.
Use rational points of its **algebraic** normalizer throughout, including
when the finite points alone have a larger normalizer. Let $(T,\theta_T)$
be the dual pair of $(T^*,s)$ for $G$. Write
$\epsilon_J=(-1)^{\operatorname{rk}_{\mathbb F_q}\mathbf J}$
and take Deligne–Lusztig induction without the degree sign.

**Theorem 1.** The following test uses only Weyl group data and the
unipotent principal Fourier coefficients of $C$. It asks whether

$$
 \sum_{[T^*]_C} m_V(T^*)^2/z_T=|\mathcal O|.                         \tag{1}
$$

If it succeeds, the function

$$
 U_{s,\lambda}=\epsilon_G\epsilon_C
 \sum_{[T^*]_C}\frac{m_\lambda(T^*)}{z_T}\,R_T^G(\theta_T)            \tag{2}
$$

is the sum with multiplicity one of exactly the $d$ irreducibles
over $(s,\mathcal O)$. For $d=1$ this is an individual ordinary row
at **every** rational class. In general each constituent has degree

$$
 \frac{|G|_{p'}}{|C|_{p'}}\frac{\lambda(1)}d .
$$

If (1) fails, (2) is only the uniform projection of this sum.

**Proof.** Use Lusztig's disconnected-center Jordan decomposition
[Lu, §§5, 8, 10], in the form [AM, Theorems 3.14, 3.16 and Remark
3.17]. A regular embedding lifts $s$ through a central torus on the
dual side. Twists fixing that rational series correspond to $A$.
Restriction is multiplicity-free. The fibre over $\mathcal O$ is
one diagonal orbit of size $d$. Each character $\rho$ there has

$$
 \langle R_T^G(\theta_T),\rho\rangle
       =\epsilon_G\epsilon_C\,m_V(T^*).
$$

All multiplicities in this identity are integers. Equivalently,
a twist in the regular embedding changes the connected-center
Jordan label by the corresponding component action. Thus the
number of self-twists of a lifted row is $d$. The degree statement
follows from the connected-center degree formula, since the same
central torus occurs in the dual group and its lifted centralizer.
One can also read it by evaluating the torus projection at the identity.

Torus orthogonality in $C$ gives (1) exactly when $V$ belongs to
the span of $R_{T^*}^C(1)$. For any other orbit $\mathcal O'$ with
sum $V'$ in this series, pairing (2) with any member of the
corresponding fibre gives

$$
 \sum_{[T^*]_C} m_\lambda(T^*)m_{V'}(T^*)/z_T
 =\frac{\langle\operatorname{pr}V,V'\rangle}{|\mathcal O|},
$$

where $\operatorname{pr}$ is orthogonal projection onto that span.
The equality uses $A$-invariance of the sum and the denominator.
For uniform $V$ this is precisely the indicator of $\mathcal O'$ equal
to $\mathcal O$. The pairings with other rational series vanish.

For the last assertion, two terms give the same rational dual pair
up to conjugacy exactly when the $C$-classes of algebraic tori are in one $A$-orbit.
For its stabilizer $A_T$, the ambient Deligne–Lusztig norm squared
is $|A_T|z_T$ by the rational normalizer formula. Indeed the
normalizer in the full rational centralizer maps onto $A_T$ with
kernel $N_C(T^*)$. Combining the terms of (2) in that orbit gives
coefficient $\epsilon_G\epsilon_C d\,m_V(T^*)/(|A_T|z_T)$.
This is the coefficient of the orthogonal projection of the
fibre sum. Its squared norm is
$d\langle\operatorname{pr}V,V\rangle/|\mathcal O|$, strictly
less than $d$ when (1) fails. This proves the assertion and
explains why replacing $z_T$ by the full normalizer in (2)
without first combining terms gives a wrong answer. $\square$

**The local trace.** For $g=tu$ with rational semisimple part $t$
and unipotent part $u$ put $\mathbf J=C_{\mathbf G}(t)^\circ$,
$J=\mathbf J^F$ and $B=C_G(t)/J$. Then

$$
 R_T^G(\theta_T)(tu)=
 \sum_{x\in T\cap t^G}\theta_T(x)
       \sum_{b\in B}Q^J_{{}^{\dot b h_x}T}(u),
 \qquad h_x x h_x^{-1}=t,\quad h_x\in G.                           \tag{3}
$$

Here and below only one representative of each distinct point is
used. The semisimple component group has order prime to $p$ by
the central commutator injection after passage to a cover with
simply connected derived group. Thus $u\in J$. In [DL, §4] the
transporters at $x$ are a $C_G(t)$-torsor. Each left $J$-coset
contributes $|J|$ identical terms, cancelling the denominator.
A geometric conjugator must be corrected by Lang's theorem in
$\mathbf J$ after its component obstruction has been killed. This
is exactly the rational intersection test in (3).

Use the true character lattice $X$ and its dual $Y$ of the torus.
In row coordinates write $qE$ for the character action of Frobenius,
including the torus twist. Represent $s$ in this dual torus by
a logarithm $v\in X\otimes\mathbb Q$ modulo $X$ with
$\ell=v(qE-1)\in X$. For a column logarithm $y$ of $x$ in
$Y\otimes(\mathbb Q/\mathbb Z)_{p'}$, the weight in (3) is

$$
                  \theta_T(x)=\exp(2\pi i\,\ell y).                 \tag{4}
$$

Fix the same identification of prime-to-$p$ roots of unity on
both sides. A change of $v$ changes $\ell$ by $X(qE-1)$, which
pairs integrally with $y$. A change of torus uses a common dual
point, transported with the torus. On a symbolic marked input it
suffices to take the distinct points of the finite geometric Weyl
orbit of $t$ satisfying the rational and component tests. One need
not enumerate the finite points of the torus.

Ordinary Green functions in (3) can be computed after projection to
the adjoint quotient of $\mathbf J$. Central quotient identifies the
flag varieties and the relative-position strata, up to universal
homeomorphism, and preserves the action of the specified unipotent.
This proves equality of the alternating traces [DL, §§1, 4].
For a cycle of factors use its first-return Frobenius and return Weyl
word. This follows either by eliminating all but one flag successively
in the relative-position description with the Weyl word concentrated
in the return slot, or by restriction of scalars. The quotient applies
only to the Green function. In particular it cannot be applied to (4)
or to the class intersection in (3).

## The explicit type A coefficient

In each orbit of geometric type A factors of $\mathbf C$ let $a$
be the multiplicity dimension, $e$ the orbit length, and $\tau=+,-$
the linear or unitary return after $e$ steps. Use a partition
$\lambda_i\vdash a$ with $(a)$ trivial. For a cycle partition
$\beta\vdash a$ write $z_\beta=\prod_j j^{m_j}m_j!$. Use the
**physical** torus convention, with action $w$ or $-w$ on the
permutation coordinates at return. If the derived root system of
$\mathbf C$ is a product of such factors, (1) always holds and

$$
 z_T=\prod_i z_{\beta_i},\qquad
 m_\lambda(T^*)=\prod_i b_{\tau_i}(\lambda_i)
                        \chi^{\lambda_i}(\beta_i),\qquad
 b_+(\lambda)=1,\quad
 b_-(\lambda)=(-1)^{\lfloor a/2\rfloor+\sum_j\binom{\lambda_j}{2}}. \tag{5}
$$

An empty product covers a torus. Rank-one factors can equivalently
use linear coordinates after exchanging the two torus types when
required. In that conversion the unitary sign changes accordingly.

Indeed the common adjoint quotient identifies the unipotent rows and
their torus multiplicities. To see this directly, a general linear
or full unitary group maps onto its rational adjoint group by Lang.
Its unipotent rows factor through this map by their torus expansion.
Pull back along $C\to C_{\rm ad}$, taking products over return
factors. This preserves the torus expansions by the flag description
of ordinary induction with trivial character. By torus orthogonality
the resulting actual characters still have norm one, and their
coefficient matrix is invertible, so they exhaust the unipotent rows.
On cyclic factors the twisted
normalizer is the centralizer of the product in $S_a$, and tracing
the cyclic action on a tensor product gives the trace of this
product. The ordinary type A characteristic formula [Gr], [TV,
§4] gives (5). For the sign, at the identity the negative-return
torus has split rank the number of even cycles, so its rank sign
is $\operatorname{sgn}(w)$. Write $Q=q^e$ and $D_\lambda$ for the split
unipotent degree polynomial. The split rank-sign product on a cycle
type is also $\operatorname{sgn}(w)$. Substituting $-Q$ in that
identity shows that the unsigned unitary Weyl average at the identity
is

$$
  (-1)^{\lfloor a/2\rfloor+a}
  |\mathrm U_a(Q)|_{p'}\,D_\lambda(-Q)/
                      \prod_{j=1}^a((-Q)^j-1).
$$

The hook formula gives highest degree
$\binom a2-\sum_j\binom{\lambda_j}2$ and the sign of the leading
term at $-Q$ is the sign of the whole product there. Since
$a+\binom{a+1}2+\binom a2$ is even, (5) gives positive degree.
Alternatively its squared norm is one by the symmetric-group
orthogonality relations, and positive degree removes the sign
ambiguity in the type A Weyl correspondence.

## Detecting the covering sign

Let $G$ now have a central map from $\operatorname{Spin}_N$ onto
its derived group carrying the sign $z$ to a nonidentity element.
This includes Spin, the two half-spin quotients when stable, and
extensions by a central torus. The dual map gives a rational point
$\bar s$ of the adjoint dual group. In type B lift it to a rational
symplectic similitude and in type D to a rational **proper**
orthogonal similitude $\hat s$. This is possible by Lang's theorem
for scalars. Put $\mu=\mu(\hat s)$.

**Proposition 2.** Every row over $s$ acts on $z$ by
$\kappa_q(\mu)$, the quadratic character of the multiplier. In
particular $\mu$ must be nonsquare for the characters considered
here. No choice of rational lift changes this test.

**Proof.** The root coordinates of $\hat s$ are determined by pairs
$\{x_i,\mu/x_i\}$. Choose a square root $c$ of $\mu$ and take
logarithms of $y_i=x_i/c$. These are coordinates of the projected
dual point modulo the weight lattice
$P=\mathbb Z^n+\mathbb Z(1/2,\ldots,1/2)$ of the simply connected
source. Changing $c$ adds the half-vector. In a rational torus the
signed permutation $E$ on these coordinates satisfies
$y^{qE}=(c/c^q)y$, since $\hat s$ is rational. Here the multiplicative
notation means applying the indicated matrix to logarithms. Consequently
the restriction to the spin torus of the weight in (4) is integral
for square $\mu$ and in the other coset of $\mathbb Z^n$ in $P$
for nonsquare $\mu$. Precisely the integral weights factor through
the vector torus. A central element acts through the inducing torus
character on every cohomology group defining torus induction.
Every member of the rational series occurs with nonzero multiplicity
in some such virtual character. The sign assertion follows. Finally
changing $\hat s$ by a scalar multiplies $\mu$ by a square. $\square$

This proof restricts a **torus character** to detect its central
action. It makes no identification of an ordinary faithful character
with a character of the vector group.

## The individual rows without an exceptional eigenvalue

Let the hypotheses of Proposition 2 hold and $\kappa_q(\mu)=-1$.
The **exceptional spaces** will mean the eigenspaces of $\hat s$
at $c,-c$ with $c^2=\mu$. First assume they are absent. On the
dual side collect the distinct unordered pairs
$P=\{x,\mu/x\}$. Mark the Frobenius orbits of these pairs by
multiplicity $a_P$, orbit length $e_P$, return $\tau_P$ and a
partition $\lambda_P\vdash a_P$. The return is positive for
$x^{q^{e_P}}=x$ and negative for $x^{q^{e_P}}=\mu/x$.
In type D retain the orientation of the embedding as well. The rank
is $\sum e_P a_P$, summed once per orbit. The type D Witt sign is
$\prod\tau_P^{a_P}$, obtained by taking the hyperbolic pairs and
the transfers of hermitian lines on the negative returns.

**Theorem 3.** In this domain (2)–(5) require no nonprincipal
Fourier coefficients. In particular the following rules determine
exactly when they give one irreducible.

1. For standard GSpin in both dimensions and for the extension
   with two central directions in even dimension they always give
   one irreducible.
2. For Spin in type B they give one unless $P\mapsto -P$
   preserves the entire decorated multiset of pairs. In that
   exceptional case $d=2$.
3. For Spin in type D the same exception requires **also** that the
   rank $n$ be even. Thus in odd rank every such row is individual,
   for both Witt forms.
4. For a half-spin quotient in even rank perform the following
   further test in the exceptional case of (3). Use
   $Q_D=\{a\in\mathbb Z^n:\sum a_i\equiv0\bmod2\}$,
   $h=(1/2,\ldots,1/2)$ and
   $X_\eta=Q_D+\mathbb Z(h+\eta e_1)$ with $\eta=0,1$.
   Select $\eta$ from the actual character lattice. If $w$ is any
   allowed even signed permutation taking $y=(x_i/c)_i$ to $-y$,
   write $I$ for the indices inverted at the source. Then
   $$
                   d=2\quad\Longleftrightarrow\quad
           (-1)^{n/2}\prod_{i\in I}y_i=(-1)^\eta .                      \tag{6}
   $$
   Otherwise $d=1$. One must first have a rational dual label
   for this quotient. In the given torus this means
   $v(qE-1)\in X_\eta$ for a lift $v$ of the logarithms, and $v$ is retained
   modulo **$X_\eta$**. Passage to the larger weight lattice can
   identify distinct dual points.

For other central extensions the same criterion uses the full-lattice
test (7) below. All decisions use symbolic equalities of marked
eigenvalues, partition data and integral congruences.

**Proof.** Eigenspaces in each pair are totally isotropic and dual.
The connected centralizer on the derived part has a type A factor for
each pair, with precisely the stated return. In particular its Weyl
group $W_0$ is the product of the symmetric groups on the multiplicity
indices. The centralizer in the vector similitude group is connected
in the absence of exceptional spaces. Indeed on a pair one can
choose any invertible operator on the first space, with the other
operator determined by inverse transpose and the common multiplier.
The product determinant already has the proper sign. This proves
the GSpin statement, since the dual is the vector similitude group.
For a connected-center regular extension the dual derived group is
simply connected, so all semisimple centralizers are connected by
Steinberg [St, Theorem 8.1].

For a general isogeny take a torus with $s$ and use its entire
weight lattice $X$ and logarithm $v$. Then

$$
 W_1=\{w\in W:v w-v\in X\},\qquad
        A=(W_1/W_0)^{F^*},\qquad
 W_0=\langle s_\alpha:\langle v,\alpha^\vee\rangle\in\mathbb Z\rangle .
                                                                    \tag{7}
$$

Here the roots in the last formula are those of the source.
Every component meets the normalizer by conjugacy of maximal tori
in the connected centralizer, and the kernel of the resulting
component map is $W_0$. Use Lang's theorem on the identity component
to pass to fixed points. Frobenius on the quotient is conjugation
by the torus action, in the paired frame. In particular one must
take fixed cosets, which need not coincide with cosets of fixed words.

For Spin, $X=P_{\rm wt}=\mathbb Z^n+\mathbb Z h$, so in multiplicative
coordinates one can take $y$ to $y$ or to $-y$. The first stabilizer
equals $W_0$ by the description of the pairs. The second possibility
exists in type B precisely when negation preserves the multiplicities.
In type D consider first two distinct pairs interchanged by negation. A matching between
them and its inverse in the reverse direction together use an even
number of inversions. Changing the matching changes it by an element
of $W_0$, which has even inversion parity. The only fixed pair of
negation is $x^2=-\mu$. On that pair every coordinate must be inverted
after orienting all its entries alike. Its multiplicity is congruent
to $n$ modulo two, because all other pairs contribute an even total.
This proves the additional parity condition. Whenever present this
component of order two is automatically fixed by Frobenius. Its action
on unipotent labels transports the partitions by negation. Inner,
field and inverse-transpose automorphisms preserve type A partitions,
as is also seen from the torus coefficients (5). Thus the stabilizer
of the row is exactly as claimed.

For half-spin the difference $vw-v$ of a negating word is
$h+\rho$, $\rho\in\mathbb Z^n$, in the semisimple coordinates.
Its coordinate sum gives

$$
       \sum\rho_j=-2\sum_{i\in I}v_i-n/2.
$$

The product of the $y_i$ on $I$ is a sign, since taking products
in $yw=-y$ in multiplicative notation gives its square equal to
$(-1)^n=1$. Exponentiating the last displayed identity with
$\exp(\pi i\,\cdot)$ gives exactly (6). An ordinary stabilizing
word belongs to $W_0$ and adds a root-lattice vector to $v$.
Changing the logarithms or replacing all $y_i$ by $-y_i$ changes
the difference by a root-lattice vector, since $W$ acts trivially
on $P_{\rm wt}/Q_D$. This proves the independence of the test.
It does not identify the values for two different lifts of $s$.
$\square$

In step 4 only graph actions preserving the chosen quotient make
sense. The usual orthogonal graph involution exchanges the two
half-spin kernels. An isomorphism of based data carrying a stable
kernel to another displayed node must be applied to the paired
lattices, including the definition of the vector kernel sign, before
using these tests.

### The rank that remains when exceptional spaces are present

For nonsquare $\mu$, Frobenius exchanges the exceptional spaces.
In type B they have equal dimension $2r$ because each is symplectic.
In type D use the proper determinant condition. If the common dimension is $m$, the determinant divided by $\mu^n$
is $(-1)^m$. Thus the connected dual diagram outside the type A
factors consists of two copies of $C_r$ in type B, and two copies
of $D_r$ in type D, with one return over $q^2$. Keep the actual
return action. For $D_1$ the root system is empty. For $D_2$ use
the two $A_1$ factors, including any permutation, and for $D_3$
use $A_3$. Equation (7) continues to apply, including its action on
the two labels at a degenerate symbol. In particular (1) still
holds for every row when $r\le1$ in B or $r\le3$ in D, by (5)
with the corresponding type A return conventions. At larger $r$
one can still use (1) for a given orbit.

For an orbit failing (1) neither a change of the scalar lift nor a
second copy of the principal table supplies the missing projection.
The defect of the squared norm is exactly

$$
          d\left(1-\frac{1}{|\mathcal O|}
                 \sum_{[T^*]_C}m_V(T^*)^2/z_T\right).
$$

For $d>1$ the other missing directions, of dimension $d-1$, are
orthogonal to **every** torus character of $G$ by the common Jordan
scalar products. These are logically separate obstructions.

## The lattice interface and checks

### Coordinates for the central extensions

Here is an explicit interface for (2)–(7). We spell out the coordinates
since dropping one central direction can produce a false stabilizer.

Use a torus point $(R,b;u_1,\ldots,u_n)$ in the source and
$(A,B;x_1,\ldots,x_n)$ on the dual side. Pair the logarithms in the
displayed order. Omit $b,B$ in standard GSpin. The names in these
coordinates are **gspin** in even dimension and **gpin** in odd
dimension for standard GSpin. In even dimension **gpin** denotes
a regular extension with two central directions. In the two-direction
frame denote the basis elements by $e_0,f,e_1,\ldots,e_n$.
The initial root and coroot are

$$
 f-e_1-e_2,\qquad e_0^\vee-e_1^\vee-e_2^\vee .
$$

Delete the $f$ term for standard even GSpin, and use
$-e_1,e_0^\vee-2e_1^\vee$ in odd dimension. The remaining roots
and coroots are successive differences in the last $n$ positions.
These data give the following direct checks.

- The derived Spin torus is $b=1$, $R^2\prod_i u_i=1$, omitting
  the first equation if absent. Indeed its cocharacters are exactly
  the integral span of the displayed simple coroots, a saturated
  sublattice. Thus $z$ has $R=-1$ and all other coordinates one.
  In even dimension the two central lifts of $-I$ have $u_i=-1$
  and $R^2=(-1)^n$ on this torus.
- On the dual side $A$ is the multiplier. The initial reflection
  in even dimension sends $(x_1,x_2)$ to $(A/x_2,A/x_1)$ and
  $B$ to $Bx_1x_2/A$. The remaining simple reflections permute
  slots. In odd dimension the initial reflection sends $x_1$ to
  $A/x_1$. These formulas follow by subtracting the coroot pairing
  times the root in the row logarithm. The map forgetting $B$ is
  the dual projection to the proper vector similitude group.
- For the ordinary nonsplit even graph action the finite part of
  the source map is
  $$
   (R,b;u)\longmapsto(Ru_1/b,b^{-1};u_1^{-1},u_2/b,\ldots,u_n/b).
  $$
  The dual action on points is
  $$
   (A,B;x)\longmapsto
   \left(A,\left(AB\prod_{i>1}x_i\right)^{-1};
                  A/x_1,x_2,\ldots,x_n\right).
  $$
  These are the column and row actions of the same involution.
  It interchanges the first two simple roots and their coroots and
  preserves the indicated derived torus. For standard GSpin set
  $b=1$ on the source and omit $B$ on the dual side. Apply the
  field power as well. For a different Frobenius on the central
  directions use its own full matrix in (4).
- In the kernel of the dual projection to the adjoint dual of Spin
  one has $(A,B;x)=(a^2,d;a,\ldots,a)$. The rational kernel has
  $a\in\mathbb F_q^\times$ and $d^{q-1}=1$ in the split case,
  $d^{q+1}=a^{-n-1}$ in the graph case. Omit $d$ in standard GSpin.
  This follows by taking fixed points in the preceding display.
  The kernel for projection just to the dual of standard GSpin
  instead has $a=1$. These elements describe possible changes of
  lift. A nontrivial change can twist a character of the extension.

For the even root order $-e_1-e_2,e_1-e_2,\ldots$, the first two
fundamental weights are $-h,e_1-h$. Adjoining the first or second
to $Q_D$ gives $X_0$ or $X_1$ respectively. Use the dual lattice
$Y_\eta$ for the source point in (4), even if it does not come
from a rational point of Spin.

Thus the character record needs the paired torus and rational
dual point, the embedded centralizer with return data, the unipotent
label modulo components, and the results of (1) and (7). A label
with $d>1$ additionally needs a constituent mark for individual
evaluation. On the class side use a true rational semisimple point
and a rational unipotent class in its connected centralizer up to
the rational component action. For each distinct intersection point
keep **all** corrected transports with their component index,
relative Weyl word and embedded centralizer torus, even for identical
resulting matrices. This is the information of
<code>SemisimpleTorusPoint.transports</code>. For a central point
the formula specializes to the scalar (4) times the unipotent
value. In particular the tags $1,z,\omega,z\omega$ when rational
are evaluated as points. For a noncentral lift retain the actual
logarithm. A block of generalized Springer functions with nontrivial
kernel action on its **local systems** does not replace the ordinary
Green function of (3). This distinction will also occur in the
[calculation of ordered differences](spinor-kernel.md).

### Assembling the torus terms from one label

One can supply $s$ by the full logarithm $v$ in a single marked
rational torus with finite part $E_0$, together with the based
embedding of the connected centralizer in that frame. This is a
representative, so no assertion of uniqueness of the marking
is required. Equation (7) gives $W_0,W_1$ in the same frame.
Run once over ordinary $W_0$-conjugacy orbits in the coset $W_0E_0$.
For a representative $E$ use

$$
         z_T=|C_{W_0}(E)|,\qquad \ell_E=v(qE-1).
$$

The centralizer here is taken in the indicated matrix group.
In fact changing the torus in the connected centralizer conjugates
it by an element whose Lang image normalizes the initial torus.
Modulo that torus the Lang image is in $W_0$, every such element
occurs by Lang's theorem, and changing the conjugator gives precisely
twisted conjugacy. The rational Weyl group is the fixed group for
the resulting action by the same argument inside the torus.
The dual point is unchanged because all these conjugators centralize
$s$. In particular $v w-v$ is integral in $X$ for $w\in W_0$,
so each $\ell_E$ belongs to $X$. If a torus has to be moved to a
preferred ambient representative, transport **both** $v$ and the
embedded return factors under the same change of frame. For type
A the orbit loop reduces to one cycle partition per return and
(5). This describes a finite sum indexed independently of the
number of rational points in each torus.

### Exact checks on principal Green tables

Write $P_m=\prod_{i=1}^m(q^i-1)$ and $Q_{\alpha\mid\beta}$ for the
ordinary Green function with positive and negative cycles indicated.
Take the trivial unipotent label on each dual factor.

1. For a nonsquare $\mu$ take one negative pair $\{x,x^q\}$ of
   norm $\mu$ with $x^q\ne-x$ and $n-1$ copies of $\{1,\mu\}$.
   There are $q+1$ norm preimages and at most two excluded points.
   Negation moves the negative pair, so $d=1$. Over $q=3$ take a
   generator $\xi$ of $\mathbb F_9^\times$, $x=\xi$, $c=\xi^2$,
   $\mu=-1$. In a frame with first slot inverted the logarithm
   and weight are $v=(-1/8,-1/4,\ldots,-1/4)$ and
   $\ell=(1/2,-1/2,\ldots,-1/2)$. The unipotent values are
   $$
       \sigma\sum_{\beta\vdash n-1}Q_{\beta\mid 1}/z_\beta ,
       \qquad \sigma=-1\ \text{in B},\quad
                     \sigma=1\ \text{in nonsplit D}.
   $$
   Indeed the dual connected rank over the field is $n-1$ on the
   semisimple-group problem. The degrees have denominator
   $(q+1)P_{n-1}$ and numerator
   $\prod_{i=1}^{n-1}(q^{2i}-1)$ times $q^{2n}-1$ in B or
   $q^n+1$ in nonsplit D.
2. For split $D_5$ at $q=3$ take five copies of $\{1,-1\}$,
   $\mu=-1$, all first entries $1$. Negation preserves the pair
   but requires five inversions. The answer is
   $\sum_{\beta\vdash5}Q_{\beta\mid\varnothing}/z_\beta$ on
   unipotents, of degree
   $(q^5-1)\prod_{i=1}^4(q^{2i}-1)/P_5$.
3. For split $D_6$ take $q=5$, $\mu$ a generator, $c$ a primitive
   eighth root with $c^2=\mu$, and entries $(1,1,1,-1,-1,-1)$.
   Take $v=(-1,-1,-1,3,3,3)/8$. Then
   $\ell=4v\in X_0$. Swapping the triples
   takes $y$ to $-y$ with no inversions, so (6) fails for $X_0$.
   This gives $d=1$ in that half-spin group and $d=2$ in Spin.
   Invert the first slot and interchange the two nodes for the
   other half-spin example. Both half-spin answers on unipotents are
   $$
      \sum_{\beta,\gamma\vdash3}
          \frac{Q_{\beta\cup\gamma\mid\varnothing}}{z_\beta z_\gamma},
      \qquad
      \deg=\frac{(q^6-1)\prod_{i=1}^5(q^{2i}-1)}{P_3^2}.
   $$
   Each partition of three has an odd part, so no split torus
   class is ambiguous here.

In the following checks the polynomial variable was kept formal.
The field in the degree column is an example admitting the stated
dual point. The principal rows use the adjoint images of the
unipotents, independently of the field branch used to display
the additional local systems.

| Source                       | Rational columns | Distinct images under adjoint fusion | Degree at the indicated field | Regular unipotent |
| ---------------------------- | ---------------: | -----------------------------------: | ----------------------------: | ----------------: |
| $B_2$                        |                7 |                                    5 |                   $80$ at $3$ |              $-1$ |
| $B_3$                        |               12 |                                   10 |                 $7280$ at $3$ |              $-1$ |
| Nonsplit $D_4$               |               14 |                                    9 |                $22960$ at $3$ |               $1$ |
| Split $D_5$                  |               28 |                                   18 |                $91840$ at $3$ |               $1$ |
| Half-spin $D_6$, first node  |               47 |                                   37 |    $98413205391236736$ at $5$ |               $1$ |
| Half-spin $D_6$, second node |               47 |                                   37 |    $98413205391236736$ at $5$ |               $1$ |

To reproduce the table use the principal rows in the stored
<code>spin-b-values</code> cases 0, 1, <code>spin-values</code>
cases 5, 8 and <code>half-spin-values</code> cases 2, 3, counting
from zero. Sum the entries with the displayed rational weights,
converting even powers of $\sqrt q$ to powers of $q$. Clearing
denominators gives the degree identities coefficient by coefficient.
Equality on each adjoint fusion fibre and the regular values also
hold coefficient by coefficient. For example in $B_2$ the two
columns over $311$ in table order give $-q-1,q-1$ and both
over $221$ give $q^2-1$. In the half-spin example the column
$51111111$ gives $q^{10}+4q^9+6q^8+8q^7+11q^6+10q^5+9q^4+8q^3+4q^2+2q+1$.

A separate lattice check counts the signed permutations satisfying
(7) directly. In the first example $|W_1|=1,6$ in $B_2$ and
nonsplit $D_4$ respectively. In the second $|W_1|=120$.
In the last $|W_1|$ on $P_{\rm wt},X_0,X_1$ is $72,36,72$
before inverting the first slot and $72,72,36$ afterwards. This
test only counts geometric stabilizers, including for lattices
where the displayed point fails rationality. The two even extension
frames above agree with all 32 stored <code>gspin-levi</code>
records of even dimension without an extra inversion of the center.

As a check independent of the tables, in rank one at $q=3$ the
negative pair of example 1 gives the faithful degree-two character
of $\mathrm{SL}_2(3)$ with trivial determinant. Its values at
$1,z$, nonidentity unipotents, their negatives and elements of
order four are $2,-2,-1,1,0$, respectively. Indeed (4) gives a
character of order four on the nonsplit torus, so the Weyl inversion
makes the row real. Its determinant is then real and trivial, since
the group is generated by elements of order three. Eigenvalues at
order four are opposite square roots of $-1$. At order three the
eigenvalues are the two nontrivial cube roots since the unipotents
generate and each inverse pair meets both rational upper-root
parameters. These values agree with (2)–(4), including the change
of sign at a different central lift.

### Independent ordinary character checks at $q=3$

The first example can be compared with ordinary character tables,
without interpolating any of its coefficients. Use the three
double covers in [CT], whose first two data sets credit the _Atlas of Finite
Groups_ and whose nonsplit eight-dimensional data credit M. Neunhöffer. The covers here are $\mathrm{Spin}_5(3)\simeq\mathrm{Sp}_4(3)$,
$\mathrm{Spin}_7(3)$ and $\mathrm{Spin}_8^-(3)$. Use GAP's table
order, starting at one.

| Table                 | Degree | Positions of the unipotent columns                  | Values in that order                                      |
| --------------------- | -----: | --------------------------------------------------- | --------------------------------------------------------- |
| <code>2.U4(2)</code>  |     80 | 1, 5, 7, 9, 11, 27, 29                              | 80, 8, 8, 2, −4, −1, −1                                   |
| <code>2.O7(3)</code>  |   7280 | 1, 6, 8, 10, 12, 14, 16, 18, 52, 54, 56, 58         | 7280, 314, 80, 8, −37, −37, −10, 8, 2, −4, −1, −1         |
| <code>2.O8-(3)</code> |  22960 | 1, 6, 8, 10, 12, 14, 16, 18, 60, 62, 64, 66, 68, 70 | 22960, 1090, 280, 280, 37, 37, 10, 64, 10, 10, 1, 1, 1, 1 |

For reproducibility, select the columns whose iterated cube map
reaches the identity. They are precisely the $3$-elements and all
are the first lifts under the tabulated central quotient fusion.
Thus the projective values on the factor table give the actual
values on these columns in the library's <code>ConstructProj</code>
convention. Compare the multiset of **pairs** (class size, value),
using the rational unipotent class sizes on the Green side and
the group order divided by the centralizer order on the ordinary
side. In the first and third cases there is a unique faithful row
of the indicated degree. In the middle case four projective rows
have this degree and only the second has the predicted multiset.
For example the value $314$ occurs at centralizer order $1259712$.
The check matches all 33 columns with multiplicity. It makes no
choice of label among columns with identical comparison data.

In the five-dimensional case we can check **all** columns, including
the mixed ones. The inducing torus has order eight and type one
negative and one positive cycle. The Spin cocharacter lattice
consists of integral pairs of even sum. A generator in logarithms
is $a=(-1/4,1/2)$, since $(3E-1)a=(1,1)$ in column notation
with $E=\operatorname{diag}(-1,1)$, and $4a$ represents $z$.
The weight above takes a primitive eighth root on $a$.
The two independent sign changes commute with $E$, so have
rational normalizer representatives by Lang in the torus. They
send $a$ to $3a,5a$ respectively modulo the lattice.
On every noncentral power of $a$ the orbit sum of the inducing
character is zero, either the sum of the four primitive eighth
roots or that of the two primitive fourth roots. For points
interchanged by a rational normalizer, the transported Green terms
in (3) agree by composing the transport with that normalizer.
Consequently every class with noncentral semisimple part has
value zero. The seven unipotent values, their negatives on their
seven central translates and twenty zeros agree with the entire
degree-80 row.

## Sources

- [DL] P. Deligne and G. Lusztig, [Representations of reductive groups over finite fields](https://doi.org/10.2307/1971021), Ann. of Math. 103 (1976), 103–161.
- [Lu] G. Lusztig, [On the representations of reductive groups with disconnected centre](https://www.numdam.org/item/AST_1988__168__157_0/), Astérisque 168 (1988), 157–166.
- [AM] P. Arote and M. Mishra, [Pinned Jordan decomposition and Harish–Chandra induction for finite reductive groups](https://arxiv.org/abs/2605.03036), §3. We use the review of the classical results there.
- [Gr] J. A. Green, [The characters of the finite general linear groups](https://doi.org/10.1090/S0002-9947-1955-0072878-2), Trans. Amer. Math. Soc. 80 (1955), 402–447.
- [TV] N. Thiem and C. R. Vinroot, [On the characteristic map of finite unitary groups](https://arxiv.org/abs/math/0511220), §4.
- [St] R. Steinberg, _Endomorphisms of linear algebraic groups_, Mem. Amer. Math. Soc. 80 (1968), Theorems 8.1 and 9.1.
- [CT] T. Breuer, [The GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/), version 1.3.9, tables <code>2.U4(2)</code>, <code>2.O7(3)</code> and <code>2.O8-(3)</code>.
