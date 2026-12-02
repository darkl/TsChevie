# Green functions and unipotent values

Use `rootdatum` → `unipotentClasses` → `greenTable` or `unipotentValues`.
The class-record step is optional for both symbolic and numeric calls. The API supports split A
with connected center, split B/C/D with connected center in odd characteristic,
and split G₂ in every characteristic, using the cyclotomic entry points in
characteristic 3. The center condition is that the integral
quotient X/rootLattice has no torsion. A split central torus is retained in the
input datum and does not change these values or class sizes.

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
table. A numeric q must be a prime power representable as a safe integer,
including when supplied as `bigint`; output values have unrestricted bigint
precision. A recorded characteristic must agree with q.

`ValuePolynomial` is `LaurentPolynomial | RationalLaurentPolynomial`. Both have
`coefficient(exponent)`, `evaluate(q)`, `equals`, `toJSON`, `toString`, `degree`
and `valuation`. Coefficients are exact, in ascending exponent order. Integer
polynomials remain integer polynomials; rational polynomials use a reduced
positive common denominator. Negative Laurent exponents are retained. Display
strings are for reading; oracle parity uses the
[canonical coefficient schema](oracles.md).

The lowercase `greentable`, `unipotentvalues` and `unipotentclasses` aliases
have the same behavior and overloads as their camel-case names.

## Table axes and labels

`scalar[row][column]` is the value, and `cardClass[column]` is the rational
unipotent class size. `rowNames`, `columnNames` and the parameter arrays use
exactly those orders. `classes[column]` is a zero-based pair
`[geometricClassIndex, componentGroupClassIndex]`; `uc` retains the input class
record. Green rows are Weyl conjugacy classes, followed by nonprincipal
Springer-series rows where present. Unipotent rows are unipotent characters.
Do not infer a row index from the order used by another family.

For type A, all axes use increasing lexicographic partition order. Columns
are Jordan partitions; Green rows are cycle types; character rows label the
symmetric-group characters. The first character is Steinberg and the last is
trivial. `rowPartitions` and `columnPartitions` carry the actual arrays.
GL₂'s columns `[1,1]` and `[2]` explain the example above.

For B/C/D, Green rows use `rowBipartitions` (positive and negative signed cycles)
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

## Split G₂ in good characteristic

For p > 3 the geometric classes are `1, A1, ~A1, G2(a1), G2`, with Springer
dimensions `6,3,2,1,0`. The subregular component group S₃ gives rational
columns in cycle-type order `111,21,3`: seven columns in total. Green rows are
the six Weyl classes followed by the cuspidal Springer row. The ten unipotent
characters use CHEVIE order, starting with trivial and Steinberg. Partition
arrays are empty for G₂.

The default symbolic table selects `qMod3: 1`. Set `{qMod3: 2}` for q ≡ −1
(mod 3). A symbolic table rejects specialization into the other branch;
numeric calls select from the full field size, not just its characteristic.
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
`unipotentClasses(G, 3)`. The existing rational entry points reject this case
and direct callers to the cyclotomic API.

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
safe integers; fractions use `Rational`. Arbitrary cyclotomic conductors are
deferred. Class sizes remain rational polynomials symbolically and bigint
integers numerically. The cyclotomic entry points also lift all supported
rational-family tables exactly.

## Algorithms and limits

A/B/C/D use rank-general partition and symbol algorithms and one
[shared Green kernel](green-algorithm.md). G₂ uses the attributed small
character-sheaf and Fourier data. All ordinary tests read committed exact
Chevie.jl fixtures; [regeneration](oracles.md) is explicit.
[coverage.md](coverage.md) records the checked ranks and fields.

Disconnected centers, twists (including Ree groups), exceptional families
other than G₂, pure tori, products with several semisimple factors and
two-variable Green functions are outside the value API. Unsupported cases
raise errors. Root-datum constructors may cover forms whose value tables are
not yet implemented.
