# Green functions and unipotent values

The public path is `rootdatum` → `unipotentClasses` → `greenTable` or
`unipotentValues`. The first supported case is split type A1 with a connected
center, including GL2 and PGL2. Characteristic and field-size validation are
part of the public entry point.

```ts
import { rootdatum, greenTable, unipotentValues } from 'tschevie';

const G = rootdatum('gl', 2);
greenTable(G, 2).scalar; // [[3n, 1n], [-1n, 1n]]
unipotentValues(G, 2).scalar; // [[2n, 0n], [1n, 1n]]
greenTable(G).scalar[0][0].toString(); // 'q + 1'
```

Columns have Jordan partitions `[1,1]` (identity) and `[2]` (regular).
Green rows have the same partitions as torus cycle types. Unipotent character
rows are `[1,1]` (Steinberg) and `[2]` (trivial). Every table exposes
`rowPartitions`, `columnPartitions`, and `cardClass`, and records its source
classes in `uc`. Class/component pairs in `classes` are zero based.

Omitting the field size returns exact Laurent polynomials in **q, the field
size**. `table.specialize(q)` returns a new table of bigint values; the generic
coefficients and input root datum are preserved. Numerical q must be a prime
power representable as a safe integer. The resulting values and class sizes
are not restricted to safe integer precision. A recorded characteristic must
agree with q. Polynomial coefficients and all intermediate arithmetic are exact.

The existing dependency path was traced through the unipotent dispatcher,
intersection-cohomology tables, tensor products and fake degrees, the Green
algorithm, character data, and Laurent arithmetic. The PyCox-derived Green
core is GPL-covered and is not transplanted into this MIT package. The initial
end-to-end implementation uses original exact arithmetic and the conventions
of the MIT [Chevie.jl Ucl module](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl).
No generated table collection is included.

The live oracle compares both symbolic coefficients and specializations for
GL2 and PGL2 at q = 2, 3, 4, 5, 7, 8, 9, including class sizes and row/column
labels. It runs in the same pinned Julia process as the root datum oracle.
`npm run test:parity` tests these results through an installed package.

Higher rank, disconnected centers, twisted groups, other families, and
nonprincipal Springer series are outside this initial Green/value entry point.
Unsupported cases raise an explicit error. The broader implementation inventory
is in [coverage.md](coverage.md).
