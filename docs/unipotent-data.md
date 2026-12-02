# Unipotent data: API coverage and dependencies

`unipotentClasses` returns immutable geometric class records: a Jordan partition
or exceptional label, class dimension, Springer-fiber dimension `dimBu`, and the
order of the geometric centralizer component group. Supported B/C/D forms
also expose `springerSeries`, `closureCovers`, `rationalClasses` and
`rationalClassNames`; odd-characteristic Spin and half-spin currently expose
only geometric records and `closureCovers`. Order-two type D cosets retain
Frobenius-stable classes. These computations do not build
Weyl character matrices or Green tables; a form can have class metadata before
its value tables are available.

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
a prime or 0 for generic data. Value tables still require torsion-free X/Q.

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

- `springerSeries` follows CHEVIE order. Each series records its relative rank
  and Cartan matrix, symbol defect, cuspidal Levi, central character,
  `harishChandraSeries` index, and `localSystems`. Each local-system pair is
  `[geometricClassIndex, componentCharacterIndex]`, in relative Weyl-character
  order. The rank-one relative group uses CHEVIE's A₁ order. A null
  Harish-Chandra index means no unipotent correspondence; it is not index zero.
- For an order-two D coset, principal local systems use CHEVIE preferred-extension
  order, and `relativeFrobenius` gives the forward relative simple-root permutation.
  `coset` preserves the original full ambient Frobenius; `group` is its underlying datum.
- `rationalClasses` lists `[geometricClassIndex, componentClassIndex]` pairs.
  `rationalClassNames` appends the nontrivial component class in parentheses.
  The supported split and twisted forms have trivial action on their retained
  elementary abelian component groups. No q-dependent Spin descent is inferred.
- Levi indices refer to the input root datum, including its simple-root ordering.
  Central-character values are on CHEVIE's fixed simply-connected central
  generators, before isogeny descent. An exact `{order, exponent}` represents
  exp(2πi·exponent/order), with minimal order and a reduced nonnegative exponent.
- `closureCovers[i]` lists classes whose closures immediately contain class i,
  in increasing index order. The graph includes the distinct very-even D classes.
- B/C/D class records with verified Springer data contain `componentClassNames` and
  `componentCharacterNames`. The trivial group has class label `''` and character
  label `'Id'`. These labels index component data; they do not specify multiplication
  or a Frobenius action. `componentGroupInvariantFactors` supplies the cyclic
  factors of the supported abelian groups; an empty list denotes the trivial group.
  Odd-characteristic Spin and half-spin additionally report `componentGroupIsAbelian`.
  Nonabelian groups have no invariant-factor array; their order does not identify
  their isomorphism type. Component class and character labels remain absent for
  these forms until their character data and Frobenius conventions are verified.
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
in characteristic two. The shared Green solver is not involved in this step.

`springerSeries`, `closureCovers` and the rational-class getters currently throw
for A/G₂; their geometric records remain available. Reductive centralizers,
component-group actions and q-dependent central descent remain unimplemented.
`UnipotentCharacters` and `ICCTable` are not public APIs yet.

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

## Coverage matrix

Algorithms are rank-general; the tested ranks are validation ranges. Existing
value coverage is recorded separately in [coverage.md](coverage.md). Small
accidental types represented as A or products retain those families' metadata
limitations; B/C metadata starts at rank 2, and D metadata at rank 4.

| Family or form                                                      | UnipotentClasses                                                                          | UnipotentCharacters | ICCTable | Exact reference evidence and remaining dependency                                                                                       |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Split A: GL, PGL, SL and intermediate isogenies                     | Geometric records implemented in all characteristics; Springer and closure pending        | Pending             | Pending  | 102-case record fixture includes degrees 2,4,6,9,10 and intermediate forms in p=0,2,3; local-system and central-character metadata next |
| Split C: Sp, PSp, CSp, odd characteristic                           | Records, Springer and closure implemented separately by form                              | Pending             | Pending  | Record ranks 1–8 in p=0,3; full metadata and rational labels at ranks 2,3,6 in p=0,3, including Sp central characters                   |
| Split B with connected center, odd characteristic                   | Records, Springer and closure implemented                                                 | Pending             | Pending  | Full metadata B₂/B₃/B₄/B₆; SO₉ and the named gpin₉ datum retain their own ambient lattices                                              |
| Spin in type B, odd characteristic                                  | Geometric records and closures implemented; Springer and rational labels pending          | Pending             | Pending  | Semisimple forms; exact B₃/B₄/B₆/B₇ fields in p=0,3,5. Nonabelian orders known, character tables still required                         |
| Split D with connected center, odd characteristic                   | Records, Springer and closure implemented                                                 | Pending             | Pending  | Full metadata D₄/D₅/D₈, CSO₈ and the named gpin₈ datum; degenerate symbols and split classes retained                                   |
| SO in type D, odd characteristic                                    | Records, Springer, closure and rational labels implemented                                | Pending             | Pending  | Full exact data at ranks 4,5,6,8 in p=0,3,5; SO detected from its integral weight-lattice image                                         |
| Spin and half-spin in type D, odd characteristic                    | Geometric records and closures implemented; Springer and rational labels pending          | Pending             | Pending  | Semisimple Spin D₄–D₈ and half-spin D₄/D₆/D₈ in p=0,3,5; corrected cyclic components, both half-spin lattice orientations tested        |
| Split B/C, characteristic 2, all isogenies                          | Records, Springer and closure implemented                                                 | Pending             | Pending  | B₂/B₃/B₆ across PSO/SO/Spin/gpin; C₂/C₃/C₆ across Sp/PSp/CSp; all class and nonprincipal Springer metadata compared                     |
| Split D, characteristic 2, all isogenies                            | Records, Springer and closure implemented                                                 | Pending             | Pending  | D₄/D₅/D₈ across PSO/SO/Spin/CSO/gpin, half-spin D₄/D₈; epsilon markings, degenerate classes and nonprincipal series compared            |
| GSpin                                                               | No named constructor or class API                                                         | Pending             | Pending  | Pinned oracle has no `gspin` name; establish the paired lattice and central quotient before comparison                                  |
| Pin, as a disconnected group                                        | No disconnected-group model                                                               | Pending             | Pending  | Pinned oracle has no `pin` name; connected root data and Frobenius cosets do not specify this group                                     |
| Order-two D: SO, PSO and connected-center forms, odd characteristic | Stable classes, Springer, closure and rational labels implemented                         | Pending             | Pending  | SO/PSO ranks 4,5,6,8 in p=0,3,5; full gpin-minus lattices at ranks 4,5; SO-minus10 q=3/9 labels agree                                   |
| Order-two D: Spin, odd characteristic                               | Stable geometric records and closures implemented; Springer and rational labels pending   | Pending             | Pending  | D₄–D₈ in p=0,3,5. Spin₁₀/Spin₁₂/Spin₁₄ q=3/9 contrasts remain reference-only                                                            |
| Other twisted classical groups                                      | Pending                                                                                   | Pending             | Pending  | Separate Frobenius and rational-label oracles required                                                                                  |
| Split G₂                                                            | Geometric records implemented in all characteristics; public Springer and closure pending | Pending             | Pending  | Existing value fixtures cover good characteristic and p=2,3, including exact Q(ζ₃) coefficients                                         |

