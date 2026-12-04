# Intersection-cohomology matrices

`iccTable` returns the transition between local-system functions Y and
intersection-cohomology functions X in one generalized Springer series, together
with CHEVIE's stored pairing matrices. Split type A includes GL/PGL, SL and
intermediate isogenies in every characteristic, plus equivalent integral root
data and central-torus extensions. The record retains the full input lattice,
ambient Frobenius and defining-characteristic choice.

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

Every matrix axis uses relative Weyl-character order. The parallel
`localSystems` array contains zero-based pairs `[geometricClass, componentCharacter]`;
`uc.classes[geometricClass]` gives the support. `classPartitions` is indexed by
geometric class. `relativeRank`, `relativeCartan` and the sorted input-root subset
`levi` describe the Springer series. The principal cuspidal Levi has an empty list.

| Field              | Meaning                                                                               |
| ------------------ | ------------------------------------------------------------------------------------- |
| `series`           | Zero-based Springer-series index; principal is 0                                      |
| `seriesCount`      | Number of geometric series for this isogeny and characteristic                        |
| `centralCharacter` | Exact values on CHEVIE's simply connected central generators; empty for a torus       |
| `scalar[y][x]`     | P[y,x], the coefficient of Y_y in X_x                                                 |
| `rowNames`         | Local-system labels: scalar rows and both L axes                                      |
| `columnNames`      | Relative Weyl-character labels: scalar columns and both omega axes                    |
| `L`                | Stored CHEVIE pairing in the selected relative-series normalization                   |
| `omega`            | Stored X-pairing, equal to transpose(P) L P                                           |
| `dimBu[i]`         | Springer-fiber dimension on local system i's support                                  |
| `blocks`           | Equal-dimBu index blocks, sorted by decreasing dimension and stable within each block |

Thus `X_x = sum_y scalar[y][x] Y_y`. This is CHEVIE's **stored** matrix;
its formatted display transposes and sorts the transition matrix. Indices remain
in the original character order when `dimBu` is not monotone or several classes
share a dimension. Split-A transitions have unit diagonal and integral
coefficients; all symbolic entries use the shared exact `ValuePolynomial` type.
Records, matrices, labels and index arrays are immutable.

For the principal split-A series, L is diagonal with the conjugacy-class sizes.
For GL₄, `L[4][4] = q³(q²−1)(q³−1)(q⁴−1)` on the regular class. Nonprincipal
series retain the active Chevie.jl implementation's **relative-group
normalization**. If n is the natural degree, d the central-character order and
m=n/d, the full-group pairing of the usual component-character functions is

```text
Gamma(q) * L,    Gamma(q) = product_(j=m+1..n)(q^j-1).
```

Gamma is 1 in the principal series. This factor matters when interpreting the
source's prose description of L as a sum over all group elements. For the
nonprincipal SL₄/μ₂ series below, the stored L is `diag(q, q³(q²−1))`;
multiplication by `(q³−1)(q⁴−1)` recovers the full-group class-size pairing.
An exact regression checks both supported classes against the principal pairing.

With N the number of positive roots, r the semisimple rank of G, s the relative
rank and b_i=`dimBu[i]`, the stored X-pairing is

```text
omega[i,j] = q^(N+s-r-b_i-b_j) FakeDegree(chi_i * chi_j * determinant).
```

The independent oracle exporter checks this character sum against P^T L P.

## Central characters and nonprincipal series

