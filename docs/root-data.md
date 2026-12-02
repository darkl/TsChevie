# Integral root data and Frobenius

A root datum remembers both lattices: characters X and cocharacters Y, in
chosen dual integral bases. A Cartan matrix describes the root-system type
but does not by itself determine an isogeny form or a central torus.
`RootDatum` retains this information in rectangular simple-root and
simple-coroot matrices.

## Row conventions and named forms

All indices are zero based. Simple roots are rows of R in X; simple coroots
are rows of R∨ in Y. With r the ambient rank and s the semisimple rank, both
matrices are s×r and

```text
C = R∨ * transpose(R)
reflection_i = I - transpose(coroot_i) * root_i
x acted on by w = x * matrix(w)
```

`RootDatum.rank` is r, including central directions. `semisimpleRank` is s.
For compatibility, `Coxeter.rank` is an array of generator indices, not a
number. Positive roots are ordered by height, then reverse lexicographic
simple-root coefficients; all negative roots follow in the same order.
`rootdec` gives these coefficients, while `roots` and `coroots` give the
actual ambient lattice vectors. A root and its paired coroot have the same index.

`coxgroup(type, rank)` constructs the adjoint datum `(R,R∨)=(I,C)`;
`{sc:true}` constructs the simply connected datum `(transpose(C),I)`.
`rootdatum` accepts named forms, a Cartan matrix (adjoint form), or the pair
`rootdatum(R,R∨)`. Classical name arguments are natural-module dimensions,
except `2A`, whose argument is the semisimple rank. `supportedRootData` lists
all names; [coverage.md](coverage.md#root-datum-conventions-and-names) gives
parameter domains and low-rank exceptions.

```js
import { rootdatum, derivedDatum, torus } from 'tschevie/rootdata';

const G = rootdatum('gl', 3);
console.log(G.rank, G.semisimpleRank);
console.log(G.centralCocharacters.basis[0].join(', '));
console.log(derivedDatum(G).rootLattice.quotient.torsion.map(String).join(', '));
console.log(torus(2).rank, torus(2).semisimpleRank);
```

```text
3 2
1, 1, 1
3
2 0
```

The derived datum is SL₃, so its character/root quotient has order three.
This construction saturates the coroot span inside Y and changes to the dual
character basis before removing central directions. Deleting columns from
GL₃'s matrices would lose the isogeny information.

## Lattices, weights and isogenies

`rootLattice` and `corootLattice` are integral sublattices of X and Y.
`IntegerLattice.basis` is a row Hermite basis; `quotient` gives the free rank
and nontrivial Smith torsion factors of the ambient quotient. `contains`
tests integral membership. `saturation()` instead returns the rational span
intersected with the ambient integer lattice.

`centralCharacters` is the saturated kernel of the coroot pairing, giving
characters of G/G_der. `centralCocharacters` is the saturated kernel of the
root pairing, giving cocharacters of the connected center. The torsion of
X/rootLattice detects a disconnected center under the current value API's
integral criterion. Split central tori can be coupled to the derived group;
they are not assumed to be a direct product in the chosen bases.

Fundamental `weights` and `coweights` are exact rational rows in the rational
root and coroot spans:

```text
weights   = inverse(transpose(C)) * R
coweights = inverse(C) * R∨
```

They pair as the identity with the simple coroots and roots respectively,
and need not belong to the integral ambient lattice of the chosen form.
`dual()` exchanges roots and coroots. `product(other)` takes block-diagonal
paired data, preserving central ranks. `intermediateGroup(G,...indices)`
uses the Cartan type of a semisimple G and adds selected fundamental
coweights to the coroot lattice; an index array adds their sum as one
generator. With no indices it returns the simply connected form.

## Frobenius conventions

`RootDatumCoset` stores a root datum W and the **unscaled finite-order part**
F of Frobenius. Do not multiply its matrix by q. `spets(W, action)` accepts
a full ambient character matrix or a permutation of the simple roots; the
latter extends by the identity on central directions. It normalizes the
result into the positive chamber by Weyl reflections and checks paired roots,
coroots, integrality and finite order.

For row vectors, `actCharacter(x,k)` is `x*F^k`, and
`actCocharacter(y,k)` is `y*(F^-k)^transpose`. The property `phi` is the
**forward** permutation of roots under F. CHEVIE's root-index operation
`Frobenius(WF)(i,k)` uses `phi^(-k)`. Triality makes the difference visible:

```js
import { rootdatum, Frobenius } from 'tschevie/rootdata';

const WF = rootdatum('3D4');
const index = 0;
const inverseImage = Frobenius(WF)(index);
console.log(WF.order);
console.log(inverseImage);
console.log(WF.phi[inverseImage] === index);
console.log(Frobenius(WF)(index, 3) === index);
```

```text
3
3
true
true
```

Named twisted constructors return `RootDatumCoset`; the documented low-rank
`2A(1)` and `psu(2)` cases return split `RootDatum`. The root-data API does
not yet extend Frobenius to characters or conjugacy classes, and the value
API currently accepts only split data.

## Exactness and resource bounds

Matrix inputs/outputs are safe integer numbers. Intermediate lattice
arithmetic, quotient torsion and `orderBigInt` use bigint; weights use reduced
`Rational` fractions. `.order` rejects a Weyl order outside safe-number range.
Finite root generation is limited to 100,000 positive roots; normalized ambient
actions must have order at most 1,024. Coxeter enumeration has a configurable
size guard, defaulting to 100,000 elements. These limits raise explicit errors.

The implementation and conventions follow the MIT
[Chevie.jl root-data source](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Rootdata.jl)
and [coset constructors](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Cosets.jl).
Full paired lattices and Frobenius actions have been checked in 173 live
reference cases; see [coverage.md](coverage.md) for evidence and gaps.
