# Unipotent data: API coverage and dependencies

`unipotentClasses` returns immutable geometric class records: a Jordan partition
or exceptional label, class dimension, Springer-fiber dimension `dimBu`, and the
order of the geometric centralizer component group. Split/unitary A, supported B/C/D forms,
split F₄ and Ree F₄ also expose `springerSeries`, `closureCovers`, `rationalClasses`
and `rationalClassNames`. The field-aware methods `springerSeriesAt(q)`,
`rationalClassesAt(q)` and `rationalClassNamesAt(q)` select compatible Frobenius
descent. Split F₄ first selects its geometry by defining characteristic; split
fields then fix its declared component basis. Ree F₄ selects characteristic-two
geometry and accepts field sizes Q=2^(2m+1). Spin retains its full geometric
component groups and character/class indices while Frobenius selects stable
series and rational representatives.
Spin value tables expose their participating Springer row labels and field-selected
columns; see [Spin values](green-values.md#spin-groups-in-odd-characteristic).
Order-two type D cosets retain Frobenius-stable classes.
Classical metadata is computed directly from partitions and Springer symbols;
exceptional providers supply their declared class and Springer bases.
Split and Ree F₄ class queries read these records and component labels without
constructing component character tables, Green factors or ICC matrices. The [ICC guide](icc.md)
explains the independently available transition and pairing matrices for
supported classical isogenies, central tori and type D twists, retaining geometric
local-system indices and field-selected stable central series. The [coverage matrix](#coverage-matrix)
lists available metadata by form and characteristic.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const groups = { sp: rootdatum('sp', 4), psp: rootdatum('psp', 4), csp: rootdatum('csp', 4) };
for (const [form, group] of Object.entries(groups)) {
  const uc = unipotentClasses(group);
  console.log(form, uc.classes.map((c) => c.componentGroupOrder).join(', '));
}
console.log(unipotentClasses(rootdatum('sl', 6), 2).classes.at(-1)?.componentGroupOrder);
```

```text
sp 2, 1, 2, 2
psp 2, 1, 1, 1
csp 2, 1, 1, 1
3
```

Sp retains local systems with nontrivial central character; PSp and CSp quotient
the corresponding component groups. In type A, the component order is the
prime-to-characteristic part of `gcd(gcd(partition), |torsion(X/Q)|)`, where Q is
the root lattice. Thus regular SL₆ has component order 6 in generic characteristic,
3 in characteristic 2, and 2 in characteristic 3. The characteristic argument is
a prime or 0 for generic data. Split and unitary type-A value tables retain the
Frobenius-effective cyclic quotient of these components; their table labels and
field branches are described in the [value guide](green-values.md#split-type-a-and-disconnected-centers).

## Class and Springer conventions

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const uc = unipotentClasses(rootdatum('sp', 4), 2);
console.log(uc.classes.map((c) => c.name).join(', '));
console.log(uc.springerSeries.map((s) => s.relativeRank).join(', '));
console.log(uc.springerSeries[1].levi.join(', '));
console.log(uc.closureCovers[0].join(', '));
```

```text
1111, 22, (22), 211, 4
2, 0
1, 0
2, 3
```

All class, component-character, Levi and series indices are zero based.
To use a rational name as a centralizer label, follow the
[SO₅ example from label to formula](symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula).
The catalog records which connected labels fuse in the full centralizer.

- `springerSeries` follows CHEVIE order. Each series records its relative rank
  and Cartan matrix, symbol defect, cuspidal Levi, central character,
  `harishChandraSeries` index in the almost-character series, and `localSystems`. Each local-system pair is
  `[geometricClassIndex, componentCharacterIndex]`, in relative Weyl-character
  order. Optional `characterNames` label those rows; F₄ uses the Alvis–Carter/Kondo
  convention. The rank-one relative group uses CHEVIE's A₁ order. A null
  Harish-Chandra index means no almost-character correspondence; it is not index zero.
  The index identifies a series; its scalar comparison and the table API have separate coverage.
- For an order-two D coset, principal local systems use CHEVIE preferred-extension
  order, and `relativeFrobenius` gives the forward relative simple-root permutation.
  `coset` preserves the original full ambient Frobenius; `group` is its underlying datum.
- `rationalClasses` lists `[geometricClassIndex, componentRepresentativeIndex]` pairs.
  `rationalClassNames` adds component suffixes when they distinguish retained classes.
  For simply connected triality the representatives index F-twisted component
  classes: a geometric C₂×C₂ can have a single rational column. Springer indices
  still refer to characters of the full geometric group.
- Levi indices refer to the input root datum, including its simple-root ordering.
  Central-character values are on CHEVIE's fixed simply-connected central
  generators, before isogeny descent. An exact `{order, exponent}` represents
  exp(2πi·exponent/order), with minimal order and a reduced nonnegative exponent.
- `closureCovers[i]` lists classes whose closures immediately contain class i,
  in increasing index order. The graph includes the distinct very-even D classes.
- Type-A and B/C/D class records with verified Springer data contain `componentClassNames` and
  `componentCharacterNames`. The trivial group has class label `''` and character
  label `'Id'`. Use these labels to index component classes and characters.
  `componentGroupInvariantFactors` supplies the cyclic
  factors of the supported abelian groups; an empty list denotes the trivial group.
  Odd-characteristic Spin and half-spin additionally report `componentGroupIsAbelian`.
  `componentGroupCenterInvariantFactors` describes the center even when the whole
  component group is nonabelian. For an abelian component it equals
  `componentGroupInvariantFactors`. The coverage matrix tracks component
  character data and Frobenius conventions for each form.
- In characteristic two, `epsilonZeroParts` is a sorted list with one entry per
  equal symbol pair marking an even Jordan block with epsilon=0. Multiplicities
  match CHEVIE. Such blocks are parenthesized in class names. Type B uses the
  symplectic partition of size 2r through the characteristic-two exceptional
  isogeny. Multidigit blocks use bracketed labels such as `[10]2`.

The symbol engine uses XSP(2,0) for odd-characteristic orthogonal types,
XSP(2,1) for symplectic types, XSP(4,2) for characteristic-two B/C, and XSP(4,0)
for characteristic-two D. Similarity classes determine supports; interval
characters determine local systems. Central-character descent quotients the
binary component groups for the supported odd-characteristic forms. In
characteristic two every isogeny retains the same symbols because its central
kernel is characteristic-primary. Closure uses partition dominance in odd
characteristic and Spaltenstein's epsilon-refined truncated-column criterion
in characteristic two.

G₂ provides geometric records through `classes`. The coverage matrix records
its additional metadata dependencies separately.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const uc = unipotentClasses(rootdatum('so-', 10), 3);
console.log(uc.classes.length, uc.rationalClasses.length);
console.log(uc.springerSeries[0].relativeFrobenius?.join(', '));
console.log(uc.rationalClassNames.filter((name) => name.startsWith('91(')).join(', '));
```

```text
16 28
1, 0, 2, 3, 4
91(11), 91(2)
```

## Split type-A class metadata

GL, PGL, SL and intermediate quotients provide geometric Springer series,
partition-dominance closure covers and cyclic component labels in every
characteristic. The finite component order on a partition λ is the prime-to-p
part of gcd(λ, torsion(X/rootLattice)). `springerSeries` keeps all geometric
central characters; `springerSeriesAt(q)` selects the ones fixed by q-power.
The stable series keep their original geometric component-character indices.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const uc = unipotentClasses(rootdatum('sl', 4), 3);
console.log(uc.classes[4].componentGroupOrder);
console.log(
  uc
    .springerSeriesAt(3)[1]
    .localSystems.map((pair) => pair.join(':'))
    .join(', '),
);
console.log(
  uc
    .rationalClassesAt(3)
    .slice(-2)
    .map((pair) => pair.join(':'))
    .join(', '),
);
console.log(uc.rationalClassNamesAt(3).slice(-2).join(', '));
```

```text
4
2:0, 4:2
4:0, 4:1
4(11), 4(2)
```

For a geometric C_a, rational classes are the cosets of (q−1)C_a. The finite-field
accessors choose generator powers 0,…,gcd(a,q−1)−1 and name the effective quotient.
These powers differ from stable character exponents, which are multiples of
a/gcd(a,q−1). In the example, the regular C₄ has a stable nontrivial character
at exponent 2, while the nonidentity rational class has representative power 1.
The element at power 2 belongs to the identity coset. Full component names on
`classes` retain the geometric C₄ labels.

`rationalClasses` and `rationalClassNames` use the formal q=1 catalog;
`rationalClassesAt(q)`, `rationalClassNamesAt(q)` and `rationalClassCounts(q)`
use a prime-power field compatible with the record's characteristic. Every
returned array is immutable. Class metadata is computed from partitions and
cyclic characters, independently of Green and ICC factorization. The
[oracle inventory](oracles.md#split-type-a-class-metadata) describes the exact
field branches, central quotients and input-frame controls.

## Unitary type-A class metadata

U, SU, PSU and intermediate quotients share the partition and cyclic-component
algorithms with split A. Unitary Frobenius acts by −q on C_a: rational classes
form C_a/(q+1)C_a, and central characters of order d are stable when d divides
q+1. The getters `springerSeries`, `rationalClasses` and `rationalClassNames`
use the formal q=1 graph-fixed catalog. Their `At(q)` methods select the
finite-field catalog while the geometric groups on `classes` remain unchanged.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const uc = unipotentClasses(rootdatum('su', 6), 5);
console.log(uc.classes[10].componentGroupOrder);
console.log(
  uc.springerSeries.length,
  uc.springerSeriesAt(5).length,
  uc.springerSeriesAt(25).length,
);
console.log(uc.rationalClassesAt(5).length, uc.rationalClassesAt(25).length);
console.log(uc.springerSeriesAt(25)[1].localSystems.at(-1)?.join(':'));
console.log(
  uc
    .rationalClassesAt(25)
    .slice(-2)
    .map((pair) => pair.join(':'))
    .join(', '),
);
```

```text
6
2 6 2
20 14
10:3
10:0, 10:1
```

Relative Cartan matrices and `relativeFrobenius` use the preferred canonical
A-chain frame, with a reversed chain for a nontrivial graph action. Rank zero
and A₁ omit the identity permutation. Cuspidal Levi indices remain in the
caller's simple-root frame; local-system indices remain in the full geometric
component-character tables. Closure covers are the same geometric partition
dominance relation as in split A.

SU₄ at q=5 illustrates the class/character distinction: its regular C₄ has
stable nontrivial character exponent 2, while the nonidentity rational coset
has generator power 1. The quotient labels are `4(11)` and `4(2)`; the full
geometric component retains its four ordinary class and character labels.
The [unitary metadata oracle inventory](oracles.md#unitary-type-a-class-metadata)
checks these coordinates, relative frames, defining-prime branches and central
quotients directly, independently of Green and ICC matrices.

## Split F₄ in good characteristic

Use characteristic 0 for generic data or a defining prime p > 3. The provider
supplies the geometric records, Springer correspondence, closure covers and
rational labels directly from the class data.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const uc = unipotentClasses(rootdatum('F4'), 5);
console.log(uc.classes.length, uc.rationalClassesAt(25).length);
console.log(uc.springerSeries.map((s) => s.localSystems.length).join(', '));
console.log(uc.springerSeries[0].characterNames?.[4]);
const [c, a] = uc.springerSeries[0].localSystems[4];
console.log(uc.classes[c].name, uc.classes[c].componentCharacterNames?.[a]);
```

```text
16 26
25, 1
2_1
F4(a2) 11
```

The principal relative Cartan frame has two long simple roots followed by two
short ones. Its `characterNames` follow Alvis–Carter/Kondo order: `2_1` has
long/short reflection traces 2/0 and selects the nontrivial C₂ local system on
F₄(a₂); `2_3` has traces 0/2 and selects the one on F₄(a₁). This convention agrees
with [Geck–Hetz, Example 5.1](https://link.springer.com/article/10.1007/s13366-024-00738-x).
Paired root/coroot reorderings preserve this relative frame and row order;
Levi indices always refer to the caller's input roots.

F₄(a₃) has component group S₄. Its cycle-class and character labels are the
partitions `1111, 211, 22, 31, 4`. These are separate bases: `1111` is the
identity conjugacy class and the sign character. The cuspidal singleton uses
that sign local system. For C₂, `11` similarly denotes the identity component
class and the nontrivial character, while character `2` is trivial. Split good
fields fix every component class and character, so `springerSeriesAt(q)` and
rational labels agree with the formal metadata. The complete supported scope
and separate value/character/ICC capabilities appear in the tables below.

## Split F₄ in characteristics two and three

Pass the defining prime when constructing the class record. Characteristic 0
selects the good-characteristic catalog; the field getter validates that choice.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

for (const p of [3, 2]) {
  const uc = unipotentClasses(rootdatum('F4'), p);
  const regular = uc.classes.find((c) => c.name === 'F4');
  console.log(p, uc.classes.length, uc.rationalClassesAt(p ** 2).length);
  console.log(uc.springerSeries.map((s) => s.localSystems.length).join(', '));
  console.log(regular?.componentClassNames?.join(', '));
}
```

```text
3 16 28
25, 1, 1, 1
1, E3, E3^2
2 20 35
25, 1, 5, 1, 1, 1, 1
1, E4, -1, E4^3
```

The regular component is C₃ in characteristic three and C₄ in characteristic two.
Its ordinary class and character indices are generator powers. Split Frobenius
fixes this component basis; its action is not the defining-field power map on
these bad-characteristic components. The regular class remains at geometric
index 15; characteristic two appends four refined classes after it. Their names
are `(~A1)2`, `(B2)2`, `(~A2+A1)2` and `C3(a1)2`.

In characteristic two, F₄(a₃) has component S₃ and its sign local system remains
a cuspidal singleton. F₄(a₂) has dihedral component D₈, with center C₂. A separate
relative B₂ series uses the middle-root cuspidal Levi. Its `levi` indices follow
the caller's root frame, while its relative Cartan and character labels retain
the source B₂ order. The full seven-series catalog contains all 35 local systems.
The rational count 35 is independently confirmed by
[Geck, §4.1](https://link.springer.com/article/10.1007/s00013-023-01879-6), citing
Shinoda's Theorem 2.1. The [oracle inventory](oracles.md#split-f₄-class-metadata-in-bad-characteristic)
records the exact component coefficients and every finite-field branch.

## Ree F4 classes

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const ree = rootdatum('2F4');
const uc = unipotentClasses(ree);
const component = uc.classes.find((c) => c.name === 'F4(a2)');
console.log(uc.characteristic, uc.classes.length, uc.rationalClassNamesAt(8).length);
if (component?.componentFrobenius !== undefined) {
  console.log(component.componentGroupOrder);
  console.log(component.componentFrobenius.twistedClassNames.join(', '));
  console.log(component.componentFrobenius.stableCharacterIndices.join(', '));
}
```

```text
2 10 19
8
, 1, 121
3, 2, 1
```

A Ree input selects characteristic two automatically. The ten stable geometric
records reuse split characteristic-two F₄ data; the closure covers are induced
on those stable classes. The record retains the original integral root datum
in `group` and the exceptional isogeny in `frobeniusIsogeny`. Field-aware
queries take the field size Q=2^(2m+1), including Q=2 for the full Ree group.
CHEVIE's Ree table parameter is v=√Q; pass Q to the public field-aware methods.

F₄(a₂) retains its full geometric component D₈ and all five ordinary component
class/character labels. Its outer Frobenius swaps the two reflections, giving
three twisted component classes of sizes 4,2,2. `componentFrobenius` records
the ordinary class and character permutations, preferred fixed-character
indices and twisted class labels. `rationalClasses` uses indices 0,1,2 in that
coset list; these are separate from the five ordinary geometric indices.
The regular component remains C₄ with four rational classes. In native class
order the rational counts are `1,1,1,1,1,3,3,2,4,2`.

`springerSeries` and `springerSeriesAt(Q)` retain all seven stable blocks,
of sizes 11+1+3+1+1+1+1. Their local systems use full geometric component-character
indices. In particular, D₈ keeps indices 1,2,3 for its fixed characters; these
are distinct from the three rational coset-column indices. Preferred coset
extensions, `greenSigns` and exact `frobeniusScalars` retain the source order.

Relative Cartan matrices use the existing integral coroot-first convention.
The principal F₄ frame is long,long,short,short; the relative B₂ frame is
short,long. `relativeFrobenius` gives the normalized root permutation, and
`relativeFrobeniusPullback` gives its separate integral base isogeny J with
J²=2I. The full exceptional pullback is tJ at Q=2t². Levi roots use the caller's
input frame. These records are computed without Green or ICC factorization.

The [oracle inventory](oracles.md#ree-f4-isogeny-and-class-metadata) records
class conventions and independent Himstedt–Huang fusion checks.
The [ordinary Green guide](green-values.md#ree-f4-ordinary-green-functions)
uses the same metadata and preserves the nineteen rational labels.

## Coverage matrix

Classical algorithms are rank-general; their tested ranks are validation ranges. Existing
value coverage is recorded separately in [coverage.md](coverage.md), including
odd-characteristic Sp Green and unipotent tables with exact half-power normalization. Small
accidental types represented as A or products retain those families' metadata
limitations. B/C class metadata starts at rank 2, while rank-one character
metadata uses A₁ partitions. General D class metadata starts at rank 4; split SO₄ and odd-characteristic twisted D₂ have native rank-two providers.

| Family or form                                                      | UnipotentClasses                                                                                                                                               | UnipotentCharacters                                                                 | ICCTable                                                                         | Exact reference evidence and remaining dependency                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Certified direct products                                           | Cartesian geometric classes, pure Springer/closure data and field descent from factor APIs                                                                     | Standalone tensor catalogs with exact degrees and Fourier data                      | Tensor cached factor transitions and pairings                                    | Seven whole split symbolic cases, including SO₄×SL₂ in p=2,3; U₃×GL₂ factor control, both column conventions and nonprincipal series; explicit Ree, field-index and rejection controls. See [products](products.md).                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Twisted D₂, odd characteristic                                      | Stable identity/regular supports, full geometric components, Springer series and F-twisted rational labels                                                     | Orbit-A₁ partitions, q² degrees and separate actual/almost series                   | Principal and surviving sign singleton, geometric Spin indices retained          | 54 complete native cases: SO⁻/PSO⁻/Spin⁻, CSO/gpin/GSpin and a permuted GL₂ pair, paired basis changes and full central Frobenius. Spin's V4 has two twisted cosets of size two, fixed character indices 0 and 3. The oracle hc omission is recorded and checked by adjoint pullback. Characteristic-two value/class/ICC coverage remains separate.                                                                                                                                                                                                                                                                                                                                              |
| Split SO₄, odd characteristic and characteristic 2                  | Four native A₁×A₁ geometric supports, pure Springer/closure metadata and field-aware rational labels                                                           | Four native tensor-labeled characters, exact degrees and singleton families         | Principal block; regular sign singleton in odd characteristic                    | 24 complete cases retain actual paired lattices, identity cosets, reordered roots, integral shears and central tori; four Spin₄/PSO₄ controls. Full Green/actual values in both column modes. See the SO₄ oracle inventory for the almost-series frame discrepancy.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Tori, including GL₁/U₁                                              | Single identity class, Springer, closure and rational-label metadata implemented                                                                               | Single character Id implemented                                                     | Rank-zero principal series implemented                                           | Exact identity matrices for split and central-inversion tori; empty class partition and relative character Id                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Split A: GL, PGL, SL and intermediate isogenies                     | Geometric records, Springer series, closure covers and field-aware rational labels implemented in every characteristic                                         | Labels, exact degrees, principal series and Fourier families implemented            | All geometric Springer series, exact transitions and stored pairings implemented | ICC: 30 connected-center cases plus 50 cases/157 series through degree 12; primitive phases, defining-prime removal, nonprincipal A₁ shifts, paired lattices and ambient Frobenius; class fixtures in p=0,2,3; character fixtures GL/SL/PGL through A₁₁, intermediate quotients and central extensions; separate exact disconnected-center value fixtures through degree 10; class metadata: 92 inputs, 1,815 geometric records, 230 formal series and 314 field branches through degree 12, with exact geometric character pullbacks and rational generator-power representatives                                                                                                               |
| Unitary A: U, SU, PSU and intermediate quotients                    | Geometric records, preferred Springer series, closure covers and field-aware rational labels implemented                                                       | Labels, degrees, actual/almost series and Fourier signs implemented                 | Stable-series transitions and stored pairings implemented                        | ICC: 67 inputs/172 series through degree 12, including nonprincipal and defining-prime branches, geometric pullbacks and ambient Frobenius; 29 complete character cases through degree 12 and five intermediate quotients; separate 68-record Green/value fixtures retain F-fixed table columns; class metadata adds 94 inputs, 1,841 geometric records, 129 formal series and 420 field branches through degree 12, with preferred relative frames and full geometric character indices                                                                                                                                                                                                         |
| Split C: Sp, PSp, CSp, odd characteristic                           | Records, Springer and closure implemented separately by form                                                                                                   | Labels, symbol degrees, series and Fourier families implemented                     | All Springer-series transitions and pairings implemented                         | ICC: complete ranks 2–4, all nonprincipal blocks at ranks 5–6 and selected rank-7 controls; record ranks 1–8 in p=0,3; full metadata and rational labels at ranks 2,3,6 in p=0,3, including Sp central characters; complete character fixtures at ranks 1,2,3,4,6,7,8 across PSO/SO/Spin and Sp/PSp/CSp                                                                                                                                                                                                                                                                                                                                                                                          |
| Split B with connected center, odd characteristic                   | Records, Springer and closure implemented                                                                                                                      | Labels, symbol degrees, series and Fourier families implemented                     | All Springer-series transitions and pairings implemented                         | ICC: complete ranks 2–4, all nonprincipal blocks at ranks 5–6 and selected rank-7 controls; full metadata B₂/B₃/B₄/B₆; SO₉ and the named gpin₉ datum retain their own ambient lattices; complete character fixtures at ranks 1,2,3,4,6,7,8 across PSO/SO/Spin and Sp/PSp/CSp                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Spin in type B, odd characteristic                                  | Records, component centers, full Springer series, closures and field-aware rational labels implemented                                                         | Labels, symbol degrees, series and Fourier families implemented                     | All Springer series with Clifford component pullbacks implemented                | ICC: complete B₂–B₄, nonprincipal B₅–B₇, source indices plus independent Q₈/D₈ control; geometric B₃/B₄/B₆/B₇ fields in p=0,3,5; separate complete B₂–B₇ value fixtures include full Clifford character tables and field-stable table labels; class-record Springer/label getters remain pending; complete character fixtures at ranks 1,2,3,4,6,7,8 across PSO/SO/Spin and Sp/PSp/CSp; class metadata: 14 complete inputs/897 geometric records, 46 formal series and 48 field branches through B₁₁; independent order-32 B₁₂ Clifford/completeness controls; full native B₁₂ oracle blocked                                                                                                    |
| Split D with connected center, odd characteristic                   | Records, Springer and closure implemented                                                                                                                      | Split symbol records, degrees, series and Fourier families implemented              | All Springer-series transitions and pairings implemented                         | ICC: complete D₄–D₆ and nonprincipal D₇–D₈, including degenerate labels and actual Levi shifts; Full metadata D₄/D₅/D₈, CSO₈ and the named gpin₈ datum; degenerate symbols and split classes retained; complete character fixtures D₄–D₉ across isogenies and central tori                                                                                                                                                                                                                                                                                                                                                                                                                       |
| SO in type D, odd characteristic                                    | Records, Springer, closure and rational labels implemented                                                                                                     | Split symbol records, degrees, series and Fourier families implemented              | All Springer-series transitions and pairings implemented                         | ICC: complete D₄–D₆ and nonprincipal D₇–D₈, including degenerate labels and actual Levi shifts; Full exact data at ranks 4,5,6,8 in p=0,3,5; SO detected from its integral weight-lattice image; separate complete split SO value fixtures at ranks 4,5,6,8; complete character fixtures D₄–D₉ across isogenies and central tori                                                                                                                                                                                                                                                                                                                                                                 |
| Spin and half-spin in type D, odd characteristic                    | Records, component centers, full Springer series, closures and field-aware rational labels implemented                                                         | Split records, Spin twists and preserving D₄ half-spin character twists implemented | Stable ICC catalogs and geometric Clifford pullbacks implemented                 | ICC: Spin D₄–D₆ complete and D₇–D₈ nonprincipal, half-spin D₄/D₆ complete and D₈ nonprincipal; q=3/5/9 C₄ descent and both half-spin orientations; Geometric Spin D₄–D₈ in p=0,3,5; centers/counts through D₉ and both half-spin orientations. Separate value fixtures cover split Spin D₄–D₈ and half-spin D₄/D₆/D₈; field-selected table labels are implemented; separate split-character fixtures through D₉, both half-spin orientations through D₈; class metadata: complete split Spin D₄–D₉ and half-spin D₄/D₆/D₈, full geometric Clifford indices and q=3/5/9/25 descent; independent Spin₁₀ (7,3) singleton and Spin₈ half-spin orientation controls                                   |
| Split B/C, characteristic 2, all isogenies                          | Records, Springer and closure implemented                                                                                                                      | Labels, symbol degrees, series and Fourier families implemented                     | All Springer-series transitions and pairings implemented                         | ICC: complete ranks 2–4 and all nonprincipal blocks at ranks 5–6, plus rank-7 controls; B₂/B₃/B₆ across PSO/SO/Spin/gpin; C₂/C₃/C₆ across Sp/PSp/CSp; all class and nonprincipal Springer metadata compared; full Green/value fixtures through rank 6; complete character fixtures at ranks 1,2,3,4,6,7,8 across PSO/SO/Spin and Sp/PSp/CSp                                                                                                                                                                                                                                                                                                                                                      |
| Split D, characteristic 2, all isogenies                            | Records, Springer and closure implemented                                                                                                                      | Split symbol records, degrees, series and Fourier families implemented              | All Springer-series transitions and pairings implemented                         | ICC: complete D₄–D₆ and nonprincipal D₇–D₈, including degenerate labels and actual Levi shifts; D₄/D₅/D₈ across PSO/SO/Spin/CSO/gpin, half-spin D₄/D₈; epsilon markings and degenerate classes retained; full Green/value fixtures at D₄/D₅/D₆ and six named D₈ forms, including canonical half-spin; complete character fixtures D₄–D₉ across isogenies and central tori                                                                                                                                                                                                                                                                                                                        |
| Even GSpin and Spin × Gm                                            | Inherit the connected central quotient: SO for standard GSpin, PSO for even CHEVIE gpin, Spin for the direct product; original lattices and Frobenius retained | Split and order-two character records implemented                                   | Split and odd-characteristic order-two ICC inherit actual central quotient       | ICC: split and odd-characteristic order-two GSpin/gpin/CSO at D₄–D₆ and nonprincipal D₇–D₈, Spin × Gm and half-spin × Gm controls, original input/F retained; Full GSpin class/value oracles at ranks 4,5,6 in split and order-two forms; rank-four characteristic-two controls. Spin × Gm uses all 13 corrected Spin value fixtures. Each quotient retains its class-metadata availability; separate split-character fixtures through D₉, both half-spin orientations through D₈; complete order-two character fixtures through D₉ with ambient Frobenius retained                                                                                                                              |
| Pin, as a disconnected group                                        | No disconnected-group model                                                                                                                                    | Pending                                                                             | Pending                                                                          | Pinned oracle has no `pin` name; connected root data and Frobenius cosets do not specify this group                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Order-two D: SO, PSO and connected-center forms, odd characteristic | Stable classes, Springer, closure and rational labels implemented                                                                                              | Labels, exact symbol degrees, actual/almost series and Fourier families implemented | Stable-series transitions, pairings and preferred extensions implemented         | ICC: complete ranks 4–6 and nonprincipal ranks 7–8 across seven isogeny/central-torus forms; geometric indices and relative graph action retained; SO/PSO ranks 4,5,6,8 in p=0,3,5; full gpin-minus lattices at ranks 4,5; SO-minus10 q=3/9 labels agree; full Green/unipotent coefficient fixtures for SO/PSO/CSO/gpin at ranks 4,5,6,8; complete order-two character fixtures D₄–D₉ across isogenies and central tori, plus preserving half-spin D₄ controls                                                                                                                                                                                                                                   |
| Order-two D: Spin, odd characteristic                               | Stable records, component centers, preferred Springer series, closures and field-aware rational labels implemented                                             | Labels, exact symbol degrees, actual/almost series and Fourier families implemented | Stable ICC catalogs and geometric Clifford pullbacks implemented                 | ICC: complete ranks 4–6, nonprincipal ranks 7–8, Spin⁻₁₀ q=3/9 branches; independent C₄/C₂×C₂ graph-action and A₁/cuspidal normalization controls; Geometric D₄–D₈ in p=0,3,5; centers/counts D₄–D₉. Separate complete Spin D value fixtures cover twisted D₄–D₇; raw source component models and labels remain reference fields; complete order-two character fixtures D₄–D₉ across isogenies and central tori, plus preserving half-spin D₄ controls; complete class metadata D₄–D₉ with primitive C₄ series at q=3 and exchanged characters at q=9                                                                                                                                            |
| Kernel-preserving D₄ half-spin involutions, odd characteristic      | Stable records, component centers, transported Springer series, closures and field-aware rational labels implemented                                           | Labels, exact symbol degrees, actual/almost series and Fourier families implemented | Principal and faithful-series transitions and pairings implemented               | ICC: 10 complete inputs/20 series, p=0,3,5 and q=3/9, paired-root and central-generator transport, preferred D₄/B₂ frames and original geometric indices; Both half-spin orientations, p=0,3,5; full value fixtures use exact root transport, independently tracked in the Green/value coverage; complete order-two character fixtures D₄–D₉ across isogenies and central tori, plus preserving half-spin D₄ controls; class metadata retains canonical D₄/B₂ relative axes, transported defect two and original geometric component indices                                                                                                                                                     |
| Order-two D, characteristic 2                                       | Stable records, Springer, closure and rational labels implemented                                                                                              | Generic character records implemented; even-field specialization unchecked          | Pending                                                                          | PSO/SO/Spin/gpin ranks 4,5,6,7,8 have complete Green fixtures in both column modes. Full unipotent values at ranks 4/5 use published formulas; ranks 6/7/8, including CSO, use independent affine Hecke/Bruhat certificates, with a compact twenty-sign chain at rank 8; the normalized D₄ source propagates through every relative B series, giving full tables through rank fifteen; the next cuspidal-source comparison, at rank sixteen, remains guarded.                                                                                                                                                                                                                                    |
| Other twisted classical groups                                      | Pending                                                                                                                                                        | Pending                                                                             | Pending                                                                          | Separate Frobenius and rational-label oracles required                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Split G₂                                                            | Geometric records implemented in all characteristics; public Springer and closure pending                                                                      | Pending                                                                             | Pending                                                                          | Existing value fixtures cover good characteristic and p=2,3, including exact Q(ζ₃) coefficients                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Split F₄, good characteristic                                       | Named records, component groups, Springer series, closure covers and field-aware rational labels implemented                                                   | Implemented: 37 exact records, actual/almost series and Fourier families            | Both Springer series implemented, with exact transition and pairing matrices     | Nine complete Green/ICC inputs in p=0,5,7,11, including paired frames, simply connected lattice, central torus and ambient shear; 25+1 blocks, full S₄ cycle-type expansion, q⁶ cuspidal sign and q¹² ICC pairing. Class metadata retains its complete prior exact and independent controls. Six standalone character inputs and nine full good-characteristic actual-value inputs preserve both column conventions; Geck independently fixes the S₄ sign and F₄[i] values.                                                                                                                                                                                                                      |
| Split F₄, p=2,3                                                     | Named records, cyclic/dihedral/symmetric components, full Springer series, closure covers and field-aware rational labels implemented                          | Implemented: the characteristic-independent 37-character catalog                    | Every characteristic-specific Springer series implemented, with exact P/L/omega  | Twelve full Green/ICC inputs, 66 series and47,580 polynomials/155,940 coefficients; 28/35 rational columns and blocks25+1+1+1 /25+1+5+1+1+1+1; primitive C₃/C₄ phases, S₃ sign, relative B₂, paired roots, central tori and ambient bases. Ordinary rows independently compared with Lübeck after component cycle alignment. Actual restrictions retain all 37 rows in both column conventions, with exact C₃/C₄ coefficients and complete Julia fixtures. An independent electronic Marcelo–Shinoda comparison covers p=2; exact regular-phase controls cover both characteristics. Table 6.B fixes all 111 regular values in p=3; Remark 4.5 checks the other 925 against good characteristic. |

Split and unitary type-A class metadata and value-table columns share cyclic
center, partition and relative-frame data. Class records retain the full geometric
components; finite-field methods select the Frobenius-effective quotients.
Standalone split A/B/C/D, unitary A, order-two D and triality character records are computed directly
from partitions or symbols and have their own actual/almost series. For even GSpin and
Spin × Gm, class metadata inherits the availability of the actual connected
central quotient: SO, PSO or Spin. The value-table API and the retained input
lattice/Frobenius have separate coverage. See the
[value guide](green-values.md#central-torus-extensions-of-type-d).

Near-term oracle entries remain separate for each nonsplit family and API:

| Family         | UnipotentClasses                                                                                                              | UnipotentCharacters                                                                    | ICCTable                                                                                     | Oracle status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ²G₂ (Ree)      | Pending                                                                                                                       | Pending                                                                                | Pending                                                                                      | Defining characteristic, smallest fields and Springer series need distinct fixtures                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ²B₂ (Suzuki)   | Pending                                                                                                                       | Pending                                                                                | Pending                                                                                      | Defining characteristic and small-field boundaries need distinct fixtures                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ²F₄ (Ree)      | Ten stable geometric records, induced closures, nineteen rational classes and seven stable Springer blocks; full geometric D₈ | All 21 exact cyclotomic records; actual 7+2+2+ten singleton and distinct almost series | All seven stable Springer-series transitions and pairings implemented with exact half-powers | Five paired frames and four Ree fields; integral bigint isogenies, full geometric D₈, parabolic fusion and the full Q=2 group. All nineteen generalized Green rows and 35 ICC blocks compare exact coefficients in both column conventions, with independent fake-degree Ω and PᵀLP=Ω. The eleven ordinary rows retain their prior determinant/flag and GAP parabolic controls. Standalone characters have five complete exact catalogs and GAP Q=2 degree multiplicities, including both linear characters. All 21 actual-value rows are verified symbolically in both column conventions, with Himstedt phase and full Q=2 GAP restriction controls. |
| ³D₄ (triality) | Stable records, Springer, closure, rational labels and counts; simply connected geometric components retained                 | Exact records, actual/almost series and Fourier families implemented                   | All Springer-series transitions and pairings implemented                                     | ICC: 24 complete inputs/30 series, all three forms, both graph orientations and p=0,2,3,5; geometric V₄ pullbacks, independent principal Ω and cuspidal q⁸ controls; 19 complete class/value records in p=0,2,3,5, both triality orientations and both column modes; full C₂×C₂ geometric groups and F-twisted descent checked separately; six standalone character fixtures cover all three forms and both graph orientations, with q=2,3,4,5,8,9 controls                                                                                                                                                                                            |

Each twisted family has its own oracle coverage. Completing the classical milestone
requires verification of every requested isogeny, disconnected form, characteristic
and Frobenius branch across all three APIs. Split F₄ metadata, Green and ICC
coverage is recorded separately above, together with its standalone character
records and actual values in all characteristics. Ree class, Springer, generalized Green, ICC, standalone character and
actual-value coverage have separate entries. E₆, E₇, E₈ and
their twists remain long-term backlog after the classical milestone.

The existing `gpin` constructor follows CHEVIE's paired matrices. In even
dimension it has two central directions (ambient rank 6 in dimension 8). The
fixtures preserve that rank and its class data. Standard even `gspin` has one
central direction and SO quotient. Spin × Gm retains the Spin quotient and
its component descent. Disconnected Pin remains a separate group-model entry.

Split type A character metadata has its own [API and algorithm guide](unipotent-characters.md).
The character providers cover the split and supported twisted forms listed in
the matrix. [Certified direct products](products.md) compose their factor
capabilities, including class, Springer and field-aware rational metadata.

Split characteristic-two Green and unipotent values are verified separately
across the named B/C/D isogenies; see the [value inventory](coverage.md#split-bcd-in-characteristic-two).
The `UnipotentCharacters` and `ICCTable` columns track their standalone APIs.

## Exact oracle coverage and next dependencies

Original comparisons remain pinned at
[00aacd4](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9).
Additional metadata use the public MIT
[fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
Committed fixtures distinguish complete class metadata, explicitly whitelisted
geometric fields and reference-only source output. Raw component models and
Springer series remain separate from independent mathematical expectations.
The [coverage inventory](coverage.md#geometric-class-records) records tested
cases and comparison counts; [oracle methodology](oracles.md) describes the
exact schemas and regeneration. Ordinary tests and CI read committed fixtures
without Julia.

### Ordinary classical field metadata

`springerSeriesAt(q)`, `rationalClassesAt(q)`, `rationalClassNamesAt(q)` and
`rationalClassCounts(q)` use the existing ordinary Sp/PSp/CSp and SO/PSO
correspondence at compatible prime-power fields. Split B/C/D supports both
characteristic branches; odd order-two D retains its preferred relative
Frobenius. Connected central-torus extensions inherit their actual quotient's
metadata. Geometric ordering and component indices remain fixed, and returned
labels and Springer arrays share the immutable formal record.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const G = rootdatum('sp', 6);
const odd = unipotentClasses(G);
console.log(odd.springerSeriesAt(3).length, odd.rationalClassNamesAt(3).length);
const even = unipotentClasses(G, 2);
console.log(even.springerSeriesAt(4).length, even.rationalClassNamesAt(4).length);
const so = unipotentClasses(rootdatum('so', 8), 3);
console.log(so.rationalClassCounts(9).reduce((sum, n) => sum + n, 0));
```

```text
3 16
2 12
18
```

Generic characteristic zero selects the odd branch. An explicit defining prime
also restricts fields to powers of that prime. Use a characteristic-two record
for even fields. The [finite-field oracle](oracles.md#ordinary-classical-field-metadata)
checks rational labels/counts, full Springer metadata and geometric ordering
independently of Weyl matrices and Green/ICC computation. Characteristic-two
order-two D field getters remain outside this verified scope; triality has its
own verified characteristic-two correspondence.

### B/C central extensions and root-fixed Frobenius

The B/C class provider also accepts connected central-torus extensions and
identity/root-fixed Frobenius cosets. It uses G/T integrally to select the
quotient's existing metadata and keeps the caller's full datum and ambient F.
Spin × Gm therefore inherits Spin's field-aware Springer and rational-class
getters. Ordinary Sp/PSp/CSp and SO/PSO records also supply finite-field getters within
their recorded characteristic branch.
The [complete extension fixtures](oracles.md#bc-central-extensions-and-identity-cosets)
check geometric labels, closure covers, Springer indices, and the matching
Green/value/ICC tables, including central inversion and a changed root frame.

### Spin B Springer and rational-class metadata

For odd-dimensional Spin, query the complete generalized Springer catalog and
rational labels directly from the class record:

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const spin = unipotentClasses(rootdatum('spin', 5), 3);
console.log(
  spin
    .springerSeriesAt(9)
    .map((s) => s.relativeRank)
    .join(', '),
);
console.log(spin.rationalClassNamesAt(3).slice(-2).join(', '));
console.log(spin.springerSeries[1].localSystems.map(([c, a]) => `${c}:${a}`).join(', '));
```

```text
2, 1
5(1), 5(z)
2:1, 3:1
```

Kernel-trivial series inflate the SO component characters. If all odd Jordan
parts are distinct, the covering involution survives: the normalized component
basis has central classes `1,z`, noncentral `lift(...)` classes, and one additional
faithful character `z=-1`. Its index is the SO component order. Local systems
index these full geometric character lists. They use the same preferred order
as ICC, including sign then trivial for a relative A₁. Relative Cartan matrices
retain C orientation on quotient series and B orientation on faithful series.
A faithful series has defect zero when its correspondence has no attached symbol
defect. Cuspidal Levi indices refer to the caller's root frame.

Frobenius fixes the central C₂ over every odd field and its determinant-sign
action on the Clifford component is inner. The ordinary component-class indices,
labels and Springer catalog are therefore the same at every odd q. The public
field methods validate the characteristic and prime-power size. Class metadata
is assembled from partitions and component characters independently of Weyl
character tables, Green factorization and ICC matrices. The
[Spin B metadata oracle](oracles.md#spin-b-class-metadata) records exact label
alignment and separates raw group diagnostics from the normalized character basis.

### Spin D and half-spin field descent

Read the field-stable Springer catalog and rational representatives directly
from the geometric record:

```js
import { rootdatum, unipotentClasses } from 'tschevie';

const spin = unipotentClasses(rootdatum('spin-', 10), 3);
const support = spin.classes.findIndex((c) => c.name === '73');
console.log(spin.springerSeriesAt(3).filter((s) => s.relativeRank === 0).length);
console.log(
  spin
    .rationalClassesAt(9)
    .filter(([c]) => c === support)
    .map(([, a]) => a)
    .join(', '),
);
console.log(spin.classes[support].componentCharacterNames?.slice(-2).join(', '));
```

```text
2
0, 2
omega=i, omega=-i
```

The component on (7,3) is geometric C₄. Its two primitive characters give
singleton faithful series with cuspidal Levi Spin₁₀. They are fixed at split
q≡1 mod 4 and nonsplit q≡3 mod 4. With the opposite action, the two rational
representatives are `1,omega`, full class indices 0,2 in the list
`1,z,omega,z*omega`. Stable character indices are separate coordinates.
Even-rank Spin has center C₂×C₂; the ordinary order-two graph action exchanges
the two faithful central characters. The formal catalog uses q=1.

Split half-spin retains the character selected by the actual integral lattice.
The kernel-preserving D₄ involutions retain that character and transport the
canonical order-two D₄ principal frame and relative B₂ faithful frame, including
symbol defect two. Triality's two order-three orientations expose their existing
stable catalog through the field methods as well: odd q fixes the component
2-groups, so the graph action determines the retained indices. The recorded
odd/characteristic-two branch is validated before returning metadata.
Levi indices stay in the caller's roots, and local systems
index full geometric components. The two geometric very-even orbits remain
distinct. The [metadata oracle](oracles.md#spin-d-and-half-spin-class-metadata)
records the exact relative frames and field branches independently of value tables.

The independent regressions use [Graham–Precup–Russell, Example 5.38 and Table 3](https://arxiv.org/html/2611.05629v2).
Fundamental-weight pairings give Bourbaki χ₃=(1,−1) and χ₄=(−1,−1) on
(omega,z) in the package's D₄ frame. This aligns the paper's very-even signs
with the weighted-Dynkin labels used here. Enumerating the eight half-spin
weights independently recovers the orthogonal Jordan partitions and component
orders for each quotient orientation.

### Independent Spin component check

The separate Spin⁻₁₀ fixture records 16 geometric supports at q=3 and q=9,
but six versus two Springer series and 34 versus 28 rational-class labels.
Fourth-root central characters survive at q=3 and disappear at q=9. These
outputs remain **reference-only**, with a known component-structure discrepancy.

For a regular unipotent element in good characteristic, the centralizer is
the center times a connected unipotent subgroup; hence its component group
is the center. See Springer, _Some arithmetical results on semi-simple Lie
algebras_, IHES 30 (1966), [Theorem 4.11](https://www.numdam.org/article/PMIHES_1966__30__115_0.pdf).

The independent tests compute the centers from X/Q and verify the Clifford
volume relation ω²=(−1)ⁿ in Spin₂ₙ. It gives C₄ for Spin₁₀ and Spin₁₄, and
C₂ × C₂ for Spin₁₂. These are geometric groups, independent of the finite field.
The full integral Frobenius determines the regular rational count as the order
of X/(Q+(qσ−1)X), equivalently H¹(F,Z(G)). For odd n, σ acts as −1 for the
graph twist; for even n it exchanges the two spin central characters.

The twelve field cases give the following exact comparison. Entries with
slashes are q=3 / q=9; **oracle groups** are the actual returned component models,
which can already be reduced by Frobenius filtering.

| Group                   | Geometric component | Oracle groups     | Expected regular rational counts | Oracle counts |
| ----------------------- | ------------------- | ----------------- | -------------------------------- | ------------- |
| Spin₁₀, split           | C₄                  | C₂ × C₂ / C₂ × C₂ | 2 / 4                            | 4 / 4         |
| Spin₁₀, order-two twist | C₄                  | C₂ × C₂ / C₂      | 4 / 2                            | 4 / 2         |
| Spin₁₂, split           | C₂ × C₂             | C₂ × C₂ / C₂ × C₂ | 4 / 4                            | 4 / 4         |
| Spin₁₂, order-two twist | C₂ × C₂             | C₂ / C₂           | 2 / 2                            | 2 / 2         |
| Spin₁₄, split           | C₄                  | C₂ × C₂ / C₂ × C₂ | 2 / 4                            | 4 / 4         |
| Spin₁₄, order-two twist | C₄                  | C₂ × C₂ / C₂      | 4 / 2                            | 4 / 2         |

The same cyclic distinction affects nonregular Spin classes with exactly two
distinct odd blocks and no repeated odd block. Their Clifford volume squares
also have sign (−1)ⁿ because paired even blocks contribute a multiple of four
to the natural dimension. Tests check literal Spin₁₀ and Spin₁₄ supports.

The provider reuses SO partitions and closure relations. Odd multiplicity spaces
give orthogonal factors in the reductive centralizer; their determinant signs
control the SO component group. The Spin covering kernel survives exactly when
no odd block is repeated. This is the support criterion in Lusztig,
[Character sheaves on disconnected groups, II, §14.1](https://arxiv.org/pdf/math/0307268).
Even Clifford products determine the surviving cover's order and whether it is
abelian. Half-spin then quotients by the appropriate volume lift of −I; its two
lattice orientations exchange the very-even classes with surviving order-two
components. The implementation selects these quotients from the full integral
weight-lattice image. Type-D central extensions first use their saturated
connected-central quotient, preserving the public full-lattice input.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

for (const n of [10, 12, 14]) {
  const uc = unipotentClasses(rootdatum('spin', n), 3);
  const regular = uc.classes.find((c) => c.dimBu === 0);
  console.log(n, regular?.componentGroupInvariantFactors?.join(' x '));
}
```

```text
10 4
12 2 x 2
14 4
```

### Component centers and rational descent

For the two nonabelian order-16 controls, comparing orders alone misses a
structural difference:

| Group and partition | Center from Clifford multiplication | Oracle geometric center | Split rational counts q=3 / q=9 | Oracle counts |
| ------------------- | ----------------------------------- | ----------------------- | ------------------------------- | ------------- |
| Spin₁₆, (7,5,3,1)   | C₂ × C₂                             | C₂ × C₂                 | 10 / 10                         | 10 / 10       |
| Spin₁₈, (9,5,3,1)   | C₄                                  | C₂ × C₂                 | 8 / 10                          | 10 / 10       |

The order-two twists have counts 8 / 8 and 10 / 8 respectively, agreeing with
the oracle. Its field-selected component model can be a quotient: for the
Spin₁₆ twist it returns C₂³ of order eight, while the geometric component still
has order sixteen. Counts, geometric centers and field-selected source groups
are therefore checked as separate fields.

Let k > 0 be the number of distinct odd Jordan blocks, with no repeated odd block.
The even subsets of these blocks form a vector space over F₂. Its Clifford
commutator pairing has zero radical for odd k, and the full-volume radical for
even k. The center of the Spin component is consequently C₂ for odd k; for even
k it is C₂ × C₂ or C₄ according to the square of the volume. In dimension 2n
that square is (−1)ⁿ. A half-spin quotient removes a volume lift and leaves
center C₂ on the nonabelian supports. Repeated odd blocks kill the covering
kernel and give the elementary abelian determinant-sign component instead.

Rational classes correspond to F-twisted conjugacy classes in A(u). Frobenius
fixes the determinant signs, so it acts on Clifford lifts by a sign character.
Inner sign characters give the ordinary class count: |A| for an abelian group,
and (|A|+|Z(A)|)/2 otherwise, since each noncentral class is {x,−x}. For even k,
the remaining outer sign character negates the full volume and gives |A|/2
classes. The q-power action on the center, composed with the graph twist,
determines which case occurs. The half-spin quotient has no remaining outer
sign character. These computations use exact integer and bigint arithmetic.

```js
import { rootdatum, unipotentClasses } from 'tschevie';

for (const { dimension, partition } of [
  { dimension: 16, partition: '7,5,3,1' },
  { dimension: 18, partition: '9,5,3,1' },
]) {
  const uc = unipotentClasses(rootdatum('spin', dimension), 3);
  const i = uc.classes.findIndex((c) => c.partition.join(',') === partition);
  console.log(
    dimension,
    uc.classes[i].componentGroupCenterInvariantFactors?.join(' x '),
    uc.rationalClassCounts(3)[i],
    uc.rationalClassCounts(9)[i],
  );
}
```

```text
16 2 x 2 10 10
18 4 8 10
```

`rationalClassCounts(q)` returns an immutable array parallel to `classes` for
odd-characteristic Spin and half-spin. The field is an odd prime power within
the safe integer range and must match the recorded characteristic; generic
records with characteristic zero accept every such odd field. The provider
selects the full isogeny and the graph action before counting. Triality also
provides this operation, retaining its chosen odd- or characteristic-two branch;
its simply connected geometric components and rational counts are checked by the
[triality fixtures](oracles.md#triality).

The 64-case descent fixture checks 2,680 class records at q=3,9,5,25. Tests
compare 2,480 reliable geometric-center histograms and 2,655 reliable rational
counts, and check the remaining 200 center and 25 count discrepancies against
independent expectations. Natural-representation Clifford enumeration verifies
every surviving cover in the fixture ranks. Regular counts are also checked
against X/(Q+(qσ−1)X), including held-out fields q=27,81,125,625.

The raw oracle’s rational labels and component models remain preserved in these
metadata fixtures. A separate [Spin value reconstruction](oracles.md#spin-value-reconstruction)
checks full component characters, faithful Springer series and labeled tables
for Spin B, split/order-two Spin D and [half-spin](oracles.md#half-spin-values).
These value providers expose their field-selected columns. Spin B class getters
use the independently checked normalized component bases described above.
The coverage matrix distinguishes complete native metadata from independent
component corrections and separately verified value tables.

SO is selected by the image of X in the simply connected weight lattice:
index two and containing the vector highest weight. This distinguishes it
from half-spin even when both root quotients have torsion C₂, and is invariant
under a paired unimodular change of ambient basis. Twists use the same provider
and symbol algorithm, remove very-even classes exchanged by Frobenius, and
order nondegenerate principal characters by the preferred extensions.

Remaining stages proceed in dependency order:

Class metadata, values, standalone character records and ICC data have distinct
coverage in the stages below.

1. Complete reductive centralizers, component-character actions and rational labels. The type-D
   connected-central quotient handles even GSpin extensions; disconnected Pin
   still needs its actual disconnected-group model.
2. Extend `UnipotentCharacters` to the remaining classical twists,
   with their actual/almost Harish–Chandra series, preferred Frobenius actions
   and Fourier families. Split A/B/C/D, unitary A, order-two D, triality and split F₄ records are implemented.
3. Extend `ICCTable` from split/unitary A, split B/C/D, odd-characteristic order-two D (including kernel-preserving D₄ half-spin) and triality to the remaining twists through
   the shared Green kernel, with exact transition and
   scalar-product matrices, local-system ordering and normalization fixtures.
4. Extend values after each form's rational-class and Frobenius data have full
   symbolic fixtures. Characteristic-two split B/C/D values are implemented;
   the next nonsplit D cuspidal-source comparison remains guarded from rank sixteen.

See [fixture regeneration](oracles.md) for the explicit Julia
jobs, canonical exact schemas, attribution and source pins.

## Field-aware even SO labels in characteristic two

The vector SO providers in both Witt forms retain connected rational labels
in `rationalClassNamesAt`, `rationalClassesAt` and `springerSeriesAt` at every
power of two. Their [Jordan catalog](orthogonal-character-values.md#even-so-in-characteristic-two)
reuses those labels, natural partitions and paired-block invariants on the
fixed eigenspace. It keeps separate SO orientations when a full-isometry
orbit splits. This metadata extension leaves the nonsplit characteristic-two
ICC guard unchanged. Mixed ordinary values use
[signed restriction](orthogonal-character-values.md#nonuniform-localization-at-every-even-q)
for the nonuniform part. The cuspidal-source guard applies to
a required nonsplit fixed-space table, currently enabling ranks through fifteen.
