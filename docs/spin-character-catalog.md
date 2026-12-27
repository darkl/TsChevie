# Ordinary Spin rows and central quotients

Use `spinCharacterCatalog(dimension, residue, form)` for odd prime powers
$q$ in the selected residue class modulo eight. Give the dimension of the
vector space, at least three. The default form is `'split'`. In even
dimension one can also choose `'nonsplit'`.

```ts
import { spinCharacterCatalog, spinPacket } from 'tschevie';

const catalog = spinCharacterCatalog(8, 3);
const image = Array.from(catalog.rows(3, { quotient: 0 }));
console.log(image.length);
console.log(image.filter((row) => row.centre.projectiveOmega).length);

// Evaluate a row on a compatible marked point.
const row = image[0];
const packet = spinPacket(row.fieldSize, row.parameter);
console.log(row.member, packet.rowCount);
```

```text
194
114
0 2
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
to compare the image rows with the [full rational rows](#full-rational-half-spin-rows).

## Working before choosing a field

`families(target)` iterates symbolic spectra modulo norm twists. Each
family has an individual degree, a `rowCount` of one, two or four and a
list of determinant coordinates. A tuple selects the whole ordered packet.
The index `row.index` distinguishes its rows, even when their degrees
and some values coincide.

```ts
import { spinCharacterCatalog } from 'tschevie';

const split = spinCharacterCatalog(8, 1);
for (const family of split.families('projectiveOmega')) {
  const [c] = family.coordinates;
  if (c?.degree === 4 && c.sign === 1) {
    console.log(family.eligibility);
    const packet = family.specialize(9, [2]);
    console.log(packet.rows[0].centre.projectiveOmega);
    break;
  }
}
```

```text
{ modulus: 4, offset: 0, weights: [ 2 ] }
true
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

## Full rational half-spin rows

In split dimension divisible by four and at least eight, choose the
weight lattice $X_\eta$ by `quotient` equal to 0 or 1. Write $I$ for
the finite image and $M$ for the full group of rational points. The
[classes on both cosets](half-spin-classes.md) retain the appropriate
lift and spinor marks.

```ts
import { spinCharacterCatalog, spinClassCatalog } from 'tschevie';

const characters = spinCharacterCatalog(8, 3);
const classes = spinClassCatalog(8, 3);
const rows = Array.from(characters.halfSpinRows(3, 0));
const columns = Array.from(classes.halfSpinClasses(3, 0));
console.log(rows.length);
console.log(columns.length);
const [positive, negative] = rows.filter((r) => r.family.degree.equals(1));
const outside = columns.find((c) => c.volume === 1)!;
console.log(positive.value(outside).evaluate(3).toBigInt());
console.log(negative.value(outside).evaluate(3).toBigInt());
```

```text
250
250
1n
-1n
```

Each `characters.halfSpinFamilies(quotient)` entry describes **one**
irreducible for each admissible tuple of starts. An optional second
argument $+1$ or $-1$ filters by the remaining central involution.
The degree and multiplicity are polynomials in $q$. Require each pool's
`available(q) >= required`. The multiplicity already incorporates the
volume test. In the vector sector the test is constant after sorting
the starts into quadratic pools. For an ordinary faithful spectrum with
a variable volume exponent the two ends differ by two modulo four.
Exactly one end occurs at each tuple. The two `sources` in that case
list the alternatives, each with its own congruence.

Clifford theory for $M/I$ gives the row types.

| `label.kind` | Restriction to $I$                | Other coset                        | Degree |
| ------------ | --------------------------------- | ---------------------------------- | ------ |
| `extension`  | One stable irreducible            | Opposite values for `sign` $+1,-1$ | $d$    |
| `induced`    | Sum of two exchanged irreducibles | Zero                               | $2d$   |

Here $d$ is the image degree. A stable row contributes $2d^2$ to
the sum of squared degrees, and an exchanged pair contributes $4d^2$.
The total is $2|I|=|M|$. At $q=3$ in dimension eight each lattice
has 102 stable members giving 204 extensions and 46 induced rows.
The two central sectors have respectively 116 and 88 extensions,
28 and 18 inductions. Each has degree-square sum $|M|/2$.

