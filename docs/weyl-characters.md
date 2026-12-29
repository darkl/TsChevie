# Ordinary Weyl class functions

`weylCharacterTable(W)` loads an indexed ordinary character table for a
finite crystallographic Cartan diagram. It supports A, B/C, D, G₂, F₄,
E₆, E₇, E₈, direct products and rank zero. The small
`tschevie/weyl` entry loads the requested family providers on demand.
The same function is exported from `tschevie` and `tschevie/hecke`.

These are integer-valued group characters. The
[generic Hecke table](hecke.md) separately evaluates traces on standard
T-word lifts with arbitrary ordered quadratic roots. Scalar products in
this guide use ordinary conjugacy-class sizes and the group order.
They do not apply to generic Hecke traces.

For complex values on an explicitly supplied class axis, use
[ordinary character tables](character-tables.md). That entry also accepts
partial character rows and supplied subgroup class maps.

## Tensor products and exact coefficients

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable } from 'tschevie/weyl';

const T = await weylCharacterTable(new Coxeter('A', 3));
const chi = T.character(1);
const square = chi.tensor(chi);
console.log(square.degree.toString());
console.log([...square.decompose()].map((c) => c.label + ':' + c.multiplicity).join(','));
console.log(chi.scalarProduct(chi).toString());
```

```text
9
211:1,22:1,31:1,4:1
1
```

Indices are zero based. Type A uses partitions of rank plus one in
CHEVIE's increasing lexicographic order. B/C uses ordered bipartitions.
D uses the existing unordered character pairs and signed cycle classes,
with explicit `degeneracy: 0` (+) and `1` (−) where they split.
Exceptional rows retain their native degree and b-invariant labels,
including the ordinary native root choice in E₇ and E₈.
The API does not identify Galois-related generic rows.

| Operation                                          | Result                                                         |
| -------------------------------------------------- | -------------------------------------------------------------- |
| `T.row(i)`, `T.column(j)`                          | One native label, degree or class metadata                     |
| `T.rowIndex(parameter)`, `T.classIndex(parameter)` | Exact inverse native position                                  |
| `T.classOf(word)`                                  | Exact native class of a written reflection word                |
| `T.value(i,j)`                                     | Ordinary character value as a bigint                           |
| `T.character(i)`                                   | An irreducible class function                                  |
| `T.constant(c)`                                    | A constant rational class function                             |
| `T.classFunction(valuesOrCallback)`                | A rational-valued function in native class order               |
| `f.add(g)`, `f.sub(g)`, `f.scale(c)`               | Exact pointwise linear operations                              |
| `f.tensor(g)`                                      | Internal tensor product, with value f(x)g(x)                   |
| `f.scalarProduct(g)`                               | Exact Rational scalar product                                  |
| `f.multiplicity(i)`                                | One Rational Fourier coefficient                               |
| `f.coefficients()`                                 | Nonzero Rational coefficients in native row order              |
| `f.decompose()`                                    | Integral virtual-character multiplicities, rejecting fractions |

For rational functions the scalar product is
⟨f,g⟩ = Σ_C f(C)g(C)/|C_W(x_C)|.
Complex conjugation is trivial on this coefficient domain. Negative
integral multiplicities are allowed. Use `coefficients()` for general
rational class functions. A dense input vector is snapshotted; a callback
is evaluated and cached only at requested classes. Its values must remain
consistent with the chosen table.

Operations require the same table object. This makes native ordering and
generator-frame agreement explicit. Use `rowIndex` or `classIndex`
to resolve meaningful labels obtained from another compatible table.

## Power maps and split classes

```ts
import { Coxeter } from 'tschevie/coxeter';
import { weylCharacterTable } from 'tschevie/weyl';

