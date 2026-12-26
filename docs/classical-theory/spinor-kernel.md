# Ordered restriction to the spinor kernel and its covering groups

## Where two values can differ

Let $V$ be a nondegenerate quadratic space of dimension $N\ge3$
over $\mathbb F_q$ with $q$ odd. Both even-dimensional Witt forms
are allowed. Write
$$
 H=\mathrm{SO}(V),\qquad \eta=\kappa_q\circ\mathrm{sn},\qquad
 \Omega=\ker\eta,\qquad S=\mathrm{Spin}(V)^F,\qquad
 1\longrightarrow\langle z\rangle\longrightarrow S
 \xrightarrow{\pi}\Omega\longrightarrow1.
$$
Here $\kappa_q$ is the quadratic character. The spinor norm of a
reflection in a nonsingular vector $v$ is the square class of $Q(v)$.
The exact sequence follows from the spin cover and the identification
of the rational connecting map with the spinor norm. Indeed a product
of unit vectors above a product of reflections acquires under
Frobenius the sign of the product of their norms. The image
of $\eta$ has order two since a nondegenerate plane represents both
square classes. No assertion about the abstract derived group of a
small group is needed.

A character of $H$ invariant under tensor product with $\eta$
restricts, if irreducible, to two distinct irreducibles of $\Omega$.
Their sum can already be evaluated in $H$. For the **difference**,
two kinds of sign must be kept apart. The action of $H$ on $S$ is
by conjugation by any geometric spin lift, independent of the lift
and defined over the ground field. A conjugator centralizing
$g\in\Omega$ may carry $x\in S$ above $g$ to $zx$. A faithful
character changes sign in that operation. Consequently the support
test for a faithful difference changes as well.

The test for $\Omega$ below is [DF, Proposition 7.1.3] in primitive
form coordinates. We include a proof to fix the conversion of signs
and to obtain the version with a prescribed covering character.
Here and throughout, **support test** means that some function with
the required symmetries can be nonzero. A particular irreducible
difference can still vanish there.

### The class record

Write $g=su\in\Omega$ in rational Jordan form. Use the following
data in the vector representation.

* A free primary is a Frobenius orbit of unordered eigenvalue pairs
  $\{\alpha,\alpha^{-1}\}$ of $s$ with $\alpha\ne\pm1$. Keep the
  lengths of the Jordan chains of $u$ on **one** member of one pair.
  The multiplicities on its partners are the same. A return after
  $d$ steps is linear or unitary according as it fixes or exchanges
  the two members.
* On $V_\sigma=\ker(s-\sigma)$, $\sigma=+1,-1$, put
  $L=(u-1)(u+1)^{-1}$, skew for
  $B(v,w)=Q(v+w)-Q(v)-Q(w)$. At an odd length $j$ use the
  nondegenerate primitive quadratic space
  $$
   M_{\sigma j}=\ker L^j/
       (\ker L^{j-1}+L\ker L^{j+1}),\qquad
   Q_{\sigma j}(\bar v)=B(v,L^{j-1}v)/2 .
  $$
  Its dimension is the number of chains of length $j$. For dimension
  one put $a_{\sigma j}=\kappa_q(Q_{\sigma j}(\bar v))$ for any
  nonzero class. These definitions fix all factors of two. For
  example replacing $L$ by $2L$ leaves every such sign unchanged.

**Theorem 1 (two support tests).** Fix $\omega=1$ or $-1$. There
exists a complex function $D$ on $S$ with
$$
 D(zx)=\omega D(x),\qquad D({}^h x)=\eta(h)D(x)\quad(h\in H)
 \tag{1}
$$
nonzero at a specified lift of $g$ if and only if

1. every free primary has only even chain lengths,
2. every odd length on each $V_\sigma$ has multiplicity at most one,
3. all entries of the following single list coincide
   $$
        (a_{+j})_j,\qquad (\omega a_{-j})_j .
        \tag{2}
   $$

An empty list or a singleton passes. For $\omega=1$ this is exactly
the splitting of the $H$-class of $g$ into two $\Omega$-classes.
For $\omega=-1$, when both lists are nonempty, the two original
line signs must be **opposite**. In particular a splitting test in
the vector group alone would discard some possible faithful differences.

