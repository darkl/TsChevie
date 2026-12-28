# Mixed exceptional Spin characters

Use `mixedSpinCharacter` when the dual spectrum contains a pair
of spaces at $c^2=\mu$ and a self-opposite return at $x^2=-\mu$.
The two collections of two-blocks have different scalar characters.
When their scalars meet on a single primary, their cycles enter the
**same** local Green function.

The input uses the common classical symbol $U$ on the two $c$ spaces,
the multiplier in turns, and an `exceptional` slot with the phase of
$x$ and its partition $\lambda$. Optional `blocks` describe further
[exchanged four-sets](paired-spin.md). Write $r$ for the rank of $U$,
$a=|\lambda|$, and $f$ for the sum of the degrees times the partition
sizes of the additional blocks. All field sizes are odd prime powers.

| Symbol                    | Dimension    | Result                                                                                           |
| ------------------------- | ------------ | ------------------------------------------------------------------------------------------------ |
| Odd defect                | $4r+2a+4f+1$ | One ordered pair in B. For a nonsquare multiplier $U$ is the single symplectic label over $q^2$. |
| Even defect, unequal rows | $4r+2a+4f$   | Two ordered SO restrictions in D, with square multiplier and $r>0$.                              |
| Equal rows                | $4r+2a+4f$   | Matching and opposite forks in D, with square multiplier, $r>0$ and even $a$.                    |

The Witt sign in D is $\kappa(-1)^a$. Thus the same construction
handles the twisted form at $q\equiv3\bmod4$ and odd $a$. With only
the $x$ slot use the [domino and staircase selectors](domino-spin.md).
With square multiplier and only the $c$ slot in split D see
[orthogonal graph pairs](graph-spin.md). For a nonsquare multiplier
in D use [orthogonal returns](orthogonal-spin-return.md).

## A faithful pair in dimension seven

Over $\mathbf F_3$, take $\mu=-1$ and $x=-1$. The multiplier and
eigenvalue both have phase $1/2$. The ordinary sum is $-1$ on the
regular class, and the large-chain reference fixes the difference
to $-q$. The covering translate changes both signs.

```ts
import { mixedSpinCharacter, Rational, type MixedSpinPoint } from 'tschevie';

const row = mixedSpinCharacter(3, {
  multiplier: new Rational(1, 2),
  symbol: [[1], []],
  exceptional: { phase: new Rational(1, 2), partition: [1] },
});
const point: MixedSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7], signs: [1] }],
  spinor: 1,
  lift: 1,
};
if (row.kind === 'spinor') {
  for (const lift of [1, -1] as const) {
    const pair = row.values({ ...point, lift }, { plusOne: '7' });
    console.log(pair.map((v) => v.evaluate(3).toBigInt()).join(' '));
  }
}
```

```text
-2 1
2 -1
```

## Marking the two factors

Use the same [vector primaries, spinor mark and actual lift](signed-spin-induction.md)
for both the ordinary and signed evaluations. Give the native SO
columns on the occupied sign spaces to `values`. In the nonsquare
B sector both occupied labels are explicit. The lift is relative
to the marked half determinant used by the [ordinary Spin sum](quadratic-spin.md).

- `weights` lists the signed words of (30.5), already divided by
  $z_w z_v$. Each term of `even(point)` retains the induction
  and its weighted contribution as polynomials in $\sqrt q$.
- In B, `sum` gives the ordinary value and `trace` gives the ordered
  difference. Use `values` for $(S+E)/2,(S-E)/2$.
- In D, `sums` and `trace` keep the same order of SO rows. The
  reflection-even difference belongs to $\chi_{\kappa(2)}$ for
  nondegenerate labels. With $E'$ the nonsquare pullback, `fourier`
  is $E+E'$ for even $a$ and $E+iE'$ for odd $a$. In the cyclic
  case a second pullback acts by $-1$. Give `conjugateSpinor` for
  the actual comparison after pullback, in particular when no odd
  chain distinguishes the classes.
- For forks `matching` orients the two $c$ frames. The full
  `matchingSign` also pairs the inversion on the $x$ slot with the
  half-sum coweight. Each normalized coordinate is $\pm1/4$, so
  this contributes $(-1)^{a/2}$. Exchanging a free pair contributes
  zero to the sum of coordinate differences.

