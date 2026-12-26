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
All results are for odd $q=p^f$, including $p=3$. They use finite
groups of rational points of connected algebraic groups. Type D has
split or orthogonal graph Frobenius. No triality automorphism is used.

The Jordan correspondence, its torus scalar products and regular
embedding multiplicity theorem are published inputs. The point of
the calculation is to turn them into a value formula with an effective
domain, including a distinction between two integral half-spin
lattices. We do not claim that this formula computes every faithful
character.

## A sum that sometimes is a single character

Let $\mathbf G$ be connected reductive, $G=\mathbf G^F$ and
$s\in\mathbf G^{*F^*}$ semisimple. Put
\[
 \mathbf C=C_{\mathbf G^*}(s)^\circ,\qquad
 C=\mathbf C^{F^*},\qquad
 A=C_{\mathbf G^*}(s)^{F^*}/C.
\]
Use the rational class of $s$, including its rational structure on
$\mathbf C$. For a unipotent $\lambda\in\operatorname{Irr} C$ set
$\mathcal O=A\lambda$, $\Gamma=A_\lambda$, $d=|\Gamma|$,
$V=\sum_{\nu\in\mathcal O}\nu$. The action is by conjugation.
For each **$C$-class** of rational maximal tori $T^*$ in $\mathbf C$
put
\[
 z_T=|N_C(T^*)/T^*|,\qquad
 m_\lambda(T^*)=\langle\lambda,R_{T^*}^{C}(1)\rangle,\qquad
 m_V=\sum_{\nu\in\mathcal O}m_\nu.
\]
Groups in the normalizer quotient here are finite. Let $(T,\theta_T)$
be the dual pair of $(T^*,s)$ for $G$. Write
$\epsilon_J=(-1)^{\operatorname{rk}_{\mathbb F_q}\mathbf J}$
and take Deligne–Lusztig induction without the degree sign.

**Theorem 1.** The following test uses only Weyl group data and the
unipotent principal Fourier coefficients of $C$:
\[
 \sum_{[T^*]_C} m_V(T^*)^2/z_T=|\mathcal O|.                         \tag{1}
\]
If it succeeds, the function
\[
 U_{s,\lambda}=\epsilon_G\epsilon_C
 \sum_{[T^*]_C}\frac{m_\lambda(T^*)}{z_T}\,R_T^G(\theta_T)            \tag{2}
\]
is the sum with multiplicity one of exactly the $d$ irreducibles
over $(s,\mathcal O)$. For $d=1$ this is an individual ordinary row
at **every** rational class. In general each constituent has degree
\[
 \frac{|G|_{p'}}{|C|_{p'}}\frac{\lambda(1)}d .
\]
If (1) fails, (2) is only the uniform projection of this sum.

**Proof.** Use Lusztig's disconnected-center Jordan decomposition
[Lu, §§5, 8, 10], in the form [AM, Theorems 3.14, 3.16 and Remark
3.17]. A regular embedding lifts $s$ through a central torus on the
dual side. Twists fixing that rational series correspond to $A$.
Restriction is multiplicity-free. The fibre over $\mathcal O$ is
one diagonal orbit of size $d$. Each character $\rho$ there has
\[
 \langle R_T^G(\theta_T),\rho\rangle
       =\epsilon_G\epsilon_C\,m_V(T^*).
\]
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
\[
 \sum_{[T^*]_C} m_\lambda(T^*)m_{V'}(T^*)/z_T
 =\frac{\langle\operatorname{pr}V,V'\rangle}{|\mathcal O|},
\]
where $\operatorname{pr}$ is orthogonal projection onto that span.
The equality uses $A$-invariance of the sum and the denominator.
For uniform $V$ this is precisely the indicator of $\mathcal O'$ equal
to $\mathcal O$. The pairings with other rational series vanish.

For the last assertion, two terms give the same rational dual pair
up to conjugacy exactly when the $C$-classes are in one $A$-orbit.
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
\[
 R_T^G(\theta_T)(tu)=
 \sum_{x\in T\cap t^G}\theta_T(x)
       \sum_{b\in B}Q^J_{{}^{\dot b h_x}T}(u),
 \qquad h_x x h_x^{-1}=t,\quad h_x\in G.                           \tag{3}
\]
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
\[
                  \theta_T(x)=\exp(2\pi i\,\ell y).                 \tag{4}
\]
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
\[
 z_T=\prod_i z_{\beta_i},\qquad
 m_\lambda(T^*)=\prod_i b_{\tau_i}(\lambda_i)
                        \chi^{\lambda_i}(\beta_i),\qquad
 b_+(\lambda)=1,\quad
 b_-(\lambda)=(-1)^{\lfloor a/2\rfloor+\sum_j\binom{\lambda_j}{2}}. \tag{5}
\]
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
\[
  (-1)^{\lfloor a/2\rfloor+a}
  |\mathrm U_a(Q)|_{p'}\,D_\lambda(-Q)/
                      \prod_{j=1}^a((-Q)^j-1).
\]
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

## Sources

* [DL] P. Deligne and G. Lusztig, [Representations of reductive groups over finite fields](https://doi.org/10.2307/1971021), Ann. of Math. 103 (1976), 103–161.
* [Lu] G. Lusztig, [On the representations of reductive groups with disconnected centre](https://www.numdam.org/item/AST_1988__168__157_0/), Astérisque 168 (1988), 157–166.
* [AM] P. Arote and M. Mishra, [Pinned Jordan decomposition and Harish–Chandra induction for finite reductive groups](https://arxiv.org/abs/2605.03036), §3. We use the review of the classical results there.
* [Gr] J. A. Green, [The characters of the finite general linear groups](https://doi.org/10.1090/S0002-9947-1955-0072878-2), Trans. Amer. Math. Soc. 80 (1955), 402–447.
* [TV] N. Thiem and C. R. Vinroot, [On the characteristic map of finite unitary groups](https://arxiv.org/abs/math/0511220), §4.
