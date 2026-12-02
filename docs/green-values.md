# Green functions and unipotent values

The public path is `rootdatum` → `unipotentClasses` → `greenTable` or
`unipotentValues`. The supported range is split type A with a connected center in arbitrary
semisimple rank, including GLn and PGLn, split B/C/D with connected center in odd
characteristic, and split G₂ in characteristics 2 and 3 or good characteristic
p > 3. Characteristic 2 and good-characteristic tables support both q ≡ ±1 (mod 3). Characteristic 3 uses the explicit
`cyclotomicGreenTable` and `cyclotomicUnipotentValues` entry points. Characteristic and field-size validation are
part of the public entry point. The current center condition is a torsion-free
character/root lattice; characteristic-dependent isogeny forms are deferred.

```ts
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('gl', 2);
greenTable(G, 2).scalar; // [[3n, 1n], [-1n, 1n]]
unipotentValues(G, 2).scalar; // [[2n, 0n], [1n, 1n]]
greenTable(G).scalar[0][0].toString(); // 'q + 1'
```

For GL2, columns have Jordan partitions `[1,1]` (identity) and `[2]` (regular).
For type A, columns use increasing lexicographic partition order. Green rows
use the same partitions as torus cycle types; unipotent character rows use
partitions labeling the symmetric-group characters. Thus the first character
row is Steinberg and the last is trivial. Every table exposes
`rowNames`, `columnNames`, `rowPartitions`, `columnPartitions`, and `cardClass`, and records its source
classes in `uc`. Class/component pairs in `classes` are zero based.

Omitting the field size returns exact Laurent polynomials in **q, the field
size**. `table.specialize(q)` returns a new table of bigint values; the generic
coefficients and input root datum are preserved. Numerical q must be a prime
power representable as a safe integer. The resulting values and class sizes
are not restricted to safe integer precision. A recorded characteristic must
agree with q. A symbolic G₂ table also fixes its residue branch; see below.
Polynomial coefficients and all intermediate arithmetic are exact.
`ValuePolynomial` is the public symbolic value type: either an integer-coefficient
`LaurentPolynomial` or a `RationalLaurentPolynomial`. Both provide exact
`evaluate`, `toJSON`, `toString`, `equals`, `coefficient`, and degree/valuation
access. Type A still returns integer polynomials. Rational polynomial JSON
coefficients are reduced fraction strings such as `"1/3"`; `numerator` and
`denominator` retain the exact common-denominator representation.

Type A uses rank-generic partition, character, and factorization algorithms with
no fixed degree cap. Full tables grow with the partition number of the degree;
computation and storage grow accordingly. The installed API is checked through
degree 10: the original GL2–GL8/PGL2–PGL8 cases plus all generic coefficients
and q=2,3 values for GL9 and PGL10. The higher-degree batch checks six cases,
54 comparisons and 16,200 exact entries. The original field-size and center
restrictions still apply.

Split B/C uses rank-generic signed partitions, Murnaghan–Nakayama characters,
Lusztig–Spaltenstein symbols, generalized Springer series and classical Fourier
families. It includes nonprincipal Springer rows and quotients component groups
by the common kernel of the characters retained by the connected center.
`rowBipartitions` labels Green rows; `rowSymbols` labels unipotent characters with
immutable `ClassicalSymbol` objects. Their beta sets, rank and defect are exact;
`toString()` uses the ASCII form `(upper entries|lower entries)`. The older
`rowPartitions` field is empty for these rows; column partitions are decreasing
Jordan partitions repeated for each rational class. Column names append the
component cycle labels when the component group is nontrivial. All class pairs
are zero based. Multi-digit Jordan partitions use parentheses and commas.

The complete measured range is B₂–B₅ and C₂–C₆, with C₆ and conformal symplectic
central-torus cases included. B/C has no fixed rank cap. Complete tables grow
with the number of bipartitions and symbols; larger ranks have not been checked
against upstream. Even characteristic, disconnected centers and twists
are deferred. Recorded odd characteristics and numeric field sizes are checked
by the same public boundary as type A.

Split type D uses the same classical table assembly and Green kernel, with
rank-generic even signed Weyl characters, even-defect Springer data and symbols
of defect 0 modulo 4. `rootdatum('pso', 2*n)` and `rootdatum('cso', 2*n)` are
supported for type D rank `n >= 4`; extra split central tori preserve the values.
There is no fixed rank cap. Full measured parity covers D₄–D₈ and CSO₈/CSO₁₀,
including D₈'s nonprincipal Springer series. Higher ranks remain unverified.

