# Exchanged symplectic spaces in Spin

Let the multiplier $\mu$ of the marked dual similitude be nonsquare
in an odd field. Frobenius exchanges the symplectic spaces at
$c,-c$ with $c^2=\mu$. If each has dimension $2r>0$, the rational
return is $\mathrm{Sp}_{2r}(q^2)$. Use `quadraticSpinCharacter`
with the two increasing beta sets of a symbol of absolute defect
one on this factor. The result gives the ordered difference
$\Delta=\rho_1-\rho_2$ of [Theorem 20.1](classical-theory/exceptional-slots.md)
and both individual values, including on nonuniform labels.
For any positive rank and any odd defect, `quadraticSpinSum`
computes the complete ordinary sum $S=\rho_1+\rho_2$ in the
same paired spectrum. For the [pure cuspidal pair](#the-pure-cuspidal-pair),
`cuspidalSpinCharacter` also gives both individual values.

## An ordered difference in Spin₉

Here the symbol has bipartition $((1),(1))$. This is the reflection
character of the diagonal signed permutation group. On the marked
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
console.log(value.evaluate(3).toBigInt(), other.evaluate(3).toBigInt());
console.log(first.evaluate(3).toBigInt(), second.evaluate(3).toBigInt());
```

```text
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

## Parameters and markings

The multiplier and eigenvalues are phases in turns. Use one
[exchanged block](paired-spin.md) of degree $e_i$ per additional
orbit of four distinct phases. Its common partition has size $d_i$.
The dimension is $4(r+\sum e_i d_i)+1$. The other exceptional case,
$x^2=-\mu$, has its own [minimal-core formula](domino-spin.md).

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
