# Exchanged symplectic spaces in Spin

Let the multiplier $\mu$ of the marked dual similitude be nonsquare
in an odd field. Frobenius exchanges the symplectic spaces at
$c,-c$ with $c^2=\mu$. If each has dimension $2r>0$, the rational
return is $\mathrm{Sp}_{2r}(q^2)$. Use `quadraticSpinCharacter`
with the two increasing beta sets of a symbol of absolute defect
one on this factor. The result gives the ordered difference
$\Delta=\rho_1-\rho_2$ of the two Spin characters in
[Theorem 20.1](classical-theory/exceptional-slots.md).
This includes nonuniform labels.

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
console.log(value.evaluate(3).toBigInt(), other.evaluate(3).toBigInt());
```

```text
-7290n 7290n
```

The absolute differences in the two columns agree with CTblLib
`2.O9(3)`, columns 13 and 15. The ordering uses the pinned
character and the marked frame. Table magnitudes alone leave the
two choices of frame indistinguishable.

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

Use `trace(point).column(anchor)` for the signed convolution. Given
the full [ordinary sum](classical-theory/ordinary-sources.md) on the
same lift, `trace(point).constituents(sum)` returns
$(S+\Delta)/2,(S-\Delta)/2$. A nonuniform symbol needs its full
source contribution in $S$.
