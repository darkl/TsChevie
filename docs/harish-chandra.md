# Harish–Chandra induction and restriction

`harishChandraInduction` computes exact unipotent-character multiplicities for
standard Levis of a split type-A group. `harishChandraRestriction` gives the
adjoint map. GL, SL, PGL, intermediate central quotients and central-torus
extensions use the same partition rule while retaining their actual root data.

```js
import { rootdatum, harishChandraInduction, harishChandraRestriction } from 'tschevie';

const G = rootdatum('gl', 3);
const induction = harishChandraInduction(G, [0]);
console.log(induction.rowNames.join(', '));
console.log(induction.columnNames.join(', '));
console.log(induction.apply([0, 1]).join(', '));
console.log(induction.apply([1, 0]).join(', '));
console.log(harishChandraRestriction(G, [0]).apply([0, 1, 0]).join(', '));
console.log(induction.parabolicIndex.toString());
```

```text
11\otimes Id, 2\otimes Id
111, 21, 3
0, 1, 1
1, 1, 0
1, 1
q^2 + q + 1
```

The selected simple root 0 gives GL₂×GL₁ inside GL₃. Ambient partitions start
with Steinberg `111` and end with the trivial character `3`. Thus the trivial
GL₂ character induces to χ₍₃₎+χ₍₂,₁₎, and Steinberg induces to
χ₍₂,₁₎+χ₍₁,₁,₁₎. Restricting χ₍₂,₁₎ gives one copy of each Levi character.

## Inputs and matrix orientation

The Levi argument is a set of zero-based simple-root indices in the input
paired-root frame. Omission selects the maximal torus. Selecting all simple
roots gives the identity map. Duplicate, fractional and out-of-range indices
raise `RangeError`. The type-A chain starts at the lower-numbered endpoint;
`chain`, `blockRoots` and `blockSizes` record the resulting ordered blocks.
Reordering simple roots transports these indices without changing the caller's
character or cocharacter lattice.

Both directions use `scalar[source][target]`. Induction rows are Levi
irreducibles in Cartesian block order, with the last factor varying fastest;
columns are ambient irreducibles. Restriction reverses those axes and transposes
the induction matrix. `sourceCharacters`, `targetCharacters`, `rowNames` and
`columnNames` describe the corresponding bases. Narrow `parameter.kind` before
reading a partition or a Levi product tuple.

Multiplicities are immutable `bigint` matrices. `apply` accepts a source vector
of safe integer numbers or `bigint` values and returns target coefficients.
Negative entries represent virtual characters. An incompatible vector length
or a nonintegral/unsafe number raises `RangeError`. Both the family data and
the direction-specific table are cached by the original input and Levi set.

`group` retains the ambient datum and `levi` retains the actual selected root
and coroot rows in the full ambient lattices. `sourceGroup` and `targetGroup`
follow the map direction. Root-trivial ordinary Frobenius cosets are supported;
`coset` and `leviCoset` retain their complete central actions.

A central quotient can couple the Levi's semisimple components. Its unipotent
partition basis still follows the ordered GL-block character catalogs. The
implementation reuses the [product character API](products.md) for these labels
and exact generic degrees, independently of structural product decomposition.
The table's actual Levi lattice remains unchanged. This preserves the product
API's guards against misidentifying coupled quotients.

## Rank-general algorithm

For a Levi partition tuple (λ₁,…,λᵣ), induction expands the Schur product
s₍λ₁₎⋯s₍λᵣ₎. The coefficient of s₍ν₎ is the unipotent-character multiplicity.
Each pair product uses Littlewood–Richardson tableaux of ν/λ with the other
partition as content. Rows increase weakly, columns strictly, and the
right-to-left, top-to-bottom reading word satisfies the lattice-prefix
inequalities. Counts and subsequent sums use arbitrary-precision integers.
Symmetry lets the smaller factor supply the content; exact coefficients are
memoized. Iterated products support any number and size of blocks.

`parabolicIndex` is the exact q-multinomial
prod₍ᵢ₌₁…ₙ₎(qⁱ−1) / prod₍ᵦ₎ prod₍ᵢ₌₁…ᵦ₎(qⁱ−1).
`inducedDegrees`, in Levi order in both directions, multiply the corresponding
generic degrees by this polynomial. The fixtures independently recompose them
from ambient degrees and the induction matrix. Construction uses standalone
character data and needs no Green, ICC or actual-value tables.

## Coverage and oracle evidence

| Case                             | Verified scope                                                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Split A standard Levis           | Rank-general tableau algorithm; 16 complete exact coefficient fixtures through GL₁₀                                              |
| Isogenies and central directions | GL, SL, PGL, SL₆/μ₂ and a nontrivial central extension; actual paired Levi lattices retained                                     |
| Degenerate Levi boundaries       | Maximal torus, full-group identity, singleton blocks and the rank-zero torus                                                     |
| Root frames and Frobenius        | Reordered paired roots with reversed native Levi factor order; root-trivial ambient central Frobenius                            |
| Independent controls             | GL₃ decompositions, GL₃×GL₃ multiplicity two, symmetric-character inner products, induction transitivity and held-out GL₁₂ Pieri |
| Other targets                    | Other families, nontrivial root twists and multi-component ambient groups have separate future providers                         |

The committed fixture records pin the public MIT Chevie.jl source revision and
file hashes. Native `hc_induction_table` has ambient rows and Levi columns; the
exporter records both orientations and the explicit partition transport. Each
coefficient is compared in the canonical exact polynomial schema, and every
generic degree is compared coefficientwise. Ordinary tests and CI read the
committed fixtures without starting Julia.

In the pinned reference, `hc_restrict` has a vector/matrix dimension error on
nontrivial inputs. The oracle therefore records the adjoint of the verified
induction matrix and retains the wrapper error separately. Levi degree parity
uses the canonical GL-block catalogs and the flag-index identity; native
subgroup degree output is retained as informational metadata.

Explicit fixture generation:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-a.jl > hc-a.txt
npm run fixtures:harish-chandra-a -- --from hc-a.txt
```

See the [oracle methodology](oracles.md) and the
[pinned implementation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Lusztig.jl)
for source conventions and provenance.