const D = await weylCharacterTable(new Coxeter('D', 4));
const plus = D.classIndex({
  family: 'D',
  bipartition: [[4], []],
  degeneracy: 0,
});
const square = D.column(D.power(plus, 2));
console.log(square.label, square.order.toString(), square.classSize.toString());
console.log(D.power(plus, 0).toString());
```

```text
22+ 2 6
0
```

`power(j,k)` returns the class containing xⱼᵏ, for any safe integer or
bigint exponent, including zero and negative exponents. The identity
column is zero. `powerMap(k)` explicitly requests the dense vector.
A column records its representative's order, centralizer, size and
minimal word in the original ambient generator indices.

A signed cycle of length m breaks into g = gcd(m,k) cycles of length m/g.
For an initially negative cycle their sign is (−1)^(k/g).
This formula also covers k=0. Apply it separately to each cycle, then
sort the resulting positive and negative parts.

In D a class splits exactly when all cycles are positive and even.
A nonsplit type cannot power to such a type: an odd positive cycle
leaves an odd cycle, and a negative cycle whose sign disappears leaves
an odd cycle. If a split type powers to another split type, a
representative stays in its chosen fork-end A parabolic. Its native
constituent index is therefore retained, including for even exponents.
This agrees with the pinned source's D power-map construction.

Exceptional prime maps are stored in native column order. Compose them
after reducing the exponent modulo the element order. Any remaining
exponent coprime to that order fixes the class: its Galois action fixes
the rational-valued ordinary characters, which separate conjugacy classes.
The implementation checks that no required non-coprime prime remains.

## Indexed axes and products

A position can be a safe integer, a bigint, or one such index per connected
Cartan component. `size`, `order` and `factorSizes` are exact bigints.
The last factor varies fastest. Product labels include both the exact
factor indices and native parameters; inverse lookup rejects inconsistent
indices. Existing generic-table product labels are accepted too.

The classical facade un-ranks partitions and bipartitions by dynamic
counts. It reuses the existing Murnaghan–Nakayama algorithms for character
values and hook products for dimensions. It enumerates neither the Weyl
elements nor all labels to answer a single entry. In D the count of even
negative-cycle types is (p₂(n)+p(n/2))/2, where p₂ is the two-colour
partition count and p(n/2)=0 for odd n. The difference of the even and odd
counts has generating series ∏ₘ(1−x²ᵐ)⁻¹. All-positive even partitions
supply the extra p(n/2) split labels. The indexed class algorithm uses
these counts for consecutive native blocks.

Product entries, centralizers and degrees multiply. Orders take the
least common multiple; words concatenate in the identified factor order.
The original generator embeddings are preserved. D₂ is recognized as
A₁×A₁ and D₃ as A₃, consistently with the existing Coxeter facade.
Rank zero has one row and column, order one and the type-A unit label [1].

Pure tensors and their sums retain factorization. Their scalar products
and coefficients use connected sums rather than traversing the full
Cartesian class axis. Known irreducible pairings use orthogonality.
For example, one coefficient in a 40-factor product of A₂ tables does not
require constructing its 3⁴⁰ classes. A decomposition with exponentially
many constituents still costs at least its output size.

`rows()`, `columns()`, `coefficients()` and `decompose()` are iterators.
`f.values` and `powerMap(k)` are explicit dense requests, subject to the
JavaScript array-length limit. Unstructured scalar products and connected
Fourier expansions sum conjugacy classes and can be expensive at high
rank. Their default `maxClasses` is 1,000,000; the decomposition support
limit `maxConstituents` is 100,000, including intermediate nonzero terms. Pass explicit nonnegative integer
overrides to these methods when a larger calculation is intended.
The limits apply to enumeration, not known pairings or indexed access.

## Provenance and scope

The [source attribution](provenance.md#ordinary-weyl-class-functions) pins
Chevie.jl at `a0a6890387c924be4e12cf6857c9ede87456be10`.
`npm run data:weyl-powers -- --source <checkout> --check` verifies the
revision, five source hashes and exact generated maps without Julia.

Tests compare every small-group power entry with independently computed
root-permutation conjugacy orbits, including F₄ and D split labels.
All exceptional rows have exact degree, norm and Frobenius–Schur checks.
The ordered S₄ tensor square matches Chevie.jl's published `decompose`
example; higher-rank classical tests use independent hook/content
identities. Extracting maps from the same source as the trace tables is
a source comparison, not an independent table oracle.

This interface covers rational class functions on the supported finite
crystallographic Weyl groups. It does not assert irreducibility at
singular generic Hecke parameters or provide noncrystallographic and
complex reflection-group tables. [Embedded reflection-subgroup fusion, restriction and induction](weyl-fusion.md)
use actual root images. [Preferred coset extensions](weyl-cosets.md) select
invariant ordinary rows for normalized based diagram actions. Arbitrary
table-fusion searches remain separate [parity work](chevie-parity.md#ordered-remaining-work).