For each eligible $H$-class choose a base point $g_0$ and a lift
$x_0$. The signed mark of $x=z^i{}^h x_0$ is
$\omega^i\eta(h)$. It is well defined, and the dimension of the
space (1) on this inverse image is one. In the first case the lift
can be omitted. In the second case central translation must be
recorded even if the vector class has only one $\Omega$-orbit.

**Proof.** For $h\in C_H(g)$ let $h$ carry $x$ to $z^{r(h)}x$.
We claim
$$
              (-1)^{r(h)}=\det(h|V_{-}).
              \tag{3}
$$
To see this, first lift the semisimple part over the algebraic
closure. The commutator sign on its vector centralizer is an algebraic
map to a group of order two, hence trivial on the identity component.
The centralizer is a product of general linear factors and the
orthogonal factors on $V_+,V_-$ with determinant product one, by the
eigenvalue decomposition. The only possible other component has
determinant minus on both. Represent it by one reflection on each.
A lift of $s$ is, up to sign, the Clifford volume of the even-dimensional
negative space times an even product from the free factors. Conjugating
the volume multiplies it by the determinant on that space. The chosen
representative commutes with the even product. Finally the lift of
$u$ of odd order is unique, so contributes no sign. This proves (3).

Consistency of (1) is now precisely
$$
             \eta(h)=\omega^{r(h)}\qquad(h\in C_H(g)).
             \tag{4}
$$
If it holds, the mark in the statement defines a function with
value one at $x_0$ and zero off the indicated inverse image.
If it fails the value is forced to be zero. We compute (4) on
the primary factors.

On a free primary the vector centralizer of $s$ is a general linear
or unitary group over the return field $\mathbb F_{q^d}$. Its
spinor character is the quadratic character of the determinant in
$\mathbb F_{q^d}^\times$ or in the norm-one group, respectively
[FKS, Lemma 5.2.4 and Remark 5.2.5]. For clarity, the hyperbolic
action of $\operatorname{diag}(a,a^{-1})$ is a product of two
reflections of product norm $a$ modulo squares. The norm-one plane
has spin covering map squaring on the norm-one torus. In higher
dimension the special linear and special unitary groups lift
through the spin covering by simple connectedness, leaving the
indicated determinant character, detected on one coordinate.
For field transfer each reflection over the return field gives
minus identity on a transferred line. Its discriminant is a fixed
factor times the norm of the line value. In an even product the
fixed factors cancel, and the field norm preserves quadratic
characters.

On the unipotent centralizer in that factor the determinant is
$\prod_j\det(A_j)^j$, where $A_j$ is the action on length-$j$
multiplicities. This follows from the chain filtration. Each
general linear or unitary multiplicity group occurs independently.
In the unitary case use the skew Cayley operator and its primitive
sesquilinear form, hermitian up to a scalar. A skew-hermitian
primitive form becomes hermitian by a trace-zero scalar. Thus an odd
length supplies a nonsquare determinant, while all even lengths
give trivial character. Every such factor has vector determinant
one and no sign in (3).

Here are details of the chain decomposition used in this argument
and on the two fixed spaces. The radical of the form induced from
$B(v,L^{j-1}w)$ on $\ker L^j$ consists of the stated denominator,
since $(\ker L^j)^\perp=\operatorname{im} L^j$ and
$L^{j-1}v=L^j t$ implies $t\in\ker L^{j+1}$ and
$v-Lt\in\ker L^{j-1}$. The same argument works for a sesquilinear
form. For a maximal length $j$, lift a basis of the primitive
space and take all its chains. Their Gram matrix is block
antitriangular with invertible antidiagonal, so one splits off
their orthogonal complement and continues. In these chains one
may kill all pairings below top power on the generators. In
descending order $k=j-2,\ldots,0$, write the pairing at power $k$
as $P(v,Cw)$ for the top pairing $P$. The adjoint of $C$ for
$P$ is $(-1)^{j-1-k}C$ by skewness. Replace each generator $v$
by $v-L^{j-1-k}Cv/2$, with $Cv$ interpreted in the generator
space. The two cross terms each subtract half the pairing at
$k$, and the higher already treated powers are unchanged.
This gives the tensor model and independent isometries of the
multiplicity forms. The kernel of the multiplicity actions is
unipotent. Indeed on chains modulo $L$ the action is triangular
by length with those diagonal blocks, and the higher quotients
of the image filtration are its quotients. The kernel therefore
contributes neither determinant nor spinor sign.

