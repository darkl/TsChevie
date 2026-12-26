# Ordered restrictions to Ω and Spin

Use `signedSpinInduction(q, product, point)` for an irreducible rational
parabolic induction with a quadratic self-twist on each factor. It returns
the difference $D=\chi_+-\chi_-$ on a marked class. The two eigenspaces
of the tensor involution give the order $+,-$. The same construction works
for $\mathrm{SO}\to\Omega$ and standard $\mathrm{GSpin}\to\mathrm{Spin}$
over every odd finite field.

- `difference` is exact in $\sqrt q$, with cyclotomic coefficients.
  The supplied field size fixes the Frobenius orbits, roots of unity and
  square classes. It leaves the Green and flag polynomials symbolic.
- `constituents(ordinary)` uses the ordinary value of the **whole**
  irreducible product at the same point to return $(\chi+D)/2,(\chi-D)/2$.
- `column(anchor)` gives $D(x)\overline{D(a)}$. Use a trace of the same
  row, cut and involution at $a$. Simultaneously reversing both orders
  leaves this product unchanged.

The [signed induction formulas](classical-theory/signed-induction.md)
describe the flag transform and the three kinds of primitive space. For
a [uniform covering character](faithful-spin.md), first check that its
ordinary value is the required sum. A uniform projection alone cannot
supply that input.

## A mixed class over the field of nine elements

Take the cuspidal $\mathrm{GL}_2(9)$ character with phase $5/80$ and a
trivial residual line. The negative four-space has partition $(2,2)$.
Choose a reference plane with ordered basis $(Lw,w)$, where
$L=(u-1)(u+1)^{-1}$ for the unipotent part $u$. The same plane works
after squaring. The frame sign stays positive because 2 is a square
in this field. The extra graph factor at the square is $q$.

```ts
import { signedSpinInduction, type SignedSpinProduct } from 'tschevie';

const product: SignedSpinProduct = {
  group: 'SO',
  linear: { factors: [{ degree: 2, partition: [1], character: 'b' }] },
  character: [5],
  residualDimension: 1,
};
const x = signedSpinInduction(9, product, {
  primary: [
    { eigenvalue: 1, partition: [1], signs: [1] },
    { eigenvalue: -1, partition: [2, 2], signs: [] },
  ],
  spinor: 1,
  complete: () => ({ spinor: 1 }),
});
const square = signedSpinInduction(9, product, {
  primary: [{ eigenvalue: 1, partition: [2, 2, 1], signs: [1] }],
  spinor: 1,
  complete: () => ({ spinor: 1 }),
});
console.log(x.difference.toSquareRootPolynomial().toString());
console.log(x.difference.evaluate(9).toBigInt(), square.difference.evaluate(9).toBigInt());
console.log(x.column(square).toRationalPolynomial().toString());
```

```text
-v^3 - v
-30n 270n
-q^4 - 2q^3 - q^2
```

