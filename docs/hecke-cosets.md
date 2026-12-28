# Generic Hecke coset traces and intertwiners

`heckeCosetTable(H, F, options)` supplies generic traces on the native
ordinary coset word lifts and sparse representations with a finite diagram
intertwiner. Import it from `tschevie/hecke/cosets`, `tschevie/hecke` or
`tschevie`. The dedicated entry loads its providers on demand.

The supported return actions are split, ²A, ²D, ³D₄ and ²E₆, with arbitrary
component cycles and the trivial group. Split factors use the existing
crystallographic [trace](hecke.md) and [matrix](hecke-representations.md)
providers on their documented domains. Triality uses the seven actual
pinned models, separately from its [ordinary F₄ realization](weyl-cosets.md).
Noncrystallographic/Ree actions are outside these inputs.

## A preferred extension and its two roots

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { heckeCosetTable } from 'tschevie/hecke/cosets';

const v = P.variable('v');
const W = new Coxeter('A', 2);
const H = new HeckeAlgebra(W, v.pow(2));
const T = await heckeCosetTable(H, spets(W.datum, [1, 0]), { rootParameter: v });
const E = T.extension(1);
const M = await E.model();
console.log(T.value(1, 0).toString(), T.value(1, 2).toString());
console.log(E.normalizations[0].preferredSign, E.normalizations[0].normalizingScalar.toString());
console.log(M.dimension, M.traceCoset([1]).toString());
```

```text
-2*v^3 v
-1 v^3
2 v
```

Rows and columns use the [native ordinary coset axes](weyl-cosets.md#native-coset-tables).
`T.ordinary` is that ordinary table. A row's `ordinaryIndex` links it to
the underlying ordinary Weyl row; its native coset index need not be that
index. The two split D constituents exchanged by the diagram are absent
from the invariant-row axis. They are not assigned arbitrary extensions.

For the forward based diagram permutation σ, the convention is

`Phi⁻¹ rho(T_s) Phi = rho(T_σ(s))`.

The value at column w is `tr(rho(T_w) Phi)`. Every generator is zero
based and uses its original transported frame. Both ordered roots must
agree along σ; an invariant unordered set is insufficient.
The Hecke algebra and coset must have the same based Cartan matrix.

`value(i,j)` uses a native reduced word lift.
`trace(i,word)` evaluates the written T-product, including repeated
generators; `trace(i,element)` accepts a same-parent `HeckeElement`
and is linear. Generic traces are not ordinary group class functions:
conjugate group words can represent different Hecke elements. The
ordinary table's class sizes, orders and power maps retain ordinary
semantics; they are not power maps on generic T-elements.

## Opposition normalization

For a common ordered pair (a,b), put c = −b and Q = a/c. Work first
with normalized generators H_s = T_s/c and roots (Q,−1). The chosen
opposition basis requires Q to be a nonzero Laurent monomial.
A common nonmonomial factor c is allowed: constructing the normalized
basis first and multiplying its generator columns by c avoids inverting
that common factor in the returned matrices.

Let N be the number of positive roots, d the ordinary degree and t the
ordinary value at a reflection. There is one reflection class in A and
E₆. The multiplicity of the Q-eigenvalue is p = (d+t)/2. The full twist
H_w₀² is central and has scalar Q^κ, where

`κ = 2Np/d = N(d+t)/d`.

Indeed its determinant is Q^(2Np); the scalar branch specializing to
1 at Q=1 determines the displayed power. This is the Coxeter case of
CHEVIE's central-monomial formula, rather than a new normalization
theorem. The implementation checks the integrality of κ.

Choose η = Q^(κ/2) for even κ. For odd κ choose v²=Q and η=v^κ.
In particular η is not obtained by separately extracting a positive
square root of Q^κ at each specialization: that would lose signs such
as Q³ at Q=−1. An explicit `rootParameter` supplies the physical
root r with r²=−ab, so v=r/c. Otherwise the default recognizes the
positive-rational-coefficient monomial square root of Q.

With ε = (−1)^b(λ) for type A and ε = (−1)^a(χ) for E₆, the preferred
action is

`Phi = ε rho(H_w₀)/η`.

Here b(λ) = Σ(i−1)λ_i; E₆ uses the existing aligned Schur a-valuations.
The scalar is invertible in the stated Laurent domain, Phi²=1, and
conjugation by H_w₀ implements the opposition diagram. The preferred
sign ε is fixed independently of the root choice. Changing r can
change Phi when κ is odd; it does not relabel the underlying A/E₆ row.
At the canonical ordinary specialization use (a,b)=(1,−1) and v→+1.

The generic entry algorithm does not construct that matrix. Length
complementation and H_w₀²=Q^κ give

`tr(T_w Phi) = c^ℓ(w) ε η χ_(Q⁻¹)(H_(ww₀))`.

The product ww₀ here is the group product, converted to its reduced
standard-basis element. Inverse generators have roots (Q⁻¹,−1);
their character is the deformation with the same ordinary label.
Reversal/duality preserves that Weyl label, yielding the displayed trace.
This is the pinned ²A/²E₆ table construction. For an empty word the
trace of the finite-order Phi is its constant ordinary trace, avoiding
an unnecessary longest-element reduction.

An individual even-κ trace can exist without sqrt(Q). The E₆ sparse
model still uses an existing W-graph and can require its square root
even when a trace does not. Unsupported roots or unit domains raise
errors. The Q-unit restriction describes this chosen opposition
construction; it is not a claim that every excluded specialization
has no model.

## The fork involution

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { HeckeAlgebra } from 'tschevie/hecke/algebra';
import { heckeCosetTable } from 'tschevie/hecke/cosets';

const W = new Coxeter('D', 4);
const T = await heckeCosetTable(new HeckeAlgebra(W), spets(W.datum, [1, 0, 2, 3]));
const i = T.rowIndex({ family: '2D', bipartition: [[4], []] });
const j = T.classIndex({ family: '2D', bipartition: [[], [4]] });
const M = await T.extension(i).model();
console.log(T.row(i).degree.toString(), T.value(i, j).toString());
console.log(M.traceCoset(T.column(j).word).equals(T.value(i, j)));
```

