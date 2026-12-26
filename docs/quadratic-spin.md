# Exchanged symplectic spaces in Spin

Let the multiplier $\mu$ of the marked dual similitude be nonsquare
in an odd field. Frobenius exchanges the symplectic spaces at
$c,-c$ with $c^2=\mu$. If each has dimension $2r>0$, the rational
return is $\mathrm{Sp}_{2r}(q^2)$. Its character label is a pair of
increasing beta sets. Their lengths differ by the absolute defect $d$.

| Desired value     | Label and spectrum                                         | Function                                                    |
| ----------------- | ---------------------------------------------------------- | ----------------------------------------------------------- |
| Both ordered rows | $d=1$, with any further [paired four-sets](paired-spin.md) | [`quadraticSpinCharacter`](#an-ordered-difference-in-spin₉) |
| Both ordered rows | Pure return, $d=2h+1\ge3$ and $r=h(h+1)$                   | [`cuspidalSpinCharacter`](#the-pure-cuspidal-pair)          |
| Both ordered rows | Pure return, $d=2h+1\ge3$ and $r>h(h+1)$                   | [`quadraticSpinSeries`](#higher-defect-cycles)              |
| Ordinary sum      | Every odd defect, with any further paired four-sets        | [`quadraticSpinSum`](#the-ordinary-terms)                   |

A pure return has no additional dual slots. For an ordered pair, read
$\Delta=\rho_1-\rho_2$ from `trace(point).difference` or use `values`
to combine it with the full sum $S=\rho_1+\rho_2$ on that lift.
The [ordinary columns](#ordinary-columns-and-lifts) determine $S$.
The [marked local Green ratios](#marked-local-green-ratios) determine
the signed terms in positive relative rank above a higher-defect seed.

## An ordered difference in Spin₉

Apply [Theorem 20.1](classical-theory/exceptional-slots.md) to the symbol
with bipartition $((1),(1))$. This is the reflection character of the
diagonal signed permutation group. On the marked
class $(2^4,1)$ the difference is $-q^6-q^8$ for the absolute
trace character over the field of three elements.

```ts
import { quadraticSpinCharacter, Rational, type DominoSpinClass } from 'tschevie';

const row = quadraticSpinCharacter(3, {
  dimension: 9,
  multiplier: new Rational(1, 2),
  symbol: [[0, 2], [1]],
  blocks: [],
});
const point: DominoSpinClass = {
  primary: [{ eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] }],
  spinor: 1,
  lift: 1,
  complete: () => ({ spinor: 1 }),
};
const value = row.trace(point).difference;
const other = row.trace({ ...point, spinor: -1 }).difference;
const [first, second] = row.values(point, '22221');
console.log(value.toRationalPolynomial().toString());
console.log(value.evaluate(3).toBigInt(), other.evaluate(3).toBigInt());
console.log(first.evaluate(3).toBigInt(), second.evaluate(3).toBigInt());
```

```text
-q^8 - q^6
-7290n 7290n
-1800n 5490n
```

The absolute differences in the two columns agree with CTblLib
`2.O9(3)`, columns 13 and 15. The ordering uses the pinned
character and the marked frame. Table magnitudes alone leave the
two choices of frame indistinguishable.

## The pure cuspidal pair

For a positive height $h$, the single row $(0,\ldots,2h\mid\varnothing)$
has rank $h(h+1)$ on the return. With no other slots,
[Theorem 23.1](classical-theory/signed-cuspidal.md) gives the individual
characters of $\mathrm{Spin}_{(2h+1)^2}(q)$. The difference is supported
over a single mixed vector class. The ordinary sum still uses all
sources of that symbol.

```ts
import { cuspidalSpinCharacter, Rational } from 'tschevie';

const row = cuspidalSpinCharacter(3, { height: 1, multiplier: new Rational(1, 2) });
const point = row.reference;
const delta = row.trace(point);
const [first, second] = row.values(point);
console.log(delta.column(delta).evaluate(3).toBigInt());
console.log(first.add(second).isZero);
const square = row.values(
  {
    primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }],
    spinor: 1,
    lift: -1,
  },
  '531(11,2)',
);
console.log(square[0].evaluate(3).toBigInt(), square[1].evaluate(3).toBigInt());
```

```text
324n
true
-27n -27n
```

The reference has positive partition $(3)$ and negative partition
$(5,1)$ here. Its values are $iq^2,-iq^2$. In general `reference`
lists the two triangular partitions in eigenvalue order $+1,-1$
with primitive signs in the square-determinant model. A common
rescaling of the quadratic form is allowed. On this support
`lift` gives the covering sign in the fixed frame and `spinor`
the spinor character of the proper transporter. Their product,
relative to `referenceLift`, multiplies `coefficient`. Changing
`referenceLift` interchanges the rows at a fixed point.

Use `trace(point)` on any marked class. For `values`, an odd chain
at $-1$ forces the sum to vanish by simultaneous reflection.
Every other class needs the connected SO column or columns as
the second argument. The [ordinary sum](#the-ordinary-terms) uses
the same lift convention there.

## Higher-defect cycles

For a pure return of odd defect $d=2h+1\ge3$, put $m=r-h(h+1)$.
The [signed cycle formula](classical-theory/relative-signs.md) uses the
longer beta set for the positive colour. To induce an individual
difference, supply its symbol and a list of signed cycles. Each cycle
of length $j$ inserts a rim hook of length $j$ into either partition
with the sign of its leg length. The second colour also contributes
the return sign. The maps compose in the order with coefficient one
from the single row to the single row.

```ts
import { quadraticSpinInduction, quadraticSpinSeries, Rational } from 'tschevie';

const terms = quadraticSpinInduction([[0, 1, 2], []], [{ length: 1, sign: -1 }]);
console.log(terms.map((t) => t.coefficient).join(', '));

const row = quadraticSpinSeries(3, {
  multiplier: new Rational(1, 2),
  symbol: [[0, 1, 3], []],
});
const delta = row.trace(row.reference).difference;
console.log(delta.evaluate(3).b.toBigInt());
```

```text
1, -1
-18n
```

Here the difference at the marked reference is $-2q^{5/2}$.
The last line extracts the coefficient of $\sqrt{3}$ at $q=3$.
For general $m>0$, lengthen the largest chain on the space of
dimension $d(d+1)/2$ by $4m$. This space can be negative.
At this reference each normalized column has the cuspidal
coefficient times $g_q^m$, with $g_q=\sqrt q$ for $q\equiv1$
and $i\sqrt q$ for $q\equiv3$ modulo four. The signed permutation
character divided by its cycle centralizer gives each entry of
`weights`. Only the label $((m),\varnothing)$ has a nonzero
difference at the reference.

**Relative rank one.** The selector recognizes both lengthened
partitions, both partitions with an extra pair of two-chains and
the free reciprocal pairs. Outside the reference, supply
`transport` on the support. This is a relative sign between the
transported local sources at the chosen class and at the reference.
Keep the same regular two-chain and seed frames at both points.
Exclude the torus scalar and the external `lift`, `spinor` and
`referenceLift` signs.

On a fixed space use the linear return and compare one contributing
flag with the reference flag. The second column then has the same
sign after the geometric correction. On a free pair use the active
return, including its geometric correction in the comparison when
unitary. The selector evaluates both scalar positions and the
reference scalar. For instance, the local factors on the enlarged
space with seed $(7,3)$ are $1,1$ at $(11,3)$ and
$q^4(q+1),q^4(1-q)$ at $(7,3,2,2)$ in the same orientation.

## Marked local Green ratios

For every relative rank, `quadraticSpinSeries` computes
$B_w(x)/B_w(x_m)$ in (24.10) from the vector primaries and
rational marks. Here $d=3$ and $m=2$. Each sign space has a
pair of two-chains in addition to its triangular seed. The
linear and dual cycles can be assigned to either space. With
both local frames oriented as in §24.7, the row has difference
$2iq^8$ on the branch $q\equiv3\pmod4$.

```ts
import { quadraticSpinSeries, Rational } from 'tschevie';

const row = quadraticSpinSeries(3, {
  multiplier: new Rational(1, 2),
  symbol: [[0, 1, 4], []],
});
const trace = row.trace({
  primary: [
    { eigenvalue: 1, partition: [3, 2, 2], signs: [1] },
    { eigenvalue: -1, partition: [5, 2, 2, 1], signs: [-1, -1] },
  ],
  lift: 1,
  spinor: 1,
  transport: 1,
});
console.log(JSON.stringify(trace.difference.toCanonical(4)));
```

```text
[[16,["0","2"]]]
```

Keep the same two-chain frames and the same oriented negative volume
at the argument and the reference.

- `transportTuple({ cycles, primaries })` gives the sign of the transported
  source tuple relative to the reference tuple. Exclude the torus scalars,
  geometric corrections and external signs. Each entry in `primaries`
  records one scalar phase in turns and its target primary. The `block`
  index counts the linear cycles first, then the dual cycles. Equal cycles
  have distinct positions.
- Use `transport` for a common sign, with the rank-one convention above.
  The tuple callback takes precedence. If all cycles stay on the
  lengthened space and the completions use the reference frame,
  the same semisimple lift gives transport $+1$.
- `complete({ primary, index, columns, residual })` gives the spinor
  sign of the proper completion of the ordered frames $(Lw,w)$,
  including the final isometry to the triangular seed of index
  $i$. For a single surviving flag model its sign can be absorbed
  in the tuple mark. Multiple models need their individual
  completion signs. Only surviving models call this function.
- The reference and vanishing tests need no extra marks. For $m\ge2$
  a precomputed `localRatio(cycles)` can replace the local calculation.
  It includes the full scalar and transport comparison with
  `lift`, `spinor` and `referenceLift` all set to $+1$.

The selector sums each scalar tuple once. A cycle $(j,\tau)$ has
scalar character $a^{(q^j-\tau)/2}$ on $aI_2$. Free factors use
the actual permutation on the linear or unitary return. On a sign
space the rational flag sum is twisted by the ratio of Green
columns in (17.9) and by $\operatorname{sgn}(\pi_v)\nu(v)^i$.
The same correction and the scalar on the unique lengthened tuple
enter the denominator.

### Why the local calculation works in relative rank

For a fixed faithful series with seed $\lambda_i$, let $a,b$ count
odd lengths congruent to $1,3$ modulo four. Their difference is the
charge of the seed in the [Spin Springer correspondence](spin-local-green.md).
The shortest two lists have total size

$$
2a^2-a+2b^2+b = T_i+4ab.
$$

In dimension $T_i+4t$ distribute $t-ab$ among the increments
of four in those lists and the half-lengths of paired even chains.
This enumerates precisely the required supports. Since $i\ge2$
the charge is nonzero. In even dimension every such support has odd
parts, and the two faithful systems have identical bipartitions,
fibre dimensions and geometric corrections. Their common column
ratio factors out of the sum in Proposition 17.5, leaving the
rational flag value with both systems included.

For the Green factorization write $b_j$ for the fibre dimensions,
$r_j=b_j-\min b$ and $R=\max r$. By the proof of Proposition 17.5,
$X=\operatorname{diag}(q^{r_j})P^{\mathsf T}
=U\operatorname{diag}(q^{r_j})$ after removal of the common power.
Here $P$ is polynomial unitriangular and $U$ tends to the identity
at infinity. Thus $X^{-1}$ has valuation at least $-R$ and is bounded
at infinity. Scaling the graded Weyl pairing by $q^{2R}$ makes
the middle factor polynomial of degree at most $2R+t^2$.
These common scalars cancel in the column ratios. The exact
factorization check therefore uses the spread of fibre dimensions
in place of the dimension of the ambient flag variety.

## Defect-one parameters and markings

The multiplier and eigenvalues are phases in turns. Use one
[exchanged block](paired-spin.md) of degree $e_i$ per additional
orbit of four distinct phases. Its common partition has size $d_i$.
The dimension is $4(r+\sum e_i d_i)+1$. The other exceptional case,
$x^2=-\mu$, uses the [minimal-core](domino-spin.md) and
[staircase](domino-spin.md#staircase-cores) formulas.

The longer symbol row gives the positive colour. The two symplectic
factors use matching bases, so each term in `twists` retains the
diagonal signed permutation $b$ before squaring. The coefficient is
its Weyl character times the ordinary symmetric-group characters on
the actual additional returns, divided by their joint centralizer order.
The rational symplectic factor contributes $(-1)^r$ to the rank sign.

On a two-space from the symplectic pair the dual coordinates divided
by $c$ have logarithms $0,1/2$. Their sum gives the exponent
$(\tau q^j-1)/2$ on a scalar with return sign $\tau$ and length
$j$. In particular the two one-cycles have opposite phases on
$-1$. Each intersection uses the [two-space frame](domino-spin.md)
and the [marked local Green normalization](spin-local-green.md).
Supply the actual flag completions and the transported sign and
maximal families on mixed classes. Nonsquare spinor conjugation
interchanges the rows. Changing the covering lift negates both values.

Use `trace(point).column(anchor)` for the signed convolution.
The two outputs of `values(point, column)` are $(S+\Delta)/2,(S-\Delta)/2$.
If the ordinary sum is already known, `trace(point).constituents(sum)`
combines the inputs directly.

## The ordinary terms

[Theorem 22.6](classical-theory/ordinary-sources.md) gives the sum
on the same Spin lift. `row.ordinary` and the independent
`quadraticSpinSum` use the same calculation. For example, the four
rational columns over $(5,3,1)$ distinguish a contribution of
$\pm q^4/2$ that is absent from the torus projection.

```ts
import { quadraticSpinSum, Rational } from 'tschevie';

const label = { dimension: 9, multiplier: new Rational(1, 2), blocks: [] };
const special = quadraticSpinSum(3, { ...label, symbol: [[0, 2], [1]] });
const cuspidal = quadraticSpinSum(3, { ...label, symbol: [[0, 1, 2], []] });
const sum = special.unipotent('531(11,2)');
console.log(sum.scale(2).toRationalPolynomial().toString());
console.log(sum.evaluate(3).toBigInt(), cuspidal.unipotent('531(11,2)').evaluate(3).toBigInt());
```

```text
q^4 - q^2
36n 54n
```

The list `sources` contains the nonzero coefficients $a_{k,w}$.
Each removal product uses the signed cycle lengths over $q^2$
and the corresponding Weyl centralizer. The ambient line pairs
then have twice those lengths, with the same cycle signs.
The height $k$ leaves a residual space of dimension $(2k+1)^2$.
The positive fixed space carries the shifted Green row of defect
$2k+1$ with the factor $\nu(w_+)^k$ on **all** cycles reaching
it. The source sign is determined recursively by the integral
congruence at the marked staircase. The field size chooses this
sign and the torus phases. The Green values remain polynomials.

## Ordinary columns and lifts

For `unipotent(column, lift)` use a native SO column, such as
`'22221'`. The default lift is the unipotent lift. Use $-1$ for
its kernel translate. For mixed classes pass `{ plusOne, minusOne }`
as the column to `values` or `ordinary.value`. These are native
connected SO labels on the corresponding fixed spaces. Omit
`minusOne` when that space is absent. Scale the odd positive space
to discriminant sign one. The SO labels specify rational columns
and are checked against the vector partitions. Choose the same
representatives as for the primitive signs and transports of the
signed calculation.

In a free primary start with the supplied phase $b$ and list the
representatives of $q^i b$ in $[0,1)$ for $0\le i<d$, each with its
given multiplicity. Include $0$ and $1/2$ on the positive and
negative halves of the fixed spaces. This list of vector logarithms
fixes the reference lift by half their sum. On the signed support
it gives the [doubled determinant lift](paired-spin.md#marking-an-input-class).
Use `lift` relative to this reference. A signed permutation
transports these numbers with their signs, before reduction modulo
one. Indeed a change by integral coordinates represents the same
Spin point exactly when their sum is even.

On a forward cycle of length $l$ let $s_i=1$ except for the final
edge $s_{l-1}=\tau$. With primal phases $b_i$ and normalized dual
phases $y_i$, the contribution to the additive torus phase is

$$
  \sum_{i=0}^{l-1} y_i(qs_i b_{i+1}-b_i),\qquad b_l=b_0.
$$

This is the character pairing $y(qF-1)b$. The parentheses are
integers, so reducing each $y_i$ is harmless. For the primal phases
keep the unreduced transported representatives. On the negative
space, reversal of one coordinate carrying $1/2$ changes the lift.
Compensating the reversal on the odd positive space gives a proper
isometry. Thus the two Green transports on the negative space
enter with opposite weights. They cancel unless the SO classes
of the unipotent part are distinct. In the very even case the
chosen native fork at `minusOne` fixes the first transport.
