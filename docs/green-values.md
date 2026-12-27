# Green functions and unipotent values

Use `rootdatum` → `unipotentClasses` → `greenTable` or `unipotentValues`.
Both table functions also accept the group or Frobenius coset directly. The
[coverage table](coverage.md#implemented-and-verified) distinguishes families,
isogenies, characteristics and exact scalar domains for each API.

This guide explains table axes, symbolic field branches and scalar choices.
Its family sections cover [split SL quotients](#split-type-a-and-disconnected-centers),
[unitary groups](#unitary-groups-and-field-branches) and the connected-central
descent used by B/C extensions and even GSpin. Class-record metadata and standalone character
records have their own [API matrix](unipotent-data.md#coverage-matrix).

## Tori

A torus has one unipotent class and one unipotent character. Its Green and
unipotent-value tables are both `[[1]]`, with row label `Id` and geometric
column label `1`. This includes GL₁, U₁, and general torus data with a finite-order
lattice Frobenius. The full input lattice and Frobenius remain on `table.uc`.
The default rational API and the exact API use the same coefficients.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const T = rootdatum('u', 1);
console.log(greenTable(T).scalar[0][0].toString());
console.log(unipotentValues(T, 9).scalar[0][0].toString());
```

```text
1
1
```

The [torus fixtures](oracles.md#torus-and-torus-product-tables) compare both
rational-class and local-system columns, class/Springer metadata and product ICC.

## Split SO4

`rootdatum('so', 4)` retains the diagonal central quotient of SL₂×SL₂. The
provider detects its integral weight-lattice image and transports the existing
D₂ Springer data to the native root-component order. Classes are
`11,11`, `11,2`, `2,11`, `2,2`; these labels distinguish the two mixed supports.
The natural four-dimensional Jordan partitions are `1111`, `22`, `22`, `31`
in odd characteristic. In characteristic two the regular partition is `22`,
with the orthogonal epsilon data retaining the distinct supports.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('so', 4), 3);
console.log(uc.rationalClassNamesAt(3).join(', '));
console.log(
  greenTable(uc)
    .scalar[4].map((p) => p.toString())
    .join(', '),
);
console.log(unipotentValues(uc).scalar.length, iccTable(uc).seriesCount);
```

```text
11,11, 11,2, 2,11, 2,2(11), 2,2(2)
0, 0, 0, q, -q
4 2
```

The odd-characteristic regular component is C₂. Its nontrivial character is
component-character index 0, while the trivial character is index 1. The
principal Springer series therefore ends at `[3,1]`; the sign singleton is
`[3,0]`, has Levi `[0,1]`, and supplies the Green row displayed above. Its
stored ICC matrices are `[1]`. Actual unipotent values agree on the two
regular rational classes. Each has size `(q²−1)²/2`; the complete unipotent
class sizes sum to q⁴. Characteristic two has four rational columns and the
principal series alone.

The same provider accepts paired integral basis changes, reordered roots,
connected central-torus extensions and Frobenius fixing the semisimple roots.
Public records preserve the caller's full lattice and ambient Frobenius.
Odd-characteristic [twisted D₂](#twisted-d2-in-odd-characteristic) retains the factor permutation through a separate provider. The
[exact SO₄ inventory](oracles.md#split-so4-coupled-quotient) records all fixtures
and the isolated oracle almost-series frame discrepancy.

## Twisted D2 in odd characteristic

`rootdatum('so-', 4)`, `rootdatum('pso-', 4)` and `rootdatum('spin-', 4)`
interchange the two geometric A₁ factors. The provider uses this root orbit
in the shared D solver and keeps the caller's actual paired lattice and full
ambient Frobenius. Compatible CSO, GSpin, gpin, central tori and a full
coordinate interchange of GL₂×GL₂ use the same integral normalization.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues, iccTable } from 'tschevie';

const classes = unipotentClasses(rootdatum('spin-', 4), 3);
console.log(classes.classes.map((c) => c.componentGroupOrder).join(', '));
console.log(classes.rationalClassNamesAt(9).join(', '));
console.log(greenTable(classes).scalar[0][0].toString());
console.log(unipotentValues(classes, 3).scalar[0].join(', '));
console.log(
  iccTable(classes)
    .localSystems.map((p) => p.join(':'))
    .join(', '),
);
```

```text
1, 4
11,11, 2,2(11), 2,2(2)
q^2 + 1
9, 0, 0
0:0, 1:3
```

The two stable supports have natural Jordan partitions `1111` and `31`.
Spin's regular geometric component is C₂×C₂. Frobenius swaps the tensor
coordinates, fixing character indices 0 and 3. Its two twisted component
classes have representatives 0 and 1 and sizes two; `componentFrobenius`
records that action and the native rational labels. SO has a geometric C₂,
while PSO has a trivial component. Their rational counts are respectively
three, three and two, with the identity class included.

The principal Green identity column is `[q²+1,1−q²]`, corresponding to the
single A₁ orbit over F\_(q²). The surviving nonprincipal singleton adds
`[0,q,−q]` on SO/Spin. Actual unipotent rows are Steinberg and trivial,
`[q²,0,0]` and `[1,1,1]`; PSO fuses the regular columns. Their class sizes
sum to q⁴. Principal ICC has P=`[[1,1],[0,1]]` and L=`diag(1,q⁴−1)`;
the singleton retains the common relative-rank-zero normalization.

The [exact oracle inventory](oracles.md#twisted-d2-native-forms) explains the
pinned routine's omitted `hc=0` field and the independent direct-adjoint check.

For characteristic two, use `unipotentClasses(rootdatum('so-', 4), 2)`
and pass the result to `greenTable` or `unipotentValues`. The type D
Springer series gives the two columns `1111` and `22`. In that order the
Green rows are $[q^2+1,1]$ and $[1-q^2,1]$. The trivial and Steinberg
rows are $[1,1]$ and $[q^2,0]$. The same labels work for `pso-` and
`spin-` in dimension four. The unique ICC block has
$P=\left(\begin{smallmatrix}1&1\\0&1\end{smallmatrix}\right)$,
$L=\operatorname{diag}(1,q^4-1)$, as for $A_1(q^2)$.

## Central extensions and identity cosets of B/C

B/C class, Green, value and ICC calls accept connected central-torus extensions
and Frobenius cosets fixing all simple roots. The provider uses the integral
quotient G/T before selecting Spin or ordinary B/C data. The saturated character
lattice keeps the quotient isogeny: Spin × Gm retains Spin, while CSp gives PSp.
The public record retains the original paired lattice and full ambient Frobenius,
including central inversion. Rational-class labels, local-system indices and
class sizes follow the selected quotient.

```js
import { rootdatum, torus, spets, unipotentClasses, greenTable, iccTable } from 'tschevie';

const G = rootdatum('spin', 7).product(torus(1));
const classes = unipotentClasses(G, 3);
const green = greenTable(classes, { exact: true });
console.log(green.uc.group.rank, green.columnNames.length);
console.log(iccTable(spets(rootdatum('sp', 6))).localSystems.length);
```

```text
4 12
10
```

Nonprincipal Green blocks keep their exact half-powers. Springer and ICC relative
Cartans retain the existing quotient-C and faithful-Spin-B frames; passing an
identity coset changes neither those conventions nor the character rows.
The [extension oracle](oracles.md#bc-central-extensions-and-identity-cosets)
checks the full coefficients, labels and ambient actions.

## Central torus extensions of type D

The type-D provider computes G/T, where T is the maximal central torus,
from the saturated root span in the actual character lattice. Finite
group-scheme centers remain in the quotient datum, including in characteristic two. Standard GSpin uses SO, the even CHEVIE `gpin`
datum uses PSO, and Spin × Gm uses Spin. Each quotient supplies its existing
Springer data to the shared Green kernel. The result retains the caller's
`table.uc.group` and `table.uc.coset`, including all ambient Frobenius coordinates.

A connected central torus has trivial first Frobenius cohomology by Lang's
theorem. The quotient therefore preserves rational unipotent classes and their
sizes. The same torus factor multiplies both the finite group order and its
centralizer orders. Green functions and unipotent restrictions descend along
this quotient, retaining its local systems and field-selected central characters.
This applies to split and supported twisted type-D forms. Characteristic-two
order-two unipotent values retain the quotient's verified rank-four through
rank-eight range; higher-rank Green functions remain available.

The rank-four central inversion τ fixes eᵢ for i≥1 and sends
e₀ to −e₀−Σeᵢ. It fixes the roots and changes the central torus from split to
nonsplit. At q=3 all class sizes and both value tables agree with split GSpin₈,
while each regular centralizer has order 648 instead of 324. This control
checks the retained ambient action independently of the descended table.
The [root-data guide](root-data.md#even-gspin-and-central-quotients) gives the
paired lattices, and the [oracle guide](oracles.md#even-gspin-and-connected-central-quotients)
records exact coverage and the characteristic-two oracle gap.

## Symbolic and numeric calls

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('gl', 2);
const symbolic = greenTable(G);
console.log(symbolic.scalar[0][0].toString());
console.log(symbolic.specialize(2).scalar[0].join(', '));
console.log(unipotentValues(G, 2).scalar[0].join(', '));
```

```text
q + 1
3, 1
2, 0
```

The variable **q is the field size**. `specialize(q)` returns a new immutable
table. Supply a prime power as a safe integer or `bigint`. The characteristic
must be a safe integer and agree with any recorded prime. Output values
have unrestricted bigint precision.

`ValuePolynomial` is `LaurentPolynomial | RationalLaurentPolynomial`. Both have
`coefficient(exponent)`, `evaluate(q)`, `equals`, `toJSON`, `toString`, `degree`
and `valuation`. Coefficients are exact, in ascending exponent order. Integer
polynomials remain integer polynomials; rational polynomials use a reduced
positive common denominator. Negative Laurent exponents are retained. Display
strings are for reading; oracle parity uses the
[canonical coefficient schema](oracles.md).

The lowercase `greentable`, `unipotentvalues` and `unipotentclasses` aliases
have the same behavior and overloads as their camel-case names.

## Exact cyclotomic scalars

`CyclotomicNumber` represents Q(ζₙ) in the power basis modulo the cyclotomic
polynomial Φₙ, with exact rational coordinates. `add`, `sub`, `mul` and `div`
embed mixed orders into their least common multiple; `pow` accepts safe integer
exponents, including negative ones. Dividing by zero or raising zero to a
negative power raises `RangeError`. Use `Rational` for fractional inputs.

```js
import { CyclotomicNumber } from 'tschevie';

const z = CyclotomicNumber.rootOfUnity(5);
console.log(CyclotomicNumber.of(1).div(z.add(1)).toCanonical(5).join(', '));
console.log(z.add(2).pow(-3).mul(z.add(2).pow(3)).toBigInt().toString());
```

```text
0, -1, 0, -1
1
```

`toCanonical(order)` uses a common declared basis for exact comparisons;
`toJSON()` retains the stored order and coordinates. `Cyclotomic3` provides the
compact `(a,b)` representation of a+bζ₃ used by characteristic-3 G₂, with its
existing `{a,b}` serialization. `CyclotomicHalfPolynomial` uses general
cyclotomic coefficients for unitary and Spin Green values and retains half-integral q
powers; its canonical exponents are integers in v=√q.

## Table axes and labels

`scalar[row][column]` is the value, and `cardClass[column]` is the rational
unipotent class size. `rowNames`, `columnNames` and the parameter arrays use
exactly those orders. `classes[column]` is a zero-based pair
`[geometricClassIndex, componentGroupClassIndex]`; `uc` retains the input class
record. Green rows are Weyl conjugacy classes, followed by nonprincipal
Springer-series rows where present. Unipotent rows are unipotent characters.
Use the returned row labels to select characters in each family's ordering.

For split type A, the principal axes use increasing lexicographic partition order.
Columns are Jordan partitions repeated over their rational constituents; principal
Green rows are cycle types and character rows label symmetric-group characters.
Nonprincipal Green blocks follow in central-character order, with labels such as
`order2^1:11`. The first character is Steinberg and the last is
trivial. `rowPartitions` and `columnPartitions` carry the actual arrays.
GL₂'s columns `[1,1]` and `[2]` explain the example above.

For split B/C/D and order-two D twists, Green rows use `rowBipartitions` (positive and negative signed cycles)
and unipotent rows use `rowSymbols`. A `ClassicalSymbol` has normalized beta sets,
rank and defect. Column partitions are decreasing Jordan partitions, repeated
for every rational class above a geometric class. Component-group suffixes
distinguish those columns. `rowPartitions` is empty when symbols or signed
cycles supply the parameters.

Type D preserves both periodic symbols and both Weyl classes over an all-even
positive cycle partition. `ClassicalSymbol.degeneracy` is 0 or 1; its string
label ends in `#0` or `#1`, and equality distinguishes the constituents.
`rows` and `toJSON()` retain the row-only format: save `degeneracy` separately
when serializing a symbol's identity. Green rows have `rowDegeneracies`, with
`null` for a parameter without a split. Very-even Jordan partitions give two
geometric classes with `+` and `-` labels and equal `columnPartitions`.
The pinned CHEVIE convention associates the `+` class with constituent
`1 - (rank/2 mod 2)` of its Springer symbol.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

console.log(greenTable(rootdatum('psp', 4), 3).scalar[0].join(', '));
const values = unipotentValues(rootdatum('pso', 8));
console.log(values.rowSymbols?.[0].degeneracy, values.rowSymbols?.[1].degeneracy);
console.log(values.rowSymbols?.[0].equals(values.rowSymbols[1]));
console.log(greenTable(rootdatum('pso', 8), 3).columnNames.includes('2222+'));
```

```text
10, 4, 160, 16, 1
0 1
false
true
```

## Split type A and disconnected centers

Use `rootdatum('sl', n)` or the intermediate-isogeny constructor
`rootdatum('slmod', n, k)`. The latter uses CHEVIE's coweight-index parameter k;
`rootdatum('slmod', 4, 2)` is SL₄/μ₂. The integral root quotient determines
the center, including after paired basis changes or adding a split central torus.

If m is the prime-to-characteristic part of the center order, a branch Q retains
gcd(m,Q−1) central characters. For partition λ the number of rational columns is
gcd(λ₁,λ₂,…,m,Q−1). `{fieldSize: Q}` selects this descent while q stays formal;
omitting it uses Q=1 and retains the full prime-to-characteristic center.
Specialization must preserve the selected branch. Numeric group inputs select
the defining characteristic; an explicit class record fixes it.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('sl', 3);
const green = greenTable(G, { exact: true, fieldSize: 7 });
console.log(green.columnNames.join(', '));
console.log(unipotentValues(G, 7).scalar[0].join(', '));
const quotient = unipotentValues(rootdatum('slmod', 4, 2), 5);
console.log(
  quotient.uc.classes.map((_, c) => quotient.classes.filter(([i]) => i === c).length).join(', '),
);
```

```text
111, 21, 3(1), 3(E3), 3(E3^2)
343, 0, 0, 0, 0
1, 1, 2, 1, 2
```

`{exact: true}` retains roots of unity and half-powers in generalized Green
functions. Rational or square-root scalar modes work when the selected entries
belong to those domains. Unipotent values repeat the principal GL values on
rational constituents: nonprincipal cyclic Springer blocks have hc=0. In
SL₄/μ₂ the regular SL₄ classes fuse in pairs while both `(2,2)` classes survive;
the nonprincipal A₁ Green block remains. Class sizes add under fusion.

The class record retains full geometric component orders; the table axes carry
the Frobenius-effective quotient. Public type-A class Springer and rational-label
getters have separate coverage in the [metadata matrix](unipotent-data.md#coverage-matrix).

## Unitary groups and field branches

Use `rootdatum('u', n)`, `rootdatum('su', n)` or `rootdatum('psu', n)` for
unitary forms. The algorithms cover arbitrary n ≥ 2. Intermediate quotients
use the existing `slmod` integral datum with a unitary Frobenius coset.
The [coverage inventory](coverage.md) lists the checked dimensions and forms.

For SU and its quotients, `{fieldSize: Q}` selects the central-character branch
while leaving the polynomial variable q formal. A cyclic central character of
order d survives when d divides Q+1; the actual integral root quotient determines
which orders occur. At Q=2,3,4,5, SU₆ has 15,14,11,20 rational columns, respectively;
U₆ has 11 in every branch. Unipotent values agree on the constituents that fuse
under the central quotient, and their class sizes add under fusion.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('su', 6);
const green = greenTable(G, { exact: true, fieldSize: 5 });
const row = green.rowNames.indexOf('order6^1:cuspidal');
const column = green.columnNames.indexOf('6(1)');
console.log(green.columnNames.length);
console.log(JSON.stringify(green.scalar[row][column].toCanonical(6)));
console.log(unipotentValues(G, { fieldSize: 2 }).columnNames.length);
```

```text
20
[[5,["1","0"]]]
15
```

The displayed term is q^(5/2): the exponent 5 refers to v=√q, and `["1","0"]`
is the coefficient in the basis `(1, ζ₆)`. In the same SU₆ branch, the
order-two series has a q^(3/2) Levi shift. `{exact: true}` returns
`CyclotomicHalfPolynomial` entries; `toCanonical(N)` reduces coefficients in
the declared power basis modulo Φ_N. At a field size, entries are exact
`CyclotomicRadicalValue` expressions a+b√d with cyclotomic a,b and a positive
square root. Rational callers retain their existing scalar types.

`green.specialize(Q)` preserves the selected central-character branch and
rejects a field that changes it. A numeric call such as
`greenTable(G, 5, {exact: true})` selects the branch automatically. An explicit
`UnipotentClasses` record also enforces its recorded characteristic. Without a
representative field size, symbolic SU tables use CHEVIE's generic Q=1 branch.

Green rows retain the relative Weyl partition labels; later series use
`order<d>^<k>:<partition>` to distinguish their central characters. Empty
relative Weyl partitions are labeled `cuspidal`. Unipotent rows retain CHEVIE's
actual Harish–Chandra labels from the partition's 2-core and 2-quotient, while
`rowPartitions` records the underlying partition. These labels differ from the
almost Harish–Chandra series used in the value calculation. The U₁₀ cuspidal
row `^2A9` has partition `(4,3,2,1)`.

## Split even special orthogonal groups

For split SO₂ᵣ in odd characteristic, with rank r ≥ 4, both value APIs retain
SO's rational classes and component groups. The provider supplies all even-defect
Springer series to the existing classical assembly and shared Green kernel.
Use the default rational scalar mode:

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('so', 8);
console.log(greenTable(G).columnNames.length);
console.log(greenTable(G).scalar.length);
console.log(unipotentValues(G).scalar.length);
```

```text
18
18
14
```

Principal Green rows use `D${rank}:positive|negative`, with explicit indices
for split Weyl classes. Nonprincipal rows use `B${relativeRank}:positive|negative`.
In SO₈, the five relative-B₂ rows have regular values +q and −q on `71(11)`
and `71(2)`. Their opposite signs distinguish these two rational classes.
The unipotent values inflate from the adjoint table: five SO₈ pairs fuse into
13 adjoint columns, while SO retains all 18 labeled columns and their sizes.
The two columns `3311(11)` and `3311(2)` have unequal sizes and unipotent values;
they remain distinct in the adjoint group. The very-even +/− classes also
remain distinct.

Tests compare complete SO₈/SO₁₀/SO₁₂/SO₁₆ tables in both column bases, as well
as explicit characteristic-3/5 SO₈ cases. The [oracle guide](oracles.md#split-so-values)
describes independent centralizer, identity-value and nonprincipal-block norm
checks and the separate fixture-generation command.

## Nonsplit even orthogonal groups

For the order-two D twist, `greenTable` and `unipotentValues` support SO and
connected-center forms in odd characteristic, with rank-general algorithms
starting at D₄. The named `pso-`, `so-` and `gpin-` root data retain their
integral lattices and full Frobenius action. CSO accepts the integral spin-node
interchange through `spets`.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('so-', 8);
console.log(greenTable(G).scalar.length); // 14
console.log(unipotentValues(G).scalar.length); // 10
console.log(greenTable(rootdatum('pso-', 8), 4).scalar.length); // 10
```

```text
14
10
10
```

Principal Green rows have labels `2D${rank}:positive|negative`: the negative
partition has an odd number of parts. Nonprincipal relative Weyl groups use
`B${relativeRank}:positive|negative`. Unipotent rows are symbols of defect
2 modulo 4. Their almost-character basis has defects 0 modulo 4 and a distinct
ordering; the provider supplies the Fourier map between those bases.

In characteristic two, Green tables use characteristic-specific stable classes
and all surviving Springer blocks, including the normalized cuspidal D₄ block.
In ranks four through eight, `unipotentValues` also retains the nonprincipal block.
Ranks four/five use published nonuniform character combinations. At ranks six and seven,
the [shared Hecke/Bruhat certificate](even-twisted-d-normalization.md)
fixes all five or ten comparison signs and verifies complete 36×36 and 65×65 tables.
At rank eight, the same affine reduction gives a compact twenty-sign certificate
and complete 110×110 tables in both column conventions.
The isogeny forms PSO⁻, SO⁻, Spin⁻, CSO with an integral graph action, and gpin⁻
have the same characteristic-two values while retaining their integral root data.
Construct `unipotentClasses(G, 2)` for symbolic tables, or pass an even field size
for automatic selection:

```js
import { rootdatum, unipotentClasses, unipotentValues } from 'tschevie';

const classes = unipotentClasses(rootdatum('spin-', 8), 2);
const values = unipotentValues(classes);
const regular = ['62(11)', '62(2)'].map((name) => values.columnNames.indexOf(name));
const cuspidal = values.rowNames.indexOf('(1,2,3|0)');
console.log(regular.map((column) => values.scalar[cuspidal][column].toString()).join(', '));
console.log(unipotentValues(rootdatum('pso-', 10), 2).scalar.length);
```

```text
(q^2)/2, (-q^2)/2
20
```

The regular class labeled `(11)` is the canonical positive representative in
Geck's Proposition 3.9 / Hetz's Appendix 7.6; `(2)` is its other rational class.
Local-system columns use the inverse component-character transform described
above. See the [oracle methodology](oracles.md#independent-characteristic-two-unipotent-values)
for exact recomposition and the separate rank-four table comparison. The
[coverage table](coverage.md#order-two-d-twists) records higher-rank normalization
and the separate Spin field branches.

## Spin groups in odd characteristic

For semisimple Spin₂ᵣ₊₁, `greenTable` retains faithful Springer rows and
`unipotentValues` uses the restrictions descending from SO. Request
`{exact: true}` for Green half-powers; unipotent values use rational
q-polynomials. Rank-one Spin₃ uses the existing SL₂ computation.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('spin', 9);
const green = greenTable(G, { exact: true });
const values = unipotentValues(G);
console.log(green.rowNames.length, values.rowNames.length, green.columnNames.length);
const regular = green.uc.classes.findIndex((c) => c.dimBu === 0);
console.log(green.columnNames.filter((_, j) => green.classes[j][0] === regular).join(', '));
```

```text
26 25 26
9(1), 9(z)
```

The Spin B center C₂ is fixed over every odd field. Component representatives
are `1`, `z` and the noncentral `lift(<SO label>)` classes. The faithful central
character has scalar `z=-1`, recorded in Green labels as `spin[-1]:B<rank>:<bipartition>`.
Its coefficients are real; half-integral q powers occur, for example, in B₅.
Every unipotent row has equal values on classes fusing over SO. The
[coverage inventory](coverage.md#odd-characteristic-spin-values) distinguishes
complete B₂–B₇ tables from higher-rank component and Springer checks.

For semisimple Spin₂ₙ with n ≥ 4, split and order-two twisted data use the
same rank-general component and Springer algorithms. Select a representative
odd field Q with `{fieldSize: Q}`; the variable q stays formal. Green tables
use `{exact: true}` to retain Q(i) coefficients and half-integral q powers.
Unipotent values retain rational polynomials and bigint specialization.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('spin-', 10);
const green = greenTable(G, { exact: true, fieldSize: 3 });
const regular = green.uc.classes.findIndex((c) => c.dimBu === 0);
console.log(JSON.stringify(green.uc.classes[regular].componentGroupInvariantFactors));
console.log(green.classes.filter(([c]) => c === regular).length);
console.log(unipotentValues(G, { fieldSize: 9 }).classes.filter(([c]) => c === regular).length);
const split = rootdatum('spin', 14);
console.log(
  [3, 9]
    .map((q) => {
      const table = unipotentValues(split, { fieldSize: q });
      const r = table.uc.classes.findIndex((c) => c.dimBu === 0);
      return table.classes.filter(([c]) => c === r).length;
    })
    .join(', '),
);
```

```text
[4]
4
2
2, 4
```

The regular component is the geometric center: C₄ in odd rank and C₂ × C₂
in even rank. Frobenius acts by q times the diagram action. Thus Spin⁻₁₀
has four regular rational columns for Q ≡ 3 mod 4 and two for Q ≡ 1 mod 4;
split Spin₁₄ has the reverse branches. `specialize(Q)` requires the selected
branch. Numeric calls select it automatically; an omitted symbolic field uses
Q=1. The full geometric component in `table.uc` is preserved in every branch.

Central component representatives are `1`, `z`, `omega`, `z*omega`, where
z is the Spin covering kernel and omega²=(-1)ⁿ. Other representatives use
`lift(<SO label>)`. `classes` indexes these full geometric representatives;
a branch can retain indices such as 0 and 2 rather than a dense pair.
Green rows inflated from SO retain their signed-cycle labels. Faithful rows
have labels `spin[<phase>]:B<rank>:<bipartition>`, with the phase recording the
central character on omega. Their coefficients are canonical in the basis
`(1,i)` modulo Φ₄, using integer exponents of v=√q.

The value tables expose field-selected columns and all participating Springer
rows. Public `UnipotentClasses.springerSeries` and `.rationalClasses` for odd
Spin retain their separate metadata milestone; use table labels for values.
The [coverage inventory](coverage.md#odd-characteristic-spin-values) separates
complete table checks, component-only controls and pending forms.

## Half-spin quotients

`rootdatum('halfspin', 2 * rank)` selects a semisimple half-spin form in even
D rank. Use `exact:true` or `squareRoots:true` for Green tables, and the rational
entry point for unipotent values:

```js
import { rootdatum, greenTable, unipotentValues, spets } from 'tschevie';

const H = rootdatum('halfspin', 8);
console.log(greenTable(H, { exact: true }).columnNames.length); // 18
console.log(unipotentValues(H).scalar.length); // 14

// This D4 involution preserves the selected half-spin kernel.
const twisted = spets(H, [0, 3, 2, 1]);
console.log(greenTable(twisted, { exact: true }).columnNames.length); // 14
console.log(unipotentValues(twisted).scalar.length); // 10
```

```text
18
14
14
10
```

The second quotient is obtained by interchanging simple roots 0 and 1 together
with their paired coroots in `new RootDatum(roots, coroots)`. Its preserving
D₄ involution is `[3,1,2,0]`. Swapping the two spin nodes exchanges the kernels;
that permutation is nonintegral on either half-spin character lattice.

Center-trivial rows inflate from PSO. Each surviving Clifford component adds
one faithful Green character; its odd-characteristic Harish–Chandra association
is zero before the unipotent Fourier transform. The two regular columns agree
on all unipotent values and are distinguished by their faithful Green entries.
The labels `spin[phase]:B...` record the upstairs Spin volume character selected
by the actual quotient lattice. D₄ twist row parameters follow the transported
canonical SO relative-Weyl convention, while geometric labels keep the original
half-spin root order. [Coverage](coverage.md#half-spin-values) distinguishes
full table parity from higher-rank component and Springer checks.

## Split classical groups in characteristic two

Pass `unipotentClasses(G, 2)` for symbolic B/C/D tables. A numeric call such as
`unipotentValues(G, 4)` selects characteristic two automatically. These
rank-general algorithms cover B/C of rank ≥ 2, D of rank ≥ 4, and the
rank-one Sp/SL boundary, using the named split Sp/PSp/CSp, SO/PSO/Spin, CSO,
gpin and half-spin data. The integral root and coroot lattices are retained;
the central isogenies have the same reduced component data in characteristic two.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues } from 'tschevie';

const uc = unipotentClasses(rootdatum('sp', 4), 2);
const green = greenTable(uc);
console.log(green.columnNames.join(', '));
const row = green.rowNames.indexOf('C0:|');
console.log(green.scalar[row].map(String).join(', '));
const values = unipotentValues(uc, 2);
const cuspidal = values.rowSymbols?.findIndex((symbol) => symbol.defect === 3) ?? -1;
console.log(values.scalar[cuspidal].join(', '));
```

```text
1111, 22, (22), 211, 4(11), 4(2)
0, 0, 0, 0, q, -q
1, 1, -1, -1, 1, -1
```

Every characteristic-two Springer series contributes to the unipotent Fourier
transform. The Sp₄ cuspidal Green block has regular entries ±q, and D₄ has a
distinct rank-zero relative series with entries ±q². All resulting exponents
of q are integral, so the rational entry points suffice. In type B the partition
labels use CHEVIE's symplectic convention; parentheses mark epsilon-zero parts,
and type D also retains the two degenerate classes and symbols.

For Sp₂=SL₂, the characteristic-two table has two rows and columns labeled
`11,2`, agreeing with its PSp/PGL/CSp/GL controls. A generic symbolic classical
table uses odd-characteristic data; construct the explicit characteristic-two
class record before specializing that branch. Twisted classical coverage is
listed separately in the [capability inventory](coverage.md).

## Triality

Use `rootdatum('3D4')` (also named `triality`), `rootdatum('3D4sc')` or
`rootdatum('3gpin8')` for
triality values in odd or even characteristic. Green rows retain the seven
CHEVIE Weyl-coset labels; unipotent rows have eight named character labels.
Select rows by `rowNames`. These named rows have empty `rowPartitions` and
no `rowSymbols` or `rowBipartitions`.

In odd characteristic the tables have seven rational columns. In characteristic
two the regular class splits into `62(11)` and `62(2)`, and the Green table gains
a `cuspidal` row. Its values on those columns are q² and −q². This Springer
series also contributes to `unipotentValues` through the Fourier transform.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues } from 'tschevie';

const classes = unipotentClasses(rootdatum('3D4'), 2);
const green = greenTable(classes);
const values = unipotentValues(classes);
const columns = ['62(11)', '62(2)'].map((name) => green.columnNames.indexOf(name));
console.log(
  columns.map((c) => green.scalar[green.rowNames.indexOf('cuspidal')][c].toString()).join(', '),
);
console.log(
  columns.map((c) => values.scalar[values.rowNames.indexOf('phi2,1')][c].toString()).join(', '),
);
console.log(unipotentValues(rootdatum('3D4'), 2).scalar.length);
```

```text
q^2, -q^2
(q^2)/2, (-q^2)/2
8
```

Both orientations of the order-three diagram action are checked. In odd
characteristic, the simply connected geometric components on `3221`, `71` and
`53` are C₂×C₂. Triality cycles their three nontrivial characters, leaving one
rational class on each support. `unipotentClasses` retains the full component
groups and indexes Springer characters in those groups. Its `rationalClasses`
select representatives of F-twisted component classes; the column label `71`
therefore has no component suffix. Green and unipotent values agree with the
adjoint datum after aligning labels, including the two rational `3311` classes.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('3D4sc');
const classes = unipotentClasses(G, 3);
const regular = classes.classes.findIndex((c) => c.name === '71');
console.log(JSON.stringify(classes.classes[regular].componentGroupInvariantFactors));
console.log(classes.rationalClassCounts(3)[regular]);
console.log(greenTable(classes).columnNames.length);
console.log(unipotentValues(G, 3).scalar.length);
```

```text
[2,2]
1
7
8
```

Input root lattices and the full ambient Frobenius action, including the central
directions of `3gpin8`, are retained. See the [coverage inventory](coverage.md#triality)
for exact cases.

## Split symplectic groups

Use `{squareRoots: true}` for the generalized Green table of Sp₂ₙ in odd
characteristic, with n ≥ 1. Nonprincipal Springer series carry the normalization
q^(Levi rank/2), which can have a half-integral exponent. These entries use
`SquareRootLaurentPolynomial`; specialization returns `QuadraticNumber` with
exact rational coordinates a+b√d and the positive real square root.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('sp', 4);
const green = greenTable(G, { squareRoots: true });
console.log(green.columnNames.join(', '));
console.log(JSON.stringify(green.scalar[5][5]));
console.log(JSON.stringify(green.specialize(3).scalar[5][3]));
console.log(greenTable(G, 9, { squareRoots: true }).scalar[5][5].toBigInt());
console.log(unipotentValues(G, 3).scalar.length);
```

```text
22(11), 22(2), 1111, 211(11), 211(2), 4(11), 4(2)
{"coefficients":["1"],"valuation":1,"exponentDenominator":2}
{"a":"0","b":"12","radicand":"3"}
3n
6
```

For half-power polynomials, `coefficient`, `shift`, `valuation` and `degree`
use exponents of q. The constructor's coefficients advance by 1/2. JSON stores
integer exponents of v=√q, with `exponentDenominator: 2`; `toString()` also uses v.
`evaluate(q)` retains negative Laurent powers and reduces square factors exactly.
At square field sizes, `QuadraticNumber` has b=0 and d=1. `toBigInt()` requires an
integral result. The default Green overload retains its rational scalar contract
and reports when the explicit half-power option is required.

`unipotentValues` uses its usual rational-polynomial and bigint types for Sp.
Series with `hc=0` contribute zero before the Fourier transform. In Sp₄ this
removes the rank-one block's √q terms from all six unipotent rows. The two
columns above (4) and the two above (2,1,1) have equal unipotent values and fuse
in CSp₄; the two (2,2) columns remain distinct. CSp₄ therefore has five columns,
while Sp₄ has seven. The same shared Green kernel and rank-general Springer
algorithms compute higher-rank Sp, PSp and CSp tables.

### The Sp₂ = SL₂ boundary

Rank one retains type-A partition labels: `11` for Steinberg and `2` for the
trivial unipotent character. The generalized Green table appends `cuspidal`,
the rank-zero relative Weyl series, whose `rowPartitions` entry is empty.
The two regular rational columns have component labels `2(11)` and `2(2)`.

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('sl', 2);
const green = greenTable(G, { squareRoots: true });
console.log(green.rowNames.join(', '));
console.log(green.columnNames.join(', '));
console.log(JSON.stringify(green.scalar[2][1]));
console.log(
  unipotentValues(G, 3)
    .scalar.map((row) => row.join(', '))
    .join(' | '),
);
```

```text
11, 2, cuspidal
11, 2(11), 2(2)
{"coefficients":["1"],"valuation":1,"exponentDenominator":2}
3, 0, 0 | 1, 1, 1
```

The cuspidal Green row is `(0, √q, −√q)`. The two regular columns have equal
unipotent values and fuse to one in PSp₂/PGL₂ and CSp₂/GL₂. Their class sizes
add under this fusion. Selection uses the integral root quotient, including
for derived data and split central tori. This three-column Sp₂/SL₂ branch uses odd
characteristic; connected-center controls retain their existing type-A behavior.

## Split G₂ in good characteristic

For p > 3 the geometric classes are `1, A1, ~A1, G2(a1), G2`, with Springer
dimensions `6,3,2,1,0`. The subregular component group S₃ gives rational
columns in cycle-type order `111,21,3`: seven columns in total. Green rows are
the six Weyl classes followed by the cuspidal Springer row. The ten unipotent
characters use CHEVIE order, starting with trivial and Steinberg. Partition
arrays are empty for G₂.

The default symbolic table selects `qMod3: 1`. Set `{qMod3: 2}` for q ≡ −1
(mod 3). A symbolic table rejects specialization into the other branch;
numeric calls select the branch from the full field size q.
The negative branch changes the subregular cuspidal Frobenius trace before
the Fourier transform, following the pinned
[CHEVIE convention](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl#L1465).

```js
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('G2');
console.log(greenTable(G, { qMod3: 2 }).scalar[6][3].toString());
console.log(unipotentValues(G, 5).scalar[2].join(', '));
console.log(greenTable(G, 25).qMod3);
```

```text
-q^2
1085, -40, 5, 0, 10, -10, 0
1
```

## Split G₂ in characteristic 2

Numeric group calls select these data at powers of 2. For symbolic calls,
use `unipotentClasses(G, 2)`. A generic characteristic-0 class record retains
the good-characteristic family and cannot specialize at powers of 2.

The regular component group becomes C₂; the subregular group remains S₃.
The eight rational columns are
`1, A1, ~A1, G2(a1), G2(a1)_(21), G2(a1)_(3), G2, G2_(2)`.
The 8×8 Green table has an additional regular `cuspidal[G2]` row with values
q and −q on the two regular classes. The 10×8 unipotent table includes q/2
and −q/2 there. All specializations are integral at powers of 2.

Symbolic residue 1 selects even powers of 2 and residue 2 selects odd powers.
Only the subregular S₃ trace changes sign between branches; the regular C₂
trace keeps its generic normalization.

```js
import { rootdatum, unipotentClasses, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('G2');
console.log(unipotentValues(G, 2).scalar[4].join(', '));
const classes = unipotentClasses(G, 2);
console.log(greenTable(classes, { qMod3: 2 }).specialize(8).scalar[7][6].toString());
```

```text
21, 5, 3, 1, 1, -1, 1, -1
8
```

## Split G₂ in characteristic 3

Use `cyclotomicGreenTable` and `cyclotomicUnipotentValues`. Numeric group calls
select characteristic 3 automatically; symbolic calls require
`unipotentClasses(G, 3)`. These entry points retain the exact Q(ζ₃) coefficients
required by the regular component group.

The six geometric classes are `1, A1, ~A1, G2(a1), G2, (~A1)_3`, with Springer
dimensions `6,3,2,1,0,3`. The subregular component group is C₂ and the regular
one is C₃. Rational columns are
`1, A1, ~A1, G2(a1), G2(a1)_(2), G2, G2_(zeta3), G2_(zeta3^2), (~A1)_3`.
The 9×9 Green table has six Weyl rows and `cuspidal`, `cuspidal[zeta3]`,
`cuspidal[zeta3^2]` rows. The 10×9 unipotent table keeps the same character
order as good characteristic. These labels preserve the pinned C₃ generator
convention; conjugation exchanges ζ₃ and ζ₃². There is no `qMod3` option here.

```js
import {
  rootdatum,
  unipotentClasses,
  cyclotomicGreenTable,
  cyclotomicUnipotentValues,
} from 'tschevie';

const G = rootdatum('G2');
const green = cyclotomicGreenTable(unipotentClasses(G, 3));
console.log(JSON.stringify(green.specialize(3).scalar[7][6]));
console.log(JSON.stringify(cyclotomicUnipotentValues(G, 3).scalar[8][6]));
console.log(green.specialize(9).cardClass.reduce((sum, size) => sum + size, 0n) === 9n ** 12n);
```

```text
{"a":"0","b":"3"}
{"a":"-2","b":"-3"}
true
```

`Cyclotomic3` stores `a+b*zeta3` with exact rational coordinates in the basis
`(1,zeta3)`, satisfying `zeta3^2+zeta3+1=0`. Its arithmetic includes division,
integer powers, conjugation and norms. `CyclotomicLaurentPolynomial` supports
negative valuations, exact division, coefficient conjugation and evaluation.
Its `of` method lifts integer/rational polynomials. `toRational()` and
`toBigInt()` reject values outside the requested domain. Number inputs must be
safe integers; fractions use `Rational`. Class sizes are rational polynomials
symbolically and bigint integers numerically. The cyclotomic entry points also lift all supported
rational-family tables exactly.

## Algorithms and limits

A/B/C/D use rank-general partition and symbol algorithms and one
[shared Green kernel](green-algorithm.md). G₂ uses the attributed small
character-sheaf and Fourier data. All ordinary tests read committed exact
Chevie.jl fixtures; [regeneration](oracles.md) is explicit.
[coverage.md](coverage.md) records the checked ranks and fields.

The [coverage inventory](coverage.md#remaining-gaps) lists remaining value-table
cases, including disconnected centers, twists, products and exceptional families.
Calls outside the supported forms and characteristics raise `RangeError`.

## Split F₄ in good characteristic

`greenTable(rootdatum('F4'))` returns 26 generalized Green rows: the 25 ordinary
W(F₄) conjugacy classes in Carter order, then the rank-zero class in the
F₄(a₃) cuspidal series. The last row retains CHEVIE's empty relative class name.
Its values on that support are q⁶ times the S₄ sign character, in cycle order
`1111,211,22,31,4`; it vanishes on the other geometric classes.

Columns use the same 26 rational labels and component indices as the class
provider. The exact class sizes use S₄ conjugacy-class weights
`1,6,3,8,6` divided by 24. Paired-root reorderings, simply connected lattices,
split central tori and integral ambient basis changes preserve these tables
and retain the caller's full datum in `uc`. Use generic characteristic 0 or
an explicit defining prime p > 3.

The [oracle inventory](oracles.md#split-f₄-green-and-icc-tables) compares complete
rational-class tables and their inverse component-character transforms to both
Julia column conventions. The [ICC guide](icc.md#split-f₄-in-good-characteristic)
explains the shared two-block factors.

`unipotentValues` returns 37 actual character rows on the same 26 columns.
The cached principal X factors give the ordinary almost-character restrictions.
The second Springer block supplies the surviving nonuniform restriction:
positive q⁶ times the S₄ sign on F₄(a₃). Its almost-character slot is 36;
the other eleven nonprincipal almost restrictions vanish. The transpose
Fourier transform, in the standalone character families' literal order,
recovers the actual rows without computing Green row transforms again.

```js
import { rootdatum, unipotentValues } from 'tschevie';

const table = unipotentValues(rootdatum('F4'));
const row = table.rowNames.indexOf('F4[I]');
const columns = table.classes.flatMap(([c], j) => {
  if (table.uc.classes[c].name === 'F4(a3)') {
    return [j];
  }
  return [];
});
console.log(table.scalar.length, table.columnNames.length);
console.log(columns.map((j) => table.scalar[row][j].evaluate(5).toBigInt()).join(', '));
```

```text
37 26
-3750, 3750, -3750, -3750, 4375
```

Those five columns have component cycle types `1111,211,22,31,4`.
Their exact polynomials agree with [Geck §§7.8–7.9 and Table 7.1](https://arxiv.org/pdf/2105.00722#page=40):
F₄[i] takes q⁴(1−q²)/4 on `1111,22,31`, q⁴(q²−1)/4 on `211`, and
q⁴(q²−1)/4+q⁴ on `4`. F₄[−i] has the same unipotent restriction.
The generic degree is the identity column, and the
[standalone catalog](unipotent-characters.md#split-f₄-characters) retains the
corresponding labels, parameters, eigenvalues and series.
The Ree twist has a separate coverage entry.

## Split F₄ in characteristics two and three

Select the defining prime before symbolic computation and pass `{ exact: true }`.
The generalized Green table has 28 rows and columns in characteristic three,
and 35 in characteristic two. The first 25 rows are ordinary Green functions
with rational coefficients.
The remaining generalized rows retain primitive roots of unity in Q(ζ₃) or Q(i).
All q exponents are integral, while the common exact API records exponents in
v=√q and supports the full coefficient field.

```js
import { rootdatum, unipotentClasses, greenTable, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('F4'), 2);
const green = greenTable(uc, { exact: true });
console.log(green.scalar.length, green.columnNames.length);
console.log(iccTable(uc, 2).relativeRank, iccTable(uc, 2).scalar.length);
const regular = green.classes.findIndex(([c, a]) => c === 15 && a === 1);
console.log(green.scalar[31][regular].coefficient(2).toCanonical(4).join(', '));
```

```text
35 35
2 5
0, 1
```

The last line is the coefficient i of q² on a regular C₄ component class. Its
conjugate series retains −i. Split Frobenius fixes the declared component basis;
q does not act by powering these bad-characteristic component representatives.
A direct numeric call such as `greenTable(rootdatum('F4'), 2, { exact: true })`
selects its defining-characteristic geometry automatically. An explicit class
record retains its selected geometry under specialization.

The [oracle inventory](oracles.md#split-f₄-green-and-icc-in-bad-characteristic)
records every generalized block, the ordinary comparison against Lübeck, and
the D₈ column alignment.

`unipotentValues(uc, { exact: true })` has all 37 actual character rows and
preserves the same 28 or 35 rational columns. Every recorded almost-character
Springer block contributes before the transpose Fourier transform, including
the relative B₂ block in characteristic two. The shared factors retain their
Levi shifts and cached ICC normalization.

```js
import { rootdatum, unipotentClasses, unipotentValues } from 'tschevie';

const uc = unipotentClasses(rootdatum('F4'), 2);
const table = unipotentValues(uc, { exact: true });
const i = table.rowNames.indexOf('F4[I]');
const minusI = table.rowNames.indexOf('F4[-I]');
const regular = table.columnNames.indexOf('F4_(E4)');
const difference = table.scalar[i][regular].add(table.scalar[minusI][regular].scale(-1));
console.log(table.scalar.length, table.columnNames.length);
console.log(difference.coefficient(2).toCanonical(4).join(', '));
console.log(table.specialize(4).scalar[i][regular].constructor.name);
```

```text
37 35
0, 2
CyclotomicRadicalValue
```

The difference in the example is 2iq². In the declared C₄ phase order
`1,i,−1,−i`, F₄[i]−F₄[−i] is `(0,2iq²,0,−2iq²)`. In characteristic three,
the C₃ phase order is `1,θ,θ²`, with θ²+θ+1=0; F₄[θ]−F₄[θ²] is
`(0,q²(1+2θ),−q²(1+2θ))`. Literal row labels are `F4[E3]` and `F4[E3^2]`,
and the regular columns are `F4`, `F4_(E3)`, `F4_(E3^2)`.

Exact symbolic entries are `CyclotomicHalfPolynomial`, whose `toCanonical(N)`
exponents are powers of v=√q. All these actual values have even v exponents.
Numeric entries are `CyclotomicRadicalValue`, with the cyclotomic value in
`a`, `b=0` and `radicand=1`. The existing `cyclotomicUnipotentValues` API
also returns characteristic-three F₄ values as `CyclotomicLaurentPolynomial`
and numeric `Cyclotomic3` scalars in the `(1,θ)` basis. Rational callers keep
their existing default types; a table containing nonrational phases requires
one of these explicit scalar modes.

The [bad-characteristic value inventory](oracles.md#split-f₄-actual-values-in-bad-characteristic)
records complete exact fixtures, source-label translations and the scope of
the independent Marcelo–Shinoda checks.

## Ree F4 ordinary Green functions

```js
import { rootdatum, unipotentClasses, greenTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('2F4'));
const green = greenTable(uc, { exact: true });
console.log(uc.springerSeries.map((s) => s.localSystems.length).join(', '));
console.log(green.rowSeries?.filter((s) => s === 0).length, green.columnNames.length);
console.log(green.specialize(2).scalar[0][0].toBigInt().toString());
```

```text
11, 1, 3, 1, 1, 1, 1
11 19
8775
```

The public field parameter is Q=2^(2m+1), m≥0; CHEVIE's Ree table parameter
is v=√Q. The shared solver uses the integral parameter t=2^m with Q=2t²
internally. The first eleven rows are ordinary principal coset classes in CHEVIE
order, and the nineteen columns are rational unipotent classes. `rowSeries=0`
selects this block. Its `rowWords` use zero-based simple-reflection words in
the caller's root frame. Use these words to identify rows: the printed name `8a` occurs twice.
The first row has empty word and identity value
(1+Q)(1+Q²)(1+Q³+Q⁶+Q⁹). At Q=2 the API retains the full group ²F₄(2),
including its nineteen unipotent classes.

`exact: true` retains the formal √(2Q) terms in
`CyclotomicHalfPolynomial`, using the Phi₈ basis and v=√Q. All coefficients
stay exact; ordinary Green specializations return integers through `toBigInt()`.
Nonprincipal rows retain their cyclotomic/radical coordinates.
Class-size polynomials use rational coefficients in the field-size variable Q and
retain `bigint` values after specialization. Field-aware calls accept Q=2,8,32,…;
`specialize` validates the defining characteristic and odd Frobenius exponent.

The class API exposes all seven Frobenius-stable Springer series. Green tables
now concatenate their nineteen rows: eleven ordinary principal rows, three
relative Suzuki B₂ rows and five singleton rows. `rowSeries` identifies each
block; nonprincipal `rowWords` use relative-generator indices. The native block
sizes are 11+1+3+1+1+1+1. Singleton names can repeat, so retain the block metadata
when aligning rows. All prior ordinary coefficients and class sizes are preserved.

The nonprincipal rows retain exact D₈ preferred extensions and regular C₄
component phases. Both rational-class and local-system column conventions are
compared coefficientwise with the pinned oracle, using the exact inverse
component-character transform for the latter. [ICC matrices](icc.md#ree-f4)
share these factors without requesting a Green row transform. Actual unipotent
values retain their separate entry in the [coverage matrix](unipotent-data.md#coverage-matrix).
The [shared-solver guide](green-algorithm.md#ree-principal-normalization)
explains integral interpolation and the restoration of native normalizations.

## Ree F4 unipotent values

```js
import { rootdatum, unipotentValues } from 'tschevie';

const table = unipotentValues(rootdatum('2F4'), { exact: true });
console.log(table.scalar.length, table.columnNames.length);
const atTwo = table.specialize(2);
const sign = table.rowNames.indexOf('^2F4^3[-1]');
const first = table.rowNames.indexOf('^2B2[1,3]:11');
const second = table.rowNames.indexOf('^2B2[1,5]:11');
const outer = table.columnNames.indexOf('(B2)2');
console.log(atTwo.scalar[sign][outer].toBigInt());
console.log(atTwo.scalar[first][outer].a.toCanonical(8).join(', '));
console.log(atTwo.scalar[second][outer].a.toCanonical(8).join(', '));
```

```text
21 19
-1n
0, 0, -16, 0
0, 0, 16, 0
```

Rows retain the standalone catalog's 21 actual character labels. The nineteen
columns retain the class provider's rational representatives, including its
preferred D₈ coset and regular C₄ component phases. The `classes` pairs and
`columnNames` identify that convention. As for Ree Green and ICC records,
pass the field size Q=2^(2m+1); CHEVIE's parameter is v=√Q. Symbolic entries
are `CyclotomicHalfPolynomial` values with exact Φ₈ coordinates and integer
v exponents in `toCanonical(8)`. Numeric entries retain exact cyclotomic and
radical coordinates, using the positive square root.

The seven Springer blocks supply nineteen almost restrictions through their
recorded `harishChandraSeries` indices. Their comparison phases multiply X
rows, separately from the preferred Green/Y column signs. The source
normalization is restored before component expansion, including the
cuspidal-Levi v shift. The catalog's literal Fourier transform then produces
all 21 actual restrictions. The construction shares cached Green/ICC factors
and computes no Green row transforms. Actual, almost and stable Springer
series keep their distinct orders and memberships.

Himstedt's Table A.1 labels the two Suzuki pairs by a,b. Here a is
`^2B2[1,3]` and b is `^2B2[1,5]`; suffix `2` selects the low pair and `11`
the high pair. In the preferred
`F4(a2)_(1)` and `(B2)2` columns choose ε₄=−i; inverse representatives use +i.
The low pair has values −v/√2±ε₄v², and the high pair has ±ε₄v⁹/√2. This
uses the same phase choice across both series. At Q=2 the high pair has degree
1728 and values −16i,+16i on the two outer order-four columns, in opposite
order for its conjugate. Their centralizer order is 1280.

At Q=2 the record describes the full Ree group of order 35,942,400. Its second
linear character `^2F4^3[-1]` is the index-two sign, including value −1 on
those outer columns. The Tits subgroup has a separate table. Full symbolic
coefficients in both rational-class and component-character conventions,
Q=2,8,32,128 controls, and the independent GAP comparison are recorded in the
[oracle inventory](oracles.md#ree-f4-actual-values).

## Direct products

See the [product guide](products.md) for exact tensor composition, integral-lattice
certification, factor-preserving Frobenius, indices and oracle evidence.