```text
1 q^3
true
```

The preferred ordered B bipartition gives a polynomial B model whose
special generator U has roots (+1,−1). Restrict by
D₀ = U T₁ U, D₁ = T₁ and D_i = T_i for i≥2, and set Phi=U.
Thus Phi²=1 and conjugation exchanges the fork generators. Its
character on the odd B signed-cycle classes is the required coset
trace. The native preference fixes which B pair is used.
The existing signed-cycle evaluator supplies these minimal values;
the sparse bipartition model supplies actual matrix columns separately.

The same based fork transport is shared with the ordinary provider,
including nonstandard D₄ transpositions. The chain roots may be zero,
repeated or nonmonomial; the polynomial restriction introduces no
denominator condition. These specializations do not assert
irreducibility. D₂ and D₃ follow the identified Cartan presentations:
component cycles in A₁×A₁ and opposition in A₃.

## Triality

```ts
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { heckeCosetTable } from 'tschevie/hecke/cosets';

const W = new Coxeter('D', 4);
const v = P.variable('v');
const T = await heckeCosetTable(new HeckeAlgebra(W, v.pow(2)), spets(W.datum, [1, 3, 2, 0]), {
  rootParameter: v,
});
const E = T.extension(6);
const M = await E.model();
console.log(E.row.degree.toString(), T.value(6, 5).toString());
console.log(M.traceCoset(T.column(5).word).equals(T.value(6, 5)));
```

```text
8 2*v^8
true
```

All seven native preferred rows, of degrees 1, 1, 2, 6, 4, 4 and 8,
use the source's exact generator and Phi matrices. In the source frame
the forward arm cycle is (0,1,3), fixing node 2. The frame identification
transports that cycle, the class words, row labels and generator columns
together. It handles the opposite triality direction as well.