To count characters of a given generic degree in $M$, sum `multiplicity`
over all `halfSpinFamilies(quotient)` with that exact `degree`. Each sign
of an extension already has its own family. The
[split D₆ comparison](oracles.md#split-half-spin-and-special-orthogonal-groups)
illustrates how the multiplicities depend on the central kernel and the
residue of $q$ modulo four.

### Choosing a value

Use `row.value(column, marks)` to get an exact cyclotomic polynomial
in $\sqrt q$ with phases resolved. For a single tuple use
`family.specialize(q, starts)` on each side. The starts on a row and
on a class are independent. The optional `marks.image` and
`marks.nonlifting` specify the [local comparisons](half-spin.md#choosing-the-marks)
for signed terms, including the cuts of the selected Levi positions.
The class lifting bit and the Levi obstruction are independent.

Before choosing $q$, `family.imageExpressions(columnFamily, marks)`
returns the formula on each eligible source. An entire signed pair
contributes just its ordinary sum. On a spinor-fixed class the two
members have equal values by conjugation. Otherwise the induced row
through member 0 or 1 of an unequal four-member packet needs its
[marked diagonal comparison](spin-assembly.md#matching-unequal-nonsquare-returns).
Pass `diagonalCocycle` with the marks or provide the callback to
`halfSpinRows`. Both inductions have well-defined degrees and vanish
off the image even without this comparison.

`family.nonliftingFormula(columnFamily)` gives zero, a vector formula
or a quotient-torus calculation. In the vector case put $c^2=\mu$
with $c^q=-c$. Multiplying the projection by $c$ gives a rational
proper similitude. Use its marked GSO extension with scalar exponent
$A$ and multiplier exponent zero. Triviality on $-I$ makes $A$ even,
so multiplier exponent $-A/2$ cancels the scalar action. The remaining
sign is the character of $M/I$. This is the scalar normalization of
(34.1) in the [extension rule](spin-assembly.md#diagonal-orbits-and-extensions).

### Symbolic quotient tori

For a torus formula call `expression(marks)` to expand the ordinary
term and the ordered correction together. Both sets of cyclic starts
remain variables. For example, take a regular positive four-cycle on
each side in the branch $q\equiv3\pmod8$.

```ts
import { spinCharacterCatalog, spinClassCatalog } from 'tschevie';
import type { HalfSpinRowFamily } from 'tschevie';

function regular(f: Pick<HalfSpinRowFamily, 'coordinates'>): boolean {
  const [a] = f.coordinates;
  return f.coordinates.length === 1 && a.degree === 4 && a.sign === 1 && !a.exchanged;
}

const rows = Array.from(spinCharacterCatalog(8, 3).halfSpinFamilies(0, -1));
const cols = Array.from(spinClassCatalog(8, 3).halfSpinFamilies(0, 1));
const row = rows.find((r) => regular(r) && r.label.kind === 'extension')!;
const column = cols.find(regular)!;
if (column.volume === 1) {
  const formula = row.nonliftingFormula(column);
  if (formula.kind === 'torus') {
    const value = formula.expression();
    console.log(value.character.coordinates[0].modulus.toString());
    console.log(value.branches.map((b) => b.terms.length));
    console.log(value.polynomialValue(3, [1], [1]).toCanonical(80).length);
  }
}
```

```text
q^4 - 1
[ 8, 0, 0, 8 ]
1
```

Choose an odd prime power in `residue` modulo eight. Both `character`
and `eigenvalues` give the [orbit conditions](#counting-and-choosing-the-free-starts)
and pool capacities. Use their `coordinates` for the starts. In the class
domain this converts negative Frobenius to the ordinary cyclic chart
by toggling `exchanged` in odd degree. Each branch requires its
`source.eligibility` on the row starts and the parity of
`orientation.offset + Σ orientation.weights[i] k[i]` on the class starts.
An empty term list on the selected branch means zero.

A term with coefficient $C$ has value
$C\exp(2\pi i\sum_j f_j(q)x_j y_j)$, using `factor`, `dual` and `point`
from each pairing. With start $a$ in turns, take the fractional part
of $q^j a-m/(2(q-1))$ on the dual side and of $q^j a+j/2$ on the
class side, adding $1/2$ first for the opposite side of a four-set.
The weight pairing is $x(qE-1)y$ for the signed torus matrix $E$.
Apply Weyl inversions to these reduced representatives and reduce the
**sum** modulo one. Reducing each inverted coordinate again can change
the covering sign. The two dual lifts differ by $e_1$ and the class
lift acts by the row's central character. The coefficients include
the Clifford factors and the selected member's sign.

A cycle of length $L$ and sign $s$ fits a free return $(d,\epsilon)$
when $L=dh$ and $s=\epsilon^h$. It has $2d$ starts. A cycle on the
exchanged sign spaces has even length and two alternating starts.
For the latter cycles let $P$ be the product of the signs of the
arrows leaving negative slots on the character lattice. On the dual
lattice the pinned first arrow has determinant $+1$. Thus the two
changes of frame have determinants $u,Pu$, for $u=\pm1$. Their
product fixes the parity required of the free transport. Summing over
$u$ retains both connected Green values with the covering character
on the negative reversal.

The signed terms use the [flag and transport marks](half-spin.md#choosing-the-marks).
`transportTuple` receives symbolic positions, including primary indices,
powers, inversions and any exchanged blocks or fork refinement.
`primary: null` denotes the alternating sign spaces. Use `transport` only
for a constant comparison. The determinant `cut` uses the rational
point after subtracting the shift $(d\bmod 2)/(2(sq^d-1))$ in turns.
The original scalar character still sees that shift. On the supported
even multiplicities the adjusted determinant is a square, giving zero
Levi obstruction independently of the class lifting bit. A comparison
with an external flag or generator needs its own identification.

`absoluteGauss` inserts the normalized quadratic Gauss sum for the
absolute trace. A `calibration` multiplies the term by $+1$ for
`rotationTrace` congruent to two modulo four and $-1$ for zero.
To see why this trace is polynomial, use the [rotation test](half-spin.md)
of §29. Put $Q=q-\kappa(-1)\omega$ for covering character $\omega$.
For obstruction $e$ the nonfixed reciprocal pairs have representatives
$r$ from $1-e$ through $Q/2-1$. For each $r_0=1-e,\ldots,4-e$ the
number in its residue modulo four is
$(Q+6-2r_0-[Q+6-2r_0]_8)/8$, with least nonnegative remainder.
This is affine on each branch. Falling multiplicities count successive
distinct choices, including exhausted pools. For $t$ chains the balanced
projection divides the resulting polynomial by $Q^t$. Its values are
integers by the character projection. The polynomial part has bounded
denominators and the proper fraction tends to zero along the infinitely
many odd prime powers in the branch. Hence the remainder vanishes
identically.

`value.polynomialValue(q, rowStarts, classStarts)` checks the field,
both tuples and their frame conditions. It resolves the displayed
phases and keeps the powers of $\sqrt q$ formal. The direct
`formula.polynomialValue(q, rowStarts, classStarts, marks)` evaluates
the same character using the actual root datum and finite torus.

The ordinary Green factor at a nonlifting class can be read on the
signed image of each transported torus. A central isogeny preserves
the flag variety and the relative positions of Borels, hence preserves
the ordinary Green trace at the corresponding unipotent element.
For factors cycled by Frobenius, composing the arrows gives the
return on one factor. The trace of a cyclic permutation on a tensor
product is the trace of that composition, with the usual signs on
cohomology. Thus on a free primary of degree $d$ one reads the cycle
lengths of the $d$-th power on the first copy and takes the GL or
unitary Green value at $q^d$. On the transferred orthogonal space one
reads the square on the first copy, retaining the split Weyl class
and the Cayley marks at $q^2$. This argument factors only the ordinary
Green trace. The character pairing and each component transporter
stay in the original quotient. See [the class frame](half-spin-classes.md#the-projection-and-the-proper-frame)
and [the ordered difference](half-spin.md).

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
