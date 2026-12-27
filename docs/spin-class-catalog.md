# Spin class families and central images

`spinClassCatalog(dimension, residue, form)` and the
[character catalog](spin-character-catalog.md) use the same vector dimension,
odd residue modulo eight and Witt form. In even dimension specify
`'split'` (the default) or `'nonsplit'`. In odd dimension the reference
quadratic space has square determinant.

```ts
import { spinClassCatalog } from 'tschevie';

const catalog = spinClassCatalog(8, 3);
console.log(catalog.classNumber('projectiveOmega').evaluate(3).toBigInt());
const target = { quotient: 0 } as const;
console.log(catalog.classNumber(target).evaluate(3).toBigInt());
console.log(Array.from(catalog.classes(3, target)).length);
```

```text
114n
194n
194
```

`families(target)`, `order(target)` and `classNumber(target)` work before
choosing a field. Use `'spin'` (default), `'omega'`, `'projectiveOmega'`
or a half-spin lattice `{ quotient: 0 }` or `{ quotient: 1 }`.
The two half-spin targets are available in split dimension divisible by
four, at least eight. Each target uses conjugacy in the **finite image
of rational Spin**. For the larger rational half-spin group see the
[full-group representatives](half-spin-classes.md) and [counts by coset](#full-rational-half-spin-counts).

Each family has an exact `centralizerOrder`, `classSize` and
`multiplicity`. One tuple of eigenvalue coordinates gives one class.
Check `available(q) >= required` in each entry of `capacities`.
The `projection` gives the signed Jordan primaries. The corresponding
[central fusion](spin-class-fusion.md) records the `branch`, its
`spinClasses` and the indices in `orbit` above this image class.

## Marked representatives

Use `classes(q, target)` to enumerate individual columns, or
`family.specialize(q, residues)` to resolve a single tuple directly.
For example, the following linear families in dimension three require
one square four-set. Their multiplicity is $(q-9)/8$ on this branch.

```ts
import { spinClassCatalog } from 'tschevie';

const small = spinClassCatalog(3, 1);
for (const family of small.families()) {
  if (family.coordinates[0]?.sign === 1) {
    const column = family.specialize(17, [2]);
    console.log(column.eigenvalues.x1.toString());
    break;
  }
}
```

```text
1/8
```

`column.eigenvalues` gives the phases in the reference frame of
`family.fusion`. The primitive of order four, when present, is
`i` with logarithm $1/4$. `column.point` gives the actual primary
phases, SO end, spinor sign and covering sign for
[packet evaluation](spin-assembly.md). On the opposite side the
covering sign includes the reduced half-determinant comparison.
The [ordinary selector](ordinary-selection.md#spin-coordinates-and-comparison-marks)
derives native subgroup columns from the same signs. An evaluation can
also require transported Levi marks. Keep the supplied origins in those groups. The catalog
orders classes by intrinsic signs and makes no choice of an external
table generator.

## Orbit counts and the spinor test

Use the [four-set coordinates](spin-character-catalog.md#counting-and-choosing-the-free-starts)
with multiplier one. Write $Q=q^d$, $s=\pm1$ for the return sign and
$M=Q-s$. For separate returns the primary with logarithm $k/M$
has quadratic character $(-1)^k$. Its negative has the additional
factor $(-1)^{M/2}$. If this factor is negative, choose the square
side, minimizing the turn there under Frobenius and inversion.
Otherwise both sides have the same sign. Order the square pool first
and use increasing canonical starts in each pool. A negative return
joining the two sides has a single linear primary of degree $2d$.
Since $y^{Q-s}=-1$, its quadratic character is
$(-1)^{(Q+s)/2}$.

For separate returns with $4\mid M$, let $A$ be the total number of
primitive four-set orbits. The two supplies are

$$
\frac{1}{2}\left(A\pm\frac{1}{4d}\sum_{l\mid d}\mu(l)B_l\right).
$$

Here $\mu$ is the Möbius function. To see this, sum the quadratic
character over the same sets used for ordinary orbit inversion. Put
$t=q^{d/l}$. For odd $l$ the restriction to the shorter return torus
is its quadratic character. The complete cyclic sum is zero. Removing
$\pm1$ and $\pm i$ leaves
$B_l=-2-2(-1)^{(t-s)/4}$.
For even squarefree $l$ only $s=1$ contributes. All starts with
separate shorter returns are squares in the large torus, giving
$2t-6$ after the four-set exclusions. For the other two shorter
returns with sign $u=\pm1$, each start contributes
$(-1)^{(t+u)/2}$ since $l/2$ is odd. The corresponding numbers
of starts are $t-u-2[\kappa_t(-1)=-u]$. Adding the two weighted
terms gives $-4[t\equiv3\pmod4]$. Thus
$B_l=2t-6-4[t\equiv3\pmod4]$ in this case.

On the fixed spaces use the SO vector partitions, with one primitive
determinant per distinct odd chain length. Their product is the
determinant of the space. By the
[spinor-kernel formula](classical-theory/spinor-kernel.md#the-class-record)
the determinant on the negative space must cancel the product of the
free quadratic characters raised to their partition sizes. The ambient
determinant then fixes the sign on the positive space.

When the volumes are rational, compare the fixed partitions and marks,
then compare all separate decorations under simultaneous negation.
Keep one spectrum per pair. For equal decorations, the reversal number
is the size on $i$ plus $2d$ times the partition size for each exchanged
return of sign $-1$. Indeed the latter identifies negation with inverse
Frobenius after $d$ steps on a linear primary of degree $2d$.
Separate matched sides use no reversals. Without odd fixed chains an
odd reversal number interchanges the SO ends. Otherwise use the
[fixed or distinct branch](spin-class-fusion.md) in the selected end.
The orbit of each lift gives its image centralizer and class size.

## Full rational half-spin counts

Write $I$ for the finite image of Spin and $H$ for the full group of
rational half-spin points. Then $[H:I]=2$. The method
`halfSpinCounts(quotient)` returns five polynomials on the selected
field branch. In split dimension eight at $q=3$, the diagonal action
joins 46 pairs of image classes.

```ts
import { spinClassCatalog } from 'tschevie';

const counts = spinClassCatalog(8, 3).halfSpinCounts(0);
console.log(counts.image.evaluate(3).toBigInt());
console.log(counts.exchangedPairs.evaluate(3).toBigInt());
console.log(counts.fusedImage.evaluate(3).toBigInt());
console.log(counts.nonlifting.evaluate(3).toBigInt());
console.log(counts.total.evaluate(3).toBigInt());
```

```text
194n
46n
148n
102n
250n
```

| Conjugacy classes            | Count        | Representatives                   |
| ---------------------------- | ------------ | --------------------------------- |
| $I$ acting on itself         | `image`      | `classes(q, { quotient })`        |
| $H$ acting on $I$            | `fusedImage` | `halfSpinClasses(q, quotient, 0)` |
| $H$ acting on $H\setminus I$ | `nonlifting` | `halfSpinClasses(q, quotient, 1)` |

Omit the last argument of `halfSpinClasses` to visit both cosets.
[`halfSpinFamilies(quotient)`](half-spin-classes.md) gives the same
orbits with symbolic multiplicities, centralizers and mark conditions.
For the corresponding diagonal action on
characters, use [`halfSpinOrbits`](spin-character-catalog.md#the-two-actions).
For the individual extensions and inductions, use
[`halfSpinRows`](spin-character-catalog.md#full-rational-half-spin-rows).

Let $R$ be the class number of the image and $E$ the number of
exchanged pairs of its irreducibles for the quotient's diagonal action.
This involution has equal traces on the bases of class indicators and
irreducible characters. Hence it exchanges $E$ pairs of classes and
leaves $R-2E$ fixed. The fused image has $R-E$ classes. By the
[index-two extension rule](spin-assembly.md#diagonal-orbits-and-extensions)
each exchanged pair induces once and each stable row extends twice.
The full group thus has $2R-3E$ classes, of which $R-2E$ are nonlifting.

To compute $E$ use the ordered signed permutations. Both matchings of
an unmarked four-member return have two exchanged pairs. For an ordinary
disconnected vector row apply its scalar congruence using the sign
pools above. The exchanged coordinate has even slope and its constant
is already in the congruence. Reordering the starts by sign is valid
in the sum over all decorations, since they run through all sequences
modulo simultaneous negation. For a faithful ordinary disconnected
pair exactly one volume acts trivially. The split diagram involution
interchanges the two kernels and preserves this set of pairs, so each
kernel receives half their total. This last averaging concerns counts
only. Individual rows always use the actual volume pairing.
