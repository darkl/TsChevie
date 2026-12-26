# Ordered Spin rows from exchanged eigenvalue pairs

Use `pairedSpinCharacter(q, label)` for the two characters of
[Theorem 18.2](classical-theory/elliptic-induction.md#repeated-eigenvalues).
Negation must preserve the entire labelled spectrum of a similitude
lift in the dual group. Write $\mu$ for its multiplier. Each eigenvalue
must satisfy $x^2\ne\mu,-\mu$. The common partition on a four-set

$$
   \{x,-x,\mu/x,-\mu/x\}
$$

is arbitrary. These orbits give dimensions $4m+1$ and $4m$ of plus
type. In the even case a unitary return on the selected even-dimensional
space also gives a split orthogonal summand. The construction works over
all odd fields, with either sign on the vector kernel.

## Choose a formula by the dual spectrum

Start with a negation-stable labelled spectrum over an odd field. Check the
squares of its eigenvalues against the multiplier $\mu$.

| Dual data                                                            | Ordered values                                                                                                                   |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Every orbit has four distinct entries                                | Use [`pairedSpinCharacter`](#a-faithful-pair-over-the-field-of-three-elements) and combine `trace(point)` with the ordinary sum. |
| One slot has $x^2=-\mu$ and minimal 2-core                           | Use [`dominoSpinCharacter`](domino-spin.md) with the two runners of its partition.                                               |
| One slot has $x^2=-\mu$ and staircase core of height at least two    | Use [`staircaseSpinCharacter`](domino-spin.md#staircase-cores) with its marked mixed reference.                                  |
| Frobenius exchanges the two spaces at $x^2=\mu$ with nonsquare $\mu$ | [Choose the symplectic return by its defect](quadratic-spin.md).                                                                 |

For a pure square multiplier with two orthogonal spaces at $x^2=\mu$,
use [`graphSpinCharacter`](graph-spin.md). It resolves both SO restrictions
and keeps the two relative forks in their matching frames.

When both exceptional slots occur, [`mixedSpinCharacter`](mixed-spin.md)
combines their signed cycles with the extra exchanged factors in
one induction.

For a [half-spin quotient](half-spin.md) use `halfSpinCharacter` to test the
chosen dual lift and evaluate a pair on both rational cosets.
For two equal orthogonal forks use
[`halfSpinForkCharacter`](half-spin.md#matching-orthogonal-forks).

For an irreducible rational parabolic product with a quadratic self-twist
on each factor, [signed induction](signed-spin-induction.md) uses the
ordered difference on its residual factor. In all these calculations,
fix the same covering lift and rational frame for the sum and difference.

## A faithful pair over the field of three elements

Take a primitive eighth root $x$ and $\mu=-1$. The selected side
$\{x,-x\}$ returns to its opposite, giving a unitary block of size two.
Take the regular five-chain with upper shift in Cayley coordinates
and the reference two-chain given by its projection. For its cube
the changing frame has spinor sign $\kappa(2)=-1$. These are the
marks of §17.9 of the manuscript.

```ts
import { pairedSpinCharacter, Rational, type PairedSpinClass } from 'tschevie';

const pair = pairedSpinCharacter(3, {
  dimension: 5,
  multiplier: new Rational(1, 2),
  blocks: [{ degree: 1, sign: -1, phase: new Rational(1, 8), partition: [1] }],
});
const regular: PairedSpinClass = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  lift: 1,
  spinor: 1,
  cut: () => 1,
  transport: () => ({ sign: 1 }),
  complete: () => ({ spinor: 1 }),
};
const cube = pair.trace({
  ...regular,
  primary: [{ eigenvalue: 1, partition: [2, 2, 1], signs: [1] }],
  spinor: -1,
});
const { columnNames, values } = pair.ordinary.unipotent;
const sum = values[columnNames.indexOf('221(1)')];
const [first, second] = cube.constituents(sum);
console.log(pair.coveringSign, pair.ordinary.constituentDegree.evaluate(3).toBigInt());
console.log(JSON.stringify(first.add(second.scale(-1)).toCanonical(4)));
console.log(cube.column(pair.trace(regular)).evaluate(3).toBigInt());
```

```text
-1 20n
[[3,["0","-1"]],[5,["0","1"]]]
18n
```

The two rows have difference $i\sqrt q$ at the regular point and
$i q^{3/2}(q-1)$ at its cube. The sum has the same value on both
rational marks of $(2,2,1)$. The cube comparison agrees with
[columns 27 and 5](classical-theory/elliptic-induction.md#cuspidal-domains-and-checks)
of the table `2.U4(2)` independently of a simultaneous interchange of
the two characters.

## Choosing the label and the order

Supply phases as `Rational` numbers in turns. The phase of `multiplier`
is $u$ with $(q-1)u$ integral. The kernel sign is $(-1)^{(q-1)u}$.
Each `block` specifies a representative `phase` $v$ of $x$, the
`degree` $e$ of the four-set, the `sign` $\epsilon$ of return to its
chosen side and the common `partition` of size $d$. This contributes
$4ed$ to the dimension. The return is allowed to interchange $x$ and
$-x$ inside a side. Put $Q=q^e$.

The order uses the determinant involutions of the full linear or unitary
groups of size $2d$ over the return fields. The scalar extension is part
of this convention. Give its phase `extension` $a$ with
$(Q-1)a=0$ for a linear block or $(Q+1)a=u$ for a unitary block in
$\mathbb Q/\mathbb Z$. The defaults are zero and $u/(Q+1)$ respectively,
using $0\le u<1$. One may also give `additiveCharacterSquareClass` in
each return field. It scales the absolute-trace character.

To see the scalar calculation, use the exterior-power coordinates
of §16. The Clifford norm on the selected spaces is the square of the
scalar times the product of their determinants. A return to the opposite
space inverts its determinant and multiplies the scalar by the old
determinant. Applying $qF-1$ around a cycle gives scalar weight
$k=(q-1)u$ and determinant weight

$$
  w=\begin{cases}
       (Q-1)a & \epsilon=1,\\
       Qu-(Q+1)a & \epsilon=-1 .
     \end{cases}
$$

Removing these weights gives ordinary cyclic exponent
$((\epsilon Q)^f-1)(v-a)$ on an internal orbit of length $f=1$ or $2$.
This includes the change of sign in the unitary phase convention.
On the even-multiplicity support let $b$ be the phase of the determinant
of the compressed semisimple element in this return. Its contribution
to the reference scalar is $-b(1+q+\cdots+q^{e-1})$. Thus the extension
contributes phase $(2w-k(Q-1)/(q-1))b$. This is the lift obtained by
inverting the product of the marked half determinants. In particular
central translation changes faithful values even though every vector
matrix is unchanged.

For even dimension supply `form: 'split'` and `end`. Use $+1$ for
the selected maximal family, $-1$ for the fork interchange. In the
absence of fixed eigenvalues the even orientation of the reciprocal
pairs belongs to the first family. The [ordinary sum](faithful-spin.md)
uses the Spin lattice in this same fork, including the trivial central
sector when $\mu$ is square. Its `connectedValue` and `mixedValue`
methods evaluate a supplied class. Combine that sum with
`trace(point).constituents(sum)` at the same point.

## Marking an input class

Use [the vector primaries and orientations](signed-spin-induction.md#marking-a-class-and-completing-the-frame)
of signed induction. Set `lift` relative to the doubled determinant
reference above and `spinor` to the quadratic sign of the conjugator
from the marked unipotent reference. A point in $\Omega$ uses either
lift when the central sign is positive. For each contributing Levi
class supply the following geometric data.

1. `cut(tuple)` gives the quadratic determinant sign in the full return
   group on the indicated even chain tuple. In each primary centralizer
   use determinant mark one for its chosen local representative. Compare
   the resulting tuple to the Jordan basis or the
   [Hermitian cut](unitary-clifford-traces.md#a-determinant-mark-for-the-class)
   of the whole block. The `degree` of a Levi primary is its period under
   $\epsilon Q$ and `size` is **half** its multiplicity. The callback
   receives actual chain lengths.
2. `transport(source)` gives `sign`, the value of the source regular
   trace on the image of the target regular tuple. Use the same
   two-chain references as in the cut, with the connected-centralizer
   lift of the relative Weyl element (§17.5). On each nonempty
   even-dimensional fixed space supply `positiveFamily` or
   `negativeFamily` for the transported maximal family. When both fixed
   spaces occur, `opposite` distinguishes the second Levi lift. The
   proper isometry carrying it back reverses both fixed spaces. The
   kernel sign itself is applied by the formula.
3. `complete(flag)` gives the `spinor` of the proper completion of the
   ordered Cayley pairs $(Lw,w)$ in the indicated fixed space and its
   `family` in even dimension. These are the same
   [frame data](signed-spin-induction.md#marking-a-class-and-completing-the-frame)
   as in rational induction, now with one two-chain at each step.
   The two directions of a maximal flag can lie in different families.

The input marks refer to chosen frames and embeddings. Constant marks
in the examples belong to the specified representatives. In particular
a Jordan partition alone cannot select a maximal family or a spin lift.

For the signed trace, one representative per Levi class suffices,
including noncentral semisimple parts. Proposition 18.3 uses the square
matrix of (17.7) at one point per even partition tuple. Removing its row
and column factors gives the ordinary Green matrix $\chi^t X$, where
$\chi$ is the symmetric-group character table and $X$ is triangular
with monomial diagonal. The calculation inverts each tensor factor by
Laurent shifts and character orthogonality. It transports the recovered
coefficients unchanged, using the actual block permutations, including
the unitary reversal.

On a fixed space of dimension $4r$ or $4r+1$, Lusztig's
partition correspondence in §14 of
[Character sheaves on disconnected groups II](https://arxiv.org/abs/math/0307268)
gives a single system in the selected two-block series on each
contributing support. In the very-even case the family selects the
support. Thus the projection and reconstruction in §17.6 cancel on
this one system. The twist multiplies the rational flag value by
$\sigma(h)p_j(h)/p_j(1)$. The common column scale of $X$ cancels,
so the existing Springer Green rows give this ratio directly.
On the first support the column is the pairing column divided by
its diagonal. Orthogonality gives the determinant character times
the graded regular character, up to a common scalar. Thus on this support

$
\frac{p_j(h)}{p_j(1)}
=\det(h)\frac{(q-1)^r}{\det(qI-h)}.
$

The common degree product cancels. A positive cycle of length $d$
contributes $q^d-1$ to the denominator, and a negative cycle contributes
$q^d+1$. Multiply by the split flag polynomial before exact division.
This evaluation needs only the cycle lengths, signs and rational marks.

## A repeated unitary staircase

Here $x$ has order ten, $e=2$ and the partition $(2,1)$ is the
cuspidal staircase of $\mathrm{GU}_3(9)$. The two nonzero source
coefficients cancel on the regular class. A vanishing difference
at this point is compatible with a split pair.

```ts
import { Rational } from 'tschevie';
import { pairedSpinCharacter } from 'tschevie/unipotent';

const pair = pairedSpinCharacter(3, {
  dimension: 25,
  multiplier: new Rational(0),
  blocks: [{ degree: 2, sign: -1, phase: new Rational(1, 10), partition: [2, 1] }],
});
const trace = pair.trace({
  primary: [{ eigenvalue: 1, partition: [25], signs: [1] }],
  lift: 1,
  spinor: 1,
  cut: () => 1,
  transport: () => ({ sign: 1 }),
  complete: () => ({ spinor: 1 }),
});
console.log(JSON.stringify(trace.terms.map((t) => t.contribution.toCanonical(1))));
console.log(trace.difference.isZero);
```

```text
[[[6,["1/3"]]],[[6,["-1/3"]]]]
true
```

For one split ground-field return `pair.parabolic()` gives the product
for `signedSpinInduction`. Match the Jordan and Cayley frame marks
when comparing the two evaluations. To use a paired row as a residual
factor in a larger induction, evaluate `pair.trace` at the reference
point of the returned primary and orientation with `spinor` and `lift`
both $+1$. Return its `difference`. The outer completion supplies the
two remaining signs.

The free-pair hypothesis excludes $x^2=\pm\mu$. The class argument is
a rational Spin point. Other centralizers and rational half-spin
points outside the Spin image require separate formulas.
