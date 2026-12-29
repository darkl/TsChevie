# Hecke algebras and Kazhdan–Lusztig bases

`HeckeAlgebra` provides exact standard-basis arithmetic for every finite
crystallographic group supported by `Coxeter`. Its coefficients are rational
multivariate Laurent polynomials, so independent unequal parameters remain
symbolic. `KazhdanLusztigBasis` supplies the bar involution and C′ basis for
an explicit compatible one-variable weight function. `KazhdanLusztigCells` adds
left, right and two-sided cells, their preorders, and [left-cell representations
and characters](hecke-cells.md). [W-graphs](hecke-wgraphs.md) give an alternative
construction for equal weights, sparse columns and stored F₄, E₆, E₇ and E₈
representations. [`heckeRepresentation`](hecke-representations.md) selects
these graphs, arbitrary-rank A, B/C and D modules, direct G₂ and F₄
matrices and tensor products
by ordered row. `HeckeCharacterTable`
provides exact A, B/C, D, G₂, F₄, E₆, E₇ and E₈ character traces, including
[direct products](hecke-products.md). [Generic coset traces and sparse
intertwiners](hecke-cosets.md) cover split, ²A, ²D, ³D₄, ²E₆ and component-cycle
returns on their stated normalization domains. Import from `tschevie` or
`tschevie/hecke`; the dedicated `tschevie/hecke/cosets` entry loads those
providers on demand.

[Asymptotic multiplication and leading characters](hecke-asymptotic.md)
reuse these bases, cells, Schur elements and generic traces. The finite J
algebra uses equal positive weights within each connected component;
weighted character a/A endpoints have their separate documented domain.

## Quadratic and braid conventions

