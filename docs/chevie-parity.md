# CHEVIE API coverage beyond ordinary evaluation

This inventory audits the public exports from `src/index.ts`,
`src/hecke/index.ts` and `src/coxeter/index.ts` against
[Chevie.jl at a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The reference implementations are in `HeckeAlgebras.jl`, `KL.jl`,
`Chars.jl` and `tbl/weyl*.jl`.

The coxeter-ts repository and revision have not been established for this
inventory, so no comparison with that project is certified.

## Three character calculations

| Calculation                                    | Public entry                                              | Scope                                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Ordinary characters of a Weyl group            | `heckeCharacterTable(new HeckeAlgebra(W, 1))`             | A, B/C, irreducible D, G₂, F₄, E₆ and the trivial group, in the same labels as the Hecke provider             |
| Generic Iwahori–Hecke traces                   | `HeckeCharacterTable`, `heckeCharacterTable`              | Those families on the supplied T-word lifts, with ordered roots and the stated splitting conditions           |
| Ordinary characters of finite reductive groups | [Symbolic selectors and evaluator](ordinary-selection.md) | The documented [intrinsic input domains](ordinary-coverage.md), retaining rational marks and field conditions |

Internal exceptional Weyl tables used by Green functions do not supply
generic Hecke traces at variable roots. A generic trace on a Weyl class
word also has a different argument from an ordinary value on a rational
Jordan class of a finite reductive group.

## Hecke algebra, bases and cells

| Chevie.jl operation                               | Existing TsChevie implementation                                                                         | Remaining public API                                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `hecke`, `Tbasis` and multiplication              | `HeckeAlgebra`, `HeckeElement`, `basis` and `T` for finite crystallographic inputs                       | General inversion and further bases                               |
| Bar and `Cpbasis`                                 | `HeckeBar`, `KazhdanLusztigBasis.bar` and `.basis` for compatible positive integral one-variable weights | Multivariate ordered weight groups                                |
| `KLPol`                                           | C′ coefficients are accessible with `basis(w).coefficient(y)`                                            | A direct classical P(y,w) facade with its variable normalization  |
| `Cbasis`, `Dpbasis`, `Dbasis`                     | C′ is implemented                                                                                        | C and dual-basis providers and conversions                        |
| `left_cells` and preorders                        | `KazhdanLusztigCells` gives simple actions, left/right/two-sided cells and element/cell preorders        | Existing enumeration budget applies                               |
| `character(LeftCell)` and representations         | Exact C′ generator action coefficients                                                                   | Packaged quotient representation matrices and character alignment |
| `Wgraph`, stored `WGraphs`, `HeckeRepresentation` | No public W-graph or representation provider                                                             | Vertices, descent labels, edges, matrices and provider metadata   |
| `Lusztigaw`, `LusztigAw`, `AsymptoticAlgebra`     | No corresponding public facade                                                                           | a/A functions and asymptotic multiplication                       |

These findings come from exported methods. The multiplication, bar, C′
and preorder algorithms already implement their stated operations.
Representation interfaces can reuse the existing cell actions.

## Character and Schur providers

| Family                                           | Generic traces                                           | Standard-trace Schur elements       | Provider status                                                                         |
| ------------------------------------------------ | -------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------- |
| A                                                | Arbitrary rank, including the trivial group              | Quantum hooks                       | Implemented                                                                             |
| B/C                                              | Arbitrary rank, independent special-node and chain pairs | Generalized hooks                   | Implemented                                                                             |
| D                                                | Irreducible Dₙ for n≥4; D₃ uses A₃                       | B restriction with split correction | Reducible D₂ needs a product provider                                                   |
| G₂                                               | Six rows in the specified splitting Laurent ring         | Same root-product convention        | Implemented                                                                             |
| F₄                                               | 25 rows in independent long/short pairs                  | Native cyclotomic models            | Implemented                                                                             |
| E₆                                               | 25 rows in a common ordered pair                         | 25 aligned cyclotomic products      | [Implemented in this slice](hecke-e6.md)                                                |
| E₇                                               | No provider                                              | No provider                         | Its native table uses a splitting root; the interface must retain the compatible choice |
| E₈                                               | No provider                                              | No provider                         | Trace and Schur data remain to be adapted                                               |
| Reducible products                               | Standard-basis algebra exists                            | No general table product            | Tensor labels, component words and product Schurs                                       |
| Noncrystallographic and complex reflection types | Outside current `Coxeter` inputs                         | No providers                        | Group and coefficient domains precede tables                                            |

The pinned `weyle7.jl` Hecke table forms v from a square root of −a/b
and retains its sign when evaluating the stored polynomials. This requirement
is separate from a W-graph API. E₆ needs no splitting root.

All implemented Schur providers retain the nonzero Laurent-monomial-root
contract. Trace polynomials support wider specializations. Neither operation
asserts generic-row irreducibility at every specialized parameter.

## General character-table operations

Chevie.jl's `CharTable` and class functions support further operations.
TsChevie exposes the Hecke trace matrices and the finite reductive ordinary
evaluator. There is no general public `CharTable(W)` object with independently
selectable power maps, tensor products and decomposition, arbitrary
restriction/induction matrices or table fusion searches. Internal Weyl and
family Fourier matrices serve their own algorithms. They do not establish
a general character-table API.

## Ordered remaining work

1. Resolve the coxeter-ts source pin and finish that comparison.
2. Add E₇ traces and Schurs with an explicit splitting-root convention,
   then E₈, each with separate source and specialization checks.
3. Add reducible table products, including D₂.
4. Expose cell quotient matrices and characters, then W-graphs and
   representations using the existing actions.
5. Add the KL polynomial facade, bases, conversions and general table
   operations as separate tested interfaces.
6. Assess a/A functions, asymptotic algebras and wider reflection-group
   domains with their dependencies.

The finite reductive ordinary milestone retains its
[coverage caveats](ordinary-coverage.md). These provider tasks do not
change its supported domains.
