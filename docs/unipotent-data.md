# Unipotent data: API coverage and dependencies

`unipotentClasses` currently returns immutable **geometric class records**:
Jordan partition or exceptional label, class dimension, Springer-fiber dimension
`dimBu`, and the order of the geometric centralizer component group. This is a
partial port of CHEVIE's `UnipotentClasses` record. Rational classes, local systems,
closure order, reductive centralizers and component-group actions are not yet
public fields. `UnipotentCharacters` and `ICCTable` are not public APIs yet.

Classical class queries do not compute Green or unipotent value matrices. In particular,
a form can have supported geometric records before its value tables are available.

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

The first three lines compare the same four symplectic Jordan partitions in
CHEVIE order. Sp retains local systems with nontrivial central character;
PSp and CSp quotient the corresponding component groups. In type A, the
component order is the prime-to-characteristic part of
`gcd(gcd(partition), |torsion(X/Q)|)`, where Q is the root lattice. Thus regular
SL₆ has component order 6
in generic characteristic, 3 in characteristic 2, and 2 in characteristic 3.
The characteristic argument is a prime or 0 for generic data. Value tables
still require torsion-free X/Q, even when the characteristic removes the
entire type A component group.

## Coverage matrix

“Records” below means exactly the geometric fields listed above. All algorithms
are rank-general; the tested ranks are validation ranges, not implementation caps.
The existing value coverage is detailed in [coverage.md](coverage.md).

| Family or form                                       | Geometric records                                         | Unipotent-character record | ICC table | Reference evidence and next dependency                                                                                             |
| ---------------------------------------------------- | --------------------------------------------------------- | -------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Split A: GL, PGL, SL and intermediate isogenies      | Implemented, including characteristic dividing the center | Pending                    | Pending   | Committed GL/SL/PGL degrees 2, 4, 6, 9, 10 and SL₄/μ₂, SL₆/μ₂, SL₆/μ₃ in p=0,2,3; local-system and central-character metadata next |
| Split C: Sp, PSp, CSp, odd characteristic            | Implemented separately for each form                      | Pending                    | Pending   | Committed ranks 1–8, p=0,3; full simply connected Springer symbols are retained for Sp                                             |
| Split C, characteristic 2, rank > 1                  | Pending                                                   | Pending                    | Pending   | Fork oracle exists; distinct symbols, class parameters and component conventions needed                                            |
| Split B with connected center, odd characteristic    | Implemented                                               | Pending                    | Pending   | Existing B₂–B₆ exact value fixtures; shared solver and Springer data available                                                     |
| Spin in type B, odd characteristic                   | Pending                                                   | Pending                    | Pending   | Live Spin₉ probe has an order-8 component group where SO₉ has order 4; binary connected-center quotient is insufficient            |
| Split D with connected center, odd characteristic    | Implemented                                               | Pending                    | Pending   | Existing D₄–D₈ fixtures retain degenerate symbols and very-even labels                                                             |
| SO, Spin and half-spin in type D, odd characteristic | Pending                                                   | Pending                    | Pending   | Live dimension-8 probes give different component orders and Springer series; central-character descent must be implemented         |
| Split B/D, characteristic 2                          | Pending                                                   | Pending                    | Pending   | Fork reference computes B₃/D₅ unipotent values; characteristic-specific Springer/component data needed                             |
| GSpin                                                | No named constructor or class API                         | Pending                    | Pending   | Pinned oracle has no `gspin` name; establish the intended paired lattice and central quotient before comparison                    |
| Pin, as a disconnected group                         | No disconnected-group model                               | Pending                    | Pending   | Pinned oracle has no `pin` name; connected root data and Frobenius cosets do not specify this disconnected group                   |
| Twisted classical groups                             | Pending                                                   | Pending                    | Pending   | Root-datum cosets exist; class Frobenius actions, q-dependent central characters and rational labels need separate tests           |
| Split G₂                                             | Implemented in all supported characteristics              | Pending                    | Pending   | Existing exact fixtures cover good characteristic and characteristics 2 and 3, including Q(ζ₃) coefficients                        |

Near-term oracle entries remain separate for each nonsplit family and API:

| Family         | Geometric records | Unipotent-character record | ICC table | Oracle status                                                                                                        |
| -------------- | ----------------- | -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------- |
| ²G₂ (Ree)      | Pending           | Pending                    | Pending   | Not probed in this increment; defining characteristic, smallest fields and Springer series require distinct fixtures |
| ²B₂ (Suzuki)   | Pending           | Pending                    | Pending   | Not probed in this increment; defining characteristic and small-field boundaries require distinct fixtures           |
| ³D₄ (triality) | Pending           | Pending                    | Pending   | Root-datum coset exists; class, character and ICC conventions require separate oracle checks                         |

Split G₂ or D₄ comparisons do not count for their twisted counterparts. The
classical milestone remains open while any requested isogeny, disconnected form,
characteristic or Frobenius branch is unresolved in any of the three APIs.
F₄, E₆, E₇, E₈ and their twists, including ²F₄ and ²E₆, are long-term backlog:
they follow implementation and thorough verification of all classical variants.

The existing constructor named `gpin` follows CHEVIE's paired matrices. In even
dimension it has two central directions (for example, ambient rank 6 in dimension
8); it must not silently stand for either a requested GSpin form or disconnected
Pin. The names alone do not establish the required isogeny or component action.

## Oracle and implementation sequence

The original Chevie.jl comparisons remain pinned at
[00aacd4](https://github.com/jmichel7/Chevie.jl/tree/00aacd4d90da277a3ea1567802c254d94c052cc9).
Additional records use the public MIT
[fork at a0a6890](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The fork fixes the prime-to-characteristic type A center and nonprincipal
characteristic-2 classical Harish-Chandra indices. Original and fork fixtures
retain separate provenance; ordinary tests never start Julia.

The first increment compares all fields of 102 committed geometric-class cases
through both source and installed entry points. It adds A/C isogeny distinctions
and defers Weyl-character and Green computation until tables are requested.
The remaining stages are:

1. Expose class closure, local systems and generalized Springer series, with
   central-character descent and form-specific component groups. Add the separate
   characteristic-2 and twisted class conventions before accepting those inputs.
2. Add `UnipotentCharacters` metadata and exact generic degrees, including
   Harish-Chandra series, Fourier families and degenerate symbol indices.
3. Expose `ICCTable` through the shared Green kernel. Compare the complete
   transition matrix and scalar-product matrix in relative Weyl-character order,
   with explicit zero-based local-system labels, Springer-series index and
   normalization. Do not substitute the displayed/transposed Julia table.
4. Extend value tables only when each form's rational-class and Frobenius data
   have matching exact fixtures. GSpin and disconnected Pin remain explicit
   oracle/model gaps until their data are identified.

The live form probes establish reference availability; they are not committed
parity claims for pending APIs. Each next stage needs failing tests from exact
committed fixtures before implementation. Symbolic polynomials must use the
existing canonical Laurent coefficient schema, including Q(ζ₃) where needed.
See [fixture regeneration](../test/fixtures/README.md).