A pair `(a_s,b_s)` defines `(T_s-a_s)(T_s-b_s)=0`, with the usual Coxeter braid
relations. The default pair is `(q,-1)` at every generator. A scalar constructor
argument replaces q uniformly; an array supplies one ordered pair per generator.
The two entries must agree componentwise across every odd Coxeter edge, as in
[CHEVIE's Hecke algebra conventions](https://jmichel7.github.io/Chevie.jl/stable/hecke/).
In the current crystallographic Coxeter systems, these are the edges of braid
length three. Even edges allow independent parameter pairs.

```js
import { Coxeter, HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie';

const a = P.variable('a');
const b = P.variable('b');
const H = new HeckeAlgebra(new Coxeter('A', 1), [[a, b]]);
const T = H.generator(0);
console.log(T.sub(a).mul(T.sub(b)).isZero);
console.log(T.mul(T).coefficient([0]).toString());
console.log(T.mul(T).coefficient([]).toString());
```

```text
true
a + b
-a*b
```

Parameters may specialize to zero. `new HeckeAlgebra(W, 0)` is the normalized
zero-Hecke specialization, with `T_s²=-T_s`. Taking every pair to `(0,0)` gives
the nil-Coxeter quadratic relation. General pairs also cover the normalization
`(v,-v^-1)` by using v as a named Laurent variable.

## Group words and written products

Generators are **zero based** and multiply in written order, matching the
existing Coxeter row-action convention. `H.generator(s)` gives `T_s`.
`H.basis(word)` gives `T_w` at the group element represented by word; it reduces
the group word first. `H.T(word)` multiplies the written generators, retaining
quadratic reductions when the word is nonreduced. It corresponds to CHEVIE's
`Tbasis(H)(word)`, with its one-based indices converted to zero-based indices.

```js
import { Coxeter, HeckeAlgebra } from 'tschevie';

const H = new HeckeAlgebra(new Coxeter('A', 2));
console.log(H.basis([0, 0]).equals(H.one));
console.log(H.T([0, 0]).equals(H.one));
console.log(H.T([0, 0]).coefficient([0]).toString());
console.log(H.T([]).equals(H.one));
```

```text
true
false
q - 1
true
```

`H.element([{ word, coefficient }, ...])` constructs a linear combination of
**group-element basis terms**, with the same word convention as `H.basis`.
Like terms are collected and zero coefficients disappear. `H.scalar(c)` embeds
a central coefficient at the identity. `H.zero` and `H.one` retain the parent.

Elements support `add`, `sub`, `neg`, `scale`, `mul`, nonnegative integer `pow`,
`equals` and `coefficient(word)`. Scalar arguments are lifted exactly. The
`terms` array is immutable, with canonical reduced words sorted by length then
word. Arithmetic between elements requires the same parent object; mismatched
parents raise `RangeError`, while `equals` returns false. Invalid generator
indices and negative, fractional or unsafe element powers raise `RangeError`.

## Exact coefficient arithmetic

`MultivariateLaurentPolynomial` represents a sparse sum of named monomials over
Q. Rational coefficients use the existing `Rational` class. Number arguments
must be safe integers; use `Rational` for fractions and `bigint` for large integers.
Variable names are ASCII identifiers starting with a letter, and exponents are
safe integers. Repeated variables and monomials are combined; fractions have
positive denominators and zero terms are omitted.

```js
import { MultivariateLaurentPolynomial as P, Rational } from 'tschevie';

const x = P.variable('x');
const y = P.variable('y');
const f = x.pow(-1).mul(y.pow(2)).mul(new Rational(1, 2));
console.log(f.toString());
console.log(f.evaluate({ x: 2, y: 3 }).toString());
console.log(JSON.stringify(f.toCanonical(['x', 'y'])));
```

```text
1/2*x^-1*y^2
9/4
[[[-1,2],"1/2"]]
```

Coefficient operations include `add`, `sub`, `neg`, `mul`, integer `pow`, exact
`equals` and rational `evaluate`. Negative powers are defined for a single
nonzero monomial, the units of this rational Laurent ring. Missing evaluation
variables, a zero value at a negative exponent, and a nonunit negative power
raise `RangeError`. Exponentiation uses integer division and supports exponents
beyond 32 bits.

`toCanonical(variableOrder)` returns sorted `[exponentVector, rationalString]`
pairs. The supplied basis must contain every occurring variable exactly once;
extra unused variables contribute zero coordinates. `toJSON()` records an
alphabetical variable basis and the same exact terms. Oracle comparisons use
this canonical representation in both Julia and TypeScript.

## Bar involution and Kazhdan–Lusztig basis

The [polynomial and conversion guide](hecke-kl.md) covers
`kazhdanLusztigPolynomial(W,y,w)`, all four bases, sparse coordinates
and exact single-standard-term inversion. The weighted C′ engine
below supplies the common construction for all of these operations.
The additive [finite-sum inverse](hecke-inversion.md) is a lazy async
operation with support-parabolic and coefficient-work bounds. It checks
units in the existing Laurent ring and preserves the synchronous single-term path.

Choose a named Laurent variable v and positive integer weights L(s), constant
across odd braid edges. The two supported normalizations are:

| Option               | Ambient quadratic roots | Normalized element t_w             |
| -------------------- | ----------------------- | ---------------------------------- |
| `standard` (default) | `(v^(2L(s)), -1)`       | `v^(-L(w)) T_w`                    |
| `normalized`         | `(v^L(s), -v^(-L(s)))`  | The ambient standard-basis element |

L(w) is the sum along a reduced expression; odd-edge compatibility makes it
well defined. The constructor checks the actual parameters against the supplied
weights, variable and normalization. This explicit choice gives an order on
one-variable Laurent powers for the triangular basis construction.

Bar fixes rational coefficients, sends v to v⁻¹, and sends T*w to
`inverse(T*(w^(-1)))`. It preserves multiplication order. In normalized
coordinates, `bar(t_s) = t_s - (v^L(s) - v^(-L(s)))`.
`C.bar(h)`applies it to a`HeckeElement`in the same parent algebra;`C.barCoefficient(f)`applies it to a coefficient in Q[v,v⁻¹]. Both reject
coefficients containing other variables, and a different parent raises`RangeError`.

```js
import {
  Coxeter,
  HeckeAlgebra,
  KazhdanLusztigBasis,
  MultivariateLaurentPolynomial as P,
} from 'tschevie';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const C = new KazhdanLusztigBasis(H, [1, 1]);
const longest = C.basis([0, 1, 0]);
console.log(C.bar(H.generator(0)).mul(H.generator(0)).equals(H.one));
console.log(C.bar(longest).equals(longest));
console.log(longest.coefficient([0, 1, 0]).toString());
console.log(C.basis([0]).coefficient([]).toString());
```

```text
true
true
v^-3
v^-1
```

`C.basis(word)` returns **C′\_w at the group element**, reducing the word first.
It is CHEVIE's `Cpbasis`, whose leading term is t_w and whose lower
Bruhat coefficients lie in v⁻¹Z[v⁻¹]. Results are ordinary `HeckeElement`
objects in the original parent coordinates. `C.normalizedBasis(word)` gives
t_w, and `C.weight(word)` gives L(w). In particular, both getters reduce
`[s,s]` to the identity. Products of simple C′ elements use `.mul` and can
contain additional lower C′ terms.

Unequal weights can change the correction terms. Here the two generator
weights are 1 and 2, in normalized coordinates:

```js
import {
  Coxeter,
  HeckeAlgebra,
  KazhdanLusztigBasis,
  MultivariateLaurentPolynomial as P,
} from 'tschevie';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [v, v.pow(-1).neg()],
  [v.pow(2), v.pow(-2).neg()],
]);
const C = new KazhdanLusztigBasis(H, [1, 2], { normalization: 'normalized' });
const product = C.basis([1])
  .mul(C.basis([0]))
  .mul(C.basis([1]));
const correction = C.basis([1]).scale(v.add(v.pow(-1)));
console.log(product.equals(C.basis([1, 0, 1]).add(correction)));
console.log(C.bar(product).equals(product));
console.log(C.normalizedBasis([1]).equals(H.generator(1)));
```

```text
true
true
true
```

The [CHEVIE basis conventions](https://jmichel7.github.io/Chevie.jl/stable/kl/)
distinguish C′ from the sign-dual C basis. This API uses C′ throughout.

### Triangular construction

For a reduced word $w=sx$, start with the bar-invariant product $C'_s C'_x$.
At a maximal-length lower support z whose normalized coefficient f has a
nonnegative power, subtract $m C'_z$ with
$m = f_{\ge 0} + \overline{f_{>0}}$. The constant term occurs once. This symmetric
correction preserves bar invariance and removes the nonnegative powers at z.
It changes only shorter supports, so descending length terminates. The result
is the unique bar-invariant triangular basis element.

The normalized basis gives a sparse recurrence. Write $d=L(s)$ and let
$t_y$ be the normalized standard element. The quadratic relation gives
$C'_s t_y = t_{sy} + v^d t_y$ on descent and
$C'_s t_y = t_{sy} + v^{-d} t_y$ on ascent. One descending pass builds
the normalized column for w and records all the subtractions. Adding those
terms back to $C'_w$ gives the complete simple action on $C'_x$.

If another ascent has already built w, only the nonnegative powers at
lower words are needed. Initially these can come only from the descent
shift by d. When subtracting $m C'_z$, every lower coefficient of $C'_z$
has strictly negative powers, so only positive powers of m can affect
later corrections. This also handles unequal weights with large gaps.
The columns share canonical words with the standard basis. Sparse powers
carry exact bigint coefficients, and conversion to the parent algebra
takes place on request. Bar images have an independent cache. Weights and
total exponents must remain safe integers.

## Cells and preorders

`new KazhdanLusztigCells(C)` uses an existing weighted C′ basis. For a simple
reflection s, a nonzero coefficient of C′\_x in C′\_s C′\_y gives x ≤_L y.
Reflexive/transitive closure gives the left preorder. Right multiplication
C′\_y C′\_s defines ≤_R; either side defines ≤_LR. Coefficients are tested as
exact Laurent polynomials, retaining every nonzero symbolic coefficient.

Cells are the mutual-reachability classes for the chosen preorder. Thus the
elementary directed edge is **y → x**, and matrices have **lower elements as
rows, upper elements as columns**. The identity is above the longest element
in this convention.

```js
import {
  Coxeter,
  HeckeAlgebra,
  KazhdanLusztigBasis,
  KazhdanLusztigCells,
  MultivariateLaurentPolynomial as P,
} from 'tschevie';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H, [1, 1]));
console.log(cells.leftCells.length, cells.rightCells.length, cells.twoSidedCells.length);
console.log(JSON.stringify(cells.cell('left', [0])));
console.log(JSON.stringify(cells.cell('right', [0])));
console.log(cells.precedes('left', [0], []), cells.precedes('left', [], [0]));
console.log(JSON.stringify(cells.cellPreorder('two-sided')));
```

```text
4 4 3
[[0],[1,0]]
[[0],[0,1]]
true false
[[true,false,false],[true,true,false],[true,true,true]]
```

`words` is a complete breadth-first enumeration with identity first and
canonical reduced words. `leftCells`, `rightCells` and `twoSidedCells` contain
frozen arrays of those words. Members follow `words` order; cells are sorted
by their least member. `cell(side, word)` selects the cell of a group element,
reducing the supplied word first. `cellIndex(side, word)` gives its zero-based
position in that partition, without materializing a dense preorder.

`precedes(side, lower, upper)` queries the element preorder.
`preorder(side)` materializes its immutable matrix indexed by `words`.
`cellPreorder(side)` gives the induced partial order indexed by the corresponding
cell list; any members of the two cells give the same comparison. The dense
element matrix needs quadratic space in the group order. Reachability queries
and the quotient order can be used independently of that dense output.

`action('left', s, word)` and `action('right', s, word)` return the exact
C′ coordinates of a simple product. Each term is `{ word, coefficient }`,
ordered by `words`, with zero terms omitted. These coefficients multiply C′
elements. Recompose them with `C.basis(term.word).scale(term.coefficient)`
and sum in the original parent. The standard and normalized generator
realizations give identical C′ action coefficients and cell relations.

The constructor enumerates the full finite group, with `maximumElements`
defaulting to 100000 as in `allwords`. Supply an explicit budget as the second
argument. An invalid budget or larger group raises `RangeError` before C′
arithmetic. Actions and relations are computed on first access. Invalid group
words, generators or sides also raise `RangeError`.

### Exact construction

Left ascents reuse the [triangular construction](#triangular-construction).
On a left descent the product is `(v^d + v^(−d)) C′_w` by the simple
multiplication formula (Lusztig, _Hecke algebras with unequal parameters_, §6).
The coefficient-linear anti-involution w → w⁻¹ fixes C′\_s, so right actions
reuse left actions by inversion. This exchanges left/right preorders and
preserves the two-sided relation.

Strongly connected components of the action graph give the cells; a shared
iterative graph kernel supplies all three relations. Reachability is cached
per upper element, and dense matrices are built only on request. The algorithm
uses the supplied weights and Coxeter frame uniformly across finite families.
The [cell oracle inventory](oracles.md#kazhdanlusztig-cells-and-preorders)
records native exact actions, equal-parameter cell controls and unequal-weight
comparisons.

### Left-cell quotients

`cells.leftCellRepresentation(w)` gives matrices and traces in the
parent normalization. The [left-cell guide](hecke-cells.md) explains
the basis order, the sign-dual convention and the character expansion
on the ordered table. Quotient construction reuses the simple actions
for both equal and unequal weights.

## Indexed representations

Choose a generic row with `await heckeRepresentation(H, row, options)`
or a type-A partition with `spechtRepresentation(H, partition)`. For B
and C, [`bipartitionRepresentation(H, [lambda, mu])`](hecke-bipartitions.md)
accepts both partitions directly, with independent special and chain roots.
For D, [`evenSignedRepresentation`](hecke-even-signed.md) accepts either order
of the two shapes and requires a split index precisely when they agree.
G₂ and F₄ also have [direct formulas](hecke-explicit.md) with native
row order, explicit root choices and specialization domains.
The [representation guide](hecke-representations.md) gives the basis,
generator formulas, splitting choices and matrix provenance.

## Type-A character tables

`heckeCharacterTable(H)` (or `new HeckeCharacterTable(H)`) computes the generic
irreducible-character table for a single type-A component in arbitrary rank.
Rows are partitions of rank + 1, and columns are cycle partitions in the same
increasing lexicographic order. The one-column partition labels the sign
character and the one-row partition labels the trivial character.

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable } from 'tschevie/hecke';

const characters = heckeCharacterTable(new HeckeAlgebra(new Coxeter('A', 2)));
console.log(characters.rowLabels.join(' '));
console.log(JSON.stringify(characters.classWords));
console.log(JSON.stringify(characters.value(1, 1).toCanonical(['q'])));
console.log(JSON.stringify(characters.value(1, 2).toCanonical(['q'])));
```

```text
111 21 3
[[],[0],[0,1]]
[[[0],"-1"],[[1],"1"]]
[[[1],"-1"]]
```

The standard convention `(T_s-a)(T_s-b)=0` is preserved. For the default
`(q,-1)` parameters, the S₃ table is

| Partition | Identity | T₀  | T₀T₁ |
| --------- | -------- | --- | ---- |
| 111       | 1        | −1  | 1    |
| 21        | 2        | q−1 | −q   |
| 3         | 1        | q   | q²   |

The one-row character sends every generator to a; the one-column character
sends it to b. General rational multivariate Laurent roots, including normalized
`(v,-v^(-1))`, pass through the same exact recursion. Specializing `(a,b)=(1,-1)`
gives the ordinary symmetric-group character table. Singular and repeated roots
retain generic Specht traces; irreducibility after specialization depends on the
specialized algebra.

`rowParameters` and `columnParameters` contain immutable family-tagged records
`{ family: 'A', partition }`. `rowLabels` and `columnLabels` use compact partition
names; a part with multiple digits gives a name such as `(10,2)`. The complete
matrix `values` and `value(row,column)` use zero-based character and class indices.
Invalid indices raise `RangeError` before trace computation. Coefficients are
`MultivariateLaurentPolynomial` values in the algebra's original variables.

`classWords` retains CHEVIE's minimal representatives: within each consecutive
cycle block, take offsets 0,2,… followed by 1,3,… in the identified type-A
chain, transported to the caller's zero-based root frame. Their lengths are
`rank + 1 - columnParameters[j].partition.length`. Entries are traces of these
**standard T-word lifts**. General conjugate Coxeter words can have different
Hecke traces, so columns refer to these specified lifts. The exact `centralizers`,
`classSizes` and `order` describe the underlying symmetric group.

The aligned standard-trace Schur elements are available from
`characters.schurElements`, `characters.schurElement(row)` and `schurElements(H)`.
They use the arbitrary-rank quantum-hook formula independently of the character
matrix. See [Schur elements](hecke-schur.md) for the ordered-root normalization,
coefficient domain and a runnable example.

### Broken-strip recursion

For a removable skew diagram without a 2-by-2 square, let h and v be the numbers
of horizontal and vertical shared edges, and c the number of connected border
strips. Removing the next cycle part contributes

```text
a^h b^v (a+b)^(c-1)
```

multiplied by the character of the remaining partition and cycle parts. This is
the homogeneous ordered-root form of the q-Murnaghan–Nakayama rule; at `(q,-1)`
it is `q^h (-1)^v (q-1)^(c-1)`. At `(1,-1)`, disconnected strips vanish and the
ordinary Murnaghan–Nakayama rule remains. The implementation enumerates inner
partitions, rejects 2-by-2 squares, and memoizes strip statistics and recursive
traces. It uses polynomial arithmetic throughout, including at zero roots.
See [Halverson–Ram](https://doi.org/10.4153/CJM-1998-009-x) for the general rule.

Metadata is prepared without enumerating group elements; the matrix is cached
on first access. Rank nine is a full-fixture validation case rather than an
algorithmic cap. Rank-19 metadata checks exercise exact orders beyond safe
JavaScript numbers. The provider boundary separates family labels, class words
and trace algorithms from the public table facade. The trivial group has the
single degree-one character.

The [exact character oracle inventory](oracles.md#type-a-hecke-character-tables)
records all parameter cases and the direct native q=0 specialization discrepancy.

## Type-B unequal-parameter character tables

The same `HeckeCharacterTable` API computes arbitrary-rank type-B character
tables for B and C Coxeter inputs. Set one ordered root pair on the special
node and another on the remaining chain. The identified frame has the special
node first, including when the supplied simple roots have been reordered.

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable, MultivariateLaurentPolynomial } from 'tschevie/hecke';

const Q = MultivariateLaurentPolynomial.variable('Q');
const q = MultivariateLaurentPolynomial.variable('q');
const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [Q, -1],
  [q, -1],
]);
const characters = heckeCharacterTable(H);
console.log(H.T([0, 0]).coefficient([]).toString());
console.log(characters.value(1, 2).toString());
console.log(characters.rowLabels.join(' '));
console.log(JSON.stringify(characters.value(1, 2).toCanonical(['Q', 'q'])));
console.log(characters.value(1, 4).toString());
```

```text
Q
-2*Q*q
11. 1.1 .11 2. .2
[[[1,1],"-2"]]
0
```

The first two lines give the identity coefficient of T₀² and a character
trace on a minimal class word. The canonical coefficient array records the
same trace with variables ordered as `[Q, q]`.

### Labels, lifts and normalization

A B parameter has `family: 'B'` and `bipartition: [lambda, mu]`, two decreasing
partitions of total size rank. For conjugacy classes the first partition
lists positive cycles, and the second negative cycles. Printed labels join
the compact partitions with a dot: `1.1` means `[[1],[1]]`. Both row and column
orders follow CHEVIE's partition-tuple enumeration; the identity column is
first. Narrow the `family` tag before accessing `partition` or `bipartition`.
Rank-one Coxeter inputs retain the existing A₁ partition convention.

With ordered roots `(A,B)` on the special node and `(a,b)` on the chain,
the normalized parameters are `Q=-A/B` and `q=-a/b`. The row `[[n],[]]` sends
the special generator to A and each chain generator to a; `[[],[n]]` uses B
and a. The four one-dimensional characters arise from the one-row and
one-column shapes in the two components.

`classWords` retains the native type-B very-good minimal lifts. Negative cycles
are placed first in increasing size; the positive cycles follow. A negative
cycle includes the conjugating path to the special generator. These words
differ from the representatives used by CHEVIE's imprimitive-group table;
the supplied T-lifts fix which Hecke traces each column represents.
Centralizer and class-size metadata belong to the signed-permutation group.

### Polynomial hook recursion

Positive cycles use the same broken-strip statistics as type A, distributed
across both Young diagrams. A removed collection with horizontal edges h,
vertical edges v and c connected components has factor
`a^h b^v (a+b)^(c-1)`.

A negative cycle of size k removes a connected hook from one component. At
remaining rank N let L=`2N-k-1`, the number of chain letters in that cycle's
lift. If c is the bottom-left removed box's content (column minus row) and
v is the hook leg length, set E=`N-1+c`. Its factor is
`(-1)^(L+v+E) A a^E b^(L-E)` in the first component, with B replacing A in
the second. A removable hook guarantees `0 <= E <= L`. This is the homogeneous
form of the native normalized recursion: cancellation precedes substitution,
so all roots may be rational Laurent polynomials, including zero or repeated
roots. Values at singular parameters are specializations of the generic
character traces.

`characters.schurElements`, `characters.schurElement(row)` and `schurElements(H)`
also use these bipartition labels. The generalized-hook product keeps the
standard trace `tau(T_w)=delta(w,1)` and depends on the two ordered-root ratios.
It is computed independently of character traces; see the
[Schur guide](hecke-schur.md#type-bc-generalized-hooks) for the exact formula,
Laurent-unit domain and specialization example.

Strip statistics and recursive traces are memoized. Metadata stays independent
of matrix computation; neither standard-basis nor C′-basis construction is
needed. Exact fixtures through B₆ and lazy B₁₅ metadata are validation points
for the rank-general algorithm. See the [oracle inventory](oracles.md#type-b-hecke-character-tables)
and [provenance](provenance.md#type-b-hecke-character-tables).

## Type-D character tables

The type-D provider computes arbitrary-rank irreducible Dₙ tables, n ≥ 4,
with the same `heckeCharacterTable(H)` interface. It retains the native
unordered-bipartition labels and both split characters and split classes:

```js
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, heckeCharacterTable } from 'tschevie/hecke';

const table = heckeCharacterTable(new HeckeAlgebra(new Coxeter('D', 4)));
const plus = table.rowLabels.indexOf('2+');
const minus = table.rowLabels.indexOf('2-');
const column = table.columnLabels.indexOf('4+');
console.log(table.value(plus, column).sub(table.value(minus, column)).toString());
```

```text
q^3 + q^2
```

An ordinary row has an unordered bipartition. Equal components split into
indices `0` and `1`, printed `+` and `-`. A column records positive and negative
signed cycles, with an even number of negative cycles. All-positive cycle types
with every part even also split into two columns. The `HeckeEvenSignedParameter`
type retains the `bipartition` and optional `degeneracy` index on both axes.

Split class 0 meets the first-end Aₙ₋₁ parabolic on generators `[0,2,3,...]`
of the identified D frame; class 1 meets `[1,2,3,...]`. These indices transport
with `classWords` to the caller's frame. For D₄ the `2+` constituent contains
the trivial character on the first end; `2-` contains it on the other end.
The low-rank D₃ identification uses the A₃ partition provider. D₂ uses the
[direct product](hecke-products.md) of two independently parameterized A₁ factors.

### Restriction and split correction

Ordinary traces restrict the Bₙ calculation with special roots `(1,-1)`.
An equal-bipartition B row restricts to the sum of the two D rows. At an
all-even positive class `mu`, write k for its number of cycles. With standard
roots `(q,-1)`, their difference on split class 0 is

```text
(q+1)^k chi_A(lambda, mu/2; q^2).
```

It changes sign on class 1 and vanishes on ordinary classes. Taking the half-sum
and half-difference fixes the two constituent rows. With general ordered roots
`(a,b)`, the same difference is `(a-b)^k` times the type-A trace with ordered
roots `(a^2,-b^2)`. This homogeneous formula uses polynomial operations before
specialization, including zero, repeated and nonmonomial roots.

The provider reuses the A/B recursions and pure even-signed metadata; class
metadata stays lazy with respect to traces. Exact fixtures reach D₈, and an
independent parabolic check pins the split orientation. The direct pinned
q=0 oracle has four recorded split-entry discrepancies; tests use its exact
generic polynomial specialization and preserve the literal direct values
separately. See [the oracle methodology](oracles.md#type-d-hecke-character-tables)
and [provenance](provenance.md#type-d-hecke-character-tables). Schur operations
retain these same split rows and use the [index-two trace normalization](hecke-schur.md#type-d-restriction-and-split-constituents).

## G₂ character tables

G₂ uses the dihedral group of order twelve. The same public table API keeps
its native exceptional labels, both reflection classes and independent
parameters on the paired simple roots:

```js
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
} from 'tschevie/hecke';

const u = P.variable('u');
const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('G', 2), [
  [u.pow(2), -1],
  [v.pow(2), -1],
]);
const table = heckeCharacterTable(H);
const otherRoot = heckeCharacterTable(H, { rootProduct: u.mul(v).neg() });
console.log(table.rowLabels[4]);
console.log(JSON.stringify(table.value(4, 3).toCanonical(['u', 'v'])));
console.log(JSON.stringify(otherRoot.value(4, 3).toCanonical(['u', 'v'])));
```

```text
\phi_{2,1}
[[[1,1],"-1"]]
[[[1,1],"1"]]
```

The first generator is the native `A_1` reflection and the second is
`\tilde A_1`, in the identified Cartan frame `[[2,-1],[-3,2]]`.
Reordering paired roots transports their parameters and class words together.
Rows are `phi_(1,0)`, `phi_(1,6)`, `phi_(1,3)'`, `phi_(1,3)''`,
`phi_(2,1)`, `phi_(2,2)`; `rowLabels` retains the native TeX spelling.
`HeckeG2CharacterParameter` records `degree`, `bInvariant` and the optional
prime `index`. `HeckeG2ClassParameter` records each class name and representative order;
their `kind` tags distinguish character and class records.

For generator roots `(a,b)` and `(c,d)`, put U=ab and V=cd. The two-dimensional
characters require r²=UV. CHEVIE's preferred convention takes r=U when U=V,
and the negative square when U=V³ or V=U³. These conventions precede an
explicit root hint. Other cases use `options.rootProduct`, validated by its
square, or the exact Laurent-monomial square root of UV with positive rational
coefficient. Changing
that root sign exchanges the two-dimensional values while preserving labels.

Independent squared parameters `(u²,-1)`, `(v²,-1)` give the generic splitting
Laurent ring Q[u±¹,v±¹]. For bare independent parameters `(u,-1)`, `(v,-1)`,
the required square root of uv lies in a coefficient extension; express that
extension through independent squared variables for the full matrix.
For label-compatible specialization of the default generic root r=uv, use
u=w, v=-w and q=w². With the explicit hint r=-uv, use u=v=w instead. At w=1,
both lifts give the ordinary table in its native character order. These
specializations are checked coefficient by coefficient before numerical evaluation.

An explicit polynomial root also supports nonmonomial parameter products.
An explicit hint is checked on the first trace request. Without a square
root, `value(i,j)` still evaluates all linear rows and columns 0, 1, 2
and 4 of the two-dimensional rows. The four remaining entries and the
full matrix require the root. Equal parameters `(q,-1)` use r=−q, so the
reflection row has trace q on `T_[0,1]`. At q=1 this gives the ordinary
dihedral table.

The shared coefficient type remains an exact rational multivariate Laurent
polynomial. The calculation uses the dihedral determinant and trace identities,
including zero and repeated-root specializations, with no division by a
quadratic root. Fourteen [exact oracle cases](oracles.md#g₂-hecke-character-tables)
compare all class coefficients and certify the full twelve-word traces using
explicit two-dimensional matrices. The [coverage inventory](coverage.md) records
Schur support separately. G₂ [Schur elements](hecke-schur.md#g₂-root-choices-and-dihedral-products)
share this root choice and the same character labels.

## F₄ character tables

The [F₄ guide](hecke-f4.md) gives the 25-row character table with independent
long/short parameters, native prime labels and paired-root transport. Its
traces and all 25 [direct generator models](hecke-explicit.md#all-25-f₄-rows)
are polynomials in the four ordered quadratic roots. Zero and repeated
roots use the same polynomial specialization.

The aligned [F₄ Schur elements](hecke-schur.md#f₄-ordered-root-factor-models)
use the standard identity-coefficient trace and accept nonzero Laurent-unit
roots in both ordered pairs. Single-row and full-vector access share their
Schur results, independently of the character matrix.

## Multiplication and verification

The shared kernel multiplies by a simple generator on the right. An ascent gives
`T_w T_s = T_ws`; a descent gives
`T_w T_s = (a_s+b_s)T_w - a_s*b_s*T_ws`. It obtains lengths and products from
the existing Coxeter root permutations. Reduced words and right transitions
are cached as they are encountered, allowing short calculations in large
ambient groups without enumerating the group.

The [stored oracle inventory](oracles.md#standard-basis-hecke-algebras) uses
pinned MIT Chevie.jl `Tbasis` products. Complete multiplication tables cover
A₁, A₂, B₂, G₂ and A₃; selected B₃ products cover the identity, generators and
longest element on either side. Independent checks exercise the defining
relations, associativity, group-algebra and zero/nil specializations,
transported unequal parameters and short E₈ calculations. Routine tests and
installed consumers read committed exact fixtures without Julia.

| Capability                | Scope                                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard-basis arithmetic | All current finite crystallographic Coxeter inputs, including reducible and trivial groups                                                                                                                                                        |
| Parameters                | Exact ordered root pairs, independent variables, rational/Laurent coefficients and singular specializations                                                                                                                                       |
| Reference comparisons     | 1,479 stored products and 50 written-word products across ten pinned cases                                                                                                                                                                        |
| KL polynomials and C/C′   | Exact ordinary P(y,w), sparse C/C′ conversions and all current finite crystallographic inputs with compatible positive integral one-variable weights; complete exact C′ and bar fixtures for A₁/A₂/A₃/B₂/G₂/B₃ in both normalizations             |
| Cells and preorders       | Left, right and two-sided cells for compatible positive one-variable weights, with an explicit finite enumeration budget; exact simple C′ actions and element/cell preorders                                                                      |
| Character tables          | A, B/C and irreducible D in arbitrary rank, G₂ over a splitting Laurent ring, F₄ in independent long/short pairs, E₆ in a common ordered pair, E₇ and E₈ over their splitting Laurent rings. All use native labels and exact class-word lifts.    |
| Schur elements            | A, B/C and irreducible D in arbitrary rank, G₂ with its character root choice, F₄ with independent long/short ratios, and E₆, E₇ and E₈ with a common ratio. All use nonzero monomial roots, the standard trace and lazy access by row or vector. |
| Direct products           | Ordered character and class tuples, ambient words, traces and Schur elements for any combination of the supported components. Single positions accept tuples or exact flat indices.                                                               |
| Left-cell representations | Ordered quotient matrices for both normalizations, written-product and element traces, explicit sign dual and certified class-lift decompositions for the same weighted cells.                                                                    |
| W-graphs                  | Rational edges, Curtis duality, equal-weight cell conversion and complete F₄, E₆, E₇ and E₈ catalogs with sparse actions and exact traces.                                                                                                        |
| Indexed representations   | A, B/C and D in arbitrary rank, direct G₂ and F₄ models on their stated domains, E₆–E₈ graphs with an exact splitting root, the empty diagram and their tensor products.                                                                          |
| Finite-sum inversion      | [Exact Laurent-ring units](hecke-inversion.md), with lazy support-parabolic computation, explicit work bounds and the original synchronous single-term path                                                                                       |
| Further layers            | Rational-function and cyclotomic coefficient extensions, complex reflection groups and infinite or noncrystallographic Coxeter inputs                                                                                                             |

The [C′ and bar oracle inventory](oracles.md#kazhdanlusztig-c-prime-and-bar)
compares every stored coefficient, including implicit zeros, against native
CHEVIE bases. Independent regressions check semilinearity, multiplicativity,
involutivity, Bruhat support and strictly negative normalized lower powers.

## E₆ character tables

The [E₆ guide](hecke-e6.md) describes the 25 native trace rows, transported
class words and aligned Schur elements in a common ordered pair. The
[parity inventory](chevie-parity.md) lists the remaining representation,
W-graph and character-table operations.

## E₇ character tables

The [E₇ guide](hecke-e7.md) gives the 60 native rows, 60 ordered class words
and aligned Schur elements. The two degree-512 rows use an explicit root
r with r²=−ab. Entrywise access retains all 3,582 base-ring values before
that choice. Both signs are tested against the ordered native source.
Metadata and Schur elements are independent of the splitting root.

## E₈ character tables

The [E₈ graph provider](hecke-wgraphs.md#certifying-an-e₈-character) uses
eight short matrix traces to certify an ordered irreducible row.
The [E₈ guide](hecke-e8.md) covers 112 characters, 112 ordered class
words and all 112 Schur elements. The sign of r with r²=−ab affects
96 entries across four degree-4096 rows. It can change only part of a
trace when even and odd powers occur together. At formal q the other
12,448 entries are available through `value(row, column)`.

## Disconnected diagrams

The [direct product guide](hecke-products.md) describes how to select
character rows, conjugacy classes, traces and Schur elements without
building the full matrix. Component order and generator embeddings come
from `W.cartantype`, with the last component varying fastest. At the
ordinary Weyl specialization use `heckeCharacterTable(new HeckeAlgebra(W, 1))`.
