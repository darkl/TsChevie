# Unipotent character metadata

`unipotentCharacters` returns exact generic character data for a split root datum
with one type A component, including every isogeny and central-torus extension.
Split tori have the single character `Id` of degree one. A `Coxeter` input uses
its adjoint root datum. The result retains that datum as `group` and is cached
by datum identity.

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

| Property              | Data and convention                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `characters`          | CHEVIE-ordered names, partition parameters, generic and fake degree polynomials, a/A-values and Frobenius eigenvalues     |
| `harishChandraSeries` | Relative Cartan matrix and rank, cuspidal Levi/name/eigenvalue, Hecke parameter exponents and global character indices    |
| `families`            | Lusztig family names, local labels, exact rational Fourier blocks, global character indices and special/cospecial indices |
| `group`               | Full input root datum, including its integral lattices and central directions                                             |

All arrays and records are immutable. Indices are zero based. A family's
`specialCharacter` and `cospecialCharacter` address the global `characters`
array. Its `fourier` rows and columns follow `characterIndices`; entries are
`Rational` values. Relative Cartan matrices use the relative group's canonical
numbering, while `levi` refers to the input simple roots.

A type A character has `parameter: { kind: 'partition', parts: [...] }`, with
decreasing parts of a partition of n=semisimpleRank+1. Characters are ordered
lexicographically, starting with 1ⁿ and ending with n. Labels with a multidigit
part use CHEVIE parentheses, for example `(10,1)`. The torus boundary uses
parameter `[1]` and label `Id`.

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

A family provider supplies the character records, Harish–Chandra series and
Fourier families. The public entry points select that provider once. Exact
rational polynomial and Fourier types, explicit family parameters and exact
root-of-unity phases provide the boundary for subsequent classical providers.

## Coverage and oracle checks

The [coverage inventory](coverage.md) records verified ranks and comparison
counts; the [API matrix](unipotent-data.md#coverage-matrix) tracks each family
and isogeny separately. Type A character metadata covers split GL, SL, PGL,
intermediate quotients and central extensions. Other classical providers,
Frobenius cosets and multiple semisimple components have separate matrix entries.

The committed Julia fixtures compare both generic and fake polynomials in the
same canonical exact coefficient format as the value-table fixtures. Names,
parameters, a/A-values, eigenvalues, principal series and Fourier blocks are
compared directly. Numeric evaluation at q=2 is supplemental. Independent tests
check agreement with existing value degrees, the q=1 symmetric-group degree
identity and a higher-rank computation with Green and Weyl-table calls blocked.
See [oracle methodology](oracles.md) for the pinned source and explicit fixture
regeneration. Routine tests and CI read the committed fixtures without Julia.
