# Split F₄ characters and Jordan classes

Choose a prime-power residue modulo 12. The same choice specifies every
field condition in this catalog, including characteristics two and three.
The field size stays formal in the coefficients, the torus lattices and
the character phases.

Start with [ordinary character values](#ordinary-character-values) for
individual rows. The semisimple catalog describes the shared coordinates.

## A split torus

```ts
import { splitF4Catalog } from 'tschevie';

const g = splitF4Catalog({ qMod12: 1 });
const c = g.classFamily('T:1');
const s = g.characterSeries('T:1');
const theta = s.phase(c);

console.log(c.multiplicity.evaluate(13).toBigInt());
console.log(c.moduli(13));
console.log(theta.evaluate(13, [1, 1, 1, 1], [1, 1, 1, 1]).toString());
```

```text
1n
[ 12n, 12n, 12n, 12n ]
7/12
```

Here `T:1` is the regular semisimple family with split torus centralizer.
On this branch its multiplicity is
$(q^4-28q^3+286q^2-1260q+2153)/1152$. The phase in the example means
$\exp(2\pi i\,7/12)$. It is **one torus character evaluation**. An ordinary
character formula also needs its Weyl sum and local Green coefficients.

## Selecting a family

`g.classes` gives semisimple class families. Each orbit of a family supplies
one class, of size `classSize`. On the other side `g.series` gives the
parameters of rational Lusztig series. Each dual orbit supplies one series.
Its `semisimpleDegree` is the prime-to-$p$ index of the centralizer, hence
the degree corresponding to the trivial unipotent character there.
An arbitrary row in the series needs a further unipotent label.

- `type` describes the geometric root system. A tilde distinguishes
  short-root components of type A. `lengths` follows the ordered simple
  roots on the selected side.
- `centralizer` is an embedded [root datum coset](root-data.md). Inspect
  `W.simpleroots`, `W.simplecoroots` and `rootInclusion` in the full ambient
  lattices. `phi` acts on the subsystem roots and `F` acts on point columns
  before multiplication by $q$. `centralizerOrder` includes the central torus.
- `id` consists of the zero-based embedded simple indices (or `T`),
  followed by the twist word in zero-based generators. An empty word is `1`.
  Use the id from the intended side. The dual pinning reverses the diagram
  and retains the integral pairing with the original lattice.
- `multiplicity` counts parameter orbits. The condition for existence is
  that this polynomial be positive at the field size in question. Identically
  empty families on the chosen residue are omitted. This leaves 76 types
  in characteristic two, 98 in characteristic three and 99 in other
  characteristics. At $q=2$ only 15 types contribute, giving 16 classes.

## Coordinates and orbits

A parameter is a chart `mark` and an integer column $k$ of length
`dimension`. Write $D=$ `returnMatrix`. Take $k$ modulo the **columns** of
`relations`, the matrix $qD-I$. In turns the ambient point is

$$
y = \frac{N(q)(1,k)^t}{d(q)} \pmod{\mathbb Z^4},
$$

where $N,d$ are the chosen chart's `numerator` and `denominator`.
For each row $\alpha$ of `exclusions` require $\alpha y\notin\mathbb Z$.
Identify two surviving points if some matrix in `actions` carries one
column to the other modulo $\mathbb Z^4$. This comparison includes
different charts. For example, the two nonzero marks of the isolated
$A_2+\widetilde A_2$ type represent one orbit. When $3\mid q$ that
type is absent. For $q\equiv -1\bmod 3$ both factors have unitary return.

`point(size, k, mark)` makes a [semisimple element](root-data.md) and
checks the exclusions. For reduced coordinates use `moduli(size)` and
`fromDigits(size, digits, mark)`. They use the Smith presentation of
$qD-I$. The default mark is the first listed in `charts`.

### A local dual torus

```ts
import { splitF4Catalog, twistings } from 'tschevie';

const g = splitF4Catalog({ qMod12: 1 });
const s = g.characterSeries('1:1');
const c = g.classFamily('T:s0');
const torus = twistings(s.centralizer, []).find((t) => t.order === 2)!;
const theta = s.phase(c, { torus, transporter: [0, 1] });
console.log(theta.evaluate(13, [1, 1, 1], [1, 1, 1, 1]).toString());
```

```text
2/3
```

Let $H$ be the transpose of the chosen dual torus return, defaulting to
the transpose of `s.centralizer.F`. The transporter $A$ acts on the
ordinary point. The condition $HAy=AFy$ modulo the lattice is checked
on the free directions and the selected translate of the class. For a
dual point $x$ the exponent is $x^t(qH-I)Ay$ in turns. The factor
$x^t(qH-I)$ is integral. A change of lift of $x$ contributes an integer
since $(qH-I)Ay$ is integral as well. The phase matrix has a leading
constant coordinate on **both** sides. Use `characterMark` and `classMark`
to select the two translates independently.

## Ordinary character values

`splitF4OrdinaryCatalog` retains the two lattices in `semisimple` and attaches
a unipotent label on each centralizer. Choose the row and column from the
same catalog. In this example the two middle Levi subgroups give eight
rational positions for the nonprincipal correction.

```ts
import { splitF4OrdinaryCatalog } from 'tschevie';

const g = splitF4OrdinaryCatalog({ qMod12: 4 });
const row = g.characterFamily('2.1:1', '11.');
const column = g.classFamily('1.2:1', '4(11)');
const value = row.expression(column);
const projection = row.uniformProjection(column);
console.log(value.terms.length, projection.terms.length);
```

```text
25 17
```

Select a family from `g.characters` or `g.classes` using its `domain.id` and
`label`. Each admissible orbit in the domain gives one member. Read its
`degree` or `classSize` and `centralizerOrder`, and the orbit count
`multiplicity`. The local labels follow the embedded component order.
A pair of exchanged factors gives one label over the field of size $q^2$.
The empty product on a regular torus has label `1`.

Each entry of `value.terms` gives an exact cyclotomic coefficient and an
affine bilinear phase `theta`, with the same leading ones as in the torus
pairing above. The optional second argument to `expression` and
`uniformProjection` selects `characterMark` and `classMark` independently.
A Jordan mark on the unipotent part belongs to the column itself.
Use `value.polynomialValue(size, k, j)` to evaluate the phases alone, or
`value.specialize(size, k, j)` for the character value. Here $k$ is the
dual parameter and $j$ the class parameter. Both must pass their lattice
exclusions even when the sum vanishes.

### Uniform and individual values

Every pair has a uniform projection. If `row.uniform` is true, this
already gives the individual character. The method `g.uniformRank(id)`
counts the principal almost coordinates in one series. It can exceed
the number of individually uniform rows, since linear combinations of
nonuniform characters may be uniform.

`row.expression(column)` gives the individual value for every marked
pair, including characteristics two and three. It combines the uniform
sum with the relative and cuspidal coordinates of the
[split F₄ paper](https://github.com/darkl/TsChevie/blob/3bcb1825d5c0a3e5965787c5a6ef631cb92e45f2/papers/exceptional/f4/f4.pdf).
`g.almostValue(i, column)` uses zero-based Alvis–Carter coordinates.
The 25 principal slots are followed by five relative slots and seven
cuspidal ones. At the identity semisimple part the unipotent series
uses the native unipotent values directly.

```ts
import { splitF4OrdinaryCatalog } from 'tschevie';

const g = splitF4OrdinaryCatalog({ qMod12: 3 });
const c = g.classFamily('0.1.2.15:1', '531(z)');
const row = g.characterFamily('1.2.3.13:1', 'B2:1.1');
const value = row.expression(c);
console.log(c.splitFlag);
console.log(g.almostValue(26, c).toRationalPolynomial().toString());
console.log(value.specialize(3).a.toBigInt());
console.log(row.uniformProjection(c).specialize(3).a.toBigInt());
```

```text
-1
-2q^3
-36n
-9n
```

Here both semisimple points are isolated. The phases on the odd
branch reduce to signs. The uniform part is $-q^2$ and the signed
term is $-q^3$. Replacing `531(z)` by `531(1)` reverses the latter.

### Rational marks

In type A products a suffix `@j` distinguishes a cyclic fibre. On the
double regular class of $A_2+\widetilde A_2$ use the real class as origin
and the image of $s$ as generator, for both split and unitary returns.
The two cubic terms $A_{33},A_{34}$ are $q^2\exp(\pm2\pi i j/3)$.
In characteristic three they have only unipotent support.

For a symplectic factor paired with an external regular plane, fix the
external transvection in the square class and use the simply connected
symplectic column. For $42\times2$ in $C_3+A_1$, the column's
`transpositionSign` gives the parity of Frobenius in $S_4$. Passing
this sign as a comparison to `almostValue(30, column, options)` checks
an independent marking.

To see how the origin is fixed, write $a,b=+1,-1$ for the two signs
in `42(a,b),2`, with `11` positive and `2` negative. Put
$\eta=(-1)^{(q-1)/2}$. The principal projection and (25) give
$4\chi_1+A_{30}=bq^2+(ab-1)q$. Since $A_{30}=\pm q^3$, the unique
choice making $\chi_1$ integral is $A_{30}=\eta a q^3$. This is
the test of Section 9.1 in the native symplectic coordinates.

On the order-four support write $r$ for the image of $s$ and $\gamma=r^j$
for Frobenius. Positive Shintani transport adds one to $j$.
The mark records the following two restrictions, keeping $u$ fixed.

| $j$ | $u$ in $F_4(a_3)$ | Geck label | $D_8$ class at $s^2u$ | Centralizer order at $s^2u$ |
| --- | ----------------- | ---------- | --------------------- | --------------------------- |
| 0   | 1111              | $x_{14}$   | $1$                   | $8q^8$                      |
| 1   | 4                 | $x_{17}$   | rotation              | $4q^8$                      |
| 2   | 22                | $x_{15}$   | $r^2$                 | $8q^8$                      |
| 3   | 4                 | $x_{17}$   | rotation              | $4q^8$                      |

One has $A_{32}(su)=(-1)^{(q-1)/2}q^2 i^j$ and
$A_{35}(s^2u)=q^4$. On the signed Spin₉ support, `(1)` denotes a positive
split flag sum and `(z)` its negative. Write $f=$ `splitFlag`. The two
central lifts over $531$ have equal weight. The relative terms give
$8\chi_1=-q^4-4fq^3+5q^2$. Subtracting $q^4(q^2-1)$ and reducing
modulo 16 gives $4(1-fq)$, so the parity test of Section 9.1 assigns
`mark.centralClass` equal to `1` for $f=\eta$ and `r²` otherwise.
An external Clifford lift still needs comparison with the split flag
reference. These marks likewise do not prescribe a determinant generator
in an external linear or unitary table.

### Evaluating the sums

For each twisted Weyl class of the dual centralizer, take its principal
Fourier coefficient with weight $1/|C_W(wF)|$ in that centralizer.
The sign is fixed by the exact positive Jordan degree. For a class with
centralizer $H=C_G(s)$, collect the rational positions modulo $W_H$.
Each position contributes its transported character phase times the product
of the Green entries of $H$ on $u$. The ambient Weyl fusion retains root
lengths using the characteristic polynomial and the sign and reflection
trace of the short-root quotient $W(F_4)\to S_3$.

For the remaining proper series in characteristic two, induce the last
almost character of the middle Levi. Its restriction to a proper Levi
vanishes since that Levi has only uniform characters. Thus in formula
(10) only positions containing the whole middle pair survive. Its Weyl
group fixes the point there, so each rational position contributes once.
The relative columns (4)–(5) give the induction into the ambient group
and either rank-three Levi. This keeps the central twist distinct from
the two reflection lengths.

### The signed calculation in odd characteristic

Suppose $H=C_G(s)$. The signed contribution comes from two orthogonal
long roots $a,b$ of $H$ for which $\gamma=(a+b)/2$ lies outside $H$.
Their span cuts out a middle Levi $P$ in $G$. The relevant standard
parabolic in $H$ has these two long simple roots. In $B_4$ the pair
uses disjoint coordinate pairs, since a pair on the same two
coordinates has its half-sum in $H$. In $C_m A_1$ one root must come
from each factor for the same reason. In $A_3$ use the outer nodes.
These choices account for one orbit in each of Lübeck's records
2, 3, 5, 8, 11, 12 and 16.

Use the positive reference of (23) on the two planes in the standard
Levi. For rational planes it has square product of transvection
coefficients. For conjugate planes the coefficient is a square in the
quadratic extension. In the latter case the discriminant of the trace
form cancels the exchange sign. In an order-two cyclic fibre `@0` is
the positive reference and `@1` its opposite. For $SL_4$ and $SU_4$
read this sign on the two graded blocks of an invariant plane as in
(26). With an order-four mark the sign is $(-1)^j$. Indeed the signed
combination $-A_{27}-A_{26}+A_{28}$ is $-q$ times the sign, and
Section 9.1 gives its residue modulo four.

To transport this reference, distinguish the action on the intermediate
short root $\gamma$ from the permutation on the two long roots.
The block interchange in $SL_4$ and the Spin plane interchange lift
using the two long roots interchanging corresponding coordinates.
Both are perpendicular to $\gamma$. A plane reversal in the spin
factor uses the long root perpendicular to its active difference.
The corresponding root strings through $\gamma$ have one term, giving
scalar one. A perpendicular short root instead gives a three-term
string and its reflection representative acts by $-1$ on the middle
line. This contributes the permutation sign on the complementary
symplectic coordinates, or the sign of the short spectator reflection.
The symplectic Green function (25) already includes its separate
cycle-sign factor. This accounts for the transported scalar in (23)
without choosing Chevalley constants for individual external generators.

For a proper dual series, use the relative group in the dual centralizer
for the coefficients in (19). Match its two long primal roots with
$a,b$ in that order. The eight Weyl frames differ by the pointwise
stabilizer, the Weyl group of the perpendicular $B_2$. Let $h$ run
through the normalizer of the positive pair in $W_H$. Correct an
interchange by the reflection $\tau$ in $(a-b)/2$ to obtain an ordered
action. The corrected normalizer acts freely on frames. Its kernel
would have to be generated by $\tau$, which lies outside $W_H$.
Taking one frame per orbit thus implements the double cosets of (10).

If the return $hF_H$ interchanges the roots, use $\tau hF_H$ to match
the prescribed relative element. Use the original $hF_H$ in the
character pairing. Restoring this reflection can change the phase by
a half-turn. For the ambient unipotent series all eight frames give
conjugate ordered actions. Their count cancels the relative Weyl
denominator in (19), leaving the average over the normalizer.

## How the counts are obtained

The affine alcove description of semisimple classes gives the possible
vanishing roots up to Weyl conjugacy. Take the proper subsets of the
simple roots together with the negative highest root, close under
reflections and take all Weyl translates. The resulting 413 embedded
root systems fall into 20 geometric types. For a positive base of $R$,
its stabilizer in $W$ realizes $N_W(R)/W(R)$, exposed as `relativeWeyl`.
The conjugacy classes in this quotient give 101 candidate returns.
`relativeFrobenius` is the permutation induced by $w\mapsto FwF^{-1}$.
Its fixed elements form `actions`.

For a stable subsystem, put the vanishing equations in Smith form.
In type F₄ the torsion part is cyclic of order $t$ dividing 12.
The last constrained coordinate is $j/t$ and all earlier ones are zero
modulo one. In this basis let $a$ give the action on that cyclic group
and $b$ the column from this coordinate into the free directions.
The point equations become

$$
(qa-1)j=0 \pmod t,\qquad (qD-I)z=k-qb\,j/t .
$$

Thus each fixed mark gives $|\det(qD-I)|$ points before exclusions.
The translation involving $b$ matters when a lattice basis does not split
the return. For $D$ of order $e$, the inverse on free directions is
$\sum_{i=0}^{e-1} q^iD^i/(q^e-1)$.

The exact vanishing system of a fixed point is stable under $F$ since
the point has order prime to the characteristic. Subtract the exact counts
for all strictly larger stable systems in descending order. Centralizers
are connected by Steinberg's theorem for simply connected groups.
Consequently the Weyl stabilizer of a point with exact system $R$ is
$W(R)$, so the rational relative action is free. Division by its order
gives the multiplicity. The sum over all rational types is $q^4$.

## Sources and independent comparisons

- J. An, G. Hiss and F. Lübeck, [The inductive blockwise Alperin weight
  condition for the Chevalley groups F₄(q)](https://www.math.rwth-aachen.de/homes/Gerhard.Hiss/Preprints/alperinF4_08032021_arxiv.pdf),
  Sections 4.9–4.12 and 9.2–9.3, especially Tables 22–25, describe the
  embeddings, twisting, duality and fusion of rational tori.
- F. Lübeck's [centralizer data](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/)
  and [F₄ file](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_F4.txt)
  supply all 101 triples $(i,1,k)$. The tests match the embedded roots
  and the multiset of ambient torus classes **before** comparing all
  909 count polynomials, including zeros. The ambient classes use the
  [Chevie.jl Weyl representatives](https://github.com/jmichel7/Chevie.jl/blob/dfbb4cef4f148d6c271613a22cc807833ea45f34/src/tbl/weylf4.jl#L31-L54)
  by conjugation on the roots.
- Lübeck's [degrees and multiplicities](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#F4)
  give eight polynomial files for residues 1, 2 or 8, 3, 4, 5, 7, 9 and 11
  modulo 12. By Jordan decomposition the prime-to-$p$ index multiplies
  the unipotent degree. Only the trivial unipotent label has nonzero
  constant degree here. Collecting those lines checks the multiplicities
  by degree, including coincident degrees. The [class-count data](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/nrclasses/nrclasses.html?LANG=en)
  independently check the class counts and element counts for the
  semisimple and regular semisimple sets.

The ordinary tests compare the class count, the dimension of the
nonuniform complement and both group-order identities over $\mathbb Q[q]$
on all nine branches. They also check the individual Steinberg values,
the cubic and quartic phases, the two relative reflection lengths,
the signed Spin₉ matrix of Proposition 8.2 and the affine phase
translations in the proper series.
At $q=2$ a separate orthogonality check uses seven ordinary rows on
all 95 rational classes. These comparisons use intrinsic labels.
