# Ordinary characters on the outer component of even O

Use `evenOrthogonalOuterCharacterExpression` on the nonidentity component
of the full isometry group $G=\mathrm O^\eta_{2n}(q)$, $n\ge2$, in either
Witt form. Supply the vector datum of $H=\mathrm{SO}^\eta_{2n}(q)$,
an [ordinary SO label](orthogonal-character-values.md#character-and-class-parameters),
the outer Jordan data and the extension choice. The degree is the
ordinary G degree. The terms give the trace on the indicated class.

```ts
import { evenOrthogonalOuterCharacterExpression, rootdatum } from 'tschevie';

const value = evenOrthogonalOuterCharacterExpression(
  rootdatum('so-', 4),
  {
    characteristic: 2,
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  },
  { kind: 'even-field', cycles: [], fixed: 'reflection' },
  1,
);
console.log(String(value.degree), String(value.terms[0].coefficient));
console.log(String(value.specialize({ fieldSize: 4, eigenvalues: {}, character: [1] }).value));
```

```text
q^2 + 1 q - 1
3
```

## Domain and ordering

- At odd q all the [SO character families](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
  are available on all supplied determinant-negative classes.
- At even q all characters are available on a single cyclic block of
  length $2n$. On classes whose 1-primary is a symmetry or a single cyclic
  block, arbitrary dual GL and unitary factors can accompany a trivial
  or Steinberg fixed dual label. The nonfixed element primaries can
  have any Jordan partitions.
- At even q on **every** supplied outer class the trivial and Steinberg
  extensions, the line series with trivial residual, and induction from
  a noninvariant row are available. Other cases outside the preceding
  rules raise `RangeError`. These are evaluations of supplied labels.
  All field and orbit conditions still apply when `terms` is empty.

Write $A,B$ for the fixed dual symbols at $+1,-1$. An absent symbol is
the empty degenerate symbol. At even q only A occurs. The graph action
on a D symbol exchanges the two degenerate indices and fixes each
nondegenerate label. In odd characteristic use the
[two-symbol argument](orthogonal-character-values.md#the-two-symbol-calculation)
for the joint action. A full O row restricts reducibly exactly when
both symbols are degenerate. In the case of two empty symbols the two
orientations of the type-A Levi are distinct because its centralizer
in the full dual group has determinant one. With a fixed dual space,
a determinant-reversing isometry there represents the outer action,
with the fork action just described. Free primary factors have
determinant one. For the single fixed dual symbol in characteristic
two, the assertion follows also by equivariance of the connected
torus expansion. Its two degenerate rows have different fork
coefficients. The torus multiplicities distinguish the unipotent
labels by the [single-symbol argument](orthogonal-character-values.md#passing-from-large-fields-to-every-odd-q).
Induction of the free factors commutes with this action.

Since $G/H$ has order two, an interchanged pair induces one irreducible
of twice the degree, zero off H. Choose `'induced'`. For an invariant
row choose `1` or `-1`. An intertwiner for an outer involution has
scalar square by Schur's lemma. Scaling it to square one gives these
two extensions, differing by the nontrivial quotient character.
Below we specify the positive choice. If the only available trace
of an invariant row is forced to vanish, both signs give zero and
no ordering away from that column is asserted.

## Adding free dual primaries

The following argument lets us calculate on a fixed-space core first.
Remove the free reciprocal dual primaries to a rational Levi. They
give full general linear and unitary factors with their indicated
determinant twists. Retain the two fixed dual spaces **together**.
When their combined rank is positive, an outer reflection or symmetry
in the core normalizes the defining geometric flag of isotropic halves
and acts trivially on the type-A factors. It can be chosen rational
on the core even when the halves are permuted by Frobenius. The
disconnected Levi therefore has the same type-A factors and a full
orthogonal core. The core Witt sign is the ambient sign times
$\prod_i \epsilon_i^{m_i}$ for primary signs $\epsilon_i$ and
multiplicities $m_i$.

Here and below DM denotes [Digne–Michel, _Complements on disconnected
reductive groups_](https://arxiv.org/pdf/1502.06751). Use the component
induction of DM, Definition 2.4. It gives a genuine extension up to a
global sign. Indeed, on the connected Deligne–Lusztig variety the
simultaneous outer actions on the left and right preserve the variety.
Tensor its compact cohomology over the connected rational Levi with
the chosen module. The simultaneous action and the source intertwiner
extend the connected module, with outer trace the averaging formula
in Definition 2.4. Only one degree contributes. The connected dual
centralizer is contained in the dual Levi, so the concentration theorem
of [Bonnafé–Rouquier, §11](https://arxiv.org/pdf/math/0201146#page=47)
applies in characteristic-zero coefficients, as recalled in
[Bonnafé–Dat–Rouquier, §7.A](https://arxiv.org/pdf/1511.04714#page=48).
Here the **full** dual centralizer is contained too, so the signed
connected induction is irreducible by the
[SO series reduction](orthogonal-character-values.md#reduction-and-proof).
Changing the overall sign on the outer component just interchanges
the two extensions. This also proves that rank signs used below
can be specified on the outer component itself.

Expand each free factor in its ordinary type-A torus basis and use
transitivity. The outer action commutes with that expansion since it
acts only on the core. Match the resulting signed cycles to the
element primaries as in [SO localization](orthogonal-character-values.md#relative-tori-and-local-rows).
A length $d$ primary receiving length $dj$ uses relative length j,
and sign $\epsilon^j$. Its distinct Frobenius and reciprocal positions
give the determinant arguments with the usual norm maps. The local
Green coefficient is the GL or unitary row over $q^d$ on the supplied
partition. Repetitions use capacity, without permutation labels on
identical eigenvalues.

For clarity, this allocation is DM, Proposition 2.5(ii). A matched
semisimple point determines the remaining form by orthogonal subtraction.
Rational embeddings with this point are transitive under the centralizer
by Witt extension, with determinant or Dickson correction available on
the fixed core. The weight in 2.5(ii) divides by the two rational
group orders and multiplies by the connected stabilizer order. When
the semisimple centralizer is connected this cancels the double-orbit
size. In odd characteristic it has two components in H, and so does
its intersection with the inducing connected Levi since both odd
residual spaces are present. Simultaneous reflections give rational
representatives in the intersection. The two extra indices cancel.
This gives **one** summand per marked point before the Fourier weights.

## Odd characteristic

For a determinant-negative element the two fixed primaries have odd
dimensions $2r+1,2s+1$. The class `kind: 'odd-field'` supplies
`plusOne` and `minusOne` of ranks r and s with native odd SO unipotent
labels. Rank zero denotes a line. Write $\kappa$ for the quadratic
character and $\delta=\kappa(-1)$. In the symmetric bilinear form
convention of [Waldspurger, §1.6](https://www.numdam.org/item/10.24033/msmf.409.pdf)
(W), take

$$
 \alpha=\kappa((-1)^r\det B_+),\qquad
 \beta=\kappa((-1)^s\det B_-).
$$

Supply `minusDiscriminant` equal to $\beta$. If $\nu$ is the product
of the nonfixed **element** signs to their multiplicities, orthogonal
sum gives $\delta\alpha=\eta\nu\beta$. Both choices are possible.
In odd dimension the two full isometry components have the same
conjugation action since $-I$ is central and outer. Scale the split
odd forms to these discriminants, keeping their connected labels.
This specifies the class, including the rational unipotent marks.

### The ordered formula

Choose the [marked SO symbols](orthogonal-character-values.md#choosing-an-individual-even-so-constituent)
and transpose B for the minus constituent. Mark by positive defect or,
at defect zero, by the largest single on top. The extension `1` on
the core uses that order in W, Theorem 5.1. The other extension
simultaneously transposes both symbols. Apply any requested spinor
twist **after** this choice, using $\kappa(B(v,v))$ on a reflection.
Thus the negative space contributes $\delta^s\beta$ to the twist
and the nonfixed blocks give their usual quadratic powers. For free
factors include the connected induction sign $\epsilon_H\epsilon_L$,
where $\epsilon_X=(-1)^{\operatorname{rank}_{\mathbb F_q}X}$.

Use the [ordered Fourier weights](orthogonal-character-values.md#from-an-ordered-symbol-to-a-weighted-average)
$F(A,C)F(B,D)$ and put $h=\mathrm{def}(C)/2$, $k=\mathrm{def}(D)/2$,
$d=h+k$, $e=h-k$. Keep **odd d with d positive** and double the
weight. For the two bipartitions of W, §2.2, take the signed
permutation character averages with coordinate signs
$\nu(w_1)^{[h<0]}\nu(w_2)^{[k<0]}$. Here $\nu(w)$ is the product
of the cycle signs. Put trivial characters on the first cycles and
quadratic characters on the second. Reserve $d^2,e^2$ dimensions
in the two odd spaces. Insufficient space gives zero. Match the
remaining cycles, including the free ones, as above. Write $\nu_-$
for the product of all cycle signs allocated to the negative space.
Use the two shifted odd SO Green rows of defects $d,|e|$, with
defect one the ordinary row, and multiply by

$$
  (\delta\alpha)^{(d-1)/2}
  \beta^{(|e|-1)/2}
  (\beta\nu_-)^{[e<0]} .
$$

**Proof of the parity and signs.** Initially take $q>2n$. W, §§3.2–3.3
cancels the two induction signs $(-1)^{n_0}$ in core rank $n_0$.
Proposition 3.6(iii) selects odd total height on this component.
Simultaneously transposing the two output symbols multiplies the
trace by the core Witt sign by 3.6(vii), and its Fourier weight by
the same sign by §2.1. There is no fixed point at odd total height.
This proves the factor two. The Weyl signs and torus characters are
those of §3.3.

To verify the displayed scalar directly, let $\nu_+$ be the analogous
positive product. The remaining seed has Witt sign
$\delta\alpha\beta\nu_+\nu_-$. On a seed of odd defect magnitude t
the chains are $2j+1$, $0\le j<t$. In the
[split Green normalization](orthogonal-character-values.md#signs-and-local-system-coordinates)
their discriminants are $\delta^j$ times the space sign, with the
longest chain alone further multiplied by the assigned torus sign.
The shifted row already supplies $q^{(t^3-t)/6}$ on the seed and the
corresponding IC shifts elsewhere. W, §3.1 uses the even j for
positive signed defect, the odd j for negative. The longest j is
even. The two products in §3.1 therefore supply respectively
$(\delta\alpha)^{(d+1)/2}\nu_+$ and
$\beta^{(|e|+\mathrm{sgn}(e))/2}\nu_-^{[e>0]}$.
Multiplying by the seed Witt sign to the odd power d gives precisely
the scalar above. Complementary masks restrict identically on
connected odd SO, since the component tuple has product one.
Thus the scalar transports the whole shifted row. Compare also
W, Lemma 7.1 for the involution support.

### Descent of the extension sign

The assertion at small odd q needs an argument because W, Theorem
5.1 has a field bound. The [connected descent proof](orthogonal-character-values.md#passing-from-large-fields-to-every-odd-q)
already gives the SO row $\chi$ with these marked parameters.
For any extension trace f and outer elements x,y, Schur averaging
in the irreducible H-module gives

$$
 f(x)f(y)=\frac{\chi(1)}{|H|}\sum_{h\in H}\chi(xhyh^{-1}).
$$

Indeed averaging the conjugates of the operator of y gives the
scalar $f(y)/\chi(1)$. Apply this identity over $Q=q^\ell$ for
arbitrarily large primes $\ell$ congruent to one modulo the orders
of all character phases and the cycle periods, including 2. Lift
the free characters by norm. All base points and their marks persist.
The connected formula at base elements and the proposed outer formula
are congruent to their base expressions modulo primes above $\ell$,
by exactly the polynomial, norm and rational-mark argument of the
connected descent. In the sum over $H(Q)$ the terms are constant on
field-automorphism orbits because the lifted connected label is fixed
(equivalently its formula permutes Frobenius phases). Every orbit of
length $\ell$ drops out, leaving $H(q)$. The group orders agree
modulo $\ell$ and are units there outside finitely many primes.
Clearing the fixed denominators, a difference in the base number
field divisible at infinitely many primes is zero. Thus the proposed
outer function satisfies the product identity with $\chi$ at q.

For completeness the connected row is invariant also at small q.
Conjugation by a rational reflection fixes its large-field restriction.
The same connected congruence gives equality on every base point.
The cyclic quotient then supplies an extension. Its outer trace has
norm one for the coset scalar product, so is nonzero somewhere. The
product identity at that point and every other point forces the
proposed trace to equal this extension or its negative **globally**.
This justifies the formula itself as the ordering convention in all
odd fields. It avoids selecting signs separately on individual classes.

## Characteristic two

Use `kind: 'even-field'` and `characteristic: 2` on the character.
The nonfixed GL/U primaries have Dickson invariant zero. The remaining
$2m$-space has Witt sign $\eta\nu$ and odd Dickson invariant. One
may supply a list of rational summands `{kind, length, form}` using
[De Franceschi–Liebeck–O'Brien, §§5.1.1–5.1.4](https://arxiv.org/pdf/2401.07557#page=82).
A `cyclic` summand is $V(2k)$ or $V_\alpha(2k)$ according to its
Witt sign. A `paired` summand is $W(l)$ or $W_\alpha(l)$ with two
blocks of length l. The nonsplit paired choice requires odd l, with
l=1 denoting the anisotropic identity plane. These are actual
orthogonal sums, so different presentations may give the same class.
The classification ensures that every outer class has such a
presentation. Check the total dimension, the product of the signs
and odd parity of the number of cyclic summands. The shorthands
`'reflection'` and `'regular'` select $[2,1^{2m-2}]$ and $[2m]$.
Each is unique for its form, by transitivity on nonsingular lines
and the cyclic-block classification respectively. The two shorthands
agree at m=1.

### Twisted tori and two exact Green values

Here G and H temporarily denote the groups on this $2m$-space. Put
$r=m-1$ and choose an outer symmetry $\sigma$. The fixed connected
group on rational points is $\mathrm{Sp}_{2r}(q)$ by taking the
polar quotient of the mirror (DM, Example 4.2). A rational torus in the
outer component has r signed slots and one inverted plane. In a hyperbolic
frame the symmetry inverts the last coordinate. The signed permutations
commuting with it inside $W(D_m)$ act arbitrarily on the first r
coordinates, with last sign determined by parity. Frobenius for the
other Witt form adds the last inversion and has the same action on
this centralizer. Thus rational tori are indexed by conjugacy classes
w of $W(B_r)$ with rational normalizer quotient of size
$z_w=|C_{W(B_r)}(w)|$. Equivalently use rational tori of the fixed
group and append the plane with the unique complementary Witt sign.
To see the parameterization, conjugate a torus and its unipotent
quasi-central element to the standard pair over the algebraic closure.
Its stabilizer in H is the fixed torus extended by this Weyl group.
Lang's theorem for the connected torus gives the rational classes and
the full rational Weyl quotient. Moving the symmetry within its torus
adds no choices, since squaring on the inverted plane torus is
bijective. For m=1 this uses the trivial Weyl group.

Write $T_w$ for the product of the r signed coordinates, of order
$t_w=\prod_{(j,b)\in w}(q^j-b)$. An invariant linear character of
the full connected torus is arbitrary here and trivial on the
inverted plane, whose order is odd. Extend with value 1 at the
symmetry. Denote the resulting twisted induction by $R_w(\theta)$.
DM, Proposition 2.8 and Remark 2.9 give orthogonality up to rational
Weyl orbits, squared norm the stabilizer size, for the coset inner
product with denominator $|H|$. Indeed rational normalizers introduce
no scalar phase because all the unipotent symmetries in the torus
are rationally conjugate within it. By DM, Proposition 2.5(i),
$Q_w(u)=R_w(\theta)(u)$ on outer unipotents is independent of
$\theta$.

At a symmetry DM, Proposition 2.13 and Corollary 5.2 give

$$
 Q_w(\sigma)=(-1)^{r-\#\text{positive cycles}}
       \frac{\prod_{i=1}^r(q^{2i}-1)}{t_w}.
$$

Indeed ordinary induction in that corollary counts
$|C_H(\sigma)|/t_w$ conjugators modulo the torus, with Steinberg
factor $q^{r^2}$ on the target and 1 on the torus. This is exactly
the identity Green row of odd SO of rank r used in the code.

**Cyclic block lemma.** For one block u of length $2m$,
$Q_w(u)=1$ for every w, in either form. We give the argument since
the dimension of the original torus would give a wrong normalization.

First $|C_H(u)|=q^{m-1}$. For $m=1$ this follows from the dihedral
description. Otherwise write the cyclic module as
$K=\mathbb F_q[T]/T^{2m}$ with $u=1+T$ and cyclic vector v.
Adjunction sends u to $u^{-1}$. Put $z=u+u^{-1}=T^2/(1+T)$.
Then $K=R+TR$ freely over $R=\mathbb F_q[z]/z^m$, by the distinct
valuations of the displayed monomials. A commuting polar isometry
is multiplication by $a+bT$ with $a,b\in R$ and
$a^2+z(ab+b^2)=1$. Thus $a_0=1$, $b_0\in\{0,1\}$ and each
coefficient of $z^j$, $2\le j<m$, determines $b_{j-1}$ after the
a coefficients are fixed. The last b coefficient is free. It adds
a multiple of $T^{2m-1}v$ to the image of v. This vector is
singular, since it is $(u-1)w$ with w in the image of $u-1$
and the fixed line perpendicular to that image. Its pairing with
the image of v is nonzero by nondegeneracy. Exactly one choice
preserves the quadratic value on v. This suffices on the cyclic
basis of translates by u, since the polar form is preserved.
There are $2q^{m-1}$ choices in G, half in H since u is outer.

Next, $Q_w(u)$ is an odd integer. The induction with trivial input
is the restriction of a virtual G character, by the simultaneous
cohomology action above. Every odd power of u is conjugate to u,
so this trace is rational and integral. Modulo a prime over two
it equals the connected virtual degree, a signed ratio of odd
orders. Applying Bessel's inequality to the class indicator on the
outer component, scaled by $|C_H(u)|$, now gives

$$
 q^r \ \ge\ \sum_{[w]}\frac{t_w}{z_w}|Q_w(u)|^2
 \ \ge\ \sum_{[w]}\frac{t_w}{z_w}=q^r.
$$

The first sum uses all characters on $T_w$ grouped into Weyl orbits.
The last equality follows by averaging $\det(qI-w)$ over signed
permutations. The independent cycle signs kill every term except
$q^r$. Thus every absolute value is one.

Finally the constant function on the coset is
$\sum_{[w]}R_w(1)/z_w$. In fact its pairing with each $R_w(1)$
is one. Taking left H-invariants in the variety of DM, Definition
2.4, gives the cohomology of the unipotent radical by the Lang
map. This affine space contributes its top compact cohomology with
trivial automorphism action, including the simultaneous outer action.
The indicated projection already has norm one, since
$\sum 1/z_w=1$. Evaluating this average at u forces **all** the
signs to be positive. This proves the lemma.

### Extension choice and application

For a residual positive dual space of rank k, use the preceding
average in folded rank $k-1$ for the trivial character. For Steinberg
multiply each weight by $(-1)^{k-1-\#\text{positive cycles}}$.
Indeed the disconnected Steinberg function has precisely these
pairings by DM, Proposition 5.1, and is uniform by Propositions
2.13 and 6.4. It is an extension up to sign. One direct verification
uses the alternating flag realization of connected Steinberg. The
graph involution acts on its top building homology. On the outer
coset a flag contributes only if its type is invariant, and the
orientation sign on its vertices changes the alternating sum to
one indexed by orbits of vertices. This is the parabolic sum of DM,
(2.12), up to the global top-degree sign. Indeed the types are
F-orbits of nodes and then symmetry-orbits of these, and the
remaining node orbits count the relative semisimple rank of the
folded Levi. The positive choice takes value $q^{(k-1)^2}$ at a
symmetry. For a plane the trivial and Steinberg labels coincide.

Append the free GL/U cycles as before. The induction sign on this
component is $(-1)^{n-k-\sum_i r_i}$ where $r_i=m_i$ for GL and
$\lfloor m_i/2\rfloor$ for U. The folded ranks $n-1,k-1$ lose
one in both Witt forms. This makes the trace at a symmetry positive
by DM, Corollary 5.2 applied to the Levi and its source of positive
degree on the symmetry. In particular it fixes the extension even
when its connected induction sign is different. At a mixed element
the semisimple centralizer has the preceding fixed orthogonal
component and ordinary type-A factors. Apply the allocation proof
above and the appropriate $Q_w$. The occupied fixed capacity is
$m-1$, since the remaining plane carries the symmetry. No factor
of two comes from that plane.

**The entire cyclic column.** On a single block $[2n]$, the
preceding formula gives absolute value one when all the type-A
partitions are one-row and the residual is trivial. Indeed the
torus average of each trivial character is one, also in the
unitary case, and every determinant argument is one. There are
exactly $q^{n-1}$ such invariant SO rows. To see this, a semisimple
dual class with nonempty fixed space is specified by a multiset
of the nonfixed reciprocal primaries of total rank at most $n-1$.
The fixed rank and Witt form fill the complement uniquely, with
no orientation splitting. Equivalently choose a monic polynomial
of degree $n-1$ in $y=x+x^{-1}$, padding by zeros. Each nonzero
Frobenius orbit of y determines its unique reciprocal pair, and
the corresponding sign follows by solving $X^2-yX+1=0$ over the
orbit field. This same count applies to dual characters via the
rational dual tori. These distinct rows already exhaust
$|C_H(u)|=q^{n-1}$ in coset column orthogonality. Consequently all
remaining rows vanish there, including nonuniform extensions of
arbitrary defect.

**Other fixed summands.** The trivial trace is one. Steinberg is
zero if the outer unipotent in the fixed space is not a symmetry,
by DM, Proposition 2.13. A quasi-semisimple unipotent lies in a
torus component and is conjugate there to the symmetry. For
induction from a single split GL₁ with character $\xi$ and the
trivial residual, sum $\xi(x)$ over stable singular lines of
eigenvalue x. This is ordinary induction from the rational line
parabolic with positive extension on the residual. A base-field
nonfixed eigenvalue with b Jordan blocks contributes
$(q^b-1)/(q-1)$ lines, since its eigenspace is totally singular.

On the fixed kernel let D be its dimension. Each cyclic summand
contributes one dimension and each paired summand two. Only the
identity planes give a nondegenerate polar part, say of dimension
$2l$ and sign $\tau$. This follows because a fixed vector is
orthogonal to the image of $u-1$. At length at least three the
fixed vectors have zero norm by the same argument as for the cyclic
lemma. A split paired block of length two has singular fixed space
by the explicit W model. A cyclic two-block has a nonsingular fixed
line. In that case one radical coordinate is uniquely determined
by the others, and there are $q^{D-1}$ zeros. Otherwise there are
$q^D$ zeros if $l=0$, and
$q^{D-1}+\tau(q-1)q^{D-l-1}$ if $l>0$, by the ordinary quadratic
space count. Subtract one and divide by $q-1$ for the line count.
For $[4,1,1]$ this yields $2q+1$ or 1 according to the identity
plane. The two rational labels matter even though the partitions
agree.

## Steinberg benchmark

[DM, Proposition 2.13](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=11)
gives a separate check in both characteristics. At a quasi-semisimple
point with connected centralizer of rational rank r it gives
$(-1)^{n-1-r}$ times the p-part of the centralizer order. In split
O₆ at odd q a reflection has connected centralizer of type B₂, giving
$q^4$. Two odd three-spaces give $B_1\times B_1$ and $q^2$, for
either discriminant. At even q, exchanging a single hyperbolic pair
has trace $q^{(n-1)^2}$. Three independent exchanges are unipotent
of rank three after subtracting the identity. A quasi-semisimple
outer unipotent would have rank one there. Thus this trace is zero
even though both elements square to one.

## Independent rank-two checks and remaining input

For even q the determinant form on two-by-two matrices identifies
split SO₄ with $\mathrm{SL}_2(q)^2$. In tensor coordinates an outer
symmetry interchanges the factors. On $\rho\otimes\rho$ the flip
trace at $(A,B)$ is $\operatorname{tr}\rho(AB)$ by contracting
the two matrix indices. The nonsplit Frobenius exchanges the
factors. The fixed group is $\mathrm{SL}_2(q^2)$ and the outer
action is q-Frobenius. The positive twisted trace is the SL₂
character on the Shintani norm. Indeed
$\mathrm{GL}_2=\mathrm{SL}_2\times\mathbb F^\times$ on these finite
points by the unique square root of the determinant, equivariantly
for Frobenius and norm. Apply
[Bonnafé, _On a theorem of Shintani_, Theorems 4.2.1 and 4.3.1](https://imag.umontpellier.fr/~bonnafe/Travaux/shintani.pdf#page=16)
with trivial scalar character. The norm class is represented over
the algebraic closure by $A F(A)$, with its rational class in SL₂(q).
Rationality and uniqueness here also follow from the GL₂ statement
and the scalar splitting.

For a nontrivial parameter $\xi$ on the cyclic group of order
$q-b$, $b=\pm1$, the two tensor coordinates of the torus are
$XY,X/Y$. In the split case the first character gives the same
rank-one row on each factor. In the nonsplit case $Y=X^q$ or
$X^{-q}$. The upstairs character is pulled back along $X^{1+q}$
or $X^{1-q}$ respectively, the split norm and the anisotropic
norm in the inverted Frobenius convention. These are the principal
and cuspidal dual orbits downstairs, as also follows from the
semisimple parameter in Bonnafé, §4.3. The symmetry, cyclic
four-block and nonfixed pair with a symmetry on its complement
give identity, nontrivial unipotent and the marked reciprocal pair
in the norm class. This follows by squaring the tensor interchange,
which gives the two conjugate products on the two factors.
For the semisimple pair one can take the product diagonal, so the
interchange has eigenvalues $x,x^{-1},1,1$. In the unipotent case
its square is a nontrivial tensor unipotent of order two and its
four-dimensional isometry has a single block.

Thus the familiar SL₂ character table gives $q+b$, b, and
$b(\xi(x)+\xi(x^{-1}))$ on the matching pair, zero on the other
torus. The Steinberg checks give q and 0 at the first two classes.
Both models test these expressions before field specialization.
The algorithm uses the same folded torus sum in every rank.

The first extra even-field fixed dual input already occurs in
split SO₆, for example the unipotent row of degree $q^4+q^2$ at
a symmetry. A general implementation needs its ordered twisted
Weyl coefficients and any complementary nonuniform functions.
On the element side, for an anisotropic GL₁-type dual factor and a
trivial residual, one already needs the weighted twisted Green
sum at the two $[4,1,1]$ classes. The singular-line argument
computes the **split** factor there. The code rejects the
anisotropic request instead of assigning its sign by analogy.
