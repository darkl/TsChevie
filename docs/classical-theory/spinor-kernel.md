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

At $q=3$ there is an independent check of the sign on this
mixed class. The centralizer in $H$ has order $4q^2=36$.
Indeed the determinant on the positive line is prescribed by
the action on the negative space. On the length-three chain
alone the commuting isometries are polynomials in $L$ with
constant coefficient $\pm1$, arbitrary linear coefficient and
quadratic coefficient determined by the norm equation. Thus
there are $2q$ choices. The generator of the orthogonal line
of length one can be sent to either sign of itself plus any
multiple of the bottom vector of the long chain. All $2q$ choices
occur because such a nonsingular line splits off orthogonally, its
complement still has length three and its primitive sign is fixed
by the determinant, so the chain model gives the needed isometry.
The two counts multiply.

Here $\eta=(-1)^r$ on the centralizer, and both signs occur.
Thus $x$ and $zx$ are distinct $S$-classes, each with centralizer
order $2\cdot36/2=36$. In the ordinary table <code>2.U4(2)</code>
[CT] only positions 22 through 25 have that centralizer order.
Their images in the quotient are 13, 14, 15, 15. Hence the two
lifts are columns 24 and 25 in some order. The nonzero faithful
values there belong to three pairs of degrees $4,20,60$, with
opposite values $\pm(\zeta_3-\zeta_3^2)$ at a fixed lift.
Indeed the two columns differ by central translation and are
interchanged by a nonsquare conjugator, so those opposite rows
are interchanged in each degree. The squared differences add to
$3\cdot 12=36$ as required by (6). This check determines no
absolute order of the two lifts.

## Half-spin classes, including those without a rational spin lift

Suppose $N=2n$, $n$ even, and Frobenius is split in the orthogonal
frame. Fix a central volume lift $v$ of $-I$ in the spin group,
so $v^2=1$ and $F(v)=v$. Use bold letters for algebraic groups.
Set
$$
 M=(\mathbf{Spin}/\langle v\rangle)^F,\qquad
 L_0=(\mathbf{GSpin}/\langle v\rangle)^F .
$$
The central element $z$ survives. The norm $\nu$ descends and
$L_0/M=\mathbb F_q^\times$ by Lang. Its scalar torus still has
norm squaring, so the statement and proof of (5) apply verbatim
with $\epsilon=\kappa_q\circ\nu$. The group upstairs has connected
center, since the center of standard GSpin is generated by the
scalars and $v$. For a row without exceptional dual eigenvalues,
the lift to its dual through a central torus therefore again gives
the upstairs row by the torus calculation. The restriction argument
following (6) applies. This construction takes rational points
**after** the central quotient in both groups.

