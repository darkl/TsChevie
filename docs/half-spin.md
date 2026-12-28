# Half-spin characters on both rational cosets

Let $G$ be the split half-spin group of rank $n$ even, $n\ge4$, over an
odd finite field. A rational element of $G$ can have a geometric Spin
lift $\widehat s\widehat u$ with $F(\widehat s)=v\widehat s$ for the
central volume $v$ killed by the quotient. Such a class lies outside
the image of the rational Spin group. Two extensions that agree on
that image take opposite values on this coset.

Use the [full rational rows](spin-character-catalog.md#full-rational-half-spin-rows)
and [classes](half-spin-classes.md) to evaluate `row.value(column, marks)`
on both cosets. For a single signed difference, the `point` of a
nonlifting class supplies the transferred
partition, free phases and lift marks for `nonlifting(point)`.
Keep the row's flag transports and ordinary column in that same frame.

For a [quadratic orthogonal return](orthogonal-spin-return.md#equal-rows-and-half-spin-descent)
use `orthogonalSpinReturn(q, label).halfSpin` after inspecting the packet kind.
For two separate orthogonal factors with equal rows use
[`halfSpinForkCharacter`](#matching-orthogonal-forks).
Use `halfSpinCharacter(q, label)` with the [paired spectrum](paired-spin.md)
in dimension $2n$. The selector tests the rational dual point and its
negating component in the character lattice of $G$. Its `kind` tells
you what to evaluate.

| Kind         | Values                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `individual` | The component fails the lattice test. `ordinary` gives one irreducible row.                                                                                              |
| `domino`     | [Section 21](classical-theory/exceptional-slots.md) allows free exchanged four-sets with arbitrary common partitions and an optional self-opposite slot of empty 2-core. |
| `staircase`  | [Section 29](classical-theory/halfspin-cores.md) uses a slot $x^2=-\mu$ of staircase core $\delta_k$ with optional exchanged four-sets.                                  |

With additional [exchanged factors](spin-assembly.md#diagonal-orbits-and-extensions),
keep the full quotient column. The free determinant cut uses the scalar-adjusted
rational point and the tuple transport also sees the original geometric point.

For either pair, `ordinary` evaluates the sum $S$ on the quotient.
Use `lifting` for the ordered pair at a rational Spin lift and
`nonlifting(point)` for the difference $\Delta$ on the other coset.
On the latter, `values(point, column)` returns
$((S+\Delta)/2,(S-\Delta)/2)$. Supply the ordinary column of the same
element of the same quotient, either a mixed class or a connected
unipotent column at the selected rational semisimple class.

## A marked nonlifting class

Take $k=3$, $q=3$ and $\omega=\kappa(\mu)=-1$, where $\kappa$ is the
quadratic character. The semisimple vector part is an involution whose
two eigenspaces are exchanged by Frobenius. The positive space over
$\mathbb F_9$ carries the partition $(5,1)$ with both primitive signs
$-\omega$. The chosen order on the Spin image fixes the first
reference. The finite test below selects the extension at the second.

```ts
import { halfSpinCharacter, Rational } from 'tschevie';

for (const dualLift of [1, -1] as const) {
  const row = halfSpinCharacter(3, {
    dimension: 12,
    end: 1,
    dualLift,
    multiplier: new Rational(1, 2),
    exceptional: { phase: new Rational(1, 2), partition: [3, 2, 1] },
    blocks: [],
  });
  if (row.kind !== 'staircase') {
    throw new Error('Expected the two staircase rows');
  }

  const trace = row.nonlifting({
    fixed: { partition: [5, 1], signs: [1, 1] },
    free: [],
    lift: 1,
    spinor: 1,
  });
  console.log(row.calibration.sign, JSON.stringify(trace.difference.toCanonical(4)));
}
```

```text
1 [[6,["0","2"]]]
-1 [[6,["0","-2"]]]
```

The answers are $2iq^3$ and $-2iq^3$. In the same series the quotient
torus point below has a single free primary with unipotent partition
$(5,1)$. The signed difference vanishes, so the two entries coincide.

```ts
import { halfSpinCharacter, Rational, rationalSemisimpleClasses, ss } from 'tschevie';

const half = new Rational(1, 2);
const row = halfSpinCharacter(3, {
  dimension: 12,
  end: 1,
  dualLift: 1,
  multiplier: half,
  exceptional: { phase: half, partition: [3, 2, 1] },
  blocks: [],
});
if (row.kind !== 'staircase') {
  throw new Error('Expected a staircase');
}
const G = row.ordinary.group;
const semisimple = rationalSemisimpleClasses(G, ss(G, [half, 0, 0, 0, 0, 0]), 3);
const pair = row.values(
  {
    free: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [5, 1] }],
    spinor: 1,
    lift: 1,
  },
  { semisimple, selected: 0, unipotent: '51' },
);
console.log(pair.map((x) => x.toRationalPolynomial().toString()).join(', '));
```

```text
-q, -q
```

## Choosing the marks

Write $D_j$ for the even-sum lattice in $\mathbb Z^j$ and
$h_j=(1/2,\ldots,1/2)$. All phases are in turns.

- `quotient` is $\eta$ in $X_\eta=D_n+\mathbb Z(h_n+\eta e_1)$.
  It defaults to zero. `end` acts on the dual spectrum before
  `dualLift` chooses the logarithm $b$ or $b+e_1$. Both marks are
  signs. With `end: -1` the first coordinate is negated. An
  incompatible rational lift gives an error before torus evaluation.
- `lift` distinguishes the two kernel translates by $z$. Changing it
  multiplies the entries by $\omega$. `spinor` records the proper
  rational vector conjugator. Changing its sign interchanges the two
  rows at the given class. The staircase `referenceLift` selects the
  lift used to order the rows on the Spin image.
- `fixed` describes just the positive space over $q^2$. Give one
  determinant sign per distinct odd length in decreasing order,
  using the [Cayley convention](domino-spin.md). Omit it when both
  sign spaces are absent. The negative space is determined by Frobenius.
- In `free` specify one representative per reciprocal orbit under
  $a\mapsto-a^q$. Give the least degree $d$ of return up to inversion,
  its sign $\tau$ and the Jordan partition at that representative.
  The phase $\alpha$ satisfies $(q^d-\tau)\alpha=d/2\bmod 1$.
- For a nonzero term above the staircase or in the domino formula,
  `transportTuple` compares the ordered source with the local regular
  references at the indicated scalar positions. Use `transport` when
  that sign is constant. This includes the local determinant marks.
  For several surviving triangular flag models give the relative
  proper completions in `complete`. In the domino formula supply
  `family` and `completeMaximal` on the exchanged sign spaces. The
  first chooses the transported maximal family and the second marks
  the completed flag. Both covering positions occur when the sign
  spaces are present.

In the [common plane frame](ordinary-selection.md#returning-planes)
over the exchanged pair take `family` and `transportTuple` both
positive on the first position and negative on the opposite one.
Indeed the trace form of a square line over $\mathbb F_{q^2}$ has
nonsquare determinant over $\mathbb F_q$. The covering character
is applied separately. On $(3,1)$ with common primitive sign $a$
the two signed contributions therefore have ratio $-\omega a$,
where $\omega$ is the value of the central character on the vector
kernel generator. This agrees with the [joint stabilizer](half-spin-classes.md)
of the two class marks.

For a signed $j$-cycle of two-blocks a selected free orbit consumes
$j/d$ pairs of chains. A cycle on the exchanged sign spaces must have
even length. It contributes a **single** return over $q^2$ of length
$j/2$ with the same sign. Each of the two initial scalar signs gives a
position. The ordinary character uses the quotient lattice throughout.
The signed domino formula pairs $(qE-1)b$ with each covering position
before reducing its phase, where $E$ is the signed dual permutation.
Reducing each two-block weight modulo one first can change the value
on this coset.

For a staircase, the scalar character of the separating Levi is
trivial. Reversing one coordinate in each removed pair changes the
volume by $z^m$. As the rank drops by $2m$, the residual quotient
index stays $\eta$. Keep the marked first coordinate on the residual
factor. Use the [Section 25 coefficient](domino-spin.md#staircase-cores)
$C_m$, including the regular twist denominator. The residual ratio
is the sign from the following test times $2^{1-t/2}$, with
$t=\lceil k/2\rceil$. The matching inversion phases cancel.

### Transporting a staircase

The [ordinary selector](ordinary-selection.md#returning-planes) uses
the same ordered class for every row. Write $n=N+2(m+r+j)$, where
$N=k(k+1)/2>0$ is the residual rank, $m$ the size of the
two-quotient, $r$ the common orthogonal rank of matching forks
(zero if absent), and $4j$ the free dimension. Reduce indices
modulo two. The ambient killed volume has index $\rho=\eta+n/2$.
The residual calibration uses $\eta_0=\eta+j$ without forks and
$\eta_0=0$ with matching forks. Its volume has index
$\rho_0=\eta_0+N/2$. The common transport sign is

$$
  (-1)^{\rho+\rho_0}.
$$

In the [rotation convention](#one-multiplicity-suffices) the class
uses $\tau_\rho r_*$ on the residual chains, where $r_*$ denotes
the simultaneous reflection and $\tau_b$ has rotation logarithm
$(h_t+b e_1)/Q$. The induction uses $\tau_{\rho_0}r_*$.
For unequal indices reverse the first positive chain. The logarithms
then differ by $-2e_1/Q$. Conjugation by the rotation $-e_1/Q$
realizes this difference on the lifts and has nonsquare spinor
norm. When $Q=2$ the change is exactly the covering involution.
See Proposition 13.5 in `papers/odd/spin/spin.pdf`.

Thus a single removed $x$ pair changes the sign, while a free
four-space alone preserves it. A matching prefix of rank two
with $m=j=0$ gives $(-1)^\eta$. The lower-level quotient-torus
callback receives `residualVolume` for these comparisons. Give
an independent transport when using a different Levi origin.
The rotation test, scalar phases and class marks still enter
the value separately.

## Matching orthogonal forks

For square multiplier use `halfSpinForkCharacter(q, label)` when
both orthogonal factors have the same degenerate symbol.
Give their common row partition $\nu\vdash l$ as `partition`.
Each factor has rank $r=2l$. Optionally supply `exceptional`,
the partition $\lambda$ at $x^2=-\mu$, of even size $a$.
Every additional block of degree $d$ and size $m$ adds $2dm$ to the
half-spin rank $2r+a$. The [matching-fork theorem](classical-theory/mixtures.md#nonlifting-half-spin-coset-with-square-multiplier)
also includes the pure graph case $a=0$.

For example, take $r=2$ and $a=0$ in the first quotient over
$\mathbf F_3$. The vector lift has four coordinates of phase $1/4$.
The corresponding quotient point has a split linear return. Both
members have degree 40950. At its regular unipotent column the
two choices of simultaneous forks give opposite values.

```ts
import { halfSpinForkCharacter, Rational, rationalSemisimpleClasses, ss } from 'tschevie';

const phase = new Rational(1, 4);
const free = [{ degree: 1, sign: 1, phase, partition: [4] }] as const;
const h = new Rational(-1, 2);
for (const fork of [1, -1] as const) {
  const row = halfSpinForkCharacter(3, { partition: [1], dualLift: 1, fork });
  const group = row.ordinary.group;
  const semisimple = rationalSemisimpleClasses(group, ss(group, [h, 0, 0, h]), 3);
  const pair = row.values(
    { free, spinor: 1, lift: 1, transport: 1 },
    { semisimple, selected: 0, unipotent: '4(2)' },
  );
  console.log(pair.map((x) => x.evaluate(3).toBigInt()).join(' '));
}
```

```text
-2 1
2 -1
```

### Reading the orders

Normalize $c=1$, $x=i$ and take the logarithms $0^r,(1/2)^r,(1/4)^a$
in that order. The minus choice of `dualLift` adds $e_1$.
For `quotient: 1` reverse the first zero coordinate in the selected
frame. This keeps the point and changes the lattice test on the
exchange by one parity. In fact the exchange, including inversion
of all $x$ coordinates, gives an integer sum $-r-a$ after
subtracting the half vector from its displacement. The reversal
changes that sum by one. The resulting component preserves the
lift in $X_\eta$ for either quotient.

- On the image, `row.lifting.values(point, labels)[0]` is the stable
  pair in the [graph](graph-spin.md) or [mixed](mixed-spin.md) order.
  Use the matching point type according to `row.kind`. The two members
  in position 1 give one induced character by addition. It vanishes
  on the nonlifting coset.
- Off the image, `row.nonlifting(point)` gives the first difference.
  Supply the [marked class](#choosing-the-marks) and use `row.values`
  with its ordinary quotient column. The covering sign is $+1$.
  Changing the spinor mark interchanges the values. Changing
  `dualLift` or reversing **both** forks multiplies both values by
  $-1$. Doing both leaves them unchanged.

The first choice `fork: 1` receives $2\nu$ with multiplicity one
on both permutation parabolics. In the selected frames it has
split Weyl index 1, the index of the positive permutation class.
The split character difference on $2\sigma$ is then
$2^{\ell(\sigma)}\chi^{\nu}(\sigma)$. Its pairing with $\chi^{2\nu}$
is $+1$ by the two-runner rule. Together with total multiplicity
one this fixes the choice. The other choice has index 0 twice.

### Refinement and scalar transport

The selected cycles $\pi$ carry the quadratic scalar character.
In a nonlifting position the successive scalar phases on each
cycle satisfy $b_{j+1}=qb_j-1/2\pmod1$. The default extension
pairs $(q-1)/2$ with **all** these phases, by the sum $0+1/2$ of
the two dual coordinates. The resulting weight has even coordinate
sum since $r$ is even. Adding $(qE-1)e_1$ on this torus changes
the pairing by a half turn. With a residual group, setting
`scalarExtension: -1` therefore also negates the residual lift.
The two changes cancel. At $a=0$ the dual lift itself fixes this
character. Each `transportTuple` receives the chosen `refinement`
and all its scalars before the residual ones. A common primary
uses the combined Green function.

Only even parts of $\pi$ survive off the image. The diagonal
calculation (31.3) uses **all** permutation types, with the
regular sign $e_\pi$ and the ordered Spin matrix entry.
See `row.branching` for $L$ and its inverse, and `row.weights`
for the coefficients of $F_\pi$ in the first difference.
In $L_{\mu\nu}=c_{\mu_{\rm odd}\mu_{\rm even}}^\nu d_\nu$
the two partitions select alternate positions in $\mu$.
The Gram identity determines the absolute diagonal entries.
The Spin calculation supplies their signs.

## One multiplicity suffices

Here is a reduction of (29.2) in [the staircase sign test](classical-theory/halfspin-cores.md).
It gives a specific separating character, including its value on a
lift of the simultaneous reflection.

Work at residual rank $N=k(k+1)/2$. Let $\ell_i=2k-1-4(i-1)>0$ be
the $t$ chain lengths, so $t$ is even. The unipotent $u$ has two
copies of each length. Write $D$ for the orthogonal unipotent
centralizer dimension on one sign space. Put
$\gamma=\kappa(-1)\omega$, $Q=q-\gamma$ and
$\rho=(\eta+N/2)\bmod 2$. Choose orientations of the multiplicity
planes so that the rotation coordinates repeat $\ell_i$ times in
the natural frame. The chain signs in the lifting reference are
$+1,\omega$ on the two lines of each plane.

The quotient cocharacter lattice is dual to $X_\eta$.
Pairing with $h_N+\eta e_1$ shows that the killed volume has
logarithm $h_N+\rho e_1$. Each $\ell_i$ is odd. Restricting to the
rotation torus therefore gives the lattice
$L=D_t+\mathbb Z\tau$ with $\tau=h_t+\rho e_1$. Frobenius acts by
$q\gamma$, so $T=L/QL$ via division by $Q$ and
$A=T/T^2=L/2L$. The class $\tau$ has nontrivial obstruction. In $A$
put $c=2e_1$ and observe that $z=Qe_1=(Q/2)c$.

Let $r$ be the Spin lift at the all-reflection reference. It inverts
$T$ and satisfies $r^2=z^{N/2}$ by Clifford multiplication on the
negative space. Hence $J=\langle A,r\rangle$ is abelian of order
$2^{t+1}$ inside $K/T^2$. Take $d$ with $t/2$ entries $+1$ followed
by $t/2$ entries $-1$, reversing $d_1$ when $\rho=1$. Define

$$
 \chi(x)=i^{d\cdot x}\quad(x\in D_t),\qquad
 \chi(\tau)=1,\qquad \chi(r)=\xi,
 \qquad
 \xi=\begin{cases}1&\omega^{N/2}=1,\\ i&\omega^{N/2}=-1.\end{cases}
$$

Indeed $d\cdot x$ is even on $D_t$ and $d\cdot2\tau$ is divisible by
four. This gives a character on $A$ with $\chi(c)=-1$ and
$\chi(z)=(-1)^{Q/2}=\omega$, respecting the square of $r$.
Our positive nonlifting reference is $\tau r$ with $\tau$ represented
by the rotation $\tau/Q$. Use `lift: 1` and `spinor: 1` there and
$r$ as the lifting reference. All formulas here compare to this
choice before changing `referenceLift`.

Consider the scalar product of the restriction of (29.2) to $J$
with $\chi$. On $Ar$ the average over squares is redundant by
conjugation with $T$. The ordinary sum cancels there. In fact the
proper vector rotation by one generator on the first plane has
nonsquare spinor norm and conjugates $ar$ to $car$ modulo $T^2$.
The factor is the square of the lifted rotation since $r$ acts by
inversion. The ordinary torus sum is invariant under this diagonal
automorphism, whereas the difference changes sign.

On the lifting part of $Ar$, rotating the reflection by one step
switches the two square classes of its positive line. The two orbits
under rotations are exactly the parities of the rotation exponent,
since conjugating advances by two. The required common line sign
thus forces all parities equal. Modulo $2L$ this leaves $r,cr$:
the all-ones vector differs from $2\tau$ by an even vector and the
even vectors give just $0,c$. The values are
$\pm\xi 2^{t-1}q^D$ respectively. Their sum weighted by
$\overline\chi$ is $2^t q^D$.

For the other half, reflect the planes in an even subset $B$ in
the same lines as $r$. This proper isometry has spinor sign
$\omega^{|B|}=1$. Its Spin lift commutes with $r$ since the
corresponding negative subspace has even dimension. Conjugation
takes $\tau r$ to $(\tau+x_B)r$ where

$$
 x_B=-\mathbf1_B-2\rho[1\in B]e_1.
$$

Complementary subsets give the same class, since $x_B+x_{B^c}=-2\tau$.
Reduction modulo two shows there are no more coincidences. Together
with the $c$ translates these classes exhaust the nonlifting half.
The candidate with positive sign takes value $\xi 2^{t/2}q^D$ on
the representatives, and its negative on the translates. The
twofold counting and the two translates cancel in the weighted sum.
Writing $d'$ for the original balanced list, the correction in $x_B$
undoes the reversal at the first coordinate. Hence

$$
 \sum_{|B|\ {\rm even}}\chi(x_B)
  =\operatorname{Re}\prod_{j=1}^t(1+i^{d'_j})=2^{t/2}.
$$

Thus the signed contribution from this half is $\pm2^t q^D$.
The difference vanishes on the rotations. Write

$$
 R=\frac1{|T|}\sum_{a\in T}\overline{\chi(a)}S(au).
$$

Including the factor $1/2$ in (29.2), the two multiplicity traces
are $(R+2q^D)/4$ and $R/4$. The true one is an algebraic integer by
restriction to $J$ on the $T^2$-invariants. The two differ by
$q^D/2$, which is never an algebraic integer in odd characteristic.
This proves separation. In this calculation $R$ is rational as shown
below, so the two denominators are one and two. The returned
`calibration` includes $R$ as `rotationTrace`, both traces, the sign
and the order of the full quotient $K/T^2$.

### Computing the rotation trace

Represent a rotation of obstruction $e$ by phases
$(r_i+e/2)/Q$, with $0\le r_i<Q$ and $\sum r_i\equiv e\rho\bmod 2$.
There are two $z$ lifts per vector tuple and a twofold identification
by the volume. Since $S$ and $\chi$ have the same central character,
the factors cancel. Weight each tuple by
$i^{-d\cdot(r-e\rho e_1)}$ and divide the total by $Q^t$.
The other dual lift multiplies precisely the $e=1$ part by $-1$.
Group reciprocal phases by choosing $1-e\le r<Q/2$ and counting
distinct choices in each residue class modulo four by falling
products. For $e=0$ also allow the two fixed phases $0,1/2$.
This computation has no loop over field elements.

For clarity, the ordinary expansion used in this average follows
from the [covering torus sum](classical-theory/exceptional-slots.md).
A staircase is a 2-core, so by the rim hook rule its symmetric
character vanishes on any type with an even cycle. All remaining
cycles have sign $\gamma$. Assign cycles to reciprocal primary
blocks, with the product of their symmetric centralizer orders as
denominator by the multinomial formula. Use the ordinary linear or
unitary Green value on the assigned chain lengths. On a fixed sign
space double each length. Its planes have common Witt sign $\gamma$,
so the connected orthogonal centralizer order at $a$ planes is
$2^{a-1}q^{\dim C-a}(q-\gamma)^a$: its reductive part is the
product of the plane groups with total determinant one. This
extreme multiplicity of the factor $q-\gamma$ selects the
corresponding rational column.

For $b=(1/4,\ldots,1/4)$ a cycle of length $j$ at residue $r$ gives
the eighth root with exponent $\gamma j(2r+e)$ by pairing
$(q\gamma-1)/4$ with the phase. A free cycle also admits the
inverse direction. Reversing a plane to choose its reciprocal
representative introduces the integral shift of sign $\omega$
and reverses orientation since its chain is odd. With no fixed
space the number of inverse cycles must have parity $\eta$ plus
the number of plane reversals. Here $\eta$ is also the orientation
bit of the pure slot by (21.1). A fixed positive space absorbs the
orientation. A fixed negative space absorbs it with a factor
$\omega$ for a reversal, since inverting $1/2$ changes the lift by
$z$. With both spaces the two covering translates give $1+\omega$.

Finally for $e=0$ the total eighth-root exponent is zero modulo
four by the parity of $\sum r_i$. For $e=1$ there are no fixed spaces.
Each plane reversal changes the parity of its residue. Each inverse
cycle changes the total exponent by two modulo four. Their two
parity contributions cancel and the exponent is congruent to
$\gamma(N+2\rho+2\eta)=0\bmod 4$. Thus only rational signs remain.
The numerical field size enters this finite test exactly. The
ordered Green values retain their symbolic coefficients.
