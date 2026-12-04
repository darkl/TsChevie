# Intersection-cohomology matrices

`iccTable` returns the transition between local-system functions Y and
intersection-cohomology functions X in one generalized Springer series. It also
returns their exact pairing matrices. Split type A with a torus center uses the
principal series, indexed by `0`. GL, PGL and equivalent integral root data
share the same mathematical factors; the record retains the caller's full
lattice and ambient Frobenius.

Import `iccTable` from `tschevie` or `tschevie/unipotent`, and root data from
`tschevie` or `tschevie/rootdata`. This installed example uses the root namespace:

```js
import { rootdatum, iccTable } from 'tschevie';

const t = iccTable(rootdatum('gl', 4));
console.log(t.rowNames.join(', '));
console.log(t.scalar[0][1].toString());
console.log(t.scalar[1][0].toString());
console.log(t.L[0][0].toString());
console.log(t.specialize(2).scalar[0][1]);
```

```text
1111, 211, 22, 31, 4
q^2 + q + 1
0
1
7n
```

## Indexing and normalization

Every matrix axis uses the relative Weyl-character order. The parallel
`localSystems` array contains zero-based pairs `[geometricClass, componentCharacter]`;
`uc.classes[geometricClass]` gives the geometric support. For connected-center
split A the component character is always `0`. `classPartitions` is indexed by
geometric class. `relativeRank`, `relativeCartan` and `levi` describe the
Springer series; the principal cuspidal Levi has an empty simple-root list.

| Field          | Meaning                                                                               |
| -------------- | ------------------------------------------------------------------------------------- |
| `scalar[y][x]` | P[y,x], the coefficient of Y_y in X_x                                                 |
| `rowNames`     | Y labels: scalar rows and both L axes                                                 |
| `columnNames`  | Relative Weyl-character labels: scalar columns and both omega axes                    |
| `L[y][z]`      | Sum over g in G^F of Y_y(g) conjugate(Y_z(g))                                         |
| `omega[x][z]`  | X-pairing, equal to transpose(P) L P                                                  |
| `dimBu[i]`     | Dimension of the Springer fiber on local system i's support                           |
| `blocks`       | Equal-dimBu index blocks, sorted by decreasing dimension and stable within each block |

Thus `X_x = sum_y scalar[y][x] Y_y`. This is CHEVIE's **stored** matrix;
its formatted ICC display transposes and sorts the transition matrix. Matrix
indices remain in the original character order even when `dimBu` is not
monotone or several classes share a dimension.

In split A, P has unit diagonal and L is diagonal with the conjugacy-class sizes.
For GL₄, `L[4][4] = q³(q²−1)(q³−1)(q⁴−1)` on the regular unipotent class.
The pairing is unnormalized: its sum over group elements includes class sizes.
With N the number of positive roots and b_i=`dimBu[i]`, omega includes the
factor q^N and has entries

```text
omega[i,j] = q^(N-b_i-b_j) FakeDegree(chi_i * chi_j * determinant).
```

All symbolic entries use `ValuePolynomial`, the exact rational Laurent-polynomial
scalar shared with value tables. The current type-A matrices have integral
coefficients. Records, matrices, labels and index arrays are immutable.

## Inputs and finite fields

Pass a root datum, a Coxeter group (using its adjoint datum), a Frobenius coset,
or an existing `UnipotentClasses` record. `iccTable(input, 0)` and
`new ICCTable(input, 0)` expose the same API; the factory also caches the complete
record by class-record identity and series index.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('pgl', 4), 3);
const t = iccTable(uc);
const nine = t.specialize(9n);
console.log(nine.fieldSize, nine.characteristic, nine.frobeniusPower);
console.log(nine.scalar[0][1]);
console.log(nine.uc === uc);
```

```text
9n 3 2
91n
true
```

`specialize(q)` validates a prime power, substitutes in the cached polynomials
and returns `NumericICCTable` with exact `bigint` matrices. A fixed class-record
characteristic must agree with the field. Invalid series indices and unsupported
forms raise `RangeError` before a solve.

Connected-center support means the integral quotient X/Q is torsion-free, so
the center is a torus. Central-torus extensions, paired integral basis changes
and finite-order actions on the central torus are included when Frobenius fixes
every root. A pure torus, including GL₁, has the single identity class, empty
class partition, relative character `Id`, and `scalar = L = omega = [[1]]`.

| Form                                  | ICC scope                                                            |
| ------------------------------------- | -------------------------------------------------------------------- |
| Split A with torsion-free X/Q         | Rank-general principal series, every characteristic                  |
| Pure torus                            | Rank-zero principal series, arbitrary ambient finite-order Frobenius |
| Split A with finite central torsion   | Pending, including characteristic dividing its order                 |
| Unitary A, B/C/D, G₂ and other twists | Pending                                                              |

The [coverage matrix](unipotent-data.md#coverage-matrix) tracks ICC separately
from class, character and value-table capabilities.

## Shared computation and verification

`TypeAFactorization.ts` caches the shared Green decomposition
`M = Xtilde Y transpose(Xtilde)` once per natural degree. ICC reads those factors:
`P[y][x] = Xtilde[x][y] q^(-b_x)`, `L = Y`, and
`omega[i][j] = M[i][j] q^(-b_i-b_j)`. Green and unipotent row transforms are lazy
consumers of the same factors. An ICC request performs its factorization directly,
and later value requests reuse it. The [algorithm guide](green-algorithm.md)
explains the solver and exact interpolation certificate.

Committed fixtures compare every transition and pairing coefficient to pinned
Chevie.jl output. GL₄ fixes the stored orientation and class-size normalization;
higher degrees exercise repeated Springer dimensions. The exporter also checks
`transpose(P)*L*P` against an independent Weyl-character sum. Cache regressions
exercise both request orders while blocking value-row construction during ICC.
See [oracle methodology](oracles.md#split-type-a-icc-matrices) for the source pin,
inventory and explicit regeneration. Routine tests and CI use the committed
fixtures without Julia.