## Computing a signed word

For staircase core $\delta_k$ and starting index $d$, use the
triangular spaces of indices $i=k+d$ and $j=\max(k-d,d-k-1)$.
The first has the larger partition. Choose the odd positive space
in B and the larger positive space in D. The second assignment in
D is its central translate, counted only once when $i=j$.
The first reference uses the positive magnitude in (30.3) and the
phase fixed by inversion. In (30.4) the base word consists of positive
singletons, with one negative singleton if the D starting vacuum
requires negative final sign.

The following comparisons concern the actual separating Levi.

| Mark             | Use                                                                                                                                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `transportTuple` | Transport the regular tuple and its residual reference together. Block indices run over the extra exchanged factors, the $c$ cycles, then the $x$ cycles. `opposite` distinguishes a second conjugate kernel lift. Give the end families on empty seeds when required. |
| `transport`      | A common sign for all tuples when the comparison is constant. The lengthened reference has comparison $+1$.                                                                                                                                                            |
| `complete`       | Proper flag completion above a triangular seed. Use the actual mark when several flag models survive.                                                                                                                                                                  |
| `completeVacuum` | Proper completion and maximal family on an enlarged empty seed. The [positive single-space convention](graph-spin.md#normalizing-the-single-positive-space) supplies the split reference on positive odd chains.                                                       |
| `cut`            | Determinant or Hermitian cut for each additional exchanged linear or unitary return.                                                                                                                                                                                   |

## Later primitive signs

For a later exterior primitive the selector uses the [finite test
of Section 30](classical-theory/mixtures.md#computing-305).
The [ordinary selector](ordinary-selection.md#returning-planes)
constructs the subgroup marks in the common plane frame. In the
lower-level character API supply `calibrationPoint(request)` for the connected
SO columns and local frame comparisons at $bu$. The request gives
the chain lengths, every individual eigenvalue of $b$ and the
resulting primaries. A repeated length gives two independent
positions. A swap of these positions changes the mark by $\kappa(2)$.
On the starting support the mark is fixed by the ordered chains.
On other classes the comparison must be with the same chain model.

Proposition 7.9 of the Spin paper (`papers/odd/spin/spin.pdf`)
gives the comparison. Number the larger seed's chains first and
sort each seed by decreasing length. On each eigenspace match the
odd lengths congruent to 1 and 3 modulo four in descending order.
Put matched chains first in each residue list and retain the
remaining chains in order of decreasing terminal index, positive
space first on a tie. If $e$ counts inversions of the two lists
of original indices, the spinor is $\kappa(2)^{e+I_++I_-}$ with
the two local frame exponents of §7.10. On the chains $7,3,1$
the spinors in binary order are $\kappa(2),1,\kappa(2),1$.
The central character on a translated assignment is separate.

For a symbolic packet pass `{ calibrationPoint }` as the fourth argument.
Each entry of a chain comparison in `packet.primitiveComparisons` retains
the actual chain positions and the connected column. Its numerators are
`ordinary` plus the signed sum of `lower` contributions, plus or minus
`leading`. Each lower term with a comparison points to a strictly smaller
starting index. Graph comparisons instead retain the two ordinary values
and the signed unipotent reference. Use `signAt(q)` to recover the sign
of a single test, or specialize the packet with all comparisons in place.

These polynomials are independent of a field choice within the marked
residue branch. The subgroup arguments are $1,-1$, and an exponent on
$-1$ is a polynomial with denominator dividing four. Its phase therefore
depends only on $q$ modulo eight. The lower terms are handled by the
same reduction, down to the fixed initial sign. The final integrality
test still uses the actual field size.

The two candidate vectors $(\chi+E)/2$ are transformed on the
group of all even products of chain negations. Exactly one has
algebraic integer Fourier coefficients. The test uses exact
arithmetic in $\mathbf Q(i,\sqrt q)$ and caches the sign for each
initial index and Witt sign. In D with empty core the
[graph calibration](graph-spin.md#coefficients-and-the-primitive-sign)
uses the two-column test directly. The nonsquare B calculation has
a fixed defect and needs no later sign test.