On $V_\sigma$ even lengths have symplectic multiplicity spaces,
which give neither sign by connectedness and simple connectedness.
For odd $j$ the multiplicity group is orthogonal. A reflection
in a primitive vector of value $a$ lifts to minus identity on its
$j$-chain. Its determinant is minus one. The matrix of $B/2$ there
has antidiagonal $((-1)^i a)_{0\le i<j}$ and zeros beyond it.
The reversal sign cancels the product of the alternating signs,
so its determinant has square class $a^j$, that of $a$. This is
the spinor norm of the lifted reflection. Equivalently the sign
is the determinant square class of the odd chain, accounting for
the factors $(-1)^{(j-1)/2}$ when using middle-line parameters
as in [DF].

A multiplicity of at least two now supplies a product of two
reflections on the same space of opposite norm signs, violating
(4). A nondegenerate binary subspace suffices, by the hyperbolic
or field-norm description. Otherwise any even number of the
available line reflections can be used, since the total determinant
must be one. Their contributions to the quotient of the two
sides of (4) are exactly the entries in (2). All even products
are one precisely when those entries coincide. This proves the
criterion. For $\omega=1$ it says $C_H(g)\subset\Omega$, the
index-two class splitting condition. $\square$

## Applying the tests to irreducibles

Let $(L_0,M)$ be one of the pairs
$$
    (H,\Omega),\qquad
    (\mathrm{GSpin}(V)^F,S).
$$
In the second pair use standard GSpin in either dimension, with
similitude norm $\nu$, equal to squaring on the scalar torus.
Use $\epsilon=\eta$ on $H$ and $\epsilon=\kappa_q\circ\nu$
on GSpin. Set $K=\ker\epsilon$. In the second pair
$L_0/M=\mathbb F_q^\times$ by Lang's theorem, $K$ is the product
of $M$ with the rational scalars, and $L_0$ acts on $M$ through
$H$. Indeed projection onto $H$ is surjective by Lang for scalars,
and a geometric spin lift of $h$ becomes rational after scaling by
$a$ with $a^{q-1}=\eta(h)$. Its norm $a^2$ has quadratic character
$\eta(h)$.

**Theorem 2 (ordered traces).** For an irreducible $\chi$ of
$L_0$ there is a split restriction to $M$ exactly when
$\epsilon\chi=\chi$. In this case fix a unitary representation
$\rho$ with character $\chi$, and either intertwiner
$$
       A\rho(l)=\epsilon(l)\rho(l)A,\qquad A^2=1.
$$
Put $D_\chi(x)=\operatorname{tr}(A\rho(x))$ for $x\in M$.
The ordered constituents are
$$
       \chi_\pm(x)=\tfrac12(\chi(x)\pm D_\chi(x)).
       \tag{5}
$$
Apply Theorem 1 with $\omega=1$ in the first pair, pulling functions
back from $\Omega$, and $\omega=\chi(z)/\chi(1)$ in the second.
If any test fails, both values are $\chi(x)/2$. If both lists in
(2) are nonempty and $\omega=-1$, even the sum vanishes. In that
case the two values are opposite.

For each fixed $\omega$, the rows $D_\chi$ for the distinct unordered
pairs in $S$ give **all** of space (1). Count a pair only once,
regardless of twists upstairs. With one lift $x_g$ per qualifying
$H$-class in $\Omega$ the square matrix
$$
        \left(\frac{D_\chi(x_g)}{\sqrt{|C_H(g)|}}\right)_{\chi,g}
        \quad\text{is unitary}.
        \tag{6}
$$
For $\omega=1$ the pairs can equivalently be taken from $H$.

