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

For [even-dimensional GO](orthogonal-similitudes.md), scalar transport
adjoins a formal character of c in g=c\*h. This covers all multipliers at
even q and the square subgroup at odd q, retaining the rational marks
and the chosen O extension.

At even q use the [outer class catalog](even-outer-classes.md) to construct
mixed profiles, recover a family from marked Jordan data or list the
rational choices over a partition. Its `expression` method accepts the
same ordered characters as this evaluator.

## Domain and ordering

- At odd q all the [SO character families](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
  are available on all supplied determinant-negative classes.
- At even q all ordinary rows on supplied Dickson-odd classes use the
  [extension matrix](#ordered-extensions-in-characteristic-two) and the
  actual one-space in either Witt form. The [signed torus expression](#signed-outer-tori-on-mixed-classes)
  gives individual principal traces on unipotent and mixed classes.
- Induction from a noninvariant row vanishes on the outer component.
  Field and orbit conditions apply even when `terms` is empty.

### Ordered extensions in characteristic two

For any power of two, start with an invariant connected row, including its
linear and unitary primaries. The residual unipotent symbol $A$ belongs
to the dual one-space of dimension $2b$. Order its rows with the longer
one first, breaking a tie by placing the largest single entry in the
first row. Reversing this order negates every outer value. An empty
one-space or a degenerate symbol gives an exchanged pair. In that case
use `'induced'` on the ordinary evaluator.

Two sign conventions are useful. Write $\epsilon,\eta$ for the Witt
bits of the ambient and dual residual spaces, with 1 for nonsplit.

- `1` takes the marked symbol and the [folded rank sign](#extension-choice-and-application).
  This gives the positive symmetry normalization for the trivial, Steinberg,
  line and split D₄ cuspidal cores described below.
- `evenOrthogonalOuterExtensionData(G, row).extension` selects the same
  symbol with the connected induction sign $s_L$ of Theorem 8.1. Pass
  that number as the fourth argument of `evenOrthogonalOuterCharacterExpression`.
  It is $(-1)^{\epsilon+\eta}$, so the two choices differ exactly when
  the total added unitary multiplicity is odd. The field `inductionSign`
  gives $s_L$ itself.

For example, adjoin one unitary primary to the split D₄ cuspidal row.
On a class with one nontrivial norm-one orbit, both the residual
torus and the new factor can supply the eigenvalue.

```ts
import {
  evenOrthogonalOuterCharacterExpression,
  evenOrthogonalOuterExtensionData,
  rootdatum,
  symbolicConstant,
  symbolicElement,
  unipotentCharacters,
  Rational,
} from 'tschevie';

const G = rootdatum('so-', 10);
const index = unipotentCharacters(rootdatum('so', 8)).characters.findIndex((c) => c.name === 'D4');
const row = {
  characteristic: 2,
  residual: { rank: 4, characterIndex: index },
  factors: [{ degree: 1, sign: -1, partition: [1], character: 'xi' }],
} as const;
const y = symbolicElement('y', { fieldDegree: 2, norm: symbolicConstant(1) });
const point = {
  kind: 'even-field',
  fixed: 'reflection',
  cycles: [{ length: 1, sign: -1, multiplicity: 1, element: y }],
} as const;

const data = evenOrthogonalOuterExtensionData(G, row);
const f = evenOrthogonalOuterCharacterExpression(G, row, point, data.extension);
const result = f.specialize({
  fieldSize: 2,
  character: [1],
  eigenvalues: { y: new Rational(1, 3) },
});
console.log(data.columns.length, data.extension, String(result.degree), String(result.value));
```

```text
4 -1 5236 -56
```

At $q=2$ the two placements give $-42$ and $-14$. The connected
induction order gives $-1190$ at a symmetry, selecting row 17 of
CTblLib 1.3.9, `O10-(2).2`. The mixed value is in column 106.

#### Reading the Fourier row

The coefficients follow Theorems 7.1 and 8.1 of
_Outer character values for both Witt forms of even orthogonal groups
in characteristic two_. For $2s$ singles in the ordinary step-one
symbol, number them increasingly from zero, ignoring doubles.
Let $J$ record disagreements with the assignment of even indices to
the second row and odd indices to the first. Redistribute the singles
and retain each column $C$ of positive odd height
$d=(|C_1|-|C_2|)/2$. The coefficient in `columns` is

$$
D_{A,C}^{\eta}=2^{1-s}(-1)^{\eta+|J(A)\cap J(C)|}\delta_d^\eta,
\qquad \delta_d=(-1)^{(d-1)/2}.
$$

Indeed, $|J(A)|\equiv\eta$ and $|J(C)|$ is odd, so the product
of these two cardinalities in the ordered binary transform contributes
$\eta$ to the exponent. The two opposite column orders give the
factor two. The relative bipartition `parameter` comes from
subtracting $0,1,\ldots$ within each increasing row and reversing
the positive parts. Its size is $b-d^2$. Here the geometric
Springer series has defect $d$, while the ordinary row lengths
of $C$ differ by $2d$.

Average against the signed character of that bipartition, with
denominator the signed centralizer order. For each additional
linear or unitary factor of degree $h$ and sign $e$, use its
ordinary type A torus expansion. A part $k$ gives a distinct
cycle $(hk,e^k)$ with determinant argument
$\prod_{i=0}^{k-1} z^{(e q^h)^i}$ at start $z$. Keep the starts
of equal cycles separate and use one GL or unitary Green entry
per class primary, even when it receives cycles from both lists.

There are two independent signs beyond the Fourier and rank signs.
The new cycles contribute $\delta_d^{\epsilon+\eta}$ even when they
all stay at one. If the actual one-space of the **element** has
Witt bit $\epsilon_1$, the cycles leaving it contribute
$\delta_d^{\epsilon+\epsilon_1}$. Both rules follow from counting
negative cycles modulo two. A unitary return of multiplicity $m$
contributes $m$ modulo two in any partition of $m$.

Use `data.termsAtDefect(d, point)` for the contribution with this
defect in the connected induction order. Summing the contributions
gives the ordinary trace. A single contribution need not be a
character. At a fixed primary of dimension $2m$ it vanishes if
$m<d^2$. Otherwise `generalizedGreenValue(d, torus, parameter)` on
the local [Springer catalog](#principal-green-values) uses the
translated component mark and relative rank $m-d^2$. It restores
the factor $q^{(d^2-1)/2}$ once after the Green factorization.
At $m=d^2$ the two cycle lists are empty and the
[unit-normalized source](#unit-normalized-cuspidal-sources)
suffices.

The rank-six tests use the two partitions of a repeated unitary
primary in `O12+(2).2` and a longer returning orbit in `O12-(2).2`.
CTblLib rows 76 and 80 in the first table and row 288 in the second
supply thirteen independently marked comparisons. The joint value
distributions over the 171 outer classes of each form and the
coset Gram matrices give further checks independent of the order
of unmarked generators.

### Inspect a complete Green column

This example uses a long cyclic block and two short cyclic blocks in split
O₁₀. The two negative dual cycles leave a rank-one fixed dual space.
Their character coordinates have moduli q³+1 and q+1, in that order.
The normalized ordinary trace is 1−q−q² for every even q.

```ts
import { rootdatum, evenOrthogonalOuterCharacterExpression } from 'tschevie';

const value = evenOrthogonalOuterCharacterExpression(
  rootdatum('so', 10),
  {
    characteristic: 2,
    factors: [
      { degree: 3, sign: -1, partition: [1], character: 'xi' },
      { degree: 1, sign: -1, partition: [1], character: 'eta' },
    ],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  },
  {
    kind: 'even-field',
    cycles: [],
    fixed: [
      { kind: 'cyclic', length: 6, form: 'split' },
      { kind: 'cyclic', length: 2, form: 'split' },
      { kind: 'cyclic', length: 2, form: 'split' },
    ],
  },
  1,
);
console.log(String(value.terms[0].coefficient));
console.log(value.terms[0].theta.argument.length);
console.log(String(value.specialize({ fieldSize: 2, eigenvalues: {}, character: [1, 1] }).value));
```

```text
-q^2 - q + 1
2
-5
```

The [two-symmetry proof](#a-cyclic-block-and-two-symmetries) explains the
dependence on the rational short-space mark. Replacing the short four-space
by a single `{ kind: 'paired', length: 2, form: 'split' }` keeps the
natural partition but changes the [trace](#a-cyclic-block-and-paired-length-two-chains)
to $1-q-q^2+q^3$, giving 3 at $q=2$. Complete element-side columns still
use the separately certified
[character-side coefficients](#inverting-the-elliptic-cuspidal-coefficients).

### Character and extension labels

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
The ordered symbol fixes the choice even on classes where both values vanish.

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

### Ordered line constituents in characteristic two

Let the fixed **dual** rank be $n\ge3$, initially with no free
factors. In either Witt form put $r=n-1$. For $w\in W(B_r)$ let
$p_+,p_-$ count its positive and negative singleton cycles, and let
$e=\det w$. Use the average
$A(f)=\sum_{[w]} f(w)R_w(1)/z_w$. The extensions positive at a
symmetry of the two nonconstant constituents on singular lines are

$$
 R=A(p_+-p_-),\qquad S=A(p_++p_--1).
$$

Their Alvis–Curtis partners use the same two weights multiplied
by e. The complementary nonuniform projection is **zero** for
each of these extensions. Here are the SO labels, with the top
and bottom beta sets separated by a slash.

| Row | Split         | Nonsplit              | Connected degree                        |
| --- | ------------- | --------------------- | --------------------------------------- |
| R   | $(1,n)/(0,1)$ | $(0,1,n)/(1)$         | $\sum_{j=1}^{n-1} q^{2j}$               |
| S   | $(n-1)/(1)$   | $(1,n-1)/\varnothing$ | $\eta q^{n-1}+\sum_{j=1}^{n-1}q^{2j-1}$ |

For duals take the reflected complements in $[0,M]$, interchange
the two sets and normalize, with M the largest entry. In particular
equal degree in type $D_4$ is insufficient to select a row.
We give the proof since using the connected Weyl coefficients
directly on the outer coset would interchange the two answers.

**Connected calculation.** On the rank n Weyl coset of total sign
$\eta$, let $P_\pm$ count signed singletons. The two connected
torus coefficients in the table are $P_++P_--1$ and $P_+-P_-$.
Indeed the [connected symbol transform](orthogonal-character-values.md#reduction-and-proof)
uses singleton families here. In the principal almost series the
two bipartitions are $((n-1,1),\varnothing)$ and $((n-1),(1))$,
in the order giving the trivial character on the first component.
These are the inflated permutation augmentation and the signed
coordinate representation. To check the nonsplit indexing directly,
moving the two single entries of the defect-two symbol to opposite
rows gives the displayed split symbol. Of the two possible orders
use the one giving positive degree. Equivalently the trivial row
plus their sum is $2P_+$, the multiplicity for the connected line
parabolic. For duals multiply by the relative rank sign, since
tensoring a signed permutation character with determinant conjugates
both partitions and exchanges them. Reflected beta complements give
just this operation up to ordering. The overall sign is immaterial
for parity. The degrees also follow by evaluation at identity. The
connected averages for marking a split and a nonsplit singleton are
respectively
$(q^n-\eta)(q^{n-1}+\eta)/(q-1)$ and
$(q^n-\eta)(q^{n-1}-\eta)/(q+1)$
by the signed prime-to-p order ratio. Their connected characters
are $1+R_H+S_H$ and $1+R_H-S_H$, using subscripts for the restrictions.
The same label check can be made by deleting one hook or cohook
into the trivial symbol in [Asai's rule](https://arxiv.org/pdf/1508.01627v4#page=7).

**Ordering on the coset.** For $b=\pm1$ put $U_b=A(2p_b)$.
Transitivity identifies these with disconnected induction from a
marked singleton and the trivial residual. The $2p_b$ is the ratio
of centralizers for deleting this slot. Their analogues with a
Steinberg residual are $b A(2p_b e)$, since deleting the singleton
changes the determinant by b. Each is the coset trace of a virtual
O module by simultaneous action on cohomology. For any invariant H
constituent its coset coefficient in either extension is congruent
modulo two to its connected multiplicity. Indeed the latter sums the
two extension multiplicities and the former subtracts them. This
argument requires no concentration for a trivial torus parameter.

By the twisted torus scalar product the squared norms of $U_b$ are
three. Their inner products with 1 are one and with each other one.
These are the first two factorial moments of signed fixed points,
$\mathbb E p_b=1/2$, $\mathbb E p_b(p_b-1)=1/4$ and
$\mathbb E p_+p_-=1/4$, valid for $r\ge2$. Thus the three odd
multiplicities already exhaust the norm. In particular there is no
unaccounted component orthogonal to the torus span. The positive
line permutation extension is $U_+$. The two nonconstant
constituents occur with opposite signs relative to each other in
$U_-$. Taking half the difference and half the sum minus 1 gives
the two displayed weights. To assign their names, test parity on
the individual torus $R_w(1)$, whose connected torus appends
one singleton to w with sign forced by $\eta$. The connected
R multiplicity reduces to $p_++p_-$, the S multiplicity to
$p_++p_-+1$. These distinguish the two weights, in either form.

The same norm and parity argument with the Steinberg residual
uses the three connected duals, with the coefficient of $A(e)$
in $A(2p_b e)$ equal to one. For clarity, connected induction
of the residual Steinberg multiplies the connected singleton
weight by the torus rank sign up to a constant sign, so exactly
those three duals occur. The positive sign for all four
extensions now follows by evaluating the torus formula at a
symmetry. There $U_b=(q^{2r}-1)/(bq-1)$, by deleting that slot
in the symmetry formula. Hence
$R=q+q^3+\cdots+q^{2r-1}$ and $S=q^2+q^4+\cdots+q^{2r-2}$.
Multiplication by e changes either symmetry value $P(q)$ to
$q^{r^2}P(q^{-1})$ by inverting q in the same product formula.
This also handles the self-dual coincidence at $r=2$.

### Separating the fixed-space traces

Work now on the **element** 1-primary of dimension $2m$ and sign
$\omega$. Suppose u belongs to its outer component. Write Q for
the quadratic form, B for its polar form, $T=u-1$, $K=\ker T$,
$D=\dim K$, and $2l$ for the dimension of the identity planes.
Put $\tau$ equal to their product Witt sign (empty product one),
replacing it by zero if any cyclic two-block occurs. In particular
D is odd. On this primary the two raw singleton averages equal

$$
 U_b(u)=\frac{q^{D-1}-1}{bq-1}+\tau q^{D-l-1}.
$$

The first, $U_+$, is the preceding fixed-line count. To obtain
the second we calculate R independently in the singular-line
permutation representation. This step is needed away from a
symmetry.

**Opposite lines.** Let N be the zero-one matrix for nonorthogonal
singular lines. It commutes with O. Its eigenvalues on the constants,
R and S are respectively $q^{2m-2},\omega q^{m-2},-\omega q^{m-1}$
for $m\ge3$. Here are details. Normalize a vector opposite x to
pair to 1 with x. In a hyperbolic pair extending x, this leaves an
arbitrary vector of the orthogonal complement and determines the
last coefficient by singularity. For a distinct perpendicular
line the second nonvanishing condition excludes a hyperplane,
giving $(q-1)q^{2m-3}$ common neighbors. For a nonperpendicular
line use it as the partner, so the complement vector must have
nonzero norm. This gives $(q-1)(q^{2m-3}-\omega q^{m-2})$.
Consequently on the augmentation space

$$
 N^2=q^{2m-3}I-\omega(q-1)q^{m-2}N.
$$

The zero trace of N and the two degrees above assign the roots
to the two constituents. At a symmetry the lines moved are
exactly the lines opposite their image, giving
$\operatorname{Tr}(Nu)=q^{2m-2}+\omega q^{m-1}$.
Solving together with the fixed-line count recovers the positive
symmetry values above, so the actual permutation summands carry
the chosen extensions.

**A quadratic pencil.** For any u as above let $Z$ count vectors v
satisfying $Q(v)=P(v)=0$, where $P(v)=Q(Tv)=B(v,uv)$.
Take $\psi$ the standard absolute-trace additive character.
The Gauss sum of Q is $\omega q^m$, by the plane count. For
$t\ne0$ the Gauss sum of $tQ+P$ is $\omega q^m\psi(1/t)$.
Here is a proof. Its polar operator relative to B is
$tI+u+u^{-1}$, invertible since $u+u^{-1}$ is nilpotent. A singular
fixed line is singular for the pencil too, with the same perpendicular
space. Reducing by it multiplies both sums by q and preserves
the Witt sign of Q. The residual isometry still has odd Dickson
invariant since the rank of T drops by zero or two on passing
to the quotient. More explicitly, the rank drops by two exactly
when the line is in $\operatorname{im} T=K^\perp$. In that case
a preimage v of its generator belongs to the perpendicular by
$B(v,Tv)=Q(Tv)=0$. Otherwise the kernel loses a dimension upon
restriction to the perpendicular and the image avoids the line.
If there is no singular fixed line then D is one, since a quadratic
form over a finite field in at least three variables is isotropic.
A fixed nonsingular vector in this case must come from a cyclic
two-block, so the remaining space is a plane. On a symmetry
of vector a we have $P(v)=B(v,a)^2/Q(a)$. Completing the square
for the absolute trace translates v by $a/(t\sqrt{Q(a)})$ and
gives precisely $\psi(1/t)$.

At $t=0$ the sum for P is
$\omega q^m\sum_{x\in K}\psi(Q(x))=\omega\tau q^{m+D-l}$.
Indeed sum Q on $K^\perp$ by additive orthogonality, translating
by each $x\in K$, and multiply by the fiber size $q^D$ of T.
The zero mark is exactly the cancellation by a nonsingular radical
direction. Grouping the two additive multipliers for Z into
projective directions, each nonzero scalar multiple has the same
sum by unique square roots. The Q direction cancels the total
from $t\ne0$. Thus

$$
 Z=q^{2m-2}+(q-1)\omega\tau q^{m+D-l-2},\qquad
 \operatorname{Tr}(Nu)=q^{2m-2}+\omega q^{m-1}
                     -\omega\tau q^{m+D-l-2}.
$$

The last equality subtracts $(Z-1)/(q-1)$ from the number of
singular lines. Hence $R-qS=q-\tau q^{D-l}$ and
$R+S=U_+-1$. This gives $R=q(q^{D-1}-1)/(q^2-1)$, proving the
formula for $U_-=U_+-2R$. For $m=2$ the cyclic and symmetry
calculations prove both singleton formulas directly. For $m=1$
both averages are zero, as there is no available slot.

### Five Green averages and their transport

For a positive singleton carrying residual Steinberg, the additional
weight is $2p_+ e$. Its trace on the outer unipotent is

$$
 q^{(m-2)^2}
 \begin{cases}
 U_+(u)&\operatorname{rank}T=1,\\
 (q^{D-2l-[\tau=0]}-1)/(q-1)&\operatorname{rank}T=3,\\
 0&\text{otherwise}.
 \end{cases}
$$

Indeed rational line induction sums the residual Steinberg trace
on $L^\perp/L$ over stable singular lines L. The rank drop proved
above and DM, Proposition 2.13 select exactly the quotients with
rank one. At initial rank three the allowed lines are the singular
lines in $K\cap K^\perp$. Its dimension is $D-2l$, and nonzero Q
on that radical imposes one linear equation after a square root.

For an arbitrary allocation use these five weights, each with
the ordinary factor $1/z_w$ on the **local** Weyl group,

$$
 1,\quad e,\quad 2p_+,\quad 2p_-,\quad 2p_+e .
$$

The first two values are 1 and the disconnected Steinberg trace.
For the complete columns listed [above](#domain-and-ordering)
the matcher uses each Green trace directly. Otherwise, for each
formal determinant argument separately collect the coefficients of the unknown
$Q_w(u)$, multiplying by the other primary Green factors and the
ambient Weyl weights. Row reduction over the rationals on the
five vectors, with polynomial right hand sides, tests the requested
functional for exact membership in their span. A nonzero remainder
uses the principal Green matrix. This step works in any rank
and respects each individual rational summand. In folded rank
two the five vectors are independent. For example on the two
length-two classes a vanishing combination forces both constant
and determinant coefficients to vanish. The two negative
singletons then kill the fourth coefficient, and the other two
singleton classes separate the remaining pair. This recovers
every individual Green trace on that primary, including in
arbitrary ambient rank.

There is also a direct singleton calculation with arbitrary
other element primaries. At a fixed slot the torus argument is
one and the average is $U_b(u)$. A nonfixed primary can take
the marked slot only at degree one and sign b. Each of the phases
$x,x^{-1}$ then contributes
$((bq)^j-1)/(bq-1)$ where j is its number of Jordan blocks.
In GL the marked cycle average is rational line induction evaluated
by counting eigenlines. For U the same symmetric group average
substitutes $-q$ in each Green polynomial by
[Thiem–Vinroot, (4.3) and Theorem 4.1](https://arxiv.org/pdf/math/0511220#page=14).
All remaining slots sum to the trivial character. These are exactly
the terms of the allocation above, since marking the singleton
cancels its relative centralizer factor. A free character $\xi$
multiplies each term by its own $\xi(x)$ and the raw sum by b
for the positive extension. With trivial parameter take the two
raw averages and their half combinations for R and S.

**Checks independent of numerical specialization.** In split rank
three the Klein quadric identifies the points with two-spaces of
a four-space. A symmetry corresponds to a symplectic polarity.
Indeed the exterior-square polarity interchanges one complementary
basis pair and fixes the other four basis elements in a symplectic
frame. The fixed two-spaces are the Lagrangians, numbering
$(q+1)(q^2+1)$. On the point augmentation module inside the
two-space module the intertwiner is point-to-polar-hyperplane
incidence divided by q. To see this, sum the polar hyperplane
indicator over points of a two-space. The answer is one plus q
times the indicator that the polar point lies in that two-space.
Incidence embeds the point module since its Gram matrix has
positive constant eigenvalue on the augmentation. Thus the trace
on the augmentation of degree $q^3+q^2+q$ is
$((q^3+q^2+q+1)-(q^2+q+1))/q=q^2$.
Subtracting this and 1 gives $q^3+q$ on the row of degree $q^4+q^2$.

For a second check on $[4,1,1]$, write the space as a cyclic
four-block C and an identity plane E of sign $\tau$. In C use
$v,Tv,T^2v,T^3v$ and scale so $B(v,T^3v)=1$.
Then $B(Tv,T^2v)=Q(T^2v)=1$ and $Q(T^3v)=0$ by adjunction
and invariance. Put $h=Q(Tv)$. The perpendicular quotient by
the bottom line has binary form $h a^2+ab+b^2$ and sign
$\omega\tau$. Consequently
$P(av+bTv+cT^2v+dT^3v)=h a^2+ab+b^2$.
For $a=0$ the equation $P=0$ forces $b=0$ and
$Q(cT^2v+dT^3v)=c^2$ determines c uniquely for each vector
in E. For $a\ne0$ there are $1+\omega\tau$ choices for $b/a$
and then exactly one d gives the required norm. Summing gives
$Z=q^3+(q-1)(1+\omega\tau)q^3=q^4+(q-1)\omega\tau q^3$.
The two eigenvalue equations now give $R=q,\ S=\tau q$.
The anisotropic positive extension has trace $q-1-\tau q$,
namely $-1$ or $2q-1$. This distinguishes the planes even though
Steinberg vanishes on both.

Three perpendicular swaps in dimension eight give $D=5,\tau=0$,
so $R=q^3+q,\ S=q^2$. For the collinearity adjacency
$J-I-N$, the positive eigenvalue belongs to S in the split
form and to R in the nonsplit form. This is another check away
from a symmetry, where the trace depends on more than the square
of the element.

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

## Independent rank-two checks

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

## A cyclic block and a fixed plane

Here are two deductions from the torus scalar product, rational
parabolic induction and the preceding line calculation. They use
the Frobenius action on **rational** subspaces. They do not require
an identification of twisted Green functions with folded Green
functions on arbitrary unipotents.

Let $u=C_{2r}\perp E$, where $r\ge2$, the first summand is cyclic
and the second is an identity plane of Witt sign $\tau$. The ambient
Witt sign is arbitrary. Write $p_b$ for the number of b-signed
singletons of w. Then

$$
 Q_w(u)=F_\tau(w)=1-\tau q+2\tau q p_\tau
$$

for both plane types, every signed cycle type and every even q. The sign of E is an
intrinsic mark since it is the sign of the polar quotient of the
fixed space. Only the length of the cyclic block and this mark
enter the answer.

### Descent by a positive cycle

For a positive d-cycle, $1\le d\le r$, first induce in the rational
parabolic of a singular d-space. The outer action in its Levi is
trivial on $\mathrm{GL}_d$ and a symmetry on the orthogonal
quotient. Thus the raw trace sums, over invariant totally singular
d-spaces L, the GL cycle Green value on L times the residual twisted
Green value on $L^\perp/L$. This is the ordinary induced-character
formula on the component. Indeed the parabolic is rational, so
its connected induction variety modulo the unipotent radical gives
the rational flag set by Lang's theorem, equivariantly for the
simultaneous outer action. The fibers carry the Levi induction.
Transitivity here also follows by first projecting a torus flag to
its rational partial flag and taking the torus variety of that Levi
on each fiber. The connected group acts transitively on the d-spaces
even for $d=r$, since the perpendicular quotient has dimension
at least two and allows Dickson compensation. There is no extra
orientation factor.

Put $C_j=\ker T^j$ in the cyclic summand, $T=u-1$. Adjunction gives
$C_j^\perp=C_{2r-j}$ there. In a chain $Tv_i=v_{i-1}$,
$Q(v_i)=B(v_{i+1},v_i)$ is zero for $i<r$ and nonzero at $i=r$.
The latter follows by nondegeneracy on the two successive middle
layers. Projection to the chain gives all the possibilities.

- For $L\cap E=0$ the projection is $C_d$ and L is a graph. The map
  kills $C_{d-1}$ and sends $v_d$ to some e with $Q(e)=Q(v_d)$.
  The GL weight is one. If $d<r$, there are
  $1+(q-1)(1+\tau)$ choices. The zero map gives a cyclic summand
  of length $2(r-d)$ with the same E. If $d=r$ there are $q-\tau$
  choices, all nonzero. These counts follow from the product form
  on a hyperbolic plane or the quadratic norm on an anisotropic one.
  Every nonzero e leaves a single cyclic quotient. Indeed add a
  vector of E to $v_{2r-d+1}$ to pair to zero with $v_d+e$.
  This gives a vector in $L^\perp$ whose image under
  $T^{2r-2d+1}$ is $v_d$, nonzero modulo L.
- Otherwise $L\cap E$ is a singular line K, with $1+\tau$ choices.
  Since $K^\perp=K$ in E, $L=C_{d-1}\oplus K$. Its quotient is
  cyclic. The GL type is $(d-1,1)$ for $d\ge2$ and its weight
  is $1-q$. For a direct verification of the GL weights use the
  ordinary GL torus expansion of a d-cycle (the alternating hook
  sum). On either unipotent the unipotent character indexed by
  $(d-j,1^j)$ vanishes for $j\ge2$ by dominance in the
  [Green–Kostka formula](https://arxiv.org/pdf/math/0511220#page=14).
  The augmentation on lines has value zero on a single block
  and q on two blocks, giving the asserted difference.
  At $d=1$ the GL weight is one.

By the cyclic block lemma the residual trace in all cyclic cases is
one. Thus a full positive cycle gives $q-\tau+(1+\tau)(1-q)=1-\tau q$.
For $1<d<r$ the two contributions from nonzero graphs and from K cancel. For $d=1$
they add $q(1+\tau)$. The terminal case $r=1$ is a symmetry with
values $1\pm q$ at the two signed singletons. This proves the
recursion down to a purely negative torus. In particular on
$[6,1,1]$ it gives $Q_{(+3)}=1-\tau q$ and $Q_{(+2,-1)}=1-q$.

### The elliptic remainder

Write $\mathbb E$ for averaging with $1/z_w$. Two facts about the
column supply more information than the five averages.

1. Its centralizer in H has order $2q^{r+1}(q-\tau)$.
   A stable cyclic summand of dimension $2r$ projects isomorphically
   to the original chain since a generator must have full height.
   Its graph is determined by an arbitrary top image in E. All $q^2$
   graphs have the same polar form as the chain and the same Witt
   type, seen by reducing by the bottom singular line. Their
   perpendicular planes are fixed, since the image of T lies in
   every graph. By rational cyclic classification and isometry of
   the complements the full centralizer is transitive on the graphs.
   The stabilizer has order $2q^{r-1}\cdot2(q-\tau)$ by the cyclic
   calculation. Pass to H by dividing by two.
2. Bessel gives $\mathbb E[t_w Q_w^2]\le 2q^{r+1}(q-\tau)$ as for
   the cyclic lemma. Also $\mathbb E[t_w Q_w]=0$. Indeed the scaled
   indicator of the single block $[2r+2]$ attained equality in
   Bessel, so lies in the torus span. Its pairing with this disjoint
   column is zero. Both assertions use every torus parameter.
   Again $Q_w$ is an odd integer since odd powers preserve the
   rational cyclic type and E and the virtual degree is odd.

For $p=p_\tau$, deleting marked singletons gives
$\mathbb E[t_w]=q^r$, $\mathbb E[t_w p]=(q-\tau)q^{r-1}/2$ and
$\mathbb E[t_w p(p-1)]=(q-\tau)^2 q^{r-2}/4$. Consequently
$\mathbb E[t_w F_\tau]=0$ and
$\mathbb E[t_w F_\tau^2]=2q^{r+1}(q-\tau)$.
The ordinary first and second singleton moments give
$\mathbb E F_\tau=1$ and $\mathbb E[2p_- F_\tau]=1+q(\tau-1)$,
exactly the trivial and negative line traces.

Induct on r. For $\tau=+1$ the difference $D=Q-F_\tau$ is supported
on negative-only types by descent. On that support $F_\tau=1-q$
is constant, so $\mathbb E[t_w F_\tau D]=0$ by the weighted first
moment. Bessel forces $D=0$.

For $\tau=-1$ we start with the five independent averages in
rank two (or use $\mathbb E D=\mathbb E[p_- D]=0$ on the two
remaining types). In rank three the same two equations on negative
partitions $(1,1,1),(2,1),(3)$ with centralizers $48,8,6$ leave
$D=c(4,-2,1)$. Here c is even. Substitution of
$t_w=(q+1)^3,(q^2+1)(q+1),q^3+1$ into Bessel gives

$$
 (q+1)(2q^2+q+2)c^2/2-2q^2(q+1)c\le0.
$$

This forces $0\le c<2$, hence zero. Positive descent already covers
all types with total negative length at most three in any ambient rank.

### The plane congruence and large fields

Here is a uniform way to settle the remaining elliptic traces. It
also gives a second proof of the preceding bounded-rank calculation.
In fact the following argument applies to **both** signs. At fixed r
let $D=Q-F_\tau$ on all w. The trivial and two singleton averages
give $\mathbb E[D]=\mathbb E[p_\tau D]=0$ (for the positive
singleton the common trace is $1+q(1+\tau)$).
Put $a_w=t_w/q^r$. Bessel and the computed norm of $F_\tau$ give

$$
 \mathbb E[a_wD^2]\le -2\mathbb E[(a_w-1)F_\tau D].
$$

Uniformly in w, $a_w=1+O_r(q^{-1})$ and $F_\tau=O_r(q)$.
For sufficiently large q we have $a_w\ge1/2$, so Cauchy–Schwarz
bounds the ordinary mean square of D by a constant depending only
on r. Each individual D is bounded too, since there are finitely
many positive weights $1/z_w$.

The rational rotations of E form a cyclic group A of order
$q-\tau$ commuting with u. At every nonidentity $x\in A$ the
torus trace $R_w(1)(xu)$ equals $2p_\tau$. Indeed the two distinct
nonidentity eigenvalues of x form a reciprocal pair of type
$\tau$. The mixed formula of DM, Proposition 2.5(ii), assigns
one matching singleton with two choices of phase. The centralizer
in H is the plane torus times SO on the cyclic complement.
The type-A factor is a torus and the remaining outer trace is one
by the cyclic lemma. In particular **every** nonidentity rotation
gives the same value, regardless of its order. Averaging over A
computes the trace of u on A-invariants in a virtual representation,
an algebraic integer. Thus

$$
 \frac{Q_w(u)+(q-\tau-1)2p_\tau}{q-\tau}\in\mathbb Z
$$

by rationality. Since $F_\tau\equiv 2p_\tau\bmod(q-\tau)$,
the bounded integer $D(w)$ is divisible by $q-\tau$. It vanishes
for every sufficiently large even q at fixed rank.

### Passing to every even field

We give the descent argument because a list of distinct regular
torus characters need not exist over the small field. No congruence
for disconnected Green functions is assumed.

**A separating set of actual rows.** By positive descent and induction
on r, it suffices to determine the purely negative w. For the target
negative lengths let $m_d$ count occurrences of d. Choose, for each
distinct d, a primitive character of the cyclic group of order
$q^d+1$. Its reciprocal Frobenius orbit has length $2d$. Indeed
$q^d\equiv-1$ and no smaller positive power can be $\pm1$ modulo
$q^d+1$, by size. Different lengths give disjoint orbits. Use it once
as determinant twist on $\mathrm U_{m_d}(q^d)$, with arbitrary
unipotent partition $\lambda_d$. Use the trivial character on a
residual plane of complementary Witt sign. The [free-factor
argument](#adding-free-dual-primaries) applies. The connected dual
centralizer is exactly this Levi and the connected row is irreducible,
including at $q=2$. Order its extension f by positivity at a symmetry
$\sigma$ as [above](#extension-choice-and-application).
The extension trace at u has the form

$$
 f(u)=\epsilon \sum_{(\rho_d)}
    \left(\prod_d\frac{a_{\lambda_d,\rho_d}}{z^{S}_{\rho_d}}\right)
     Q_{w(\rho)}(u).
$$

Here $\epsilon$ is the component induction sign, $\rho_d$ runs over
partitions of $m_d$, and $z^S$ is the symmetric group centralizer.
A part j gives length $dj$ with sign $(-1)^j$. The coefficients a
are the unitary torus multiplicities (symmetric group characters
with preferred extension signs). The matrices $a/z^S$ are invertible
by type-A torus orthogonality. See [Thiem–Vinroot, §4](https://arxiv.org/pdf/math/0511220#page=14)
and the [type-A expansion](orthogonal-character-values.md#reduction-and-proof).
All character arguments at u are one. In particular the target
column uses $\rho_d=(1^{m_d})$ for every d. We shall recover the
entire vector of torus values for this list of multiplicities.

**Connected congruence.** Fix q. Take arbitrarily large primes
$\ell\equiv1\bmod M$ where M is a multiple of $2$, all Weyl and
diagram periods involved and the base orders of the tori, groups
and semisimple centralizers in the finite calculation below.
Write $Q'=q^\ell$. Base change the determinant characters by
norm on the same rational tori. Indeed on each such torus the
restriction of the norm to base points is the $\ell$th power.
Norm is onto by Lang's theorem (also directly by the cyclic
order ratios). Thus the lifted characters have the same orders,
and $Q'\equiv q$ modulo these orders keeps the orbits distinct
and of the same length. All Witt signs persist and the cyclic and
plane summands stay in their marked classes.

Write $\chi'$ and $\chi$ for the lifted and base **connected**
rows. For every $g\in H(q)$ we have $\chi'(g)\equiv\chi(g)$
modulo primes above $\ell$. To see this, both rows are uniform
by the same free-factor expansion on H, with connected induction
sign and the ordinary residual plane torus. Every constituent
torus term uses an F-stable torus, now with $F^\ell$ and norm lift.
Indeed the determinant maps are defined over the base field on
the rational Levi factors, so restriction to a torus commutes with norm.
Its type persists by choice of $\ell$ and its character is
F-invariant upstairs. In the connected Deligne–Lusztig character
formula for $g=sv$, the connected centralizer of s is a product
of SO and general linear groups geometrically, by the
[characteristic-two centralizer calculation](orthogonal-character-values.md#why-the-connected-labels-survive).
Frobenius permutes the upstairs conjugators carrying s into the
torus. Summands on an orbit of length $\ell$ agree by equivariance.
For the fixed conjugators the phases are unchanged. The Green
values agree modulo $\ell$ by [Geck's proof of the Hartley–Turull
congruence, §§1, 5](https://arxiv.org/pdf/1904.04586#page=2)
in this **connected** centralizer. Its hypothesis holds since the
order at $Q'$ is congruent to the order at q, using the same type
and $Q'\equiv q\bmod\ell$. Discard primes dividing base orders
or the fixed denominators. The same order argument handles the
denominator in the character formula. This proves the congruence
and also shows that $\chi'$ is F-invariant.

**The outer sign.** Let $f'$ be the positive extension upstairs.
Apply Schur averaging to the two outer elements u and $\sigma$,

$$
 f'(u)f'(\sigma)=
 \frac{\chi'(1)}{|H(Q')|}
 \sum_{h\in H(Q')}\chi'(uh\sigma h^{-1}).
$$

The length-$\ell$ orbits of h again disappear modulo $\ell$.
The connected congruence on fixed summands gives $f(u)f(\sigma)$.
The symmetry formula and the type-A averages give
$f'(\sigma)\equiv f(\sigma)$, since the same rational expressions
are evaluated at $Q'$ and q. This value is nonzero by DM,
Corollary 5.2, or the folded prime-to-p index times the source
degree. Hence we may cancel it outside a finite set of primes.
This step fixes the sign before inversion.

By the large-field result $f'(u)$ is the displayed type-A sum
with $F_\tau(w;Q')$ in place of each Green value. Reduction modulo
$\ell$ replaces $Q'$ by q. Since this holds for infinitely many
primes, the corresponding equality holds exactly at q. Inverting
the tensor product of the type-A matrices gives $Q_w=F_\tau(w)$
on every target, including repeated lengths in the smallest field.
For example four negative singletons over $\mathbb F_2$ use just
one primitive orbit of order three. The $\mathrm U_4$ rows $(4)$,
$(3,1)$ and $(1^4)$ on an anisotropic plane give $1-q,2q,0$
respectively by averaging $1+q-2q\,\mathrm{fix}$ against the
trivial, negative standard and sign characters of $S_4$.

## A cyclic block and two symmetries

Here is a further deduction for **all** signed types, including purely
negative types. Work in characteristic two and put $r=k+1$, $k\ge2$.
On the $2r+2$ dimensional primary take

$$
 u=C_{2k}\perp S,\qquad S=C_2\perp C_2,\qquad
 \tau=\text{Witt sign of }S.
$$

Use the actual two cyclic summands. A paired summand $W(2)$ has
the same two Jordan lengths and a different quadratic restriction.
The long cyclic summand can have either Witt sign. Write $a,b,c,d$
for the multiplicities of $+1,-1,+2,-2$ in w, and $s=a+b$. Then

$$
 \begin{aligned}
 F(w)&=1+q(a-b)+q^2\left(\frac{(a-b)^2-s}{2}+c-d\right),\\
 G(w)&=q^2\left(\binom{s}{2}-s+c+d\right),\\
 Q_w(u)&=F(w)+\tau G(w).
 \end{aligned}
$$

For $r=3$ the marked term vanishes identically. For $r=4$, already
$(-3,-1)$ gives $1-q-\tau q^2$. The two marks here are intrinsic
by the line quotients below. The proof first determines two kinds of
positive cycles. Two inequalities and congruences then determine
the **entire** remaining column, without any polynomiality assumption.

### Line and plane descent

Use $T=u-1$, the long chain $Tv_i=v_{i-1}$ as in the
[positive-cycle calculation](#descent-by-a-positive-cycle), with
$Q(v_k)=1$. Write $Th_i=p_i$ on the short chains, normalized so
$Q(p_i)=B(p_i,h_i)=1$. Put $z=p_1+p_2$, $y=h_1+h_2$. On $S$ the
fixed singular lines consist of just $\langle z\rangle$, and
$z^\perp/\langle z\rangle$ is a fixed plane of sign $\tau$ with
basis given by $p_1,y$. Write $P_\tau$ for the already proved
[cyclic-plus-plane column](#a-cyclic-block-and-a-fixed-plane)
$1+\tau q(2p_\tau-1)$, evaluated on the remaining cycles.

For a positive singleton the singular fixed lines are
$\langle v_1\rangle$ and $\langle z+\lambda v_1\rangle$.
The first shortens the long chain by two, preserving its sign.
Each other quotient contains the nondegenerate fixed plane given by
$p_1,y+\lambda v_2$. Its complement is cyclic of length $2k$.
Indeed correct $v_{2k}$ by a vector in S to pair to zero with the
line. Its last nonzero image under T is still $v_1$ modulo that line.
The plane sign is the absolute additive character
$(-1)^{\mathrm{Tr}_{q/2}(Q(y)+\lambda^2 Q(v_2))}$ by the binary
quadratic form criterion. Thus all q signs equal $\tau$ for $k\ge3$.
For $k=2$ they occur equally often.

For $k=2$ the shortened primary consists of three symmetries. Its
five averages are $1,0,1+q,1-q,q(q+1)$ in the
[order above](#five-green-averages-and-their-transport). Their
unique solution on folded rank two is F. Consequently on removing
$+1$ at $r=3$ we get $F(w')+q(1+q(a'-b'))=F(+1,w')$, where primes
refer to the remaining cycles. To finish this base case write
$\mathbb E$ for the signed Weyl average as before. The trivial,
Steinberg and negative singleton moments are
$\mathbb E Q=1$, $\mathbb E eQ=0$, $\mathbb E bQ=(1-q)/2$.
Also $\mathbb E tQ=\mathbb E tbQ=0$, writing $t=t_w$.
Indeed the cyclic and the two cyclic-plus-plane class indicators
attain equality in Bessel, so these disjoint columns are orthogonal
with weight t. On $(-3),(-2,-1),(-1,-1,-1),(+2,-1),(+3)$ the
matrix with rows $1,e,b,t,tb$, before dividing columns by $z_w$,
has determinant $-24q^2(q+1)$. Substitution of F gives the five
stated moments, proving the assertion. From now on let $k\ge3$
and induct on r. At $+1$ the answer is the shortened column plus
$qP_\tau$, just the difference prescribed by the displayed formula.

For $+2$ the GL weights are $1-q$ on a fixed plane and 1 on
a cyclic plane. The fixed singular plane $\langle v_1,z\rangle$
contributes $(1-q)P_\tau$. A cyclic plane has a generator X with
$TX=\alpha v_1+jz$ since it lies in $\ker T^2$ and $TX$ is singular.

- For $j=0$ normalize $\alpha=1$. Modulo the bottom line,
  $X=v_2+Cz$ with $C\in\mathbb F_q$. Reduce by $v_1$ first.
  The choice $C=0$ shortens the chain by four. For $C\ne0$
  use the preceding line calculation in the shortened space.
  At $k\ge4$ these terms cancel the fixed-plane term. At $k=3$
  the shortened chain has length four, so together with the
  fixed-plane term they contribute
  $q(1+q(a'-b')-P_\tau)$, in addition to F on three symmetries.
- For $j\ne0$ normalize $j=1$. Then
  $X=y+\alpha v_2+C p_1+D p_2+\lambda v_1$ with
  $(C+D)^2+C+D=Q(y)$. There are $1+\tau$ choices of $C+D$.
  For each of the q choices of $\alpha$, quotienting generators
  by multiples of $TX$ leaves q choices per solution. In the first
  reduction by $TX$, the image of X has a nonzero singular
  component in the fixed plane, plus a multiple of $v_1$.
  The second reduction leaves a cyclic quotient, by the same
  top-vector correction. Thus the contribution is $q^2(1+\tau)$.

For $k\ge4$ removing $+2$ therefore subtracts $q^2(1+\tau)$,
as required. At $k=3$ the extra term is $\tau G(w')$, since
$\binom{s'}2+c'+d'=1$ in rank two. This proves the induction
step whenever $a+c>0$.

### A full-cycle check

Independently, a positive r-cycle gives 1. Let L be a stable
singular r-space and $j=\dim(L\cap S)$. Its chain projection is
the bottom $r-j$ layers. For $j=2$ the intersection contains z
and is a maximal singular plane, with $1+\tau$ choices. It is its
own perpendicular in S, so the other part is exactly the bottom
$k-1$ layers. For $j=1$ the intersection is the line of z, and
modulo it the graph into the fixed plane sends the top of the
bottom k layers to a vector of norm one, with $q-\tau$ choices.
Both cases have two GL blocks, hence weight $1-q$ by the same
hook calculation as above. For $j=0$ a graph sends $v_{k+1}$
to $X=A h_1+B' h_2+C p_1+D p_2$. We need $A+B'=1$ from
$Q(TX)=1$, and $Q(X)=Q(v_{k+1})$. The cross pairing is then
automatic since $B(X,TX)=Q(TX)$, and the lower layers impose
no further equations. Given A and $C+D$, the second equation
is linear in C with coefficient one. These $q^2$ graphs have
one GL block. The residual plane always contributes one, giving
$q^2+(1+\tau+q-\tau)(1-q)=1$.

### Two centralizer estimates

We give the independent determination on $a=c=0$. For each fixed
ambient sign take both short signs, changing the long sign as needed.
These two classes are disjoint for $k\ge3$. Of the line quotients
above, precisely q have type $[2k,1,1]$, all with marked plane
sign $\tau$, whereas the shortened type is $[2k-2,2,2]$.

The short action has connected-group centralizer of order $q^2$.
Indeed $\mathrm{SO}_4^+(q)$ and $\mathrm{SO}_4^-(q)$ in even
characteristic have the tensor descriptions
$\mathrm{SL}_2(q)^2$ and $\mathrm{SL}_2(q^2)$ (conjugate tensor
factors) used in the rank-two check above. This follows also from
the two simply connected factors of $D_2$ since the central kernel
has only the identity geometric point. A single active tensor factor
would have totally singular fixed space. Here the fixed space
contains $p_1$, so both factors are regular, with one rational class
in the indicated group. Their centralizer orders follow from the
upper unitriangular groups. Each short symmetry centralizes the
action and is outer. Any stable cyclic summand of length $2k$
projects isomorphically to the long chain by height, hence is a
graph determined by one top image in S. Counting possible graphs
and the stabilizer of the given decomposition gives

$$
 |C_H(u)|\le q^4(2q^{k-1})(2q^2)/2=2q^{r+4}.
$$

The final division uses the outer element u itself. Denote the
two true columns by $Q_\tau$. Bessel thus bounds
$\mathbb E[tQ_\tau^2]$ by $2q^{r+4}$. Applying it to half the
difference of the two **scaled class indicators** also gives

$$
 \mathbb E\left[t\left((Q_+-Q_-)/2\right)^2\right]\le q^{r+4}.
$$

Here integrality of the torus values follows as in the cyclic lemma,
since odd powers preserve the individual cyclic classes.

For transparency the needed polynomial moments for $r\ge4$ are

$$
 \begin{array}{c|cc}
 &F&G\\ \hline
 \mathbb E[\cdot]&1&0\\
 \mathbb E[b\,\cdot]&(1-q)/2&0\\
 \mathbb E[t\,\cdot],\ \mathbb E[tb\,\cdot]&0&0
 \end{array}
 \qquad
 \mathbb E[t F^2]=\mathbb E[t G^2]=q^{r+4},\quad
 \mathbb E[tFG]=0 .
$$

One way to verify the table is to expand in falling factorials.
For weighted degree at most r (weights $1,1,2,2$) the functional
$\mathbb E[t\,\cdot]/q^r$ on such products replaces each
$(x)_j$ by $\lambda_x^j$, with

$$
 (\lambda_a,\lambda_b,\lambda_c,\lambda_d)=
 ((1-q^{-1})/2,(1+q^{-1})/2,(1-q^{-2})/4,(1+q^{-2})/4).
$$

This follows by deleting marked cycles. The ordinary average uses
the same tuple at $q^{-1}=0$. In detail, put
$X_x=x-\lambda_x$ and $Y_x=(x)_2-2\lambda_x x+\lambda_x^2$.
Use X for all four counts and Y only for the singletons. For the
weighted functional they have zero mean, zero mutual pairing and
squared norms
$\mathbb E[tX_x^2]/q^r=\lambda_x$ and
$\mathbb E[tY_x^2]/q^r=2\lambda_x^2$.
In these coordinates $F/q^2$ and $G/q^2$ equal
$(Y_a+Y_b)/2+X_c$ plus respectively
$-X_aX_b-X_d$ and $X_aX_b+X_d$. The two pieces are orthogonal
with squared norms $1/2$ each. This gives the weighted identities,
including orthogonality to b.

Write $D_\tau=Q_\tau-F-\tau G$. For either error D the line moments
and the saturated columns above give

$$
 \mathbb E D=\mathbb E bD=\mathbb E tD=\mathbb E tbD=0.
$$

On its support $a=c=0$ put $L=\binom b2+d$. There

$$
 A=t/q^r=1+b/q+L/q^2+O_r(q^{-3}),\qquad
 F=1-qb+q^2(b^2-b-L),\quad G=q^2(L-b).
$$

With the ordinary mean-square norm, subtracting the first two
terms of A in $\mathbb E AD=0$ and the constant in
$\mathbb E bAD=0$ gives
$|\mathbb E LD|+|\mathbb E b^2D|=O_r(\|D\|/q)$.
Thus $|\mathbb E[A(F+\tau G)D]|=O_r(q\|D\|)$.
Bessel and the exact norm of the proposed column imply
$\mathbb E AD^2\le -2\mathbb E[A(F+\tau G)D]$. Since $A\ge1/2$
for large q, each error is $O_r(q)$, pointwise as well.

### Congruences and the elliptic terms

First $Q_\tau(w)\equiv1\bmod q$. In the rational line parabolic
write the element as a Levi part l fixing a hyperbolic pair, times
a radical translation. The radical is the additive group of the
middle space (the quadratic entry in the usual matrix is determined
by the translation). In a virtual representation only l-fixed
additive characters contribute to the trace. The line scalars
commute with l and act transitively on the nonzero characters of
each rational dual line, so the trace on the corresponding weight
spaces is constant. The sum on such a line changes from $q-1$
to either $q-1$ or $-1$ on inserting the translation. Thus the
change is in q times the algebraic integers. Successively removing
translations along stable singular lines reduces the element to
a symmetry with fixed planes. Indeed one first shortens the long
chain to a symmetry and then reduces S by z. All steps can be
performed in the original group, extending by the identity on
previous hyperbolic pairs. At the symmetry the signed order formula
is 1 modulo q. This proves the integer congruence, hence $q\mid D$.

Now take $\tau=-1$ and let $u_0$ act trivially on S, retaining the
same long block. Write $J=Q_w(u_0)$. Its centralizer in H has
order $O_r(q^{r+8})$ by the same graph bound with
$|\mathrm O_4^-(q)|=O(q^6)$. Thus $J=O_r(q^4)$ by Bessel.
Average the virtual trace of $u_0$ over the upper unitriangular
group in $\mathrm{SL}_2(q^2)$. All its nonidentity elements give
$Q_-$ by the tensor calculation, so $J\equiv Q_-\pmod{q^2}$.
We next average over its two odd order tori. We only need
$a=c=0$. The following table lists the nonidentity elements,
with x an eigenvalue on the natural two-space over the extension.

| Order of torus | Condition on x |   Number | Trace at the product with $u_0$ |
| -------------- | -------------- | -------: | ------------------------------: |
| $q^2+1$        | all            |    $q^2$ |                            $4d$ |
| $q^2-1$        | $x^{q-1}=1$    |    $q-2$ |                             $0$ |
| $q^2-1$        | $x^{q+1}=1$    |      $q$ |                       $2b(1-q)$ |
| $q^2-1$        | remaining      | $q^2-2q$ |                             $0$ |

Indeed in S the two reciprocal pairs have representatives
$x^{q+1},x^{q-1}$. For the first torus both exponents are coprime
to the order of x, and double Frobenius inverts the eigenvalues.
This gives one negative double with four phases. For the second
torus the split pair cannot match when nontrivial, since $a=0$.
When it is trivial the negative singleton has two phases and
leaves a split identity plane, with value $P_+=1-q$. These are
the mixed torus weights of DM, Proposition 2.5(ii). In particular
the averages are rational algebraic integers. Consequently

$$
 J\equiv4d\bmod(q^2+1),\qquad
 J\equiv-2qb(1-q)\bmod(q^2-1).
$$

The moduli are coprime. A simultaneous representative is
$P=b(1-q)(1+q^2)+2d(1-q^2)$.
Thus $J=P+N(q^4-1)$ for a **bounded integer** N at fixed rank.
Reduction modulo $q^2$ gives $D_-\equiv b+2d-1-N$.
Since $q\mid D_-$, this bounded right hand side vanishes for
large q. Then $q^2\mid D_-$ and the linear bound forces $D_-=0$.

Finally suppose there are arbitrarily large fields with $D_+\ne0$.
Along a subsequence $D_+=qB$ for a fixed nonzero integer vector B
by the bound and divisibility. The equations
$\mathbb E AB=\mathbb E bAB=0$ now hold coefficientwise in
$q^{-1}$. In particular the constant and linear coefficients of
$\mathbb E[A(L-b)B]$ vanish, by taking the coefficients through
degree two of both equations on this support. Hence
$\mathbb E[AGB]=O_r(1)$. But the half-difference inequality with
$G+qB/2$ gives
$q^2\mathbb E[AB^2]/4\le -q\mathbb E[AGB]$, impossible.
This proves the formula for every sufficiently large even q at fixed r.

### Small fields and repeated cycles

The [extension and inversion argument](#passing-to-every-even-field)
applies with a slight change to the separating set. The line and
plane descents already cover every w having $+1$ or $+2$ by
induction. For the remaining positive lengths $j\ge3$ use a
primitive character of order $q^j-1$. Its Frobenius orbit has
length j, disjoint from its inverse since $q^j-1>q^{j-1}+1$.
Use the negative characters of orders $q^j+1$ as before. These
orders are distinct across different signed lengths in this range,
including at $q=2$. Use one GL or unitary factor per signed
length with its multiplicity, varying the partitions independently.
The residual plane has the complementary Witt type. The connected
congruence and the positive symmetry value therefore transport
each actual extension trace. The marks of both short planes persist
under odd-degree extension. All the upstairs Green entries are
now known, so the same invertible tensor of ordinary type-A tables
recovers each entry downstairs, including repeated lengths.
This completes the induction in both Witt forms.

## A cyclic block and paired length-two chains

Here is a separate deduction for the short summand $W(2)$. Take any
even q and $u=C_{2k}\perp W(2)$ in either Witt form. Put $r=k+1$,
so the space has dimension $2r+2$. For **every** signed type w of
rank r let $a,b,c$ count its $+1,-1,+2$ cycles respectively. Then
for $k\ge1$ the raw twisted Green trace is

$$
 \begin{aligned}
 Q_w(u)=J(w)={}&1+q(a-b)\\
 &+q^2\big(a(a-1)+b(b-1)+2c-1\big)\\
 &+q^3(a-b)(a+b-2).
 \end{aligned}
$$

In particular, an elliptic type with b negative singletons gives
$1-bq+(b^2-b-1)q^2+b(2-b)q^3$. The other negative lengths do
not enter. The proof uses rational parabolic descent, followed by
an exact norm comparison at the given field size.

### The paired space and the full positive cycle

Write $T=u-1$ and model $S=W(2)$ by pairs $(p,h)$ of vectors in
$\mathbb F_q^2$ with $Q(p,h)=[p,h]=\det(p,h)$ and $T(p,h)=(h,0)$.
This is the split determinant space with one active transvection
factor. Its fixed plane $Z=\{(p,0)\}$ is totally singular. In the
long chain choose $Tv_i=v_{i-1}$, $v_0=0$, $Q(v_k)=1$ and write
$V_j=\langle v_1,\ldots,v_j\rangle$. As in the
[positive-cycle descent](#descent-by-a-positive-cycle),
$V_j^\perp=V_{2k-j}$ within the chain and $V_{k-1}$ is totally singular.

First check a full positive r-cycle independently for $k\ge2$.
A stable singular r-space L projects to $V_{r-j}$ where
$j=\dim(L\cap S)$.

- If $j=0$, a graph into S sends $v_k=Tv_{k+1}$ into Z, which
  cannot cancel $Q(v_k)=1$.
- If $j=1$, choose one of the $q+1$ lines in Z. Its perpendicular
  quotient in S is a fixed split plane. Indeed for the line
  generated by $(h,0)$ a basis is $(p',0),(0,h)$ with $[p',h]=1$.
  The graph modulo the line kills $V_{k-1}$ and sends $v_k$ to one
  of $q-1$ vectors of norm one. The lift has two Jordan blocks,
  since the chain still has length k and $T^2 S=0$.
- If $j=2$, the intersection equals its perpendicular in S, so
  L is the direct sum of $V_{k-1}$ and that plane. The plane is
  either Z, giving three blocks on L, or a cyclic plane generated
  by $(0,h)$, giving two. Indeed a singular generator with nonzero
  h has p proportional to h and one can subtract a multiple of its
  T-image. This gives $q+1$ cyclic planes.

The quotient of L contributes one. For the GL cycle the weights
with two and three blocks are $1-q$ and $(1-q)(1-q^2)$. To see the
second value, use the [alternating hook calculation](#descent-by-a-positive-cycle).
With three blocks the augmentation on lines has trace $q^2+q$.
By the [type-A induction rule](harish-chandra.md), inducing the
trivial character times the Steinberg character from
$\mathrm{GL}_{r-2}\times\mathrm{GL}_2$ gives this augmentation and
the hook $(r-2,1,1)$, by adding a vertical two-strip. Only planes
in the kernel of T contribute, with weight q each. Thus the latter
hook has trace $q(q^2+q+1)-(q^2+q)=q^3$, and higher hooks vanish
by dominance. Summing the counts gives

$$
 Q_{(+r)}(u)=\big((q+1)(q-1)+q+1\big)(1-q)+(1-q)(1-q^2)=1-q^2.
$$

The [two-symmetry calculation](#a-full-cycle-check) gives 1 on
the same natural partition.

### Two parabolic recurrences

Let $Q_r(w)$ denote the actual paired column and put
$P(w')=1+q(2a'-1)$ for the [split fixed plane](#a-cyclic-block-and-a-fixed-plane)
on the remaining cycles. First take $k\ge2$. The fixed space
$K=V_1\oplus Z$ is totally singular. Its bottom line $V_1$ shortens
the chain by two. The other $q(q+1)$ lines have generators
$(h,0)+\alpha v_1$, with h taken once per projective direction.
Modulo this line a fixed split plane is spanned by
$(p',0),(0,h)+\alpha v_2$ with $[p',h]=1$. The first vector is
singular even when $Q(v_2)\ne0$. The complement is cyclic of length
$2k$, since one can correct the top $v_{2k}$ by a vector in S to
be perpendicular to the line, and its last T-image $v_1$ survives.
Consequently

$$
 Q_r(+1,w')=Q_{r-1}(w')+q(q+1)P(w').
$$

For a positive double take $k\ge3$, so $Q(v_2)=0$. The fixed
planes in K containing $V_1$ give $q+1$ split-plane quotients,
by reducing by $V_1$ first. The other $q^2$ are graphs from Z into
$V_1$. They leave a cyclic quotient by the same top correction,
now prescribing both pairings on Z. These planes have GL weight
$1-q$.

A cyclic plane has weight one and generator
$X=\alpha v_2+\lambda v_1+(p,h)$ with $TX\ne0$ and $[p,h]=0$.
These conditions suffice since $TX$ is singular and
$B(X,TX)=Q(TX)$.

- For $h=0$ normalize $\alpha=1$ and remove $\lambda$ modulo $TX$.
  Reduce by $V_1$ first. The choice $p=0$ shortens the long chain
  by four. Each of the other $q^2-1$ choices leaves a split-plane
  quotient by the preceding line calculation.
- For $h\ne0$ fix its projective representative. Subtract a multiple
  of $TX$ to set $p=0$, leaving q choices each for $\alpha,\lambda$.
  After reducing by $TX$ the new line has a nonzero component
  $(0,h)+\alpha v_2$ in the displayed plane and a multiple of $v_1$
  in its cyclic complement. Correct the top of that complement by
  a plane vector to pair to zero with the new line. The last T-image
  survives, giving a cyclic quotient.

Thus

$$
 \begin{aligned}
 Q_r(+2,w')-Q_{r-2}(w')
 &=(1-q)((q+1)P(w')+q^2)\\
 &\quad +(q^2-1)P(w')+q^2(q+1)=2q^2 .
 \end{aligned}
$$

Both differences agree with J by substitution.

### Base cases and elliptic determination

At $r=2$ the [five averages](#five-green-averages-and-their-transport)
are $1,0,1+q,1-q,q(q+1)$ because the short cyclic symmetry is
nonsingular on its fixed line. Their unique solution on
$(+1,+1),(+1,-1),(-1,-1),(+2),(-2)$ is
$(1+q)^2,1-q^2,(1-q)^2,1+q^2,1-q^2$, respectively, as in J.

At $r=3$ use line descent. On the five remaining types
$(-3),(-2,-1),(-1,-1,-1),(+2,-1),(+3)$ use the same
[invertible system](#line-and-plane-descent) with rows $1,e,b,t,tb$,
where $t=t_w$. The moments are $1,0,(1-q+q^2)/2,0,0$. Indeed K
is now totally singular of dimension three, giving the negative
line moment, and the single chain and chain with a nonsplit fixed
plane attain equality in Bessel. Both are disjoint from u. The
determinant before Weyl weights is $-24q^2(q+1)$. Substitution
of J gives those moments, with remaining entries in order

$$
 1-q^2,\quad 1-q-q^2+q^3,\quad 1-3q+5q^2-3q^3,\quad
 1-q+q^2+q^3,\quad 1-q^2 .
$$

Now let $r\ge4$ and assume the result at smaller ranks.
The error $D=Q_r-J$ is supported on $a=c=0$ by the two recurrences.
For the same ambient form let $B_0=F+G$ be the proved two-symmetry
column with split short space. On this support one has

$$
 J=(1-q)(B_0+q).
$$

The single-chain column 1 and $B_0$ both attain equality in the
[torus Bessel inequality](#two-centralizer-estimates). Their
scaled class indicators thus belong to the span of the twisted
torus inductions. Their classes are disjoint from u, by the
dimension of the fixed space in the first case and the nonzero
quadratic restriction there in the second. Hence $Q_r$ is
orthogonal to both for weight $t_w/z_w$.

Use the [centered factorials](#two-centralizer-estimates) for
$\mathbb E[t\,\cdot]/q^r$. Direct expansion gives

$$
 B_0/q^2=Y_a+Y_b+2X_c,\qquad
 J/q^2=(1+q)Y_a+(1-q)Y_b+2X_c.
$$

All products have weighted degree at most four. With
$\lambda_a=(1-1/q)/2$, $\lambda_b=(1+1/q)/2$ and
$\lambda_c=(1-1/q^2)/4$ we obtain $\mathbb E[tJ]=0$ and

$$
 \begin{aligned}
 q^{-r-4}\mathbb E[tJB_0]
 &=2(1+q)\lambda_a^2+2(1-q)\lambda_b^2+4\lambda_c=0,\\
 q^{-r-4}\mathbb E[tJ^2]
 &=2(1+q)^2\lambda_a^2+2(1-q)^2\lambda_b^2+4\lambda_c=q^2-1.
 \end{aligned}
$$

For the matching upper bound, the short centralizer in the full
orthogonal group has order $q|\mathrm{SL}_2(q)|=q^2(q^2-1)$.
Indeed exactly one tensor factor is active in the determinant
model, with centralizer of order q there. The other component
exchanges the factors, so cannot centralize this action. As in the
[graph estimate](#two-centralizer-estimates), a long cyclic summand
in the centralizer orbit is a graph given by one top image in S.
There are at most $q^4$ graphs. The decomposition stabilizer has
the product of the two block centralizer orders. Dividing by two
since u is outer yields

$$
 |C_H(u)|\le q^4(2q^{k-1})q^2(q^2-1)/2=q^{r+4}(q^2-1).
$$

The error is orthogonal to 1 and $B_0$, hence also to J by its
support. Bessel now gives

$$
 \mathbb E[tJ^2]+\mathbb E[t|D|^2]
 =\mathbb E[t|Q_r|^2]\le |C_H(u)|\le \mathbb E[tJ^2].
$$

All weights are positive, proving the formula and the centralizer
order. At $r=3$ direct summation of the base case gives the same
norm and the graph bound still applies. This argument works at each
even q, including repeated cycles and $q=2$.

## Inverting the elliptic cuspidal coefficients

This is a separate argument on the **character** side. Let f be
either extension of a cuspidal unipotent row on the fixed dual
core. Put $k(w)=\langle f,R_w(1)\rangle$ in the coset inner
product. The extension sign is still free. The coefficients are
integral by simultaneous action on the virtual representation,
with parity equal to the corresponding connected coefficient
after appending the complementary plane.

A positive cycle forces $k(w)=0$ by the rational parabolic
factorization above. Its unipotent radical has no fixed vectors
in the cuspidal representation. Orthogonality to 1 and to
$U_-$ then gives
$\mathbb E k=\mathbb E[p_- k]=0$ on the remaining partition
columns. Whenever the integral kernel is one-dimensional,
take its primitive generator v. An odd connected multiplicity at one column
forces a nonzero multiple. If $\mathbb E[v^2]=1$, Bessel and the
unit norm of an extension on the coset force $k=\pm v$.
Equality also proves $f=A(k)$ on the entire component. In particular
no unknown nonuniform term can be added to this inversion.

For split $D_4$, the cuspidal symbol is $(0,1,2,3)/\varnothing$.
The connected coefficient on $(-3,-1)$ is odd. By
[Asai's rule, Theorem 3.2(b) in Lübeck–Malle](https://arxiv.org/pdf/1508.01627v4#page=7)
there is exactly one 3-cohook. It leaves $(0,1,2)/(0)$,
equivalent to $(0,1)/\varnothing$ on the anisotropic plane.
The cohook sign and the D sign are both negative. The implementation
also obtains this parity directly from the connected Fourier matrix.
The same three partition columns as above give $v=(4,-2,1)$,
with $16/48+4/8+1/6=1$.

**Ordering.** Only now evaluate at the rational symmetry with the
DM normalization above. For $-v$ the trace is

$$
 \prod_{i=1}^3(q^{2i}-1)
 \left(\frac{4}{48(q+1)^3}
       -\frac{2}{8(q^2+1)(q+1)}
       +\frac{1}{6(q^3+1)}\right)
 =\frac{q^2(q-1)^2(q^3-1)}2.
$$

Thus extension 1 has coefficients $(-4,2,-1)$ for all even q.
The opposite extension negates the whole function. The calculation
uses the specified rational torus extensions and fixes the remaining
sign by positivity, independently of any preferred sheaf structure.
On a marked negative degree-three regular orbit and the complementary
symmetry plane the trace is $-1$, since the six phases cancel
$z_w=6$. On either $[6,1,1]$ label it is zero by the two moments.
On $C_4\perp W(2)$ the [three elliptic entries](#base-cases-and-elliptic-determination)
with weights $-4/48,2/8,-1/6$ give $q^2(q-1)/2$ for extension 1.
The free-factor argument transports this core to larger ranks in
either form, with the same sign convention at a symmetry.

## Scope of the moment argument

The two-moment kernel has higher dimension for larger cuspidal
sources. General invariant rows can have contributions orthogonal
to the torus span. The [ordinary matrix](#ordered-extensions-in-characteristic-two)
determines the full row, including those contributions.

On the element side, the [paired proof](#a-cyclic-block-and-paired-length-two-chains)
uses two facts beyond descent. On the unresolved types its candidate
is a linear combination of **saturated** columns, and its squared
norm exhausts the centralizer bound. For a general summand list
the five averages alone supply neither conclusion. For instance
the [positive three-cycle calculation](#the-positive-three-cycle-on-a-four-chain-with-split-fixed-complement)
needs an additional parabolic count. In folded rank three
one can change $Q_w/z_w$ by a multiple of $(1,-1,-1,1)$ on
$(+3),(-3),(+2,-1),(-2,-1)$ without changing any of the five
averages. Indeed $a=0$ throughout, b takes values $0,0,1,1$,
and the determinants are $1,-1,1,-1$. More generally a nonzero
error supported off the descended types and
orthogonal to every known saturated column requires further data
unless the norm comparison rules it out. Knowing a Green column
also supplies no new cuspidal extension coefficients without a
separate character-side argument. The [principal comparison](outer-principal-comparison.md)
supplies the missing element-side information by a different method.

## The positive three-cycle on a four-chain with split fixed complement

Let q be any power of two. In split O₈⁺ take
$u=C_4\perp E_4$, with a split cyclic four-space and a split identity
four-space. In the [twisted torus convention](#twisted-tori-and-two-exact-green-values)
the individual Green entry is

$$
 \boxed{Q_{(+3)}(u)=(q^2-1)^2.}
$$

For the ordinary row with one positive degree-three factor, dual
partition (1) and trivial split residual plane, the extension positive
at a symmetry has this value times $\xi(1)$. The other extension
negates it. The ordinary label requires the six characters
$\xi^{\pm1},\xi^{\pm q},\xi^{\pm q^2}$ of the order $q^3-1$ torus
to be distinct. Such a character exists even at q=2. A primitive
character works since $q^3-1>q^2+1$.

This is a deduction for this marked class and torus. The published
inputs below fix the normalization. The invariant-space count gives
the polynomial. The evaluator uses this individual entry together with
the five certified averages. It checks the orthogonal summands and
both extension signs.

### Identifying the extension and the raw Green trace

Write $G=\mathrm O_8^+(q)$ and $H=\mathrm{SO}_8^+(q)$, the subgroup of
Dickson invariant zero. The stabilizer P of a totally singular
three-space has Levi quotient $\mathrm{GL}_3(q)\times\mathrm O_2^+(q)$.
Use the cuspidal $\gamma_\xi$ from the cubic torus on the first
factor and the trivial character on the second. Inflate and induce to G.
The residual plane admits a symmetry, so $G=HP$ and H is transitive
on these three-spaces by Witt extension.

By [Deligne–Lusztig, Theorem 7.1, Proposition 7.4, Proposition 8.2
and Theorem 8.3](https://publications.ias.edu/sites/default/files/Number27.pdf#page=39),
the cubic torus induction in GL₃ is cuspidal of degree
$D=(q-1)(q^2-1)$, with sign $(-1)^{3-1}=1$. Restriction of our
induction to H is the connected torus induction with character
$(\xi,1)$ and type $(+3,+1)$. Its sign is $(-1)^{4-2}=1$.
In the even signed permutation group the centralizer of the
three-cycle consists of rotations and simultaneous inversion of
the three slots and the last slot. The orbit hypothesis gives trivial
stabilizer, hence irreducibility. Thus the finite induction gives
one extension, without a multiplicity.

For precision on the outer component, take a rational symmetry
$\sigma$ on the last plane acting trivially on the two paired
three-spaces, and extend the torus character by value one at
$\sigma$. The same parabolic reduction is equivariant for the
simultaneous action in [Digne–Michel, Definition 2.4](https://arxiv.org/pdf/1502.06751#page=3).
Here is the argument in this case. In the connected algebraic group
choose a Borel inside the rational parabolic by taking, over the
algebraic closure, a Borel of GL₃ containing the cubic torus, the
connected plane torus and the parabolic radical. The symmetry
normalizes the chosen torus and Borel.
Project the induction variety $g^{-1}F(g)\in U_B$ to the translated
three-space. Its image consists of rational three-spaces. Over a
rational translate h write $g=h m v$ in Levi and radical coordinates.
The sole condition is $m^{-1}F(m)\in U_B\cap M$ for the connected Levi M,
with v arbitrary in the parabolic radical.

The radical is affine space. Its only compact cohomology is in top
even degree with trivial action of automorphisms. On a stable fiber
the simultaneous action on M gives the usual GL₃ action and the
inversion action on the plane torus. The latter permutes its rational
points and acts trivially on their constant functions, the chosen
isotypic space. More explicitly, for an outer element x fixing this
translate, the Levi action is left multiplication by the Levi image
of $h^{-1}xh$ followed on the right by $\sigma^{-1}$. The plane part
therefore acts by a translation composed with inversion. This proves
the outer trace formula

$$
 R_{(+3)}(\xi)(x)=\sum_{L:\,xL=L}\gamma_\xi(x|_L),
$$

where L runs over rational totally singular three-spaces, with one
term per space. On outer unipotents this equals $Q_{(+3)}$ by
[Digne–Michel, Proposition 2.5(i)](https://arxiv.org/pdf/1502.06751#page=4).
Indeed on the torus component a unipotent has trivial GL₃ projection.
There is no order-two stabilizer factor or additional torus phase.

For a symmetry each stable L lies in its mirror, since otherwise
L contains the nonsingular image of $\sigma-1$. Hence every summand
is D. The mirror has a nonsingular radical line for its polar form.
Projection gives a bijection of its singular three-spaces with the
Lagrangians of the six-dimensional symplectic quotient. Each vector
has a unique singular lift, and these lifts are linear on an isotropic
subspace by polarization. The number is
$(q+1)(q^2+1)(q^3+1)$, by counting incident lines and Lagrangians
recursively. This fixes the positive extension by a separate trace,
before evaluating at u.

### Stable three-spaces for the marked element

Write $T=u-1$ and take a cyclic basis $Tv_i=v_{i-1}$ with $v_0=0$.
Inside the chain put $V_j=\langle v_1,\ldots,v_j\rangle$. The polar
form B gives $V_j^\perp=V_{4-j}$ by adjunction, since the adjoint of T
is $u^{-1}-1$. Invariance of the quadratic form gives
$Q(v_i)=B(v_{i+1},v_i)$ for $i<4$. Thus $Q(v_1)=0$ and
$Q(v_2)\ne0$ by the nondegenerate pairing of the two middle layers.
Scale the chain to make $Q(v_2)=1$. The rank of T is three, so u is
outer.

Put $K=L\cap E_4$ and $j=\dim K$. Its dimension is at most two.
The projection of L to the chain is the unique invariant
$(3-j)$-space $V_{3-j}$ of the single Jordan block.

- If $j=0$, lifting $v_3$ and applying T puts $v_2$ in L, impossible.
- If $j=2$, then K is maximal singular in $E_4$ and
  $K^\perp=K$ there. Thus $L=\langle v_1\rangle\oplus K$ is fixed
  pointwise. There are $2(q+1)$ such planes K. In the determinant
  model of the split four-space they are the two rulings of the
  rank-one quadric, obtained by fixing either image or kernel.
- If $j=1$, choose one of the $(q+1)^2$ singular lines K of that
  quadric. A lift of $v_2$ forces $v_1$ itself into L. The remaining
  choice is $v_2+e$, with e modulo K in the hyperbolic plane
  $K^\perp/K$ of $E_4$ and $Q(e)=1$. There are $q-1$ choices from
  the equation $ab=1$. Each class gives exactly one singular L,
  of Jordan type (2,1).

A nonidentity element of the GL₃ line-parabolic radical is a
transvection. Its radical has order $q^2$, and cuspidality makes the
average zero. Consequently the type (2,1) weight is
$-D/(q^2-1)=1-q$. This also agrees with
[Green's formula as stated by Gorodetsky–Hazan, Theorem 2.1](https://arxiv.org/pdf/1707.07308v2#page=5).
Adding the two contributions gives

$$
 2(q+1)(q-1)(q^2-1)+(q+1)^2(q-1)(1-q)=(q^2-1)^2.
$$

This argument needs no bound on even q and uses only a single
positive three-cycle. It gives no formula for the other individual
torus types on this class.

### Independent checks and class names

Run `scripts/oracles/outer-o8-positive-cycle.g` with GAP 4.14.0
and CTblLib 1.3.11. The first check uses row vectors, the shift
above and the quadratic form

$$
 Q(x)=x_1x_4+x_2x_3+x_2x_4+x_2^2+x_5x_6+x_7x_8.
$$

This has the required split summands. The first and third basis
vectors span a singular plane in the chain. The script verifies
nondegeneracy and invariance, then builds stable singular flags by
adjoining lines in the kernel of the induced T on each perpendicular
quotient. It removes repeated spans by row reduction. This finds
every invariant space since a unipotent on it fixes a full flag.
The calculation uses no decomposition by the intersection with $E_4$.

| q   | Fixed singular lines | Type (1,1,1) | Type (2,1) | Type (3) | Weighted sum |
| --- | -------------------: | -----------: | ---------: | -------: | -----------: |
| 2   |                   19 |            6 |          9 |        0 |            9 |
| 4   |                  101 |           10 |         75 |        0 |          225 |
| 8   |                  649 |           18 |        567 |        0 |         3969 |

The second check uses the [full group table `O8+(2).2`](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctoorth2.tbl/#L868).
All positions are one-based. At q=2 the singular-line action has
degree 135 and rank three by Witt extension, with equal, perpendicular
distinct and nonperpendicular pairs. Thus its character is 1 plus
two distinct nontrivial irreducibles. A symmetry fixes 63 points
by the mirror quotient. Searching all pairs of degrees summing to 134
and both outer involutions gives exactly one match, rows 8 and 10
of degrees 50 and 84, with the symmetry in column 41 (GAP `2e`,
ATLAS `2F`). On outer order-four columns 43 through 47 this action
takes the values 11, 19, 3, 7, 3. The fixed lines of u are its
bottom line and two lifts of each of the nine singular lines of
$E_4$. Thus 19 singles out column 44 (GAP `4g`, ATLAS `4H`).

There are 2025 singular three-spaces at q=2. Count pairs of a maximal
singular four-space and a hyperplane in it. There are
$2(2+1)(2^2+1)(2^3+1)=270$ maximal spaces by the same line incidence
recursion, each with 15 hyperplanes, and two maximal extensions of
each three-space. Hence the induced degree is $2025D=6075$.
Only rows 66 and 67 have this degree. At the symmetry they give
405 and −405, so the positive extension is row 66. The independently
located column 44 gives **9 and −9** in that order. This checks the
sign and value without choosing a column from the proposed answer.

### Current public evaluator

The positive degree-three factor with trivial split residual plane
uses exactly this Green entry. Its formal character argument is one.
For this input the public evaluator returns the polynomial before
choosing q or a character exponent.

```ts
import { evenOrthogonalOuterCharacterExpression, rootdatum } from 'tschevie';

const value = evenOrthogonalOuterCharacterExpression(
  rootdatum('so', 8),
  {
    characteristic: 2,
    factors: [{ degree: 3, sign: 1, partition: [1], character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  },
  {
    kind: 'even-field',
    cycles: [],
    fixed: [
      { kind: 'cyclic', length: 4, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
  },
  1,
);
console.log(String(value.terms[0].coefficient));
console.log(value.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] }).value.toString());
```

```text
q^4 - 2q^2 + 1
9
```

The certificate accepts the same split identity four-space presented
as two nonsplit identity planes, and any order of these summands.
This case belongs to the full-positive-cycle family proved below.
The [principal comparison](#principal-green-values) also gives the negative
three-cycle and the other entries needed for the D₄ cuspidal extension.

## Outer Springer classes in characteristic two

The public `evenOrthogonalOuterSpringerData` operation supplies geometric
unipotent supports, component characters, rational representatives and
generalized Springer labels on the Dickson-odd component in either Witt
form. Use the natural SO or SO⁻ datum, with GL₁ and U₁ for the split
and nonsplit plane. The catalog reuses the symbol and partition
machinery of the connected providers.

[Lusztig, _Character sheaves on disconnected groups II_, 12.8–12.9 and
13.4–13.11](https://arxiv.org/pdf/math/0307268#page=45)
gives positive odd defects d, relative Weyl groups $B_{n-d^2}$, and cuspidal
supports (4d−2,4d−6,…,2). In particular the rational counts at n=5 and 9
are 20 and 185+1. The last singleton is supported on (10,6,2).

The geometric parameter is the natural Jordan partition together with
its epsilon-zero even sizes. This distinguishes, for example,
V(4)⊥V(2)² from V(4)⊥W(2), despite their equal natural partitions.
Class indices follow the symbol similarity order. Relative characters
use the library's ordered bipartitions. These indices do not assert an
external matrix-table numbering.

### Rational marks and their proof

For each support take the active Jordan sizes, consisting of its odd
sizes and the even sizes with epsilon one. Identify equal sizes, neighbors
at distance one, and even neighbors at distance two. Let the resulting
ordered clusters have generators $s_0,\ldots,s_{h-1}$. Lusztig 13.4 identifies
the SO-centralizer component group with the even-sum subspace of their
binary span. The catalog uses $g_i=s_i+s_{h-1}$, for 0≤i<h−1.

The rational block conventions come from
[Gonshaw–Liebeck–O'Brien, Theorem 3.1, Proposition 3.2(ii) and Lemma 3.3](https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=9).
A nonsplit cyclic block denotes $V_\alpha$, and a nonsplit odd paired block
denotes $W_\alpha$, with x²+x+α irreducible over the selected field. No numerical
α is chosen by the API. In F₂ one may take α=1; in F₄ that polynomial
with α=1 is reducible.

Here is the transport argument. Over the algebraic closure the marked
and unmarked block are isometric. The nonidentity component of their
block centralizer changes the rational Witt form under Frobenius
twisting. Its image in the full centralizer is the generator attached
to that block size. Orthogonal sums add these binary twists.
The published component relations identify precisely the size clusters
above. Split ambient Witt type imposes even total marking, so this
twist belongs to the displayed even-sum subspace. Conversely every
even-sum vector is realized by marking a block in each selected cluster.

Use the all-unmarked sum as split origin. In the nonsplit form first
[translate the full mark](#local-marks-and-green-factors) to even parity.
On that vector, the first h−1 cluster coordinates are the gᵢ coordinates
and the last coordinate is their parity. The rational
classification has exactly $2^{h-1}$ classes on this geometric support,
so these representatives are complete and distinct. The odd number
of cyclic blocks keeps them on the outer component. Conjugacy under
full O and under SO agrees there, since the centralizer contains the
outer element itself.

Both component elements and component characters use lexicographic
binary order, with the first coordinate most significant. The table
entry is (−1) to the binary dot product. The order-preserving
identification with symbol intervals is the one in Lusztig 13.6;
13.10 identifies the resulting bipartitions with the actual Springer
correspondence.

For example in the split form, (8,1,1) in rank five has representatives V(8)⊥W(1) and
$V_\alpha$(8)⊥$W_\alpha$(1). In rank nine the (10,6,2) columns are ordered as no marks,
marks on (10,6), marks on (10,2), marks on (6,2). The extra Springer
local system has symbol (0,4,8;∅) and component character
(1,−1,1,−1) in that order. The [cuspidal Frobenius calculation](outer-cuspidal-frobenius.md)
multiplies this vector by $q^8$ in the unit-norm Fourier convention.

## Full positive cycles with a four-chain

The following deduction covers every even q and n≥3. Put m=n−2 and
r=n−1. In split O₂ₙ⁺ take $u=V_4^\tau\perp E_{2m}^\tau$, with a
cyclic four-space and an identity space of the same Witt sign
$\tau\in\{1,-1\}$. The raw twisted Green value is

$$
 Q_{(+r)}(u)=(1-\tau q^m)\prod_{i=1}^{m-1}(1-q^{2i}).
$$

For the ordinary row with a positive degree-r factor, partition (1)
and trivial split residual plane, choose the extension positive at a
symmetry. Its value is

$$
 \left((\tau q^m-1)\prod_{i=1}^{m-1}(q^{2i}-1)\right)\xi(1).
$$

The opposite extension negates it. The ordinary row requires
$\{\xi^{\pm q^i}:0\le i<r\}$ to have size 2r. This character-domain
condition is separate from class existence. At r=2,q=2 that ordinary
toral family is absent, while the Green formula still applies.

### Proof of the formula and normalization

Use the rational parabolic stabilizing a singular r-space L, with
Levi quotient $\mathrm{GL}_r\times\mathrm O_2^+$. Extend the trivial
plane character by value one. The equivariant
[parabolic argument above](#identifying-the-extension-and-the-raw-green-trace)
gives one GL trace per invariant singular L, with residual factor one.

Let $\gamma_\xi$ be the actual GL cuspidal, of degree
$D_r=\prod_{i=1}^{r-1}(q^i-1)$. Its line-parabolic radical has order
$q^{r-1}$, and every nonidentity element there is a transvection.
Cuspidality makes its average zero, so
$\gamma_\xi(t)=-D_r/(q^{r-1}-1)$ at a transvection.
The elliptic induction is $(-1)^{r-1}\gamma_\xi$. Thus the two raw
weights needed below are $A_{m+1}$ and $A_m$, where

$$
 A_b=\prod_{i=1}^{b-1}(1-q^i).
$$

These also agree with
[Green's formula, stated in Gorodetsky–Hazan, Theorem 2.1](https://arxiv.org/pdf/1707.07308v2#page=5).

On the four-chain write $T=u-1$ and $Tv_i=v_{i-1}$. Its middle
vector $v_2$ has nonzero quadratic norm, normalized to one. Put
$K=L\cap E$ and $j=\dim K$. Projection to the chain is the unique
invariant (r−j)-space. Dimension at least three would put $v_2$ in L
by applying T, so only j=m and j=m−1 occur.

For j=m, E is split and $L=\langle v_1\rangle\oplus K$. The GL
action is the identity, of raw weight $A_{m+1}$. For j=m−1, L has
basis K, $v_1$, $v_2+e$, with e a norm-one vector in $K^\perp/K$.
This plane has sign τ and q−τ such vectors. The GL action has type
$(2,1^{m-1})$, of raw weight $A_m$.

Put $P_m=\prod_{i=1}^{m-1}(q^i+1)$. Counting incident singular
lines and flags in the identity space gives

| Identity space | Singular m-spaces | Singular (m−1)-spaces    |
| -------------- | ----------------- | ------------------------ |
| Split          | $2P_m$            | $\frac{q^m-1}{q-1}P_m$   |
| Nonsplit       | $0$               | $\prod_{i=2}^{m}(q^i+1)$ |

For τ=1 the weighted sum is

$$
 2P_mA_{m+1}+(q^m-1)P_mA_m=P_mA_{m+1}.
$$

For τ=−1 it is
$(q+1)\prod_{i=2}^{m}(q^i+1)A_m$. Both give the stated raw product.

Induction of the actual cuspidal has positive trace at a symmetry.
Every invariant L is fixed pointwise there and contributes its
positive degree. Multiplication by $(-1)^{r-1}$ therefore gives the
stated ordinary extension convention before evaluating at u.
This proves the formula and its normalization without a field-size
bound or an inference from a finite table.

The implementation adds this individual full-cycle entry, resolving
it before enumerating other torus types. The rank-25 test uses a
four-term budget. The general principal provider supplies the other entries.

At n=4 the ordinary polynomials are (q²−1)² and 1−q⁴. At n=5 they
are (q³−1)(q²−1)(q⁴−1) and −(q³+1)(q²−1)(q⁴−1), giving 315 and
−405 at q=2. Tests derive these independently from the two GL
restrictions and the stable-space counts.

### From a marked class to a supported ordinary value

```ts
import {
  evenOrthogonalOuterCharacterExpression,
  evenOrthogonalOuterSpringerData,
  rootdatum,
} from 'tschevie';

const G = rootdatum('so', 10);
const data = evenOrthogonalOuterSpringerData(G);
const point = data.classInfo({
  kind: 'even-field',
  cycles: [],
  fixed: [
    { kind: 'cyclic', length: 4, form: 'nonsplit' },
    { kind: 'paired', length: 1, form: 'nonsplit' },
    { kind: 'paired', length: 1, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
  ],
});
const value = evenOrthogonalOuterCharacterExpression(
  G,
  {
    characteristic: 2,
    factors: [{ degree: 4, sign: 1, partition: [1], character: 'xi' }],
    residual: { rank: 1, characterIndex: 0 },
  },
  point.parameter,
  1,
);
console.log(data.rationalClasses.length, point.componentClass);
console.log(String(value.terms[0].coefficient));
console.log(value.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] }).value.toString());
```

```text
20 1
-q^9 + q^7 - q^6 + q^5 + q^4 - q^3 + q^2 - 1
-405
```

## Principal Green values

Use the existing outer Springer data to request a raw Green value.
The bipartition lists positive cycles first and negative cycles second,
with total length n−1. The returned polynomial applies at every even q.
The input torus extension has value +1 at a symmetry. The ordinary
evaluator applies its own extension sign after this raw value.

```ts
import { rootdatum, evenOrthogonalOuterSpringerData, q } from 'tschevie';

const data = evenOrthogonalOuterSpringerData(rootdatum('so', 10));
const point = data.classInfo({
  kind: 'even-field',
  cycles: [],
  fixed: [
    { kind: 'cyclic', length: 4, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
    { kind: 'paired', length: 1, form: 'split' },
  ],
});
const raw = data.greenValue([[], [4]], point.parameter);
const expected = q.pow(3).neg().add(1).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1));
console.log(raw.equals(expected), raw.evaluate(2).toString());
```

```text
true -315
```

The catalog retains its rational component order and its separate
higher-defect Springer labels. Only the defect-one block enters
this operation. The matrix and requested entries are cached. The
optional third argument bounds the number of entries in the
principal matrix, defaulting to 100,000. Existing explicit columns
and certified averages still bypass that matrix when the ordinary
evaluator can use them. Class enumeration and external table
numbering have their existing APIs.

## Signed outer tori on mixed classes

For any $q=2^f$ with $f\ge1$, `evenOrthogonalOuterTorusExpression`
evaluates **one raw torus trace** on a Dickson-odd class in either Witt form.
Supply the same `kind: 'even-field'` class as for the ordinary evaluator.
The two lists of cycle lengths have total $n-1$. Give a character exponent
for each cycle in the supplied order, positive cycles first. A cycle of
length $j$ and sign $e$ has modulus $q^j-e$. The final inverted plane has
the complementary Witt form `planeForm`. Its coordinate is one and the
torus character extends with value $+1$ on its symmetry.

In a split space of dimension 14, a norm-one pair with multiplicity one
leaves a **nonsplit** one-eigenspace. Supply $V_\alpha(2)\perp W(5)$
there. The negative singleton can start at $y$ or $y^{-1}$, while the
positive five-cycle stays on the one-eigenspace.

```ts
import {
  evenOrthogonalOuterTorusExpression,
  Rational,
  rootdatum,
  symbolicConstant,
  symbolicElement,
} from 'tschevie';

const y = symbolicElement('y', { fieldDegree: 2, norm: symbolicConstant(1) });
const trace = evenOrthogonalOuterTorusExpression(rootdatum('so', 14), [[5], [1]], {
  kind: 'even-field',
  cycles: [{ element: y, length: 1, sign: -1, multiplicity: 1 }],
  fixed: [
    { kind: 'cyclic', length: 2, form: 'nonsplit' },
    { kind: 'paired', length: 5, form: 'split' },
  ],
});
console.log(trace.fixedRank, trace.fixedForm, trace.terms.length);
console.log(trace.terms[0].coefficient.toString());
console.log(
  trace
    .specialize({
      fieldSize: 2,
      eigenvalues: { y: new Rational(1, 3) },
      character: [1, 1],
    })
    .value.toString(),
);
```

```text
6 nonsplit 2
q^4 + 1
-17
```

Here the raw five-cycle polynomial is $1+q^4$. At $q=2$ the sum of the
two phases is $-1$. Omitting `character` uses the trivial weight.
`conditions` still apply when no cycle allocation exists. The optional
fourth argument `maximumTerms` bounds the point count and the size in
entries of a required local principal matrix. The default is 100,000.

### Local marks and Green factors

Write $\epsilon=0$ for split and $1$ for nonsplit. A reciprocal primary
$P$ has length $h_P$ on pairs, sign $e_P$ and multiplicity $m_P$.
The space for eigenvalue one has dimension $2m$ and Witt bit $\epsilon_1$,

$$
 m=n-\sum_P h_Pm_P,\qquad
 \epsilon_1=\epsilon+\sum_{e_P=-1}m_P\pmod 2.
$$

Form the full vector $b$ of [marked cluster parities](#rational-marks-and-their-proof)
on that space. In a second vector $\lambda$ count **all** cyclic summands
modulo two in each cluster. The parities of $b$ and $\lambda$ are
$\epsilon_1$ and one. Compute $a=b+\epsilon_1\lambda$ before dropping
the last bit. The catalog's `componentCoordinates` give these first
$h-1$ bits of $a$, and `parameter` represents the actual Witt form.
For $V(2)\perp W(5)$, $\lambda=(1,0)$, so $a=(c_5,c_5)$ depends
only on the mark of $W(5)$.

Each cycle either remains on this space or takes $k$ copies of a primary
with $j=h_P k$ and $e=e_P^k$. A departing cycle has $2h_P$ possible
starts. Equal slots are distinct, and the copies they consume are
indistinguishable. Multiply the translated principal Green entry on the
remaining slots by the raw GL or unitary Green entry for each partition
of return lengths $k$ at $q^{h_P}$. Each term pairs that coefficient
with the ordered point in `theta.argument`. This is Theorem 2.1 and
Corollary 2.2 of `papers/even/outer.tex` in the source distribution.

The connected twisted type D intersection cohomology normalization is a
separate calculation. These outer values use the defect-one $B_{m-1}$
pairing and the [principal Frobenius comparison](outer-principal-comparison.md).
An ordinary extension positive at a symmetry can require a further sign.

## Unit-normalized cuspidal sources

Use `evenOrthogonalOuterCuspidalSource(d)` for odd defects d≥3 at
source rank n=d² in either Witt form over every even q. The selector returns
the rank, characteristic and exact stalk exponent a=d(d²−1)/3 without
constructing a root datum or enumerating its classes.

```ts
import { evenOrthogonalOuterCuspidalSource, type OrthogonalOuterSummand } from 'tschevie';

const source = evenOrthogonalOuterCuspidalSource(3);
const fixed: OrthogonalOuterSummand[] = [
  { kind: 'cyclic', length: 10, form: 'split' },
  { kind: 'cyclic', length: 6, form: 'split' },
  { kind: 'cyclic', length: 2, form: 'split' },
];
const positive = source.unitNormalizedTrace({ kind: 'even-field', cycles: [], fixed });
const marked = source.unitNormalizedTrace({
  kind: 'even-field',
  cycles: [],
  fixed: [{ ...fixed[0], form: 'nonsplit' }, { ...fixed[1], form: 'nonsplit' }, fixed[2]],
});
console.log(source.rank, source.stalkExponent, String(positive), String(marked));
```

```text
9 8 q^8 -q^8
```

The default is split. Supply `source.unitNormalizedTrace(point, 'nonsplit')`
for the other form. The [Witt translation](#local-marks-and-green-factors)
moves the actual summand marks to the split frame before evaluation.
The value is q^a times the cuspidal component character, with a minus
for each marked staircase size congruent to 6 modulo 8. The
[proof and runtime convention comparison](outer-cuspidal-frobenius.md#runtime-stalk-convention)
fix the multiplier at +1. These values define a class function of unit coset norm.
It is zero on other valid unipotent supports at the same source rank.
Invalid rational marks and nonunipotent inputs reject.

At positive relative rank use `generalizedGreenValue` on the local
Springer catalog. The shared polynomial representation requires a safe
integer exponent, computed exactly before that check.

## Principal comparison and source projections

The [principal Green comparison](outer-principal-comparison.md) proves
the raw twisted torus formula on every marked outer unipotent class
of split O₂ₙ⁺ in characteristic two. Use $R=n-1$, the defect-one
systems in the public Springer catalog, and the Green pairing for
$B_R$ with $R^2$ positive roots. At the unmarked representative the
leading Frobenius scalar is $+q^{\dim\mathcal B_u}$ on every principal
multiplicity space. The component character supplies the change
at a rational twist. The proof compares disconnected induction
and the incidence complex, including the passage to small fields.

For example in rank five the full negative four-cycle on
$V(4)\perp W(1)^3$ has raw value $(1-q^3)(1-q^2)(1-q^4)$.
Marking the four-chain and one plane replaces $1-q^3$ by $1+q^3$.
The public Green method preserves this component order. The
ordinary evaluator uses the comparison in either fixed-space form.

At each odd-square source rank $n=d^2$, $d\ge3$, the
[rational flag comparison](outer-cuspidal-frobenius.md) fixes the
cuspidal multiplier at $+1$ with unmarked stalk $q^{d(d^2-1)/3}$.
The projection of this line in every principal torus row is zero.
The comparison also determines its coefficients in the split
rational flag module with a specified Hecke extension choice.
At rank nine those coefficients account for $5/8$ of its squared
norm. The six height-two rows supply the remaining $3/8$, each
with coefficient of magnitude $1/4$. In the nonsplit form the
fifteen flag rows and the one height-three row contribute
$15/16$ and $1/16$, respectively.