For normalized roots (Q,−1), the source entries are constants −1,
v, −v, 2v or v², with v²=Q. Homogenize by c=−b and r=cv:
a generator entry −1 becomes b, v² becomes a, and v becomes r.
The source Phi is a constant signed permutation and is retained exactly.
Thus the sparse model is polynomial in a,b,r subject to r²=−ab;
it does not divide by b or Q. Zero roots are allowed when the
required r exists. The two degree-one models need no r at all.

Minimal-lift traces use the source's 49 Q-polynomials, homogenized by
c^ℓ P(a/c). Their degrees do not exceed the native lift length, so this
is a polynomial in a,b even when b=0. Entrywise traces therefore need
no square root; `model()` asks for one only when a source generator
contains v. Explicit `rootParameter` choices must square to −ab.
Both root signs retain the same seven ordered trace rows and the
same preferred Phi; r is a model-root choice, not a choice of a
primitive cube-root scalar on the extension.

The constant Phi satisfies Phi³=1 and the diagram intertwining
relation. At (a,b,r)=(1,−1,1), the matrices give the documented preferred
rational ordinary extensions. The generic construction uses these actual
pinned matrices; it does not assume that the ordinary D₄→F₄ embedding
extends to a generic Hecke embedding.

## Component cycles and sparse actions

One local extension is chosen per component cycle, in first-component
order, with the last cycle varying fastest. Each component in a cycle
must have invariant ordered parameters. Pulling a word back along
the component identifications and concatenating its pieces gives the
return-action word. Its local trace is the trace of the global cyclic
tensor operator: contracting the cyclic tensor indices leaves exactly
that product. Independent cycles multiply. No Cartesian axis or
tensor matrix is constructed for entrywise traces.

`options.factors` has one record per component cycle, not per connected
component. Each record can choose its own `rootParameter`; defaults
come from the outer option record. Choices are copied before loading.
`normalizations` exposes component indices, the preferred sign,
normalizing scalar, full-twist exponent and opposition or triality-model root when available.
For a split E₇/E₈ return factor its existing splitting-root semantics
still apply; a splitting choice is not an additional preferred sign.

`extension.model()` is an explicit matrix request. It returns
`phiColumn(j)`, `cosetColumn(wordOrElement,j)` and
`traceCoset(wordOrElement)`, together with the existing indexed
ordinary representation operations. Columns remain sparse; dense
generators or matrices require explicit requests. `traceCoset` and
ordinary `trace` sum the actual sparse diagonal and never substitute
table entries. `character()` uses the existing ordinary Hecke
certificate. Matrix dimensions must fit a safe integer and matrix
traces visit the basis; entrywise traces can use much larger bigint
degrees and indices.

Additional central-lattice action inflates trivially from the
documented diagram quotient, as for the ordinary preferred extension.
Extra cyclic constituent choices are not inferred.

## Reduction, resources and validation

For a nonminimal twisted class word, cyclic shifts lead to a descent
with t=σ⁻¹(s). The quadratic relation gives the recurrence

`tr(T_v Phi) = −a_s b_s tr(T_(svt) Phi) + (a_s+b_s) tr(T_(sv) Phi)`.

Equal-length cyclic shifts preserve the trace. Finite Coxeter
Red-Min/strong-conjugacy results justify terminating at the native
minimal lifts. Class polynomials are cached independently of the row;
this is not recognition by character-value collisions.

`maxTraceStates` defaults to 100000. It bounds newly visited states
and intermediate standard-basis support per local reduction; cached
or known minimal values do not spend a new search state. Exceeding
the bound raises an error. It is a resource bound, not a rank bound.
Source words and row labels remain lazy.

The [source notes](provenance.md#generic-hecke-coset-traces) and
[validation inventory](oracles.md#generic-hecke-coset-checks) distinguish
literal table extraction, independent previously exported Julia
values and actual matrix checks. They include all 625 pinned ²E₆
entries, all 49 ordered triality entries, exact unequal-parameter ²D restrictions and independent
quadratic, braid, intertwining and finite-order checks. No generic
label is asserted to remain irreducible at a singular specialization.