In the first line $v=\sqrt q$. The [independent power-map comparison](classical-theory/signed-induction.md#independent-sign-checks)
uses columns 16 and 4 of the character table of $\mathrm{PSp}_4(9)$.
These determine a relative order. To align a published ordering, compare
at a single marked class with nonzero difference.

## Choosing the induction

Write $V=U\oplus W\oplus U^\vee$ with $\dim U=2m$ and
$\dim W=\dim V-4m$. Use a [GL primary label](type-a-character-values.md)
for `linear` and one dual residue in `character` per factor. Translation
of the spectrum by $1/2$ must preserve its partitions. Even when the
determinant stabilizer is larger, the quadratic subgroup is used.
The additive character uses the absolute trace. Its scale defaults
to the square class $+1$.

The default test for irreducibility is Corollary 16.7 of the manuscript.
It requires a single regular cuspidal orbit, $2m$ greater than the Witt
index of $W$, and the opposite character (including the scalar twist)
outside that orbit. For a separately proved irreducible product, such
as the disjoint cut of Proposition 16.6, set `irreducibility: 'certified'`.
This is an assertion by the caller. The self-twist and class checks
still apply.

In even dimension give `form` as `'split'` or `'nonsplit'`. The quadratic
determinant must be square. For example dimension 18 at $q=3$ requires
the nonsplit form. At $W=0$ also specify `maximalFamily` as $+1$ or $-1$
in the chosen orientation. For `group: 'GSpin'`, `scalarExponent` gives
the residual scalar character modulo $q-1$. Its parity gives the
`coveringSign` $\omega$.

In dimensions zero and one the residual trace at a spin point is the
scalar rule. In dimension two a torus row cannot have the required
nontrivial self-twist. In dimension at least three supply `residual`,
the ordered difference of a self-twisted residual row at the reference
point of each returned class. Supply a [starting pair](#starting-pairs-in-dimensions-three-to-six)
or a callback evaluating a [paired Spin row](paired-spin.md) or
a smaller product by `signedSpinInduction`. Keep the same field and covering character.

## Marking a class and completing the frame

Use a single entry for each primary of the vector projection.

- At $\sigma=\pm1$ give `eigenvalue`, the decreasing Jordan `partition`
  and `signs`. There is one determinant square class of
  $B(v,L^{r-1}v)/2$ per **distinct odd length** $r$, longest first.
- Elsewhere give `degree` $d$ of the trace orbit, return `sign`,
  `phase` in turns as a `Rational`, and the `partition` on one eigenvalue.
  For sign $+1$ the algorithm uses each side of the reciprocal pair
  separately. For $-1$ there is one orbit of degree $2d$.

If neither fixed eigenspace has an odd Jordan part, the full isometry
orbit splits in SO. Supply `orientation` as `'even'` or `'odd'` relative to
the marked reciprocal pairs and primitive forms. Otherwise the orientation
is `'unique'` and can be omitted. This choice is independent of the
maximal-isotropic family of the parabolic.

Choose a reference point $x_0$ for each vector class, including its
orientation and lift. For $x=z^i h x_0 h^{-1}$ use `spinor` equal to
the quadratic spinor norm of $h$, and in GSpin give `lift` equal to
$(-1)^i$. The [support tests](classical-theory/spinor-kernel.md#the-class-record)
use the combined primitive signs $a_{+r},\omega a_{-r}$.

The callback `complete(frame)` supplies geometric marks at **the
reference point**. Equal Jordan partitions can require different
completions. The algorithm chooses the dimensions and coordinate
representatives, counts all graphs, and passes the following data.

1. Read `frame.columns` in order. Each column specifies the original
   primary index, side, orbit degree and width. In `first`, take
   $E_r\oplus T_r$ with $\dim T_r$ given by `radical` and
   $\dim E_r$ by `selected - radical`.
2. In `second`, read lengths in descending order. Use the ordered basis
   projecting to $D\oplus T$ with $D$ first. The odd orthogonal graph has
   $r=\rho z$ and $w=Sy/2$. The fields `direction` and `diagonal` give
   $\rho$ and the square class of the first diagonal entry of $S$, with
   zero for the zero matrix. Expand each adjacent pair $(Lw,w)$ in
   the chosen field basis. The column records its perpendicular
   `quotient` if nonempty.
3. Return the `spinor` sign of an isometry carrying the reference frame
   of $U$ to this concatenation. At $W=0$ supply its `family`. The other
   family is discarded. For a contributing frame the completion must be
   proper. At $\dim W\ge3$ return `residualSpinor` for the Levi projection
   relative to the reference on `frame.residual`. Supply
   `residualOrientation` if this quotient has two SO orientations.
   The call `residual(primary, orientation)` receives both data, so a
   very-even quotient can distinguish the two columns of a connected table.
4. In general spin let $y$ be the compressed GL element. The scalar
   $\lambda=\det(y)^{-1}$ has phase `frame.scalar` and squares to the
   residual Clifford norm. Give `residualLift` for the spin element after
   removing this scalar, even when $W$ is a line or zero. The algorithm
   includes the scalar character and both lift signs. It uses the frame
   sign once.

The class partitions alone do not specify these marks. Compute them
from a chosen frame completion and the actual Levi projection. In
`terms`, the product of `linear`, `multiplicity` and `transported`
is the contribution of one representative.

## Starting pairs in dimensions three to six

`signedSpinStartingPair(q, selection)` gives the pairs of Corollary 16.8
for every odd field. Set `coveringSign` to $+1$ for a pair on $\Omega$
and to $-1$ for a pair on Spin nontrivial on the kernel of the vector
representation. These labels specify the order of the two characters.

- `pair.at(point)` evaluates both `values`, their common `degree`, their
  sum `ordinary` and their `difference` on an actual spin class. For
  `kind: 'type-a'` supply the [determinant-one Jordan class](type-a-character-values.md),
  its `originPower` and `eigenvalues`. For `kind: 'weil'` supply the
  [Sp₄ cycle parameter](symplectic-character-formulas.md#the-oscillator-calculation)
  and `eigenvalues`. This also computes the individual values where the
  difference is zero.
- `pair.residual(primary, orientation)` returns the difference on the
  vector class at the reference lift below. Pass the **pair itself**
  as `product.residual` so induction can check the field, dimension
  and covering sign. The frame completion still specifies the actual
  residual conjugator and lift, relative to this reference. The induction
  applies both signs and the residual scalar character.

For example, take $q=3$ and the nonsplit form of dimension 18. The
cuspidal linear phase $1/52$ on $\mathrm{GL}_6$ has exponent 14.
Choose the regular point and its unique contributing frame so that the
quotient is the exterior square of the regular $\mathrm{SU}_4$ cut
origin. Normalize its length-five primitive sign to $+1$.

```ts
import { signedSpinInduction, signedSpinStartingPair } from 'tschevie';

const pair = signedSpinStartingPair(3, {
  dimension: 6,
  coveringSign: 1,
  index: 0,
  cutZeroSign: 1,
});
const trace = signedSpinInduction(
  3,
  {
    group: 'SO',
    form: 'nonsplit',
    linear: { factors: [{ degree: 6, partition: [1], character: 'b' }] },
    character: [14],
    residualDimension: pair.dimension,
    residual: pair,
  },
  {
    primary: [{ eigenvalue: 1, partition: [17, 1], signs: [1, 1] }],
    spinor: 1,
    complete: () => ({ spinor: 1, residualSpinor: 1 }),
  },
);
console.log(trace.difference.toRationalPolynomial().toString());
```

```text
q^3
```

Here the linear trace is $i q^{3/2}$ and the ordered residual trace
is $-i q^{3/2}$. The same paired-frame construction works with the
cuspidal phase $1/(2(q^m-1))$ for all $m\ge3$ and each starting dimension.

### Reference points and ordering

The [support test](classical-theory/spinor-kernel.md#the-class-record)
eliminates repeated odd lengths and odd lengths on free primaries.
Throughout, $t_c$ is the upper transvection with entry $c$.
Use the absolute-trace additive character in type A, with optional
`additiveCharacterSquareClass` for a change of scale.

**Dimension three.** Use rows 0 and 1 of $\mathrm{SL}_2$.
For $\omega=\kappa(-1)$ take the principal series with phases
$0,1/2$. For the other sign take the cuspidal orbit of phase
$1/(2(q-1))$. On the only possible support, the regular three-block,
the reference lift is $t_1$. Its negative multiplies both values by
$\omega$.

**Dimension four.** Use the [rooted determinant model](so4-class-signs.md)
$X\mapsto AXC^t$ on $Q(X)=\nu\det X$. The choice `factor` 0 or 1 puts
the preceding pair on $A$ or $C$ and the trivial character on the other.
For `at` supply only the selected factor. On a fixed primary of sign
$\sigma$ put the central scalar $\sigma$ on $A$. The vector kernel
changes both central signs simultaneously.

- On $(3,1)$ take $(\sigma t_1,t_c)$. The two primitive signs are
  $\kappa(\nu c)$, so `determinantScale` $=\kappa(\nu)$ (default $+1$)
  determines the mark of $c$.
- On $(2,2)$ the even orientation is $(\sigma I,t_1)$ and the odd
  orientation is $(\sigma t_1,I)$. On a free primary of partition
  $(2)$ put the torus with eigenvalues $\alpha,\alpha^{-1}$ in place
  of the scalar factor and use $t_1$ on the other factor. Indeed the
  marked weights $(s/t,st)$ coincide when the second factor is
  unipotent. Inverting one weight exchanges the rulings. This works
  for split and norm-one tori.

**Dimension five.** Take the two $\mathrm{Sp}_4$ oscillator phases
$(p,-p)$ with `phase` $p=+1$ by default. Project to even parity for
$\omega=+1$ and odd parity for $\omega=-1$. On the positive unipotent
partitions $(5)$ and $(2,2,1)$ use the split labels `4(11)` and
`211(11)`, respectively. In the exterior square of a regular four-block,
$(\bigwedge^2 u-1)^4(e_3\wedge e_4)=2e_1\wedge e_2$ in an upper Jordan
basis. The coefficient is $\binom42-\binom41$, nonzero even in
characteristic three. A transvection gives two blocks of size two.
Removing the invariant symplectic line gives the stated partitions.

For the other possible classes write the symplectic space as a sum of
planes $U\perp U'$. Its trace-free exterior square is a line plus
$U\otimes U'$. In symplectic bases the form $-x\wedge x/(2\,\mathrm{vol})$
is square on the line and the determinant on the tensor space.
Allow a common scaling to match the positive primitive line. Put
$t_1$ on $U$. On $U'$ take the specified torus for a free primary
$(2)$, $-I$ for a negative $(2,2)$, and $-t_c$ for a negative $(3,1)$.
By the determinant calculation $\kappa(c)$ is the ratio of the
negative length-three sign to the positive line sign.

**Dimension six.** Use $\mathrm{SL}_4$ for $q\equiv1\bmod4$ and
$\mathrm{SU}_4$ for $q\equiv3\bmod4$, precisely the two branches of
square quadratic determinant. Put $\epsilon=+1,-1$ respectively and
$b=q-\epsilon$. Use the four phases $\beta+k/4$ with $0\le k<4$.
For $\omega=+1$ take $\beta=0$. For $\omega=-1$ take
$\beta=1/(4b)$, a single orbit with signed Frobenius increment
$\epsilon/4$. Subtract row $j+2$ from row $j$ modulo four, where
`index` is $j$ in the Whittaker or [unitary regular order](unitary-clifford-traces.md).

Orders one and two cancel in this difference. The order-four term
requires all Jordan lengths divisible by four, hence a scalar times a
regular four-block. Its exterior square has type $(5,1)$ by the same
calculation as in dimension five. Use scalar $1$ above $+I$ and the
fourth root of phase $1/4$ above $-I$. Their opposite lifts differ
by the covering sign.

Give `cutZeroSign` as the length-five primitive sign at the determinant
or Hermitian cut origin. Use determinant exponent zero for that sign,
one for its opposite. To see the parity rule, let $Y$ be a rational
linear or unitary conjugator with determinant exponent $t$ and choose
$a^4=\det(Y)^{-1}$. For $X=aY$ the scalar $F(X)X^{-1}=a^{\epsilon q-1}$
has square $(-1)^t$. Thus the exterior square becomes rational after
multiplication by $c$ with $c^{q-1}=(-1)^t$. Its similitude multiplier
$c^2$ has quadratic sign $(-1)^t$, changing both primitive signs
exactly for odd $t$. The other exponent of the same parity differs by
two, the nonsquare spinor conjugation of Corollary 16.8. It is recorded
by `residualSpinor`. This calibration uses the chosen form and cut,
independently of character table numbering.

## A faithful regular class

Take $m=3$ with phase $1/52$ over the field of three elements.
Only one sequence of paired frames survives on the regular class.
Choose it as the reference frame and take the unipotent lift. Central
translation reverses the result because the scalar exponent is odd.

```ts
import { signedSpinInduction, type SignedSpinTrace } from 'tschevie/unipotent';

function value(lift: 1 | -1): SignedSpinTrace {
  return signedSpinInduction(
    3,
    {
      group: 'GSpin',
      scalarExponent: 1,
      linear: { factors: [{ degree: 6, partition: [1], character: 'b' }] },
      character: [14],
      residualDimension: 1,
    },
    {
      primary: [{ eigenvalue: 1, partition: [13], signs: [1] }],
      spinor: 1,
      lift,
      complete: () => ({ spinor: 1, residualLift: 1 }),
    },
  );
}

const trace = value(1);
console.log(JSON.stringify(trace.difference.toCanonical(4)));
console.log(trace.column(value(-1)).toRationalPolynomial().toString());
```

```text
[[3,["0","1"]]]
-q^3
```

Here the first output means $i q^{3/2}$. The signed column uses complex
conjugation. The [scope of the recursion](classical-theory/signed-induction.md#remaining-boundary)
requires a self-twist on each parabolic factor and an irreducible
product. For free eigenvalue pairs exchanged by negation, use
[the twisted Levi formula](paired-spin.md) directly, including for
cuspidal unitary staircases.
