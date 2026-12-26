# Triality markings from squares and torus powers

Use the paired lattices and signs of [§15](../../manuscript/triality.tex).
This note distinguishes a rational class invariant from a choice of
primitive roots. It applies to either orientation of triality. First
remove any rational central factor as in Proposition 15.5.

## The two exceptional columns

The seven unipotent torus functions agree on the two columns on
which the eighth almost character $A$ is supported. There is an
intrinsic way of ordering these columns, even without matching a
printed root parameter to a specific matrix.

**Square test.** Suppose the input is known to be on one of these
two supports.

* For odd $q$, take $g=su$ with $s$ an involution and $u$ regular
  in both returns of its centralizer.
* For even $q$, take $g$ regular unipotent.

In the derived triality group write $w=g^2$. Then

$$
 |C(w)|=2q^8(q^2+\delta q+1),\qquad A(g)=\delta q^2,\qquad
 \delta\in\{1,-1\}.
$$

The positive sign selects $c_{2,3}$ at odd $q$ and the split
regular class at even $q$. The other choices are $c_{2,4}$ and
the twisted regular class. These are full finite centralizer
orders. Use the derived group order in the test, removing the
central torus contribution in a product.

There is also a matrix test. Use the eight-dimensional orthogonal
representation after the cubic field extension, lifting to the
simply connected group first if necessary. On its quadratic space
$V$ over $\mathbb F_{q^3}$ put $N=w-1$ and take the quotient

$$
                 P=\ker N/(\ker N\cap\operatorname{im}N).
$$

It is a nonsingular quadratic plane. The positive sign means that
$P$ is split over $\mathbb F_{q^3}$. The geometric Jordan partition alone does not give the
rational form required by the test.

