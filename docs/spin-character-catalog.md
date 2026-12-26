# Ordinary Spin rows and finite central images

Use `spinCharacterCatalog(dimension, residue, form)` for odd prime powers
$q$ in the selected residue class modulo eight. Give the dimension of the
vector space, at least three. The default form is `'split'`. In even
dimension one can also choose `'nonsplit'`.

```ts
import { spinCharacterCatalog, spinPacket } from 'tschevie';

const catalog = spinCharacterCatalog(8, 3);
const image = Array.from(catalog.rows(3, { quotient: 0 }));
image.length; // 194
image.filter((row) => row.centre.projectiveOmega).length; // 114

// Evaluate a row on a compatible marked point.
const row = image[0];
const packet = spinPacket(row.fieldSize, row.parameter);
// packet.values(point)[row.member]
```

| Target of `families`, `packets` or `rows` | Rows retained                                                                                   |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `'spin'` (default)                        | All Spin characters                                                                             |
| `'omega'`                                 | Trivial on the vector kernel                                                                    |
| `'projectiveOmega'`                       | Trivial on the full rational centre                                                             |
| `{ quotient: 0 }` or `{ quotient: 1 }`    | Trivial on the specified volume kernel, in split dimension divisible by four and at least eight |

The targets are **finite images of Spin**. Keep the rational lift marks on
the argument, available from the [class catalog](spin-class-catalog.md)
and [central class fusion](spin-class-fusion.md).
The full rational half-spin group joins diagonally conjugate image classes
and has an additional coset. Use the [full-group representatives](half-spin-classes.md)
and [counts by coset](spin-class-catalog.md#full-rational-half-spin-counts)
to compare the image rows with the full group.

## Working before choosing a field

`families(target)` iterates symbolic spectra modulo norm twists. Each
family has an individual degree, a `rowCount` of one, two or four and a
list of determinant coordinates. A tuple selects the whole ordered packet.
The index `row.index` distinguishes its rows, even when their degrees
and some values coincide.

```ts
const split = spinCharacterCatalog(8, 1);
for (const family of split.families('projectiveOmega')) {
  const [c] = family.coordinates;
  if (c?.degree === 4 && c.sign === 1) {
    family.eligibility; // { modulus: 4, offset: 0, weights: [2] }
    const packet = family.specialize(9, [2]);
    packet.rows[0].centre.projectiveOmega; // true
    break;
  }
}
```

A pool with `required` starts requires `available(q) >= required`.
The product of the corresponding binomial coefficients is
`multiplicity`, counting tuples **before** the central congruence.
When `eligibility` is true, multiplying by `rowCount` gives the number
of rows of this family in the target. Otherwise impose
$\mathrm{offset}+\sum_i w_i k_i=0\pmod 4$ on each tuple.
`packets(q, target)` applies both tests and `rows(q, target)` also
expands the members. `specialize(q, residues)` checks one tuple directly.

The `source` provides labels for [the symbolic evaluators](spin-assembly.md).
For `paired`, use `label` with `signedSpinPacketExpression`.
For `vector` and `faithful`, use the corresponding entry of `source.rows`
and the affine substitutions in `source.weights`. Each substitutes
$A_i(q)k_j+B_i(q)$ for an ordinary determinant exponent. The self-opposite
slot has just an offset. Append multiplier exponent one for `faithful`.
In the numerical packet interface `row.member` indexes the returned
values. Each ordinary vector parameter already specifies its constituent,
so its member index is zero.

## The two actions

By Proposition 34.1 and Theorem 34.2 of the proof archive, removing norm
twists leaves a multiplier $\mu$ with logarithm $m/(q-1)$ in turns,
$m=0$ or $1$ according to the covering sign $\omega=(-1)^m$.
The remaining twist negates the decorated spectrum simultaneously.
Compare the two fixed labels first, then the two partitions in each
free coordinate in order. Retain one of two different decorations.
On equal decorations the proper-frame test decides whether the two
frames are exchanged or the restriction splits. Relative forks and the
two choices on a disconnected centralizer keep their marked order.

For a half-spin target, `diagonalOrbits` records the action on the
eligible packet when determined. Over a field, iterate
`catalog.halfSpinOrbits(q, quotient)` for the Clifford decisions of §34.
A `stable` row extends twice. An `exchanged` pair induces once, with
value zero off the image. An `unmarked` block contains four distinct
rows and represents two exchanged pairs. The pairing uses the
[actual diagonal pullback](spin-assembly.md#matching-unequal-nonsquare-returns).
Supply the cocycle as the third argument of `family.specialize` or a
function returning it as the third argument of `halfSpinOrbits`.
The callback receives the packet whose matching needs the comparison.
In the unmarked case both matchings contribute two induced rows to
the full group, so the class counts are independent of this choice.
The kernel index, class lifting bit and Levi obstruction are independent.

## Counting and choosing the free starts

Away from $c^2=\mu$ and $x^2=-\mu$, use Frobenius orbits of
$\{y,-y,\mu/y,-\mu/y\}$. Let $d$ be the orbit length of this set and
$Q=q^d$. The return takes $y$ to $y$ for $s=1$ or $\mu/y$ for $s=-1$,
with an additional minus sign for exchange bit $e=1$. The start has
logarithm

$$
\frac{k+e/2+(1-s)m/(2(q-1))}{Q-s},
\qquad 0\le k<Q-s.
$$

Choose the least turn among the $4d$ entries. Equal return types use
strictly increasing $k$. This fixes the order of the partitions on the
chosen starts. With exchange the two sides form a single primary.

For a prescribed return the number of starts before removing shorter
orbits is

$$
G(d,s,e)=Q-s-2[\omega^d=(-1)^e]
 -2[(\omega\kappa(-1))^d=s(-1)^e].
$$

Indeed the return equation has $Q-s$ roots. The two $c$ roots have
Frobenius sign $\omega$, and the two $x$ roots have sign
$\omega\kappa(-1)$ with reciprocal $-x$. This gives the two exclusions.
For each divisor $l$ of $d$ apply Möbius inversion to the returns whose
$l$th power is the prescribed one. Odd powers preserve each element
of the Klein four group, giving $G(d/l,s,e)$. Even powers give only
the identity, with sum $4q^{d/l}-8$ over all four returns.
Divide the primitive count by $4d$ for the available orbits.