Periodic symbols occur twice. Their `ClassicalSymbol.degeneracy` is `0` or `1`,
and their string forms end in `#0` or `#1`; equality distinguishes them.
`rows` and `toJSON()` retain the existing beta-set pair format, so retain the
separate `degeneracy` field when serializing a labeled symbol. Type D Green rows
carry `rowBipartitions` and `rowDegeneracies` (0, 1, or null). The latter labels
the two Weyl classes over a positive all-even cycle partition; null denotes a
parameter without that split. These indices follow the pinned CHEVIE convention.
Very-even Jordan partitions give two geometric classes named with `+` and `-`;
their `columnPartitions` coincide, but class indices and column names are distinct.
The `+` class's Springer constituent is `1 - (n/2 mod 2)`. Component-group
quotients retain the upstream generator ordering. Odd characteristic and a
connected center are required; characteristic 2, disconnected centers and
non-split forms are deferred.

Type A, B/C and D share one Green kernel. Providers supply the Weyl pairing,
Springer dimensions and labels. The kernel factors `M = X Y transpose(X)` with
blocks in decreasing Springer dimension and diagonal `q^dimBu`. It interpolates
finite-field factorizations at exact integer samples, reconstructs rational
coefficients by CRT, then certifies the polynomial identity over the integers.
The certificate clears denominators and evaluates at an integer greater than
twice a proven coefficient-height bound, so a false polynomial identity cannot
pass. Every modular product is a safe exact integer; its bound is checked before
each prime is used. The degree bound
is `N + relativeRank - rank + N(relative Weyl group)` for B/C/D and `2N` for A;
the cuspidal character-sheaf factor is `q^((rank-relativeRank)/2)`.
Singular samples are skipped; invalid degree or normalization assumptions fail
explicitly. Held-out q=49 values are checked against upstream for every B/C
fixture group; q=125 is held out for every type D fixture group. G₂ retains its attributed sparse character-sheaf inputs and the
existing exact Fourier conventions.

`Cyclotomic3` and `CyclotomicLaurentPolynomial` provide separate exact arithmetic
over Q(ζ₃). A scalar stores rational coordinates `a + b*ζ3`, reduced by
ζ₃²+ζ₃+1=0, and supports addition, multiplication, division, integer powers,
conjugation, and norms. The Laurent type supports exact polynomial division,
negative valuations, coefficient conjugation, and exact evaluation. Its `of`
constructor lifts the existing integer and rational Laurent polynomials. JSON
uses canonical rational strings in `{ a, b }` coordinates.

```ts
import { Cyclotomic3, CyclotomicLaurentPolynomial, Rational } from 'tschevie';

const p = new CyclotomicLaurentPolynomial([new Cyclotomic3(new Rational(-2, 3), -1)], 1);
p.evaluate(3).toJSON(); // { a: '-2', b: '-3' }
```

Scalar `toRational()` and `toBigInt()` check representability and reject non-rational or
nonintegral results. Number inputs must be safe integers; fractions use
`Rational`. All arithmetic uses bigint fractions without floating-point
approximations. The existing `Rational`, `ValuePolynomial`, and bigint numeric
table contracts are unchanged. The new arithmetic covers Q(ζ₃). Arbitrary
cyclotomic conductors remain deferred.

The existing dependency path was traced through the unipotent dispatcher,
intersection-cohomology tables, tensor products and fake degrees, the Green
algorithm, character data, and Laurent arithmetic. The PyCox-derived Green
core is GPL-covered and is not transplanted into this MIT package. The implementation computes symmetric-group characters by Murnaghan–Nakayama,
constructs the graded regular character, and solves the Lusztig–Shoji
intersection-cohomology factorization with exact Laurent arithmetic. It follows
the conventions
of the MIT [Chevie.jl Ucl module](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl).
Exact A, B/C and G₂ reference polynomials are committed under `test/fixtures/oracles`.
Ordinary tests compare their sparse canonical coefficients and Laurent exponents;
Julia generation remains separate.