**Proof.** We use [Spaltenstein, §§0.5, 0.8, 1 and Table 2](https://www.e-periodica.ch/cntmng?pid=com-001%3A1982%3A57%3A%3A42).
After extending the field to the cubic field the two classes of
type $A_2$ have a stable orthogonal decomposition into spaces of
dimensions two and six. They are distinguished by the split or
nonsplit form on the plane, with centralizer orders as above.
Spaltenstein uses the same criterion for the regular pair in
characteristic two. The sign of the ordinary linear combination
$A$ is as in Proposition 15.2.

For odd $q$ the regular-by-regular elements $u$ of the involution
centralizer fall in those two $A_2$ classes. One can verify their
order directly in [Himstedt, Tables A.7, A.11 and A.12](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf).
Use the Borel representatives $c_{4,3},c_{4,4}$ with
$h_4 x_\beta(1)x_{2\alpha+\beta}(-z)$ for $z=1$ and a nonsquare,
respectively. Their fusions are $c_{2,3},c_{2,4}$. Omitting $h_4$
gives Borel classes $c_{1,9},c_{1,13}$ fusing to $c_{1,3},c_{1,4}$
with the stated orders. This uses the commuting representatives
in A.11, avoiding the inconsistent torus entry of A.7 for the
mixed elements. Squaring kills $s$ and multiplies the two root
parameters by two. It preserves their coupled sign because
$\kappa_3(2)\kappa_1(2)=1$. Thus $w=u^2$ is conjugate to $u$
in the rational involution centralizer. This works also at $p=3$.

For even $q$, a regular unipotent has blocks $6,2$ on its stable
six-space and plane. Squaring yields blocks $3,3$ and $1,1$
on those same spaces. This is the $A_2$ support and the plane
is unchanged. Thus the criterion in §0.5 attaches the same sign
to the two decompositions.

In either case $N$ has blocks $3,3,1,1$. For the polar pairing
$N^*=w^{-1}-1$, so the radical on $\ker N$ is
$\ker N\cap\operatorname{im}N=\operatorname{im}N^2$.
In characteristic two this radical is totally singular as well.
Indeed $Q(N^2x)=B(Nx,N^2x)=0$ by isometry and $N^3=0$.
Consequently $P$ inherits the form. The fixed plane maps
isometrically onto it, since the fixed lines of the two larger
blocks account for the radical. This proves the matrix test.
The three eight-dimensional models give the same split test
because triality Frobenius cycles them by field conjugacy.
The finite central isogeny is an isomorphism by Proposition 15.1.

**Checks.** The following are one-based positions in the ordinary
CTblLib 1.3.9 tables. Each pair has centralizer $2q^4$ before
squaring. The square map alone and the two target centralizers
give the order, without testing any chosen irreducible.

| Table | Source columns | Squares | Target centralizers |
| --- | --- | --- | --- |
| 3D4(2) | 15, 16 | 6, 7 | 3584, 1536 |
| 3D4(3) | 11, 12 | 5, 6 | 170586, 91854 |
| 3D4(4) | 19, 20 | 6, 7 | 2752512, 1703936 |

## The ambiguity on a torus

A field element, its index in a cyclic group and the linear
character taking a specified complex value on it are different
data. For example, [Himstedt, §3.1.3 and Table 3.1](https://www.math.rwth-aachen.de/homes/Frank.Himstedt/Thesis.pdf)
uses an identification of prime-to-$p$ fractions modulo one
with field roots of unity. This fixes parameters **relative to
that identification**. For $h_{15}$ use the orders $q^3+1,q+1$
of Table A.5 as in the [coroot conversion](../triality-character-values.md#external-marking-for-150).
A field or table supplied without the identification has an
additional symmetry.

**Power and duality test.** Fix the based lattices, rational
charts and pairings of §15. Let $L$ be the prime-to-$p$ part of
the exponent of the finite group under consideration, including
any central torus. A coherent replacement of primitive roots
has parameter $a\in U_L=(\mathbb Z/L)^\times$. It sends points
on all tori to their $a$th powers and dual exponents to their
$a^{-1}$ multiples. It preserves the table and all power maps,
including maps between different primary types. For a specified
list of marks let $K$ be the intersection of their stabilizers in
$U_L$. Once one compatible identification has been found, the
remaining coherent identifications form its translate by $K$.
On an additional tuple of labels $x$ the distinct possibilities
are indexed by

$$
                     K/(K\cap\operatorname{Stab}(x)).
$$

Test equality of **classes** in the rational normalizer orbit,
and equality of individual coordinates literally when those are
the supplied marks. For mixed classes keep the action on the
local unipotent mark. For example, a prescribed numerical value
of a pairing that is already invariant under simultaneous
replacement imposes no extra condition.

**Proof.** The field roots of order dividing $L$ form one
cyclic group, with automorphisms exactly $U_L$. Choose a lift
$r$ of $a$ congruent to one modulo the $p$-part of the group
exponent. On $su$ the group power $r$ is $s^r u$. The centralizer
of $s$ is unchanged. On characters take the cyclotomic Galois
action with exponent $r^{-1}$ modulo the full exponent. For
every character and element one has
$\chi^{[r^{-1}]}(g^r)=\chi(g)$ by taking eigenvalues. Galois
conjugation preserves irreducibility, and powering commutes
with every other power map and with homomorphisms. On tori
the two actions are the stated inverse scalings, also directly
by the integral pairing. Thus even the full set of power maps
cannot break this symmetry. The stabilizer description follows
by the orbit formula. This describes exactly the freedom in the
common roots-of-unity identification. Independent basis changes
in an unspecified product torus, or arbitrary automorphisms of a
printed table, are not assumed to be coherent replacements.

### Two sharp examples

* For the elliptic torus of order $M=q^4-q^2+1$, §15.3 gives
  the normalizer action $H=\langle q^3\rangle=\{\pm1,\pm q^3\}$
  in cyclic coordinates. For any order $d>1$ dividing $M$ its
  reduction has order four since $M$ is odd and $q^6=-1\bmod d$.
  With no extra marks the possible origins on the classes of
  order $d$ form exactly $U_d/H_d$, of size $\varphi(d)/4$.
  Surjectivity of reduction of units follows prime by prime.
  In particular at $q=2$ the square map on columns $21,22,23$
  is the three-cycle in that order. Its centralizer on these
  columns is cyclic of order three, all realized by the unit
  changes. The [marked word and dual phase](../triality-character-values.md#the-phi12-mark-at-q2)
  select the origin. A primitive point mark alone fixes the
  remaining powers up to $H$ and also the dual *orbits* once
  the pairing is fixed.
* At $q=3$, take the [order-28 point](../triality-character-values.md#power-maps-at-q3)
  with coordinates $(16,3)$ modulo $(28,4)$. The two normalizer
  generators are $(A,B)\mapsto(A,A-B)$ and
  $(A,B)\mapsto(-A+7B,B)$. Iterating their product through six
  powers and adjoining the reflected images gives the twelve
  points. Among scalar multiples by units the stabilizer of that
  orbit is $\{1,13,15,27\}$. The other two cosets are obtained
  by multiplication by $3,9$. In the finite table cubing takes
  $55\to57\to56\to55$. Consequently there are exactly three
  choices on this triple compatible with the power action in
  the absence of further marks. All three persist on the full
  unmarked table by the preceding proof. One can choose the
  same rotation by $17\bmod28$ in place of $3$, and use the
  identity on every prime-power factor away from seven. The
  cube on the triple has dual inverse $19\bmod28$ when using
  $3$ itself in the cyclic coordinates. The lift of $3\bmod28$ used
  above is congruent to one on the three-part of the group exponent.
  It preserves unipotents even though the literal cube would
  kill the unipotent part of the indicated mixed columns.

In particular a named generator in a rational matrix model,
its class and a compatible torus pairing suffice where they
fix the relevant orbits. Without such marks the stabilizer
test gives a set of possibilities. A choice among them cannot
be inferred from a table fit.