The prime-to-characteristic part of torsion(X/Q) selects the central characters.
For each surviving order d, primitive exponents k are increasing and the relative
Weyl group is S\_(n/d). Orders follow CHEVIE's prime-power divisor enumeration;
for center 12 they are `1,2,4,3,6,12`. `seriesCount` includes each primitive phase.
The [value-table guide](green-values.md#split-type-a-and-disconnected-centers)
describes the existing Green-row ordering and field-selected rational columns.

```js
import { rootdatum, iccTable } from 'tschevie';

const t = iccTable(rootdatum('slmod', 4, 2), 1);
console.log(t.seriesCount);
console.log(t.centralCharacter.map((z) => `${z.order}:${z.exponent}`).join(', '));
console.log(t.rowNames.join(', '));
console.log(t.localSystems.map((pair) => pair.join(':')).join(', '));
console.log(t.scalar.map((row) => row.map(String).join(', ')).join('; '));
console.log(t.L[0][0].toString(), t.omega[1][1].toString());
console.log(t.specialize(5).L[1][1]);
```

```text
2
2:1
22^(11), 4^(11)
2:0, 4:0
1, q; 0, 1
q q^5
3000n
```

`slmod` uses CHEVIE's coweight-index parameter; `(4,2)` is SL₄/μ₂. The
A₁ series is supported on partitions `(2,2)` and `(4)`, with actual Springer
fiber dimensions `[2,0]`. CHEVIE indexes an order-two component as W(A₁), with
sign `11` at index 0 and trivial character `2` at index 1. Larger cyclic
components use phase exponents starting at zero. The trivial local-system
character has its suffix suppressed in `rowNames`.

Specify the prime through a class record before selecting a series:

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const G = rootdatum('slmod', 4, 2);
for (const p of [0, 2]) {
  const t = iccTable(unipotentClasses(G, p));
  console.log(p, t.seriesCount, t.localSystems[2].join(':'));
}
console.log(iccTable(rootdatum('sl', 3), 1).rowNames.join(', '));
console.log(iccTable(rootdatum('sl', 3), 2).rowNames.join(', '));
console.log(iccTable(unipotentClasses(rootdatum('sl', 3), 3)).seriesCount);
```

```text
0 2 2:1
2 1 2:0
3^(E3)
3^(E3^2)
1
```

Characteristic 2 removes the nonprincipal SL₄/μ₂ series and reindexes the
trivial component character. Characteristic 3 removes both SL₃ cuspidal series.
ICC's local-system metadata is available independently of the class record's
broader Springer and closure getters; the [coverage matrix](unipotent-data.md#coverage-matrix)
tracks those APIs separately.

## Inputs and finite fields

Pass a root datum, a Coxeter group (using its adjoint datum), a Frobenius coset
fixing every root, or an existing `UnipotentClasses` record. `iccTable(input, i)`
and `new ICCTable(input, i)` expose the same API; the factory also caches the
complete record by class-record identity and series index. Equivalent forms
share mathematical factors and retain their own labels and integral inputs.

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

`specialize(q)` validates a prime power and returns immutable `bigint` matrices.
A fixed class-record characteristic must agree with the field. The selected
central character must be Frobenius-stable: its order divides q−1. Specialization
retains the original geometric class record and indices. Pass the defining prime
when constructing that record to use its characteristic-specific components.
Invalid series indices, incompatible fields and unsupported graph actions raise
`RangeError`.

Central-torus extensions, paired integral basis changes and central finite-order
Frobenius actions are included. A pure torus, including GL₁, has the single
identity class, empty class partition, relative character `Id`, and
`scalar = L = omega = [[1]]`. Unitary A and other families have their own ICC
coverage entries in the matrix.

## Shared computation and verification

`CyclicTypeAData.ts` supplies the center and primitive-character enumeration to
both ICC and cyclic Green assembly. `TypeAFactorization.ts` caches the Green
solve once per reduced degree m. If P_m and L_m are the reduced principal ICC
matrices, put `D=diag(q^((d−1)b(mu)))` and
`c=N_n−N_m+m−n`. The selected block is obtained by exact shifts:

```text
P_d = D P_m D^-1
L_d = q^c D^-1 L_m D^-1
omega_d = q^c D^-1 omega_m D^-1.
```

Actual support dimensions are d\*b(mu). The Green assembly also includes the
cuspidal-Levi half-power `(n−m)/2`; its column shift is
`(d−1)b(mu)+(n−m)/2`. ICC reads the factors directly and keeps its own polynomial
normalization. Both request orders reuse the same solve, and value-row
transforms remain lazy. The [algorithm guide](green-algorithm.md) describes the
shared interpolation certificate.

The committed [oracle inventories](oracles.md#split-type-a-cyclic-center-icc)
compare full transition and pairing coefficients, labels, component indices and
support blocks. They include SL₃, the nonprincipal SL₄/μ₂ A₁ block,
characteristics dividing the center, higher ranks, intermediate quotients,
paired lattices and reordered simple roots. Ordinary tests and CI use the
fixtures without starting Julia.