In good characteristic, the five G₂ geometric classes are `1, A1, ~A1, G2(a1), G2` with
Springer dimensions `6, 3, 2, 1, 0`. The subregular class has component group
S₃. Its three rational classes, in cycle-type order `111, 21, 3`, give seven
columns in total. `classes` indexes these component-group conjugacy classes;
`rowNames` and `columnNames` identify the entries. Partition arrays are empty
for G₂. Green rows are the six Weyl conjugacy classes followed by the cuspidal
Springer series. Unipotent rows follow CHEVIE's ten-character order; the first
row is trivial and the second is Steinberg. Split central tori retain their
root datum and leave these values and class sizes unchanged.

The G₂ computation uses the MIT upstream character-sheaf table, Weyl characters,
Springer correspondence, and S₃ Fourier matrix, with source credits retained.
The default symbolic G₂ table has `qMod3: 1`. Select the other branch with
`greenTable(G, { qMod3: 2 })` or `unipotentValues(G, { qMod3: 2 })`. Each
symbolic table's `specialize(q)` checks that q matches its selected residue.
Numeric calls such as `greenTable(G, 5)` choose the branch from the complete
field size, so odd and even powers of 5 select different branches. Numeric and
symbolic tables record the selected branch in `qMod3`; type A leaves it absent.

```ts
const G2 = rootdatum('G2');
greenTable(G2, 5).scalar[6]; // [0n, 0n, 0n, -25n, 25n, -25n, 0n]
unipotentValues(G2, 5).scalar[2]; // [1085n, -40n, 5n, 0n, 10n, -10n, 0n]
unipotentValues(G2, { qMod3: 2 }).specialize(5).qMod3; // 2
```

