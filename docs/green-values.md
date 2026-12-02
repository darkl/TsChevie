# Green functions and unipotent values

The public path is `rootdatum` → `unipotentClasses` → `greenTable` or
`unipotentValues`. The supported range is split type A with a connected center and semisimple
rank 1–7, including GL2–GL8 and PGL2–PGL8, and split G₂ in good characteristic
p > 3 with q ≡ 1 (mod 3). Characteristic and field-size validation are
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
agree with q. Polynomial coefficients and all intermediate arithmetic are exact.
`ValuePolynomial` is the public symbolic value type: either an integer-coefficient
`LaurentPolynomial` or a `RationalLaurentPolynomial`. Both provide exact
`evaluate`, `toJSON`, `toString`, `equals`, `coefficient`, and degree/valuation
access. Type A still returns integer polynomials. Rational polynomial JSON
coefficients are reduced fraction strings such as `"1/3"`; `numerator` and
`denominator` retain the exact common-denominator representation.

The existing dependency path was traced through the unipotent dispatcher,
intersection-cohomology tables, tensor products and fake degrees, the Green
algorithm, character data, and Laurent arithmetic. The PyCox-derived Green
core is GPL-covered and is not transplanted into this MIT package. The implementation computes symmetric-group characters by Murnaghan–Nakayama,
constructs the graded regular character, and solves the Lusztig–Shoji
intersection-cohomology factorization with exact Laurent arithmetic. It follows
the conventions
of the MIT [Chevie.jl Ucl module](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl).
No oracle-generated fixture collection is included.

For G₂, the five geometric classes are `1, A1, ~A1, G2(a1), G2` with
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
The live oracle checks every symbolic coefficient and full numeric table for
q = 7, 13, 19, 25, 31, 49, 121, 7¹⁶, including recorded characteristics 5, 7,
and 11: 16 cases, 128 installed comparisons, and 2,016 exact entries.

The pinned upstream documents its generic G₂ normalization for q ≡ 1 (mod 3).
For q ≡ −1 (mod 3), the cuspidal Green row requires a sign change; that residue
class and its unipotent normalization are deferred and numeric specialization
raises an error. Characteristics 2 and 3 change the class/Springer data and are
also rejected. The characteristic-zero symbolic table describes the stated
good-characteristic range, rather than extending it to these cases.

The live oracle compares both symbolic coefficients and specializations for
GL2–GL8 and PGL2–PGL8 at q = 2, 3, 4, 5, 7, 8, 9, including class sizes
and row/column labels: 112 table cases and 1,008 installed comparisons. The
existing Green/value entry point also agrees on 28 cases at q = 2 and q = 4. It runs in the same pinned Julia process as the root datum oracle.
`npm run test:parity` tests these results through an installed package.

Type A ranks above 7, disconnected centers, twisted groups, families other than
A and G₂, pure tori, products with several semisimple factors, two-variable Green
functions, and Springer series beyond those described above are outside this
Green/value entry point. A split central torus is retained and does not change the value tables.
Unsupported cases raise an explicit error. The broader implementation inventory
is in [coverage.md](coverage.md).
