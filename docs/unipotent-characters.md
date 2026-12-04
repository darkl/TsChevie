# Unipotent character metadata

`unipotentCharacters` returns exact character metadata for split and unitary
type A, across isogenies and central-torus extensions. Use `rootdatum('u', n)`,
`rootdatum('su', n)` or `rootdatum('psu', n)` for unitary forms; intermediate
quotients use the existing `slmod` datum with a unitary Frobenius coset.
Tori have the single character `Id` of degree one. A `Coxeter` input uses its
adjoint root datum. The result retains the full underlying datum as `group`
and a supplied Frobenius coset as `coset`. Records are cached by input identity,
so split and unitary actions on the same datum stay distinct.

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('sl', 3));
console.log(uc.characters.map((c) => c.name).join(', '));
console.log(uc.characters[1].degree.toString());
console.log(uc.characters.map((c) => c.degree.evaluate(2).toBigInt()).join(', '));
console.log(uc.harishChandraSeries[0].parameterExponents.join(', '));
```

```text
111, 21, 3
q^2 + q
8, 6, 1
1, 1
```

The first character is Steinberg, the middle one has degree q²+q, and the last
is trivial. These generic polynomials apply in every defining characteristic.
`degree.evaluate(q)` returns an exact `Rational`; use `toBigInt()` when an
integer value is required. Evaluation at q=1 gives the associated symmetric-group
character degree.

## Records and conventions

| Property                    | Data and convention                                                                                                        |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `characters`                | CHEVIE-ordered names, partition parameters, generic and fake degree polynomials, a/A-values and Frobenius eigenvalues      |
| `harishChandraSeries`       | Relative Cartan matrix and rank, cuspidal Levi/name/eigenvalue, Hecke parameter exponents and global character indices     |
| `almostHarishChandraSeries` | Almost-character series with their relative simple-root Frobenius; identity is implicit when `relativeFrobenius` is absent |
| `families`                  | Lusztig family names, local labels, exact rational Fourier blocks, global character indices and special/cospecial indices  |
| `coset`                     | Original supplied Frobenius coset, including its ambient central action                                                    |
| `group`                     | Full input root datum, including its integral lattices and central directions                                              |

All arrays and records are immutable. Indices are zero based. A family's
`specialCharacter` and `cospecialCharacter` address the global `characters`
array. Its `fourier` rows and columns follow `characterIndices`; entries are
`Rational` values. Relative Cartan matrices use the relative group's canonical
numbering, while `levi` refers to the input simple roots.

A type A character has `parameter: { kind: 'partition', parts: [...] }`, with
decreasing parts of a partition of n=semisimpleRank+1. Characters are ordered
lexicographically, starting with 1ⁿ and ending with n. Labels with a multidigit
part use CHEVIE parentheses, for example `(10,1)`. The torus boundary uses
parameter `[1]` and label `Id`. Unitary character names use their actual
Harish–Chandra labels; partition parameters continue to identify the global
character order.

For type A value tables, align characters with `rowPartitions`; the existing
value-table `rowNames` retain their compact concatenated labels. The character
API uses CHEVIE's parenthesized labels for multidigit parts.

`frobeniusEigenvalue` is the exact phase `exp(2*pi*i*exponent/order)`, in a
minimal-order representation. In split type A every eigenvalue is
`{ order: 1, exponent: 0 }`. There is one principal Harish–Chandra series with
cuspidal label `Id`, empty Levi and Hecke exponents all one. Every Lusztig
family is a singleton `C_1` with Fourier block `[1]`.

## Exact degree computation

For a partition λ of n, write n(λ)=Σ(i−1)λᵢ and let hᵢⱼ be the hook length of
its cell (i,j). The generic and fake degrees coincide in split type A:

```text
D_λ(q) = q^n(λ) × ∏_{i=1}^n (q^i − 1) / ∏_{(i,j) in λ} (q^hᵢⱼ − 1).
```

The implementation forms integer polynomials, divides exactly, and applies
the power of q. It computes a=n(λ) and A=n(n−1)/2−Σλᵢ(λᵢ−1)/2 separately.
This avoids numerical limits at q=1 and computes character metadata directly
from partitions. The algorithm has no fixed rank cap; the number of partitions
and polynomial sizes determine its cost.

A family provider supplies character records, actual and almost Harish–Chandra
series, and Fourier families. The public entry points select that provider once. Exact
rational polynomial and Fourier types, explicit family parameters and exact
root-of-unity phases provide the boundary for subsequent classical providers.

## Unitary characters and the two series structures

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('u', 10));
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.almostHarishChandraSeries[0].relativeRank);
console.log(uc.characters.find((c) => c.name === '^2A9')?.frobeniusEigenvalue.order);
```

```text
36, 5, 1
9
2
```

Unitary generic degrees use (−1)^A D*λ(−q), while fake degrees use
(−1)^a D*λ(−q), where D*λ is the split hook polynomial. The two signs
encode different normalizations. The U₁₀ cuspidal partition `(4,3,2,1)` has
a=10 and A=35: its generic degree is −D*λ(−q), its fake degree is D_λ(−q),
and its Frobenius eigenvalue and singleton Fourier entry are both −1.
A singleton family is `C_1` with Fourier entry 1 or `C'_1` with entry −1,
according to the parity of a+A.

The triangular 2-core `(d,d−1,…,1)` selects an actual Harish–Chandra series.
Its relative rank is r=(n−d(d+1)/2)/2, with Hecke exponents
`[2d+1,2,…,2]` before the canonical C₂-to-B₂ normalization. The 2-quotient
orders its characters by relative bipartitions. Relative B₁ uses A₁'s
sign-first order. The inducing eigenvalue is
(−1)^((d−1)d(d+1)(d+2)/8). Levi indices refer to the caller's simple roots.

The almost-character series for n≥3 instead has underlying relative A\_(n−1),
all characters, and reversed simple-root Frobenius. It retains its own
parameter data. At A₁ the diagram action is trivial, so the split character
metadata applies. The public fields expose both structures separately;
`parameterExponents` is empty when the oracle almost series has no Hecke
parameter data. Every series, Fourier block and relative Frobenius array is
immutable.

`UnitaryPartitions.ts` shares the 2-core/2-quotient label conventions with the
unitary value provider. `UnitaryCharacters.ts` uses the exact split hook
polynomials directly. `TypeADegrees.ts` supplies the common a/A statistics and
exact signed Ennola substitution for character and value computation. The standalone constructor performs no class, Weyl
character-table or Green-table computation; tests block those value dependencies
while computing U₁₆.

## Coverage and oracle checks

The [coverage inventory](coverage.md) records verified ranks and comparison
counts; the [API matrix](unipotent-data.md#coverage-matrix) tracks each family
and isogeny separately. Type A character metadata covers split GL/SL/PGL and
unitary U/SU/PSU, intermediate quotients and central extensions. Other classical
providers and multiple semisimple components have separate matrix entries.

The committed Julia fixtures compare both generic and fake polynomials in the
same canonical exact coefficient format as the value-table fixtures. Names,
parameters, a/A-values, eigenvalues, actual/almost series and Fourier blocks are
compared directly. Numeric evaluation at q=2 is supplemental. Independent tests
check agreement with existing value degrees, the q=1 symmetric-group degree
identity and a higher-rank computation with Green and Weyl-table calls blocked.
See [oracle methodology](oracles.md) for the pinned source and explicit fixture
regeneration. Routine tests and CI read the committed fixtures without Julia.