The pinned upstream's generic G₂ functions describe q ≡ 1 (mod 3). Its
[GreenTable documentation](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl#L1465)
specifies the negative cuspidal Frobenius trace for q ≡ −1 (mod 3). This
implementation applies that sign to the cuspidal character-sheaf row before
the Fourier transform. Both branches use the seven rational class labels and
class sizes described above.

The live oracle generates the complete tables in the pinned Chevie.jl process.
For the negative branch it applies the documented sign to the source Green
row and its contribution through the source Fourier matrix, retaining the
upstream rational-class columns. It checks all symbolic coefficients and
numeric entries for q ≡ 1 at q = 7, 13, 19, 25, 31, 49, 121, 7¹⁶ and for
q ≡ −1 at q = 5, 11, 17, 23, 125, 1331, 5²¹. Recorded characteristics 5, 7,
11, and 17 are included: 32 cases, 384 installed comparisons, and 4,032 exact
entries, including class sizes and rational class labels.

## Split G₂ in characteristic 2

`greenTable(G, q)` and `unipotentValues(G, q)` select characteristic-2 class data
for a root datum or Coxeter group when q is a power of 2. For symbolic tables,
use `unipotentClasses(G, 2)`. The values use the existing rational Laurent
polynomial and bigint contracts. The cyclotomic entry points also lift these
tables into Q(ζ₃).

```ts
import { rootdatum, unipotentClasses, greenTable, unipotentValues } from 'tschevie';

const G2 = rootdatum('G2');
unipotentValues(G2, 2).scalar[4]; // [21n, 5n, 3n, 1n, 1n, -1n, 1n, -1n]
greenTable(G2, 4).columnNames[7]; // 'G2_(2)'
const classes2 = unipotentClasses(G2, 2);
greenTable(classes2, { qMod3: 2 }).specialize(8).scalar[7][6]; // 8n
```

The five geometric classes have the same dimensions as in good characteristic.
The subregular component group remains S₃; the regular component group becomes
C₂. The eight rational columns are
`1, A1, ~A1, G2(a1), G2(a1)_(21), G2(a1)_(3), G2, G2_(2)`.
The 8×8 Green table has the six Weyl rows, the subregular `cuspidal` row, and
one regular `cuspidal[G2]` row. The latter takes values q and −q on the two
regular classes. The 10×8 unipotent table uses the existing character order;
its regular columns include q/2 and −q/2. All values and class sizes are
integers at powers of 2, including q=2, and class sizes sum to q¹².

Symbolic characteristic-2 tables default to `qMod3: 1` and specialize only at
even powers of 2. Select `{ qMod3: 2 }` for odd powers. Numeric calls select the
branch from the full field size. The documented negative Frobenius trace for
q ≡ −1 (mod 3) applies to the subregular S₃ row before the Fourier transform;
the regular C₂ row keeps its generic trace in both branches. The live oracle
makes the same documented adjustment to the source row and its upstream Fourier
contribution, retaining the source rational class order.

A class record fixes its characteristic-specific family. The characteristic-zero
symbolic G₂ table keeps the good-characteristic classes and directs callers
specializing at powers of 2 to `unipotentClasses(G, 2)`. Split central tori retain
the input datum without changing these tables.

The installed API matches 14 pinned Chevie.jl cases: two generic residue branches
and q = 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2⁴⁰, 2⁴¹. All 2,128 exact
entries and rational class labels agree in direct calls and symbolic
specialization, with 1,824 independent rational-polynomial evaluations.

## Split G₂ in characteristic 3

`cyclotomicGreenTable` and `cyclotomicUnipotentValues` return
`CyclotomicNumericValueTable` objects for numeric q, with `Cyclotomic3` scalar
entries and bigint class sizes. Symbolic calls return
`CyclotomicSymbolicValueTable` objects with `CyclotomicLaurentPolynomial` entries,
rational class-size polynomials, and `specialize(q)`. Numeric calls on a root
datum or Coxeter group select the family from the field characteristic.
For symbolic characteristic-3 data, supply `unipotentClasses(G, 3)` explicitly.
A class record fixes its family, including during specialization.

```ts
import { unipotentClasses, cyclotomicGreenTable, cyclotomicUnipotentValues } from 'tschevie';

const classes3 = unipotentClasses(rootdatum('G2'), 3);
const green3 = cyclotomicGreenTable(classes3);
green3.specialize(3).scalar[7][6].toJSON(); // { a: '0', b: '3' }
cyclotomicUnipotentValues(rootdatum('G2'), 3).scalar[8][6].toJSON(); // { a: '-2', b: '-3' }
green3.specialize(9).cardClass.reduce((sum, n) => sum + n, 0n); // 9n ** 12n
```

The six geometric classes are `1, A1, ~A1, G2(a1), G2, (~A1)_3`. Their
Springer dimensions are `6, 3, 2, 1, 0, 3`. The subregular component group is C₂
and the regular component group is C₃. Rational columns are
`1, A1, ~A1, G2(a1), G2(a1)_(2), G2, G2_(zeta3), G2_(zeta3^2), (~A1)_3`.
The 9×9 Green table has six Weyl rows followed by the three rank-zero Springer
series, labeled `cuspidal`, `cuspidal[zeta3]`, and `cuspidal[zeta3^2]`.
The 10×9 unipotent table retains the good-characteristic character order.
The two C₃ rows and columns use the pinned upstream generator convention;
complex conjugation exchanges ζ₃ and ζ₃². The implementation combines the small
character-sheaf table with Weyl characters and the existing Fourier matrix.

Characteristic-3 tables have no `qMod3` branch; specifying one raises an error.
Only powers of 3 specialize these class data. All nine class sizes are integers
at valid q and sum to q¹². Split central tori retain the input root datum and
leave the values and class sizes unchanged.

The cyclotomic entry points also lift the supported rational tables into Q(ζ₃),
including both good-characteristic G₂ residue branches. `greenTable`,
`unipotentValues`, and their lowercase aliases retain their existing rational
polynomial and bigint contracts. They direct characteristic-3 callers to the
cyclotomic entry points. Checked `toRational()` and `toBigInt()` conversions
remain available for representable scalar entries.

The installed API matches all generic coefficients and exact values against the
pinned Chevie.jl for symbolic q and q = 3, 9, 27, 81, 243, 729, 3³⁰: eight
cases and 1,440 exact entries, including class sizes and rational class labels.
Each numeric case is checked by direct calls and symbolic specialization;
independent rational-coordinate evaluation checks all 1,260 specializations.
The source's generic characteristic-3 normalization is used directly.
Ree groups remain outside the value API. Characteristic-zero
symbolic G₂ tables continue to describe the stated good-characteristic range.

The live oracle compares both symbolic coefficients and specializations for
GL2–GL8 and PGL2–PGL8 at q = 2, 3, 4, 5, 7, 8, 9, including class sizes
and row/column labels: 112 table cases and 1,008 installed comparisons. The
existing Green/value entry point also agrees on 28 cases at q = 2 and q = 4. It runs in the same pinned Julia process as the root datum oracle.
`npm run test:parity` tests these results through an installed package.

Disconnected centers, twisted groups, families other than
A and G₂, pure tori, products with several semisimple factors, two-variable Green
functions, and Springer series beyond those described above are outside this
Green/value entry point. A split central torus is retained and does not change the value tables.
Unsupported cases raise an explicit error. The broader implementation inventory
is in [coverage.md](coverage.md).
