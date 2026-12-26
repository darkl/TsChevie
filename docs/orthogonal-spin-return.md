# Nonsquare orthogonal returns on Spin

Use `orthogonalSpinReturn(q, label)` in even dimension when the
two orthogonal eigenspaces of the dual point are exchanged by
Frobenius. Their common rank is $r>0$. The second exceptional slot, if present,
has $x^2=-\mu$ for the nonsquare multiplier $\mu$. For the pure $x$
case see [dominoes and staircase cores](domino-spin.md). For a square
multiplier see [graph pairs](graph-spin.md) and [mixed slots](mixed-spin.md).

Give the orthogonal `symbol` over $q^2$ and the partition
`exceptional` on the $x$ return. Its size $a$ is zero when omitted.
The dimension is $4r+2a+4b$ with $b=\sum_i d_i m_i$ over any additional
[exchanged four-sets](spin-assembly.md#individual-spin-rows) in `blocks`. With $d$ the absolute even defect and
$\kappa$ the quadratic character of the odd field, the return and
ambient Witt signs are $(-1)^{d/2}=(-1)^a$ and $\kappa(-1)^a$.
The kernel acts by $-1$.

## Two ordered pairs

At unequal rows, `trace(point)` gives two individual differences.
In dimension six at $q=3$ the component group is cyclic of order
four. The two differences have disjoint primitive patterns, each
with absolute square $q^3$ at its own reference.

```ts
import { orthogonalSpinReturn } from 'tschevie';

const row = orthogonalSpinReturn(3, { symbol: [[0, 1], []], exceptional: [1] });
if (row.kind === 'ordered') {
  for (const sign of [1, -1] as const) {
    const { first, second } = row.trace({
      primary: [{ eigenvalue: 1, partition: [5, 1], signs: [sign, sign] }],
      lift: 1,
      spinor: 1,
    });
    console.log(
      first.column(first).evaluate(3).toBigInt(),
      second.column(second).evaluate(3).toBigInt(),
    );
  }
}
```

```text
27n 0n
0n 27n
```

- `differences` lists $\Delta,H\Delta$ in the order of
  [Theorem 32.3](classical-theory/mixtures.md#nonsquare-orthogonal-return).
  `diagonal` applies $H$ once more, giving $H\Delta,(-1)^a\Delta$.
  `row.pairSums(point)` gives the two sums in this order.
  `row.values(point)` gives both pairs, each with the positive
  spinor choice first. With sums already in hand call
  `row.trace(point).constituents([S1, S2])`.
- At defect zero the input order of the equally long symbol rows
  selects $\Delta$. Interchanging the rows multiplies each word by the
  product of the signs of its orthogonal cycles. At positive defect
  the longer row comes first. The first reference has the larger
  triangular partition on $+1$ with positive primitive marks and
  the smaller on $-1$ with negative marks.
- Use the [mixed-class marks](mixed-spin.md#marking-the-two-factors).
  For positive defect take the second reference by transporting the
  first with the proper nonsquare similitude $h$. The multiplier
  reverses the odd primitive forms. `conjugateSpinor` and
  `conjugateLift` specify the two comparisons after pullback when
  they differ from those in the transported reference. With
  $l=r-d^2/4$ and $m$ dominoes outside the staircase, the calculation
  includes the factor $(-\kappa(-1))^l(-1)^m$ of (32.2).

## Ordinary values and pair order

Use `orthogonalReturnSum(q, label)` for the ordinary components.
It allows either return sign $\delta=(-1)^{d/2}$. The ambient sign
is $\delta(-\kappa(-1))^a$. Give `value(point)` the primary spaces,
proper frame and lift from the [mixed-class conventions](mixed-spin.md#marking-the-two-factors).
Only the signed differences need the spinor comparisons.
Use `unipotent(column, lift)` with a native SO label, or
`unipotent()` for the identity.

For unequal rows, `total` is $\sqrt2 X$ and `graph` is $\sqrt2 Z$.
Their half-sum and half-difference give $S_+,S_-$ in the convention
with the highest differing bead in the first symbol row. For equal
rows the answer is $X$ with zero graph component. The expansion
uses even heights for $X$, odd heights for $Z$ and the marked
Green column of each sign space. The field size selects the rational
phases and the integral sign tests. The values retain their exact
polynomial coefficients.

In the splitting sector $\delta=(-1)^a$, use `orthogonalSpinReturn`
to attach the sums to the ordered differences. Here the total at
the identity is four times 224. On the given regular class the
first pair has sum 1 and the second has sum $-2$.

```ts
import { orthogonalSpinReturn } from 'tschevie';

const row = orthogonalSpinReturn(3, { symbol: [[0, 1], []], exceptional: [1] });
if (row.kind === 'ordered') {
  const point = {
    primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
    lift: 1,
    spinor: 1,
  } as const;
  console.log(row.ordinary.unipotent().total.evaluate(3).toBigInt());
  console.log(
    row
      .pairSums(point)
      .map((x) => x.evaluate(3).toBigInt())
      .join(' '),
  );
}
```

```text
896n
1 -2
```

At the starting symbol [Theorem 33.5](classical-theory/ordinary-return.md)
tests the active difference at $su$ and the sums at $u$ alone. Merge
the primitive determinants at each common length, counting all $t$
chains in the modulus. The active sum is $2^{t/2-1}$ modulo $2^{t/2}$.
It can belong to the second difference at defect zero.

Along an ordered branching path a positive singleton preserves the
signed copy, since its correction is independent of the word. A box in
the ordered $2$-quotient of the second slot preserves the sum label.
On an orthogonal edge the sign of $-A^-_{1,+}$ is minus the product
of the two leading-row signs, each positive when the highest single
is in the first row. Intermediate signs cancel in consecutive edges.
Thus the final permutation needs only the initial choice, the number
of orthogonal edges and the last leading row. It applies even on a
class where both differences vanish.

## The marked volume

On the exceptional slots the normalized dual logarithms are $0^r,(1/2)^r,(1/4)^a$.
Frobenius exchanges the first two lists. Put the return determinant
on the arrow from the first list and use $-\kappa(-1)$ on the last.
`orientation: -1` conjugates by reversal of the first zero coordinate.
For `volume` $\rho=0,1$ use the central cocharacter
$V=(1/2,\ldots,1/2)+\rho e_1$. Both options default to the first
frame (`orientation: 1`, `volume: 0`).

Pairing $quw_F-u$ with $V$ gives `beta` $=\chi_Z(V)$. In the first
frame the contribution of the exceptional slots in quarters is
$r(q-1)+a(-\kappa(-1)q-1)/2+2\rho$. Reversing the frame subtracts
$2q$. Multiply the resulting phase by the central character at the free
volume on the additional blocks. The two central sectors therefore have opposite values on $V$.
Translation by $V$ interchanges the sign spaces and keeps the
primitive forms. Take the translated lift as reference there.
The scalar character on each returning orthogonal cycle $(j,\tau)$
has value $\tau\kappa(-1)^j$ on the block volume. A square reflection
compensates each negative factor, so every term stays in this sector.

## Equal rows and half-spin descent

At equal rows, `kind` is `'fork'`. The two connected forks over
$q^2$ restrict to the same pair. `ordinary` gives its uniform sum,
`trace` the signed difference and `values(point)` the two values.
An optional second argument accepts a column of the same class
constructed with `ordinary.group`.

For even $a$ and $\beta=1$, `halfSpin` uses the quotient killing
the marked $V$. Its lattice index is $\eta=\rho+(2r+a+2b)/2\bmod 2$.
At equal rows select a `dualLift` and one `fork` as in the
[matching-fork order](half-spin.md#matching-orthogonal-forks).
On the nonlifting coset there is one linear selection over $q^2$.
On positive cycles the regular comparisons in Corollary 32.4 cancel.
The diagonal entry is the multiplicity of $[2\nu]$ in the restriction
of the signed permutation character of $(\nu,\nu)$ to $S_r$.
The same triangular inversion and residual lift transport apply.

```ts
import { Rational, orthogonalSpinReturn, rationalSemisimpleClasses, ss } from 'tschevie';

const row = orthogonalSpinReturn(3, { symbol: [[1], [1]] });
if (row.kind === 'fork') {
  const extension = row.halfSpin({ dualLift: 1 });
  const group = extension.ordinary.group;
  const h = new Rational(-1, 2);
  const semisimple = rationalSemisimpleClasses(group, ss(group, [h, 0, 0, h]), 3);
  const free = [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [4] }] as const;
  const pair = extension.values(
    { free, spinor: 1, lift: 1, transport: 1 },
    { semisimple, selected: 0, unipotent: '4(2)' },
  );
  console.log(pair.map((x) => x.evaluate(3).toBigInt()).join(' '));
}
```

```text
1 -2
```

At unequal rows `row.diagonalCocycle(point, pullback)` recovers the
cocycle of $h$ in (32.2) from the marked action for $V$. Use a
class where $H\Delta$ is nonzero and supply the spinor, lift
and local comparisons after pullback. The proper end and free
primaries stay fixed. The evaluator reverses the odd primitive
signs on signed support. Pass the resulting index as
[`diagonalCocycle`](spin-assembly.md#matching-unequal-nonsquare-returns)
to read the row permutations at both volumes.

For a direct calculation `row.halfSpin()` gives two induced characters.
Both vanish on the nonlifting coset. On the image call
`lifting(point, pullback)` with the marked comparisons for the
actual diagonal class of cocycle $V$. The method computes the total
$P$ of the four Spin characters or accepts it as a third argument.
This gives
$(P\pm(\Delta+\Delta^{h_V}))/2$. The graph component cancels.
The [ordinary return formula](classical-theory/ordinary-return.md)
specifies the total and the ordering of the individual pair sums.
