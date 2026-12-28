# CHEVIE API coverage beyond ordinary evaluation

This inventory audits the public exports from `src/index.ts`,
`src/hecke/index.ts` and `src/coxeter/index.ts` against
[Chevie.jl at a0a6890387c924be4e12cf6857c9ede87456be10](https://github.com/darkl/Chevie.jl/tree/a0a6890387c924be4e12cf6857c9ede87456be10).
The reference implementations are in `HeckeAlgebras.jl`, `KL.jl`,
`Chars.jl` and `tbl/weyl*.jl`.

## Three character calculations

| Calculation                                    | Public entry                                              | Scope                                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Ordinary characters of a Weyl group            | `heckeCharacterTable(new HeckeAlgebra(W, 1))`             | A, B/C, D, G₂, F₄, E₆, E₇, E₈, their direct products and the trivial group                                    |
| Generic Iwahori–Hecke traces                   | `HeckeCharacterTable`, `heckeCharacterTable`              | Those families on the supplied T-word lifts, with ordered roots and the stated splitting conditions           |
| Ordinary characters of finite reductive groups | [Symbolic selectors and evaluator](ordinary-selection.md) | The documented [intrinsic input domains](ordinary-coverage.md), retaining rational marks and field conditions |

Internal exceptional Weyl tables used by Green functions do not supply
generic Hecke traces at variable roots. A generic trace on a Weyl class
word also has a different argument from an ordinary value on a rational
Jordan class of a finite reductive group.

## Hecke algebra, bases and cells

| Chevie.jl operation                               | Existing TsChevie implementation                                                                         | Remaining public API                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `hecke`, `Tbasis` and multiplication              | `HeckeAlgebra`, `HeckeElement`, `basis` and `T` for finite crystallographic inputs                       | General inversion and further bases                              |
| Bar and `Cpbasis`                                 | `HeckeBar`, `KazhdanLusztigBasis.bar` and `.basis` for compatible positive integral one-variable weights | Multivariate ordered weight groups                               |
| `KLPol`                                           | C′ coefficients are accessible with `basis(w).coefficient(y)`                                            | A direct classical P(y,w) facade with its variable normalization |
| `Cbasis`, `Dpbasis`, `Dbasis`                     | C′ is implemented                                                                                        | C and dual-basis providers and conversions                       |
| `left_cells` and preorders                        | `KazhdanLusztigCells` gives simple actions, left/right/two-sided cells and element/cell preorders        | Existing enumeration budget applies                              |
| `character(LeftCell)` and representations         | [Left-cell quotient matrices, traces and exact decompositions](hecke-cells.md)                           | Same finite enumeration and weight domain as the cells           |
| `Wgraph`, stored `WGraphs`, `HeckeRepresentation` | Left-cell modules are available from the quotient action                                                 | Vertices, descent labels, edges, matrices and provider metadata  |
| `Lusztigaw`, `LusztigAw`, `AsymptoticAlgebra`     | No corresponding public facade                                                                           | a/A functions and asymptotic multiplication                      |

These findings come from exported methods. The multiplication, bar, C′
and preorder algorithms already implement their stated operations.
The default left-cell module uses C′ coordinates. Its explicit
`'sign-dual'` twist matches the equal-weight descent matrix convention
after basis alignment. The [source notes](provenance.md#left-cell-matrices-and-characters)
distinguish those matrices from cached character lists.

## Character and Schur providers

| Family                                           | Generic traces                                                                   | Standard-trace Schur elements       | Provider status                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------- |
| A                                                | Arbitrary rank, including the trivial group                                      | Quantum hooks                       | Implemented                                               |
| B/C                                              | Arbitrary rank, independent special-node and chain pairs                         | Generalized hooks                   | Implemented                                               |
| D                                                | Irreducible Dₙ for n≥4; D₃ uses A₃                                               | B restriction with split correction | D₂ uses A₁ × A₁                                           |
| G₂                                               | Six rows over the splitting ring, 32 entries over the base ring                  | Same root-product convention        | Implemented                                               |
| F₄                                               | 25 rows in independent long/short pairs                                          | Native cyclotomic models            | Implemented                                               |
| E₆                                               | 25 rows in a common ordered pair                                                 | 25 aligned cyclotomic products      | [Implemented](hecke-e6.md)                                |
| E₇                                               | 60 rows in the specified splitting Laurent ring, with entrywise base-ring access | 60 aligned cyclotomic products      | [Implemented with explicit root choices](hecke-e7.md)     |
| E₈                                               | 112 rows in the splitting Laurent ring, with 12,448 base-ring entries            | 112 aligned cyclotomic products     | [Implemented with explicit root choices](hecke-e8.md)     |
| Reducible products                               | Tensor products with independent root choices and transported class words        | Products of factor elements         | [Implemented with single-entry access](hecke-products.md) |
| Noncrystallographic and complex reflection types | Outside current `Coxeter` inputs                                                 | No providers                        | Group and coefficient domains precede tables              |

The pinned E₇ and E₈ Hecke tables use v²=−a/b and retain its sign. The
explicit choice `rootParameter` supplies r=(−b)v. Changing the choice
exchanges the E₇ degree-512 pair or both E₈ degree-4096 pairs. E₆ needs
no splitting root. These trace algorithms are independent of W-graphs.

All implemented Schur providers retain the nonzero Laurent-monomial-root
contract. Trace polynomials support wider specializations. Neither operation
asserts generic-row irreducibility at every specialized parameter.

## General character-table operations

Chevie.jl's `CharTable` and class functions support further operations.
TsChevie supplies external tensor products of tables for direct products
of Weyl groups and their Hecke algebras. A general public `CharTable(W)`
interface for power maps, internal tensor product decompositions,
arbitrary restriction and induction matrices or table fusion searches
remains open. Internal Weyl and family Fourier matrices serve their own
algorithms.

## Ordered remaining work

1. Add W-graph catalogs and converters, then more general Hecke representations.
2. Add the KL polynomial facade, bases, conversions and general table
   operations as separate tested interfaces.
3. Assess a/A functions, asymptotic algebras and wider reflection-group
   domains with their dependencies.

The finite reductive ordinary milestone retains its
[coverage caveats](ordinary-coverage.md). These provider tasks do not
change its supported domains.
