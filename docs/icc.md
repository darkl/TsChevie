# Intersection-cohomology matrices

`iccTable` returns the transition between local-system functions Y and
intersection-cohomology functions X in one generalized Springer series, together
with CHEVIE's stored pairing matrices. Split and unitary type A include
GL/PGL/SL and U/PSU/SU, intermediate isogenies in every characteristic,
equivalent integral root data and central-torus extensions. Split B/C includes
PSO/SO/Spin and Sp/PSp/CSp, with every generalized Springer series in odd
characteristic and characteristic two. Split D includes PSO/SO/Spin, both half-spin
forms and central-torus extensions through their actual connected central quotient.
Order-two D includes SO⁻/PSO⁻/Spin⁻ and central-torus forms in both branches,
using preferred extensions and Frobenius-stable central series. Kernel-preserving
D₄ half-spin involutions include their faithful B₂ series in odd characteristic. Triality ³D₄
includes adjoint, simply connected and ³gpin₈ forms in odd characteristic and
characteristic two, with both graph orientations. Split F₄ provides every
characteristic-specific Springer series. Ree F₄ provides its seven stable blocks,
with `{ exact: true }` retaining the relative Suzuki B₂ half-powers. The record retains
the full input lattice, ambient Frobenius and defining-characteristic choice.
Certified independent factor cycles reuse the return matrices at q^d, retaining
full geometric local-system indices and the cyclic relative root action; see
the [product conventions](products.md#frobenius-cycles-and-return-providers).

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

Split SO₄ uses the native A₁×A₁ character order on its coupled lattice.
Its principal transition is `[[1,1,1,1],[0,1,0,1],[0,0,1,1],[0,0,0,1]]`,
with stored pairing diagonal `1, q²−1, q²−1, (q²−1)²`.
The odd-characteristic regular sign singleton has P=L=Ω=`[[1]]`, central
phases `(-1,-1)`, and local-system index `[3,0]`. The shared Green kernel
supplies its q shift. See the [SO₄ example](green-values.md#split-so4).

Odd-characteristic twisted D₂ keeps relative Cartan `2I` and Frobenius
`[1,0]` on its principal block, even though actual Harish–Chandra series have
relative A₁. P=`[[1,1],[0,1]]` and L=`diag(1,q⁴−1)` use native `11,2` columns.
On Spin the principal regular local system is geometric character 3; the
nonprincipal sign singleton is character 0. Their source effective C₂ indices
are lifted before labels and ICC records are exposed. The
[twisted D₂ guide](green-values.md#twisted-d2-in-odd-characteristic) gives a tested example.

## Indexing and normalization

Every matrix axis uses relative Weyl-character order. The parallel
`localSystems` array contains zero-based pairs `[geometricClass, componentCharacter]`;
`uc.classes[geometricClass]` gives the support. `classPartitions` is indexed by
geometric class. `relativeRank`, `relativeCartan` and the sorted input-root subset
`levi` describe the Springer series. The principal cuspidal Levi has an empty list.

| Field               | Meaning                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| `series`            | Zero-based Springer-series index; principal is 0                                      |
| `seriesCount`       | Number of series in the selected Frobenius-stable catalog                             |
| `fieldBranch`       | Constructor field as bigint, absent for the formal q=1 catalog                        |
| `relativeFrobenius` | Relative simple-root permutation; omission means identity                             |
| `centralCharacter`  | Exact values on CHEVIE's simply connected central generators; empty for a torus       |
| `scalar[y][x]`      | P[y,x], the coefficient of Y_y in X_x                                                 |
| `rowNames`          | Local-system labels: scalar rows and both L axes                                      |
| `columnNames`       | Relative Weyl-character labels: scalar columns and both omega axes                    |
| `L`                 | Stored CHEVIE pairing in the selected relative-series normalization                   |
| `omega`             | Stored X-pairing, equal to transpose(P) L P                                           |
| `dimBu[i]`          | Springer-fiber dimension on local system i's support                                  |
| `blocks`            | Equal-dimBu index blocks, sorted by decreasing dimension and stable within each block |

Thus `X_x = sum_y scalar[y][x] Y_y`. This is CHEVIE's **stored** matrix;
its formatted display transposes and sorts the transition matrix. Indices remain
in the original character order when `dimBu` is not monotone or several classes
share a dimension. Supported split transitions have unit diagonal; all symbolic entries use the shared exact `ValuePolynomial` type.
Records, matrices, labels and index arrays are immutable.

For the principal type-A series, L is diagonal with the conjugacy-class sizes.
For GL₄, `L[4][4] = q³(q²−1)(q³−1)(q⁴−1)` on the regular class. Nonprincipal
series retain the active Chevie.jl implementation's **relative-group
normalization**. If n is the natural degree, d the central-character order and
m=n/d, the full-group pairing of the usual component-character functions is

```text
Gamma(q) * L,    Gamma(q) = product_(j=m+1..n)(q^j-epsilon^j),
epsilon = 1 for split A, -1 for unitary A.
```

Gamma is 1 in the principal series. This factor matters when interpreting the
source's prose description of L as a sum over all group elements. For the
nonprincipal SL₄/μ₂ series below, the stored L is `diag(q, q³(q²−1))`;
multiplication by `(q³−1)(q⁴−1)` recovers the full-group class-size pairing.
An exact regression checks both supported classes against the principal pairing.

For split families, with N the number of positive roots, r the semisimple rank of G,
s the relative rank and b_i=`dimBu[i]`, the stored X-pairing is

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

## Split B/C series

Use `unipotentClasses(G, 2)` for characteristic-two data. Generic characteristic
0 selects the odd-characteristic branch. PSO/SO/Spin and Sp/PSp/CSp retain their
actual geometric component groups, local systems and characteristic-dependent
Springer catalogs. Within each branch all split series are Frobenius-stable;
a constructor `fieldSize` records and validates the chosen field.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const G = rootdatum('sp', 4);
const odd = iccTable(G, 1);
console.log(odd.rowNames.join(', '));
console.log(odd.columnNames.join(', '));
console.log(odd.scalar[0][1].toString(), odd.L[1][1].toString());
console.log(odd.specialize(3).L[1][1]);
const even = iccTable(unipotentClasses(G, 2), 1);
console.log(even.rowNames.join(', '), even.L[0][0].toString());
console.log(even.specialize(2).L[0][0]);
```

```text
211^(11), 4^(11)
11, 2
q q^4 - q^2
72n
4^(11) q^2
4n
```

A connected central-torus extension or root-fixed Frobenius coset selects the
same integral quotient before ICC construction. Spin × Gm retains its Spin
series and CSp retains the PSp series. The returned record keeps the original
`group`, `coset` and geometric indices. The relative frame stays quotient-C or
faithful-Spin-B, including for an explicit identity coset. The
[B/C extension fixtures](oracles.md#bc-central-extensions-and-identity-cosets)
retain and certify Julia's literal relative-root frame separately.

Odd-characteristic Sp₄ has a nonprincipal relative A₁ series with dimensions
`[2,0]`, P=`[[1,q],[0,1]]` and L=`diag(1,q⁴−q²)`. Its Green block also has
a cuspidal-Levi √q factor; ICC uses the normalized factors shown above.
In characteristic two the nonprincipal series is cuspidal, with P=1 and L=q².
Relative A₁ axes follow CHEVIE's character order `11,2`; higher signed groups
use bipartition labels such as `11.`, `1.1`, `.11`, `2.`, `.2`.

Spin B uses the same quotient Springer factors for nonfaithful local systems
and the existing faithful partition correspondence for the remaining series.
On a surviving Clifford cover the indices first list the inflated SO characters,
then the unique faithful character at index `|A_SO(u)|`, named `z=-1`.
Nontrivial inflated characters have the prefix `so:` in `rowNames`; the trivial
character has its suffix suppressed. The full geometric Spin class record is
retained, including its component order and center. ICC's local-system catalog
is available separately from the class record's broader Springer getter;
[the API matrix](unipotent-data.md#coverage-matrix) tracks each capability.

The Spin₁₅ support `(9,5,1)` is an independent quaternion control: anticommuting
odd-block volumes give Q₈, while the pinned source records D₈ element orders.
Their ordinary character tables agree. Fixtures retain the literal source
indices and labels alongside the Clifford pullback used by ICC; raw element
orders remain reference diagnostics. The cuspidal block has dimension 3,
P=1 and L=omega=q³⁶.

## Split D series and central quotients

Split D uses the same cached factorization and normalized P/L/omega convention.
The principal relative group keeps both degenerate Weyl characters, for example
`11+` and `11-` in D₄. Their very-even geometric supports remain separate, even
when their dimensions coincide. An independent SO₈ signed-permutation regression
checks equal class-size pairings but different diagonal and cross omega entries
on the two `(4,4)` supports, without relying on their ± labels.
Nonprincipal relative groups retain CHEVIE's B/C
Cartan orientation and A₁ character order; actual support dimensions fix the shifts.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('spin', 10));
console.log(iccTable(uc, 0, { fieldSize: 3 }).seriesCount);
console.log(iccTable(uc, 0, { fieldSize: 5 }).seriesCount);
const t = iccTable(uc, 2, { fieldSize: 5 });
console.log(t.centralCharacter.map((z) => `${z.order}:${z.exponent}`).join(', '));
console.log(t.dimBu.join(', '));
console.log(t.scalar[0][1].toString(), t.L[0][0].toString());
console.log(uc.classes.find((c) => c.dimBu === 0)?.componentGroupOrder);
```

```text
2
6
4:1
4, 0
q^3 q^9
4
```

The odd-rank Spin center is geometric C₄, with q acting on its characters by
multiplication modulo four. At q≡3 mod 4 the two faithful phases ±i are exchanged;
at q≡1 they are fixed. The formal q=1 catalog includes all phases. A formal
ICC series can specialize whenever its own central character is fixed. An
explicit constructor field fixes the whole catalog, so `fieldSize:3` permits
q=7 but rejects q=5. Geometric component groups and character indices remain
unchanged across these catalogs. Even-rank Spin has C₂×C₂ center and all its
central characters are fixed in odd characteristic.

Spin D local systems first inflate SO character rows, followed by the surviving
volume phases, named `omega=<phase>`. For a regular odd-rank C₄ component this
basis has phase order `−1,1,i,−i`. Half-spin inflates PSO rows and appends the
single faithful Clifford character selected by its integral central kernel,
named `z=-1`. The [oracle inventory](oracles.md#split-d-icc-matrices) retains
literal source indices and labels alongside these geometric pullbacks. The
pinned source's effective Spin component models are reference diagnostics;
independent center and q-action checks fix the descent used here.

Central-torus forms keep their full input root datum and ambient Frobenius.
The quotient by the maximal connected central torus selects the ICC inputs:
standard GSpin uses SO, CHEVIE's even `gpin` uses PSO, and Spin × Gm uses Spin.
Thus the matrices share those quotient factors while `group` and `coset`
retain the caller's objects. A central inversion changes the ambient F and
centralizer orders, with the same ICC matrices.

Use a class record with p=2 for characteristic-two data in every split D
isogeny. In D₄ the extra cuspidal series has P=1 and L=omega=q⁸. The Green
cuspidal-Levi shift is q² and remains separate from ICC normalization.
The [coverage matrix](unipotent-data.md#coverage-matrix) distinguishes the ICC
catalog from the broader class Springer and rational-label getters.

Root indices use the datum's canonical D frame. In D₄ a triality relabeling can
change the Jordan labels attached to an isogeny form. The reordered-root fixture
uses an explicit paired-root permutation and unimodular ambient basis change
to align that frame with the Julia source; roots, coroots and the original
input are checked exactly. Native differently framed source labels remain
reference-only metadata. The [root-data guide](root-data.md) describes the paired lattices.

## Order-two D series

Order-two D reuses the cached twisted Green factors. Its
principal axes follow preferred Weyl-character extensions, with
`relativeFrobenius = [1,0,2,...]` on the fork roots. The first four D₄ labels are
`1111.`, `111.1`, `211.` and `11.2`. Split degenerate constituents are exchanged
by Frobenius and are absent on this coset. Nonprincipal relative groups retain
the signed B/C labels and source A₁ order, with trivial relative Frobenius.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('spin-', 10), 3);
console.log(iccTable(uc, 0).relativeFrobenius?.join(', '));
console.log(
  iccTable(uc, 0, { fieldSize: 3 }).seriesCount,
  iccTable(uc, 0, { fieldSize: 9 }).seriesCount,
);
const t = iccTable(uc, 2, { fieldSize: 3 });
console.log(t.rowNames.join(', '));
console.log(t.scalar[0][1].toString(), t.L[0][0].toString());
console.log(t.specialize(3).L[0][0]);
console.log(uc.classes.find((c) => c.dimBu === 0)?.componentGroupOrder);
```

```text
1, 0, 2, 3, 4
6 2
5221^(omega=i), 91^(omega=i)
q^3 q^9
19683n
4
```

For odd rank the graph inverts the C₄ volume. Its composition with q fixes
faithful phases precisely when −q≡1 mod 4, so the q=3 and q=9 catalogs have
six and two series in Spin⁻₁₀. Formal q=1 selects the graph-fixed catalog.
In even rank the graph exchanges the two faithful characters of C₂×C₂,
leaving the SO-inflated series for every odd q. The geometric components and
local-system indices retain their full order in both branches. The pinned
source's V₄/effective-C₂ regular models remain diagnostics in the fixtures;
the Clifford center and q\*graph action independently determine these indices.

SO⁻, PSO⁻ and Spin⁻ retain their distinct component pullbacks. Connected
central-torus quotients select SO⁻ for standard GSpin, PSO⁻ for CSO and CHEVIE
`gpin`, and Spin⁻ for Spin × Gm. The caller's paired lattice and full ambient
Frobenius are preserved, including central inversion. The
[exact oracle inventory](oracles.md#order-two-d-icc-matrices) separates full
rank-4–6 fixtures from higher-rank nonprincipal checks.

### Characteristic two

Choose the class record explicitly. The stable symbols retain their
epsilon refinements. The simply connected semisimple centre has
trivial prime-to-characteristic part. The nonprincipal comparison used for almost characters
does not enter the intersection-cohomology transition matrix.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const uc = unipotentClasses(rootdatum('so-', 8), 2);
const t = iccTable(uc, 1);
console.log(t.rowNames[0], t.L[0][0].toString());
```

```text
62^(11) q^8
```

The coefficient check in `test/icc-even-twisted-d.test.ts` projects
both stored Chevie.jl Green tables in ranks 4, 5 and 6. For a series
of relative rank $s$ in rank $n$, remove the common Green factor
$q^{(n-s)/2}$. Strict triangularity gives the relative character
$\chi_i(C)$ at degree $b_i$ of local-system column $i$. Projection
against $\chi_i$ and division by $q^{b_i}$ then gives column $i$ of
$P$ on local systems and the values of $X_i$ on rational classes.
The odd signed class has the same size in the signed group and on
the D coset because its centralizer meets both cosets.

The class-size pairings of the component characters and the recovered
$X_i$ give $L$ and $\Omega$ after dividing by the order ratio. It is
one in the principal series. For a relative group of type $B_s$ it is

$$
\frac{|{}^2D_n(q)|_{p'}}{|B_s(q)|_{p'}}
=(q^n+1)\prod_{j=s+1}^{n-1}(q^{2j}-1).
$$

This checks all three matrices against the two Green tables and their
class sizes, independently of the ICC factorization. For the rank-two
boundary see [the twisted four-space](green-values.md).

## Kernel-preserving half-spin involutions

Both half-spin D₄ orientations support ICC in either characteristic. A paired-root
relabeling identifies the input with the canonical order-two D₄ frame while
keeping the full ambient Frobenius unchanged. Preferred relative-character
labels and `relativeFrobenius = [1,0,2,3]` use that canonical frame. Levi indices,
central characters and geometric supports refer to the caller's original datum.

In characteristic two each D₄ support occurs in the principal Springer
correspondence. Associate to it the characteristic-zero support of the
same Weyl character. The supports agree for all characters over a single
class, as checked in the construction. Equivariance for diagram
automorphisms therefore transports the class by the corresponding
characteristic-zero weighted diagram. The resulting class keeps its
characteristic-two partition and epsilon label. In particular the two
fixed arms distinguish `(2222)+` and `(2222)-` and likewise `(44)+` and
`(44)-`. The relative rank-zero series on `62` replaces the odd-field
faithful series. The rest of this section concerns odd characteristic.

The faithful series has relative B₂, with Cartan `[[2,-2],[-1,2]]`, inherited
from the transported SO defect-two correspondence. Its five character labels
are `11.`, `1.1`, `.11`, `2.`, `.2`. Split paired-A₁ half-spin series retain their
relative C₂ convention. The [root-data guide](root-data.md) describes the paired lattices.

```js
import { rootdatum, spets, iccTable } from 'tschevie';

const input = spets(rootdatum('halfspin', 8), [0, 3, 2, 1]);
const t = iccTable(input, 1);
console.log(t.columnNames.join(', '));
console.log(t.levi.join(', '));
console.log(t.centralCharacter.map((z) => `${z.order}:${z.exponent}`).join(', '));
console.log(t.scalar[2][3].toString(), t.specialize(3).scalar[2][3]);
```

```text
11., 1.1, .11, 2., .2
1, 3
2:1, 2:1
q^2 9n
```

The two orientations are determined by their actual integral lattice. Here
omega is the second spin coweight and z the vector coweight; indices are zero based.
The second orientation exchanges the first two paired simple roots before
constructing its coset.

| Orientation             | Killed central subgroup | Input diagram action | Canonical-root relabeling | Faithful Levi | Faithful (omega,z) values |
| ----------------------- | ----------------------- | -------------------- | ------------------------- | ------------- | ------------------------- |
| Standard                | ⟨omega\*z⟩              | `[0,3,2,1]`          | `[3,1,2,0]`               | `[1,3]`       | `(-1,-1)`                 |
| Paired-root interchange | ⟨omega⟩                 | `[3,1,2,0]`          | `[0,3,2,1]`               | `[0,3]`       | `(1,-1)`                  |

PSO component characters inflate first; the unique faithful Clifford character
is named `z=-1` and keeps its full geometric index. The regular component is C₂.
Both series are stable at every odd field, so `fieldSize:3` also specializes at
q=9. Kernel-swapping permutations fail the integral root-datum validation.
The [exact oracle inventory](oracles.md#kernel-preserving-half-spin-icc) records
paired-root, weighted-Dynkin and central-coweight certificates. These ICC local
systems are available independently of the broader class-record Springer getter.

## Triality series

Triality uses the full rank-four D₄ Weyl coset with seven preferred relative
characters, in labels `.4`, `.1111`, `.22`, `11.2`, `1.3`, `1.111`, `1.21`.
Use `columnNames` to select these characters and `localSystems` to find each
geometric Y-support. `relativeFrobenius` retains the oriented three-cycle on
the fork roots; both graph orientations have independently checked fixtures.

```js
import { rootdatum, unipotentClasses, iccTable } from 'tschevie';

const principal = iccTable(rootdatum('3D4sc'));
console.log(principal.relativeRank);
console.log(principal.columnNames.join(', '));
console.log(principal.omega[0][0].toString());
const cuspidal = iccTable(unipotentClasses(rootdatum('3D4'), 2), 1);
console.log(cuspidal.rowNames.join(', '));
console.log(cuspidal.L[0][0].toString(), cuspidal.specialize(2).L[0][0]);
```

```text
4
.4, .1111, .22, 11.2, 1.3, 1.111, 1.21
q^24
62^(11)
q^8 256n
```

Odd characteristic has one principal series. In characteristic two, series 1
is cuspidal with relative rank zero, P=1 and L=omega=q⁸. The Green q² shift
is separate from ICC normalization. A defining-characteristic class record
selects this branch; `fieldSize` validates it while q remains symbolic.

For simply connected odd-characteristic input, the three stable geometric V₄
components retain all four character indices. Triality cycles the three
nontrivial characters, and the fixed trivial character has geometric index 3.
The original class record and component groups remain intact. Adjoint and
³gpin₈ use their own component pullbacks and keep their full root data and
ambient Frobenius. An independent principal-pairing regression checks the
`.4` and `1.3` rows: Ω diagonals q²⁴ and −q¹⁴+2q¹⁶−q¹⁸+q²², with cross term
q¹⁸−q²⁰+q²². See the [triality ICC inventory](oracles.md#triality-icc-matrices)
for exact labels, component transport and source scope.

## Inputs and finite fields

Pass a root datum, a Coxeter group (using its adjoint datum), a supported type-A
or torus Frobenius coset, a type-D coset with split root action, or an existing `UnipotentClasses` record. `iccTable(input, i)`
and `new ICCTable(input, i)` expose the same API; the factory also caches the
complete record by class-record identity, series index and constructor field.
Equivalent forms share mathematical factors and retain their own labels and integral inputs.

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
central character must be Frobenius-stable: its order divides q−1 in split A
and q+1 in unitary A. With an explicit constructor field, the complete stable
catalog must also agree, so a change in gcd(center,q−epsilon) raises
`RangeError`. Specialization retains the original geometric class record and indices. Pass the defining prime
when constructing that record to use its characteristic-specific components.
Invalid series indices, incompatible fields and unsupported graph actions raise
`RangeError`.

Central-torus extensions, paired integral basis changes and central finite-order
Frobenius actions are included. A pure torus, including GL₁ and U₁, has the single
identity class, empty class partition, relative character `Id`, and
`scalar = L = omega = [[1]]`. Explicit torus factors supply this same identity
tensor together with their class and Springer indices; see the
[product example](products.md#torus-identity-factors). The coverage matrix tracks the other families
separately.

## Unitary Frobenius and field branches

`iccTable(input, i, { fieldSize: q })` selects the Frobenius-stable catalog while
retaining symbolic polynomials in q. First remove the defining-prime part from
the geometric center c; the selected cyclic order is gcd(c,q+1) in unitary A
and gcd(c,q−1) in split A. Omission uses CHEVIE's formal q=1 convention: all
split-A series, and unitary central characters of order dividing 2. Series
indices always refer to the selected catalog, in prime-power divisor order.

```js
import { rootdatum, iccTable } from 'tschevie';

const G = rootdatum('su', 6);
const t = iccTable(G, 1, { fieldSize: 3 });
console.log(t.seriesCount, t.fieldBranch);
console.log(t.relativeFrobenius?.join(', '));
console.log(t.rowNames.join(', '));
console.log(t.scalar[0][1].toString(), t.scalar[0][2].toString());
console.log(t.specialize(9).scalar[0][1]);
console.log(iccTable(G, 1, { fieldSize: 2 }).centralCharacter[0].order);
```

```text
2 3n
1, 0
222^(11), 42^(11), 6^(-1)
-q^3 + q^2 q^3
-648n
3
```

The q=3 branch has an order-two nonprincipal A₂ series; the q=2 branch instead
selects two primitive order-three A₁ series. An explicit constructor field
fixes that catalog, and `specialize` accepts other fields with the same catalog
and compatible characteristic. Default records validate the selected central
character individually. Specialization preserves `fieldBranch` as the original
constructor field and reports the actual evaluation field in `fieldSize`.

`uc` and `localSystems` retain the **geometric** component groups. Julia filters
series by replacing each component group with its Frobenius-effective cyclic
quotient. The public indices pull characters back through the quotient map.
For SU₆ at q=3 the regular geometric component still has order 6, and its
order-two character is index 3, labeled `6^(-1)`; the reference's effective
order-two component calls it index 0, labeled `6^(11)`. Both conventions are
stored in the fixture. Specifying characteristic 3 first changes the geometric
component itself to order 2. The caller's lattices and full ambient Frobenius
are retained, including central actions and integral basis changes.

## Shared computation and verification

`SpringerGreen.ts` caches the raw B/C/D decomposition M=X Y Xᵀ and defers the
Green row transform until it is requested. With D=diag(q^b),
`SpringerICC.ts` reads P[y,x]=q^(-b_x) X[x,y], L=Y and omega=D⁻¹ M D⁻¹.
It restores source A₁ order on both axes and groups equal support dimensions.
`ClassicalICC.ts` selects signed relative-character axes and names together,
including the rank-zero Id label and reversed source A₁ order. `TypeDICC.ts`
keeps split degenerate labels and twisted preferred extensions in their own
orders. The shared `SpinICC.ts` assembly attaches geometric component pullbacks
and field rules through the selected family provider. ICC-first and Green-first
requests reuse the same solve; standalone ICC reads the cached factors directly.
The [B/C oracle inventory](oracles.md#split-bc-icc-matrices) records its full
coefficient checks, characteristic branches and independent Spin control.
The [split-D inventory](oracles.md#split-d-icc-matrices) adds degenerate labels,
central quotients and Frobenius-stable C₄ characters. The
[order-two D inventory](oracles.md#order-two-d-icc-matrices) checks preferred
extensions and q\*graph descent using the same factor cache. Triality reads
that cache through its existing provider, with full geometric component tables
for the lifted Y-functions and preferred bipartition labels.

`TypeAFrobenius.ts` shares split/unitary root-action selection with standalone
character providers; identity A₁ action is taken first. Rank-one unitary value
tables retain their separate q+1 field convention.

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

For unitary A, substitute −q in the **reduced normalized** P_m, L_m and
omega_m before these support shifts. In the cached raw X_m and pairing this
requires preferred-extension factors (−1)^b_x and (−1)^(b_i+b_j), respectively.
The L_m substitution has no extra sign. These are the Springer b-signs; generic
unipotent-character degree signs follow their separate convention. Substituting
after the support shifts would incorrectly negate SU₆'s positive q³ entry.

Actual support dimensions are d\*b(mu). The Green assembly also includes the
cuspidal-Levi half-power `(n−m)/2`; its column shift is
`(d−1)b(mu)+(n−m)/2`. ICC reads the factors directly and keeps its own polynomial
normalization. Both request orders reuse the same solve, and value-row
transforms remain lazy. The [algorithm guide](green-algorithm.md) describes the
shared interpolation certificate.

The committed [split](oracles.md#split-type-a-cyclic-center-icc) and
[unitary oracle inventories](oracles.md#unitary-type-a-icc-matrices)
compare full transition and pairing coefficients, labels, component indices and
support blocks. They include SL₃, the nonprincipal SL₄/μ₂ A₁ block,
characteristics dividing the center, higher ranks, intermediate quotients,
paired lattices, reordered simple roots and unitary field catalogs. Ordinary
tests and CI use the fixtures without starting Julia.

## Split F₄ in good characteristic

The two Springer blocks have sizes 25 and 1. The principal columns use CHEVIE's
`phi` labels in Alvis–Carter order; the class metadata exposes parallel Kondo
names. Relative Cartan axes stay long,long,short,short under paired-root
reordering, while `levi` always refers to the caller's simple roots.

```js
import { rootdatum, iccTable } from 'tschevie';

const group = rootdatum('F4');
const principal = iccTable(group);
const cuspidal = iccTable(group, 1);
console.log(principal.scalar.length, cuspidal.scalar.length);
console.log(cuspidal.rowNames[0]);
console.log(cuspidal.scalar[0][0].toString(), cuspidal.L[0][0].toString());
```

```text
25 1
F4(a3)^(1111)
1 q^12
```

The singleton uses the sign character `1111` of S₄, with full geometric index
`[10,0]`. Its stored `omega` also equals q¹². The q² cuspidal-Levi shift belongs
to Green rows and is separate from ICC normalization. `iccTable` reuses the
same cached factors as `greenTable` without constructing those row transforms.
Use characteristic 0 for generic good data or a defining prime p > 3; finite
fields are validated against that selection. See the
[F₄ oracle inventory](oracles.md#split-f₄-green-and-icc-tables) for exact scope.

## Split F₄ in characteristics two and three

Pass `unipotentClasses(rootdatum('F4'), p)` to `iccTable` for p=2 or3. All
transition and pairing matrices remain rational, independently of the cyclotomic
coefficients in generalized Green functions. The characteristic-three catalog is
`25,1,1,1`. Characteristic two retains native series order `25,1,5,1,1,1,1`:
the F₄(a₃) S₃ sign singleton is index1 and the relative B₂ series is index2.
The sign singleton has P=1 and L=omega=q¹² in both characteristics. Its q²
cuspidal-Levi shift contributes to Green rows, separately from ICC normalization.

Relative Cartan matrices and Weyl labels use their preferred F₄/B₂ frames;
local systems keep the geometric component-character indices, including C₃/C₄
phases. Every Levi subset uses the caller's paired-root order. ICC-first
construction reuses the same cached shared factors while deferring all Green
row transforms. See the [exact inventory](oracles.md#split-f₄-green-and-icc-in-bad-characteristic).

## Ree F4

`iccTable(rootdatum('2F4'), series, { exact: true })` returns all seven stable
Springer blocks in native order: 11+1+3+1+1+1+1. The principal block is index0,
the relative Suzuki B₂ block is index2, and the other five blocks are singletons.
Find supports by `localSystems`: component-character indices refer to the full
geometric group, including D₈ indices3,2,1 in preferred coset order. Rational
column representatives have their separate twisted-class indices.

```js
import { rootdatum, iccTable } from 'tschevie';

const t = iccTable(rootdatum('2F4'), 2, { exact: true });
console.log(t.seriesCount, t.relativeRank);
console.log(t.rowNames.join(', '));
console.log(JSON.stringify(t.scalar[2][0].toCanonical(8)));
console.log(t.specialize(8).scalar[2][0].toString());
```

```text
7 2
F4^(-1), (B2)2^(11), F4(a2)^(1.1)
[[1,["-1","0","0","0"]]]
(0) + (-2)*sqrt(2)
```

Here P[Y_(F₄(a₂),1.1), X_(F₄,−1)]=−√Q. The field argument is Q=2^(2m+1),
so Q=8 gives −2√2. CHEVIE's table parameter is v=√Q; canonical serialization
uses integer v exponents and exact coefficients in (1,ζ₈,ζ₈²,ζ₈³).
The returned `CyclotomicHalfPolynomial` entries specialize to
`CyclotomicRadicalValue`, retaining genuine radicals and component phases.

The rational API remains available for the principal and singleton blocks.
For the F₄(a₃) S₃ sign singleton, P=1 and L=Ω=Q⁶. The other singleton pairings
are Q¹⁰, Q¹⁰, Q⁹ and Q⁸ in source order. Green signs, comparison scalars and
cuspidal-Levi shifts are separate from these ICC matrices. `uc` retains the
original paired datum and exceptional Frobenius, and `relativeFrobenius` and
`levi` keep the preferred relative and caller-root indices.

ICC construction reads the same cached factors as generalized Green functions,
independently of their row transforms. All P, L and Ω coefficients, PᵀLP=Ω,
full geometric indices and valid-field specializations are checked in the
[Ree ICC oracle inventory](oracles.md#ree-f4-generalized-green-and-icc).

## Direct products

See the [product guide](products.md) for exact tensor composition, integral-lattice
certification, factor-preserving Frobenius, indices and oracle evidence.

## Higher-rank principal checks

The principal fixture inventory has ten bounded higher-rank representatives:

| Family      | Inputs       | Principal matrix size |
| ----------- | ------------ | --------------------- |
| Split A     | GL₁₀, SL₁₀   | 42 × 42               |
| Unitary A   | U₁₀          | 42 × 42               |
| Split B     | SO₁₃, Spin₁₃ | 65 × 65               |
| Split C     | Sp₁₂, PSp₁₂  | 65 × 65               |
| Split D     | SO₁₄, Spin₁₄ | 55 × 55               |
| Order-two D | SO₁₄⁻        | 55 × 55               |

Every selected case agrees with exact Chevie.jl P, L and Ω coefficients,
row/column labels, support dimensions, local-system indices and full root data.
These ten principal blocks previously lacked committed ICC fixtures; the
comparison found zero unsupported inputs and zero implementation discrepancies
in this sample. The existing family algorithms supply all ten tables.

The four central-isogeny pairs above have equal principal matrices with
different geometric component-group metadata. Tests retain each actual lattice
and component index rather than identifying their class records. The B/C/D
cases use the generic odd-characteristic branch; this sample adds no new
characteristic-two or nonprincipal coverage.

The [oracle guide](oracles.md#higher-rank-principal-icc) records the pinned
reference build, exact coefficient schema and regeneration command. Normal
unit tests and the installed-package replay use the same complete comparisons.