Near-term oracle entries remain separate for each nonsplit family and API:

| Family         | UnipotentClasses | UnipotentCharacters | ICCTable | Oracle status                                                                       |
| -------------- | ---------------- | ------------------- | -------- | ----------------------------------------------------------------------------------- |
| ²G₂ (Ree)      | Pending          | Pending             | Pending  | Defining characteristic, smallest fields and Springer series need distinct fixtures |
| ²B₂ (Suzuki)   | Pending          | Pending             | Pending  | Defining characteristic and small-field boundaries need distinct fixtures           |
| ³D₄ (triality) | Pending          | Pending             | Pending  | Root-datum coset exists; each API needs separate oracle checks                      |

Split comparisons do not count for twisted counterparts. The classical milestone
remains open while any requested isogeny, disconnected form, characteristic or
Frobenius branch is unresolved in any of the three APIs. F₄, E₆, E₇, E₈ and all
their twists, including ²F₄ and ²E₆, are long-term backlog after that milestone.

The existing `gpin` constructor follows CHEVIE's paired matrices. In even
dimension it has two central directions (ambient rank 6 in dimension 8). The
new fixtures preserve that rank and its class data; they do not identify it
with GSpin or disconnected Pin. Those require their own lattice and component action.

## Exact oracle coverage and next dependencies

Original comparisons remain pinned at
[00aacd4](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9).
Additional metadata use the public MIT
[fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The 102 geometric-record cases remain intact. The 58 additional metadata cases
compare 1,476 classes, 2,235 local systems and 2,358 closure covers through the
installed public API. Another 55 odd-characteristic cases compare 1,402 classes,
2,573 local systems, 2,050 closure covers and 2,573 rational-class labels, including
full integral simple roots, coroots and ambient Frobenius matrices. Ten separate
Spin/half-spin inventory cases remain reference-only. A further 51 cases compare
1,686 geometric records and 2,589 closure covers for semisimple Spin and half-spin.
These fixtures whitelist reliable fields; their raw component models and Springer
series are retained separately from mathematical expectations. Ordinary tests and
CI read committed fixtures without Julia.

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

The twelve new field cases give the following exact comparison. Entries with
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
weight-lattice image. Coupled central-torus extensions are still excluded.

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

No fixture is silently corrected. Component labels, extra Spin Springer series,
nonabelian character tables and field-dependent descent remain unverified and
are not public metadata for these forms. Agreement in class counts alone does
not establish any of them.

SO is selected by the image of X in the simply connected weight lattice:
index two and containing the vector highest weight. This distinguishes it
from half-spin even when both root quotients have torsion C₂, and is invariant
under a paired unimodular change of ambient basis. Twists use the same provider
and symbol algorithm, remove very-even classes exchanged by Frobenius, and
order nondegenerate principal characters by the preferred extensions. No new
Green solver or fixed-rank class table is used.

Remaining stages proceed in dependency order:

1. Finish A and odd-characteristic Spin/half-spin Springer metadata, reductive
   centralizers, component actions and twisted q-dependent descent. Resolve GSpin
   and disconnected Pin against their actual data.
2. Add `UnipotentCharacters` metadata and exact generic degrees, including
   Harish-Chandra series, Fourier families and degenerate symbol indices.
3. Expose `ICCTable` through the shared Green kernel, with exact transition and
   scalar-product matrices, local-system ordering and normalization fixtures.
4. Extend values after each form's rational-class and Frobenius data have full
   symbolic fixtures. Characteristic-two B/C/D value tables remain unsupported.

See [fixture regeneration](../test/fixtures/README.md) for the explicit Julia
jobs, canonical exact schemas, attribution and source pins.