The [lifted orbit formula](exceptional-slots.md#half-spin-on-the-other-coset)
evaluates both cosets for the stated labels. Here is a more
general test for the support of a difference with $z$ acting
by minus at $x\in M$.
It needs a geometric lift $X\in\mathbf{Spin}$ and the actual
kernel $v$. Write
$$
         F(X)=v^e X,\qquad g=\pi(X),\qquad F(g)=(-I)^e g.
$$
The bit $e=1$ is precisely the obstruction to a lift in $S$.
Write $\pi$ also for the geometric vector map. Consider
$$
 \mathcal P_g=
 \{k\in\mathbf{SO}: F(k)=(-I)^a k,\quad
      kgk^{-1}=(-I)^t g,\quad a,t\in\mathbb F_2\}.
$$
For each $k$ lift it geometrically to $Y\in\mathbf{Spin}$ and set
$$
       F(Y)Y^{-1}=v^a z^b,\qquad
       YXY^{-1}X^{-1}=v^t z^r .
       \tag{7}
$$

**Proposition 3.** A function on $M$ transforming by $\epsilon$
under $L_0$ and by minus under $z$ can be nonzero at $x$ exactly
when $b=r$ on $\mathcal P_g$. Accordingly (5) already gives the
two equal values when this fails. For the test it suffices to check
the following data.

* On $a=t=0$ and $e=0$, use Theorem 1 with $\omega=-1$.
* On $a=t=0$ and $e=1$, take the free pairs as in Theorem 1 using
  the permutation $\alpha\mapsto-\alpha^q$. All free lengths must
  be even. On the $+1$ space alone work over $\mathbb F_{q^2}$.
  Each multiplicity space at an odd length
  must have dimension at most one, and **each** surviving line
  must have square primitive value over $\mathbb F_{q^2}$.
* On the image of $(a,t)$ take representatives of any basis of
  that image and compare the two bits in (7). There are at most
  two such comparisons. For $e=1$ one basis element can be taken
  to be $g$ itself with $(a,t)=(1,0)$, for which both bits are
  zero.

The last step requires marked transporters or equivalent
Clifford lift information. It is a criterion on supplied data,
without a claim to classify all such transporters by partitions.

**Proof.** An adjoint rational point is represented by exactly
the vector lifts with $F(k)=\pm k$. Lift it further to $Y$. Scaling
$Y$ by $c$ with $c^{q-1}=(-1)^b$ gives a rational element modulo
$v$, whose norm $c^2$ has sign $(-1)^b$. All representatives in
$L_0$ differ by rational scalars. The adjoint point stabilizes $x$
up to $z$ exactly when its vector representative belongs to
$\mathcal P_g$, and then sends $x$ to $z^r x$. This proves necessity
and sufficiency by the signed-mark construction of Theorem 1.
Both maps in (7) are multiplicative, since their values are central.
The bits are unchanged by either choice of geometric lift or by
changing the sign of $k$ or $g$, because $v$ is central and fixed.
The map $(a,t)$ is also multiplicative in additive notation.
This proves the assertion about representatives.

On the kernel $a=t=0$ one has $(-1)^b=\eta(k)$ and (3) still
holds geometrically for $r$. For $e=0$ this gives (4). For $e=1$
Frobenius exchanges the two fixed spaces, as well as permuting
the free pairs by the indicated rule. The free-pair proof is
unchanged, since the return on an isotropic summand is still linear
or unitary and $F(u)=u$. The two fixed spaces together are the
transfer of one orthogonal space from $\mathbb F_{q^2}$. The
centralizer acts there by $A$ and its Frobenius conjugate, so total
determinant is automatically one. Its sign in (3) is $\det A$.
For an odd chain reflection of value $a_0$ on the first space,
minus identity on its transferred chain has spinor character
$\kappa_q(\Delta)^j\kappa_{q^2}(a_0)$, with $\Delta$ the determinant
of the quadratic-extension trace pairing in a field basis.
This follows by diagonalizing the chain over the extension and
taking the determinant of each transferred line. For a basis
$1,\sqrt d$ with $d$ nonsquare, $\Delta=4d$, so for odd $j$
this character is **minus** $\kappa_{q^2}(a_0)$.

Consequently equality with $\det A=-1$ requires
$\kappa_{q^2}(a_0)=+1$. The multiplicity and sufficiency arguments
are the same as before, except that a single reflection is now
allowed. $\square$

### Checking the transfer sign on an entire family

Let $n\ge4$ be even. Take a space $W$ over $\mathbb F_q$ with
chains $n-1,1$ of primitive value one in the preceding
antidiagonal model, and unipotent $u_W$. Its determinant square
class is one. Extend to $E=\mathbb F_{q^2}$, then take the trace
form down to $\mathbb F_q$. The result is split in dimension $2n$,
since the trace determinant occurs $n$ times and $n$ is even.
Over the closure the two summands are copies of $W$ interchanged
by Frobenius. Take $g=(u_W,-u_W)$ in this decomposition.
Its determinant is one and $F(g)=-g$. For a spin lift $X$ put
$v=F(X)X^{-1}$. This is a central volume lift, so the image of
$X$ is rational without a rational spin lift in the quotient
specified by $v$.

The two primitive values are square over $E$. Besides $g$, use the
rational swap $k$ of the two copies, induced by field conjugation.
It has determinant one and $(a,t)=(0,1)$. Its negative space is
$\sqrt d\, W$ with form $2d Q_W$, so its spinor sign is one.
Choose the semisimple lift as an orthogonal volume on the second
copy with normalization in $\mathbb F_q$, possible because the
determinant of $W$ is square. The swap carries this volume to its
Frobenius image and preserves the unique unipotent lift. Thus (7)
has $r=b=0$ on $k$. The test passes. Changing the orthogonal frame
by a rational improper isometry gives the other kernel. For
comparison one can instead start over $E$ with both primitive
values nonsquare. The transfer still has split form and defines
a rational point of the corresponding quotient by the same
cocycle construction. A single transferred odd-chain reflection
then fails the test, forcing equal values.

## Unipotent columns and the generalized Springer data

There is a useful change in the role of the covering sign here.
An ordinary character of $\Omega$ inflates to $S$ with trivial
central character on $z$. Nevertheless the **difference** of two
such inflated characters uses the unipotent local systems on which
$z$ acts by minus. This is a statement about the stabilizer of a
unipotent point under conjugation.

**Proposition 4.** On the unipotent set of $S$ the space of class
functions transforming by $\eta$ under $H$ has a basis of rational
local-system traces with component character $z\mapsto-1$. This
applies to the restrictions of both kinds of differences in
Theorem 2. In the half-spin setting of Proposition 3 retain exactly
the traces with $v\mapsto1$ as well.

Let $b(N)$ count partitions of $N$ with even parts of even
multiplicity and odd parts of multiplicity at most one. The
dimension of this space is

| Group carrying the unipotent classes | Dimension |
| --- | ---: |
| Spin, odd $N$ | $b(N)$ |
| Spin, even $N=2n$, $\kappa_q(\det Q)=1$ | $2b(N)$ |
| Spin, even $N=2n$, $\kappa_q(\det Q)=-1$ | $0$ |
| Either split half-spin quotient | $b(N)$ |

Here $\det Q$ is the determinant of $B/2$. In the even case its
sign is the Witt sign times $\kappa_q(-1)^n$. Thus whenever this
sign is negative, (5) gives both individual values on **all**
unipotent classes, including for restrictions from $H$. On central
translates of these classes multiply by the appropriate central
character when the two constituents have the same scalar there.

**Proof.** Fix a rational unipotent origin $u$ in a stable geometric
class of Spin and put $A=C_{\mathbf{Spin}}(u)/C_{\mathbf{Spin}}(u)^\circ$.
The rational classes have labels $aF$ up to $A$-conjugacy, where
$a$ is the component of $l^{-1}F(l)$ for the point $l u l^{-1}$.
This follows from Lang in the group and in the connected centralizer.
Conjugating the point by a lift $Y$ of $h\in H$ multiplies the label
by $Y^{-1}F(Y)$, which is $z$ exactly for a nonsquare spinor norm.
This translates the **component label**. Multiplying a unipotent
group element itself by $z$ does not even stay in the unipotent set.

The functions $aF\mapsto\operatorname{tr}(\xi(a)T_\xi)$, one for each
$F$-stable irreducible $\xi$ of $A$ and an extension operator
$T_\xi$ implementing $F$, are a basis of the twisted class
functions. Indeed the matrix algebra decomposition of the group
algebra reduces twisted conjugation invariants to intertwiner
spaces, one-dimensional on each stable block and zero otherwise.
Translation by $z$ acts by the scalar $\xi(z)/\xi(1)$. These traces
are the rational traces of the equivariant local systems, with
the same choice of extension. A central isogeny with kernel
$\langle v\rangle$ identifies the unipotent loci, since the
unipotent lift is unique. It divides the component group by the
image of $v$, because the inverse image of the unipotent
centralizer is the centralizer of the unique lift. Equivalently
in the half-spin action the adjoint cocycle $v^a z^b$ acts on
the label by that factor, with required character $(-1)^b$.
This proves the basis assertion.

We give the count and the trace normalization explicitly. The
support condition agrees with [Lu, §14.1]. Write $k$ for the
number of distinct odd sizes. A repeated odd size excludes the
class by Theorem 1. Conversely assume each is single. The vector
component group is the group $E$ of even subsets of those $k$
sizes, by the chain calculation in Theorem 1. The identity
component has unipotent radical and symplectic reductive factors.
It lifts isomorphically to the identity component of the spin
centralizer, since the unipotent radical lifts uniquely and the
symplectic factors are simply connected. Thus $A$ is an extension
of $E$ by $\langle z\rangle$. Multiplying orthogonal chain volumes
gives lifts of its subsets with commutator $z^{|I\cap J|}$,
by moving the odd volumes past each other. For odd $k$ the radical
of this alternating form is zero. For positive even $k$ it consists
of the empty and full subsets. A lift $w$ of the full subset can
be taken to be the image of the ambient central volume, since
minus identity on the even chains is in the connected factors.
It satisfies
$$
          w^2=z^n,\qquad F(w)=z^j w,\qquad
                           (-1)^j=\kappa_q(\det Q).
$$
Indeed normalize a product of a rational orthogonal basis by a
square root of its product of norms. Orthogonal reversal gives
the square and Frobenius on the square root gives the sign.

In each character of the center with $z\mapsto-1$ there is
exactly one irreducible representation of $A$. To prove this,
a noncentral element is conjugate to its translate by $z$ and
therefore has trace zero. Orthogonality forces the degree to be
$D=\sqrt{|A|/|Z(A)|}$ and the central idempotent for this
central character has algebra dimension $D^2$. Thus there is
one such representation for odd $k$ and two for positive even
$k$. Frobenius acts trivially on $E$, so exchanges the latter
two exactly when $j=1$. If it fixes the center, its sign on the
lifts of $E$ is trivial on the radical and is given by pairing
with a member of $E$. Consequently $F$ acts by conjugation by
some $a_0\in A$. With extension operator $\xi(a_0)$, the trace
at $aF$ is zero off $a a_0\in Z(A)$ and otherwise equals
$$
                     D\,\omega_\xi(a a_0),
                     \tag{8}
$$
where $\omega_\xi$ is the scalar central character. An extension
with a prescribed finite order or a prescribed geometric
normalization can differ by a scalar, to be retained in (8).
For even $k>0$ the two possibilities at $w$ are $\pm i^n$.
This also proves that in a split half-spin quotient exactly one
of the two traces survives at each such partition.

For $k=0$ the chains all have even length. The tensor model is
split, and the geometric orthogonal class has two special
orthogonal orientations since its centralizer has determinant
one. Both are rational in the split form, interchanged by the graph
action otherwise. Here $A=\langle z\rangle$ on each orientation.
In a split half-spin quotient one orientation retains that group
and the other loses it, because an improper conjugator interchanges
the two central volume lifts, whose images in $A$ differ by $z$.
For $k>0$ there is just one geometric special orthogonal class per
partition because an odd chain supplies a determinant-minus
centralizer. It is stable in either form. These observations give
the table. $\square$

### How to use the existing local matrices

The intersection cohomology trace of a stable local system has
its own local trace on the open orbit, up to the prescribed nonzero
normalization, and only smaller supports on the boundary. The
central action is preserved by middle extension, since morphisms of
these extensions are determined on the open stratum. Thus the
triangular transition to intersection cohomology traces is invertible
within this sign space. The subsequent relative Weyl character
transform on each full stable generalized Springer block is
invertible by the same twisted orthogonality argument
[CSV, Shoji]. This explains exactly which generalized Green rows
can be used as a basis. Their Frobenius scalars and any changes of
Weyl action have to be transported too.

For example the coefficient of a unitary-normalized local trace
in a class function $f$ on the above support is
$$
      |A|^{-1}\sum_{a\in A} f(aF)
                 \overline{\operatorname{tr}(\xi(a)T_\xi)} .
$$
Here $T_\xi$ is unitary and the normalization follows from matrix
coefficient orthogonality. In (8) only central translates of
$a_0^{-1}$ are needed. This is an invertible conversion of local
data. It does not assign an ordinary row to these coefficients.

As a count check, for $N=5,\ldots,16$ the numbers $b(N)$ are
$2,1,2,5,5,3,5,10,10,7,11,20$. They are the coefficients of
$$
      \prod_{j\ {\rm odd}}(1+t^j)
               \prod_{j\ {\rm even}}(1-t^{2j})^{-1}.
$$
Counting the rows with covering sign minus separately among the
local systems and among the generalized Green functions gives
the predicted dimensions in all eight stored <code>spin-b-values</code>
cases, thirteen <code>spin-values</code> cases and eight split
<code>half-spin-values</code> cases. In dimension ten the split
Spin count changes from zero to six between $q=3$ and $q=9$,
and the nonsplit count changes from six to zero. These checks
verify dimensions. The preferred extension scalars need separate
calibration.

## Ordering the two traces and isolating the missing calculation

The normalized intertwiner in (5) is not part of an ordinary
character table. One can eliminate the operator itself and fix
a coherent sign using one column. The following identity is a
finite-group consequence of Schur orthogonality. It applies to
all three pairs above.

**Proposition 5.** For a self-twist row of degree $m=\chi(1)$ set
$$
 P_\chi(x,y)=\frac{m}{|L_0|}
       \sum_{l\in L_0}\epsilon(l)\chi(xly^{-1}l^{-1})
       \qquad (x,y\in M).
       \tag{9}
$$
Then
$$
     P_\chi(x,y)=D_\chi(x)\overline{D_\chi(y)}.
     \tag{10}
$$
Consequently select one marked class $a$ with $P_\chi(a,a)>0$
and one square root $c$ of $P_\chi(a,a^{-1})$. The order
$D_\chi(a)=c$ gives
$$
 \boxed{\displaystyle
      \chi_\pm(x)=\frac12\left(\chi(x)
                    \pm\frac{P_\chi(x,a)}{\overline c}\right).}
       \tag{11}
$$
One may for instance take the root of positive real part, or the
one of positive imaginary part if both are imaginary. This is a
choice of order. A different named order needs one calibration
at the chosen column. There is no independent sign choice at
other columns.

**Proof.** The operator
$$
      |L_0|^{-1}\sum_l\epsilon(l)\rho(l)\rho(y^{-1})\rho(l)^{-1}
$$
transforms by $\epsilon$ under conjugation and hence is scalar
times $A$. Multiplying by $A$ and taking traces identifies the
scalar as $D_\chi(y^{-1})/m$. Now $A$ is self-adjoint and
$D_\chi(y^{-1})=\overline{D_\chi(y)}$. Multiply instead by
$\rho(x)$ and take traces to get (10). The two constituents are
distinct, so a nonzero column exists, and
$P_\chi(a,a^{-1})=D_\chi(a)^2$. This proves (11). Twisting the
upstairs row by any character of $L_0/M$ changes neither (9)
nor the restricted sum. $\square$

For computation the only class multiplication data needed for
(11) are the **signed** counts
$$
 c_{x,a}(C)=\frac{1}{|L_0|}
      \sum_{\substack{l\in L_0\\ xla^{-1}l^{-1}\in C}}\epsilon(l)
$$
for $M$-classes $C$, or their contraction with the known restricted
row. The same expression works after fusing classes under $L_0$
because the restricted sum is invariant. The sum in (9) can use
any transversal modulo rational scalars with the corresponding
change of denominator. For the standard spin cover it reduces
to a sum over $H$, acting by lifts as in (1). An unsigned
class multiplication count loses the difference of the two
orientations.

Equation (9) is exact, but directly summing over a finite group
of order depending on $q$ does not give a rank-general symbolic
evaluator. It specifies a remaining problem precisely. It suffices
to compute one nonzero column of this rank-one matrix, with its
inverse entry, per unordered pair, on the support of Theorem 1
or Proposition 3. Equivalently one can determine the twisted
trace by local coefficients with one global normalization.
Individual sign choices for a collection of square roots of
diagonal norms would lose the relative phases.

### A complete calibration in rank one

Identify $H=\mathrm{PGL}_2(q)$, $S=\mathrm{SL}_2(q)$ and
$\Omega=\mathrm{PSL}_2(q)$. Write $\delta=\kappa_q(-1)$,
choose the square root $G^2=\delta q$ as in (11), and put
$u_b=\left(\begin{smallmatrix}1&b\\0&1\end{smallmatrix}\right)$
for $b\ne0$. The only qualifying $H$-class in $\Omega$ is
the nonidentity unipotent class, for either sign. Indeed a free
pair would have length one, and a negative plane has repeated
size one. On the full positive space the only admissible partition
is $(3)$. Its centralizer in $H$ has order $q$ by direct
matrix calculation. Thus (6) is a one by one matrix for each
sign. The sign of the conjugator carrying $u_1$ to $u_b$ is
$\kappa_q(b)$, since the connecting map from $\mathrm{PGL}_2$
is determinant modulo squares. In particular inversion has sign
$\delta$. Equations (6) and (10) give
$$
        D(u_b)=\kappa_q(b)G .
$$
There is one pair on each side. On $\Omega$ and on faithful $S$,
respectively, the values are
$$
   \frac{\delta\pm\kappa_q(b)G}{2},\qquad
   \frac{-\delta\pm\kappa_q(b)G}{2}.
   \tag{12}
$$
On $-u_b$ in $S$ negate the faithful answer.

For the first sum take the rational torus of order $q-\delta$
in $H$ and a character of order four. Its inverse is distinct
and obtained by tensoring with the quadratic character, which
is the restriction of $\eta$ by the linear and norm-one formulas.
The signed torus induction has norm one and positive degree
$q+\delta$, hence is irreducible and self-twisted by Weyl
inversion. Its value at $u_b$ is $\delta$. For the second sum use
the torus of order $q+\delta$ in $S$ with its quadratic character.
The central action is minus since $(q+\delta)/2$ is odd. This
is the negation-stable rank-one case of the torus calculation.
In the dual vector similitude group take a pair $\{x,-x\}$
of multiplier $\mu=-x^2$ nonsquare. It is split for
$\delta=-1$ and nonsplit for $\delta=1$. The Weyl stabilizer
has order two, and the signed induction gives the pair sum,
of degree $q-\delta$ and regular value $-\delta$. In both uses
the ordinary Green function is one on a regular unipotent.
In rank one this also follows from the unique fixed line on the
flag projective line in the split case and the identity
$R_{\rm nonsplit}(1)=2\cdot1-R_{\rm split}(1)$ for the two flag
strata. This proves (12) including $q=3$, where the first two
values at $u_1$ are the two nontrivial cube roots of unity.

### Boundary of the result

For a supplied ordinary row on $H$, the spinor self-twist test
and Theorem 1 determine whether a difference is needed at the
requested class. For the classical covering rows computed by
the [marked torus formula](faithful-uniform.md), the upstairs
row is available on the stated domain and (5) applies to the
two-member restrictions. Proposition 4 isolates the local basis
for unipotent differences, and (9)–(11) fix a common order.
For irreducible products with a compatible linear factor, the
[signed parabolic recursion](signed-induction.md) evaluates (9)
on every class, including mixed elements. In even dimension with
nonsquare determinant the central lift of minus identity excludes
self-twists altogether.

The [cuspidal input formulas](elliptic-induction.md) give (9)
on all classes for semisimple and regular labels, and for
arbitrary partitions when the decorated spectrum is paired
and negation and duality act freely together. They include
elliptic examples with both covering signs and repeated unitary
staircases.

For the two exceptional slot types the
[additional inductions](exceptional-slots.md) give differences
for minimal 2-cores and for defect-one symplectic labels
on a quadratic return. In the latter case the
[ordinary source formula](ordinary-sources.md) computes all
pair sums, including the nonuniform part at every defect.
For the cuspidal symbol in the pure series the
[signed formula](signed-cuspidal.md) gives the individual
characters on and off their single mixed difference support.
The [relative signs](relative-signs.md) then give every
higher-defect difference for this quadratic return, also with
additional exchanged slots. The [staircase calculation](staircase-cores.md)
covers every larger core on a self-opposite slot with no
symplectic or orthogonal exceptional factors. The
[orthogonal calculation](graph-values.md) computes the
spinor pairs for two rational orthogonal factors of the
same dimension with a square multiplier, including both
relative forks. The [two-slot calculation](mixtures.md)
gives all signed differences for the indicated spectrum,
including nonsquare orthogonal return. In that case the
ordinary component paired positively with the spinor action
and the nonuniform part of the total require separate care.

Two distinct coefficient problems remain. The first is the
symbolic evaluation of the signed trace on eligible columns
outside these domains and the recursion. The second is obtaining the part
orthogonal to torus induction for nonuniform connected dual
labels outside the treated series.
Neither can be inferred from agreement of principal Green tables.

## Sources

* [DF] G. De Franceschi, M. W. Liebeck and E. A. O'Brien, [Conjugacy in finite classical groups](https://arxiv.org/abs/2401.07557), especially Proposition 7.1.3.
* [FKS] J. Fintzen, T. Kaletha and L. Spice, [A twisted Yu construction, Harish-Chandra characters and endoscopy](https://arxiv.org/abs/2106.09120), Lemma 5.2.4 and Remark 5.2.5.
* [Lu] G. Lusztig, [Character sheaves on disconnected groups, II](https://arxiv.org/abs/math/0307268), §14.
* [CSV] G. Lusztig, [Character sheaves, V](https://doi.org/10.1016/0001-8708(86)90071-X), Adv. Math. 61 (1986), 103–155.
* [Shoji] T. Shoji, [Generalized Green functions and unipotent classes for finite reductive groups, I](https://arxiv.org/abs/math/0507057), §1.
* [CT] T. Breuer, [The GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/), version 1.3.9, tables <code>2.U4(2)</code>, <code>2.O7(3)</code> and <code>2.O8-(3)</code>.