**Proof.** Frobenius reciprocity gives
$\langle\chi|_M,\chi|_M\rangle$ equal to the number of self-twists
from $L_0/M$. Such twists are trivial on rational scalars by
Schur's lemma, so the only possible nonidentity one is $\epsilon$.
In that case the norm squared is two, forcing two distinct summands
of multiplicity one. The intertwiner is unique up to scalar.
Its square is scalar and can be set equal to one, leaving two signs.
It is then unitary since $A^*A$ is a positive scalar and
$|\det A|=1$. Its two eigenspaces are interchanged by $L_0-K$
and preserved by $M$, so are exactly the two summands. Taking the
traces of the corresponding projections proves (5). Conjugating
inside the trace proves (1).

If both lists are nonempty, one line reflection on each space
gives a conjugator in $H$ with $r=1$ in (3). Thus the invariant
sum on a faithful pair is its own negative. For a repeated odd
length the same argument uses any nonsingular primitive line
on each side.

The irreducible characters of $S$ with central sign $\omega$
are an orthonormal basis of class functions with that sign.
Conjugation by $H$ factors on this basis through $H/\Omega$.
Its negative eigenspace has a basis of differences on two-element
orbits. Every orbit occurs in restriction by induction and Clifford
theory. Each difference has norm squared two. The inverse image
of $g^H$ has size $2|H|/|C_H(g)|$ and $|S|=|H|$. The signed marks
show that the product of one difference with the conjugate of
another of the same central sign is constant there. This gives
(6), including squareness by Theorem 1. $\square$

### Obtaining the upstairs row from the dual label

For the faithful Spin rows without exceptional dual eigenvalues of
[Theorem 3 of the torus calculation](faithful-uniform.md), the
standard GSpin row needed here is explicit. Lift the marked rational
dual point to the vector similitude group on the dual side, retaining
the partition data. The kernel is a scalar torus, so rational lifts
exist. The lift has connected centralizer, with exactly the same
connected Weyl data as downstairs. Thus its value is (2) of the
torus calculation with its own full lattice. Restricting gives the
displayed downstairs sum there, term by term.

Indeed for groups with the same derived group the maximal tori in
question map onto the same adjoint torus. The larger rational group
is the product of the smaller one with the larger rational torus,
by Lang on the smaller algebraic torus. In Deligne–Lusztig induction
the flag varieties agree and the local character restricts along
this torus inclusion. Equivalently the covering variety defined by
$l^{-1}F(l)\in\mathbf U$ for the larger group is the union of
translates of the smaller one by the larger rational torus,
indexed by the quotient of the rational tori. To see this, project
to the quotient torus of the groups and lift its rational point
in the larger torus. The translates meet only for the same quotient
point and their stabilizer on the right is the smaller rational
torus. Taking the character isotypic part therefore gives restriction
of the torus character. The extra central split rank contributes
the same sign to both rank factors, proving the assertion for
the whole sum. Consequently $d=2$ in that theorem is exactly the
case of (5), and no additional Jordan sign is needed to obtain
the sum.

### A mixed class distinguishing the tests

In dimension five take $V_+$ a line of square value, and $V_-$
the orthogonal sum of a chain of length three and one of length one,
both of nonsquare primitive value. These chains exist over every
odd field by the antidiagonal construction above and
$u=(1+L)(1-L)^{-1}$. Set $s$ equal to the indicated two signs.
The determinant square class on $V_-$ is square, so $su\in\Omega$.
The lists disagree for $\omega=1$ and agree for $\omega=-1$.
Here $C_H(su)$ contains a nonsquare conjugator interchanging the
two lifts. Every ordinary split restriction from $H$ has equal
values at this column, whereas at least one faithful pair has
nonzero opposite values by (6). This argument proves existence
without assigning the column to a particular faithful row.

## Sources

* [DF] G. De Franceschi, M. W. Liebeck and E. A. O'Brien, [Conjugacy in finite classical groups](https://arxiv.org/abs/2401.07557), especially Proposition 7.1.3.
* [FKS] J. Fintzen, T. Kaletha and L. Spice, [A twisted Yu construction, Harish-Chandra characters and endoscopy](https://arxiv.org/abs/2106.09120), Lemma 5.2.4 and Remark 5.2.5.
