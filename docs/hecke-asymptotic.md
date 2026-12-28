# Asymptotic Hecke algebra and leading characters

Import from `tschevie/hecke/asymptotic`, `tschevie/hecke` or `tschevie`.
The narrow entry also exports the existing `KazhdanLusztigBasis` constructor.
Its character factory loads providers on demand.

Three different quantities use similar names:

| Operation                                | Meaning                                                                         | Current domain                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `J.a(word)`                              | Maximum degree of a C′ structure coefficient ending at that element             | Finite crystallographic groups, equal positive weights within each connected component |
| `X.row(i).a`, `X.row(i).A`               | Generic-degree endpoints of a native character, obtained from its Schur element | The existing positive integral weighted KL domain and supported Schur providers        |
| `X.lusztigaw(word)`, `X.lusztigAw(word)` | The virtual-character vectors ca_w and A_w of pinned CHEVIE                     | Equal positive weights within each connected component                                 |

The vectors are not scalar functions on group elements. Generic Hecke traces,
ordinary Weyl character values and finite reductive ordinary values retain
their separate [semantics](chevie-parity.md#three-character-calculations).

## A finite based ring

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import { KazhdanLusztigBasis, AsymptoticHeckeAlgebra } from 'tschevie/hecke/asymptotic';

const W = new Coxeter('A', 2);
const B = new KazhdanLusztigBasis(new HeckeAlgebra(W, P.variable('v').pow(2)), [1, 1]);
const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(B));
const x = J.basis([0]);
console.log(J.a([0, 1]), J.cell([0]).words.length);
console.log(x.mul(J.basis([0, 1])).toString());
console.log(J.one.terms.length, J.one.mul(x).equals(x));
```

```text
1 4
t[0,1]
4 true
```

`J.words` is exactly `cells.words`, in its complete breadth-first
enumeration order and original generator frame. Words label group elements:
`J.basis([s,s])` reduces to `J.basis([])`. A two-sided block is selected
by a representative, not by an external family number. Its `words`, scalar
`a` and central unit `one` reuse the full algebra.

Elements have immutable integral `terms`, `coefficient(word)`,
`add`, `sub`, `neg`, `scale`, `mul`, `equals` and `isZero`.
`J.element(terms)` combines duplicate group labels and removes zeros.
Integers use bigint internally; numeric inputs must be safe integers.
Arithmetic requires the same parent object. Scalars multiply the full unit.

## Normalization and leading constants

Use the existing weighted KL basis with roots (v^(2L(s)),−1) in standard
normalization or (v^L(s),−v^(−L(s))) in normalized mode.
Its normalized generators are t_s=v^(−L(s))T_s in standard mode.
Write

`C′_x C′_y = sum_z h_(x,y,z) C′_z`.

The facade computes the exact maximum

`a(z) = max_(x,y) degree_v h_(x,y,z)`

over all ordered pairs in the finite group. Then

`t_x t_y = sum_z [v^a(z)] h_(x,y,z) t_z`

defines its product. Here the symbols t*x in J are new based-ring
elements, not the normalized Hecke generators. The conventional constant
gamma*(x,y,z) is the coefficient of t\_(z⁻¹); `structureConstants(x,y)`
returns coefficients of the displayed output word itself.
The a-values are not inferred from a degree or an assumed cell label.

The positive C′ convention matters. For the native C convention,

`h^C_(x,y,z) = (−1)^(length(x)+length(y)−length(z)) h^C′_(x,y,z)`.

To see this, use C_w=(−1)^length(w) j(C′\_w), where j inverts v and
negates normalized generators. All h^C′ are bar invariant, so their
coefficient reversal has no further effect. In rank one C_s² has
coefficient −(v+v⁻¹), while C′\_s² has coefficient v+v⁻¹.
This facade's t_s²=t_s agrees with the pinned Alvis multiplication
algorithm.

For the unit, let Delta(w) be the negative of the highest v-exponent
in the coefficient of the identity normalized Hecke basis element in
C′\_w. The distinguished elements satisfy a(w)=Delta(w).
In the finite equal-parameter domain they are involutions, their
distinguished coefficient is +1, and

`1_J = sum_(d distinguished) t_d`.

Both the involution and coefficient conditions are checked. In particular,
the identity-word basis element t_identity is generally not 1_J.

These ring, unit and cell-block statements use the established finite
equal-parameter theory: Lusztig, [Hecke algebras with unequal parameters](https://arxiv.org/abs/math/0208154),
§§13–15 and 18.3. General unequal-parameter properties are not assumed.
The existing default C′ left-cell quotient has the
[sign-dual convention](hecke-cells.md); its ordinary character labels
must not be used without that conversion to guess a(z).

## Products and resource bounds

If components have weights d_i times their length functions, the C′
basis and structure constants factor. Degrees add, and each component's
maximum can be attained independently, giving
a(z)=sum_i d_i a_i(z_i). The leading coefficients multiply. Thus J is the
tensor product of the component based rings even when the d_i differ.
This explains the componentwise, rather than global, equal-weight guard.

The supplied `KazhdanLusztigCells` first obeys its existing
`maximumElements` enumeration bound. `AsymptoticHeckeAlgebra` then checks
`maximumProducts` against the square of that complete enumeration size,
before beginning any new KL arithmetic. The default is 10000 ordered
pairs. An explicit larger bound is allowed within JavaScript's array
limit; it is a resource allowance, not a complexity guarantee.

The first a-value, product or unit request scans those pairs. Each product
uses the existing `basis.basis`, standard multiplication and sparse
`basis.coordinates` operations. Only candidate leading coefficients are
retained for the asymptotic table; a second full Laurent multiplication
table is not stored. A basis element or zero can be constructed without
starting the scan. Large-rank entrywise character invariants are separate
and do not enumerate the Weyl group.

## Native character endpoints and virtual vectors

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigBasis, heckeCharacterAsymptotics } from 'tschevie/hecke/asymptotic';

const W = new Coxeter('G', 2);
const B = new KazhdanLusztigBasis(new HeckeAlgebra(W, P.variable('v').pow(2)), [1, 1]);
const X = await heckeCharacterAsymptotics(B);
console.log(X.row(4).a, X.row(4).A);
console.log([...(await X.lusztigaw([0])).entries()].map((r) => r.coefficient).join(','));
console.log([...(await X.lusztigAw([0])).entries()].map((r) => r.coefficient).join(','));
```

```text
1 5
0,0,1,0,1,1
0,0,0,1,1,1
```

Let s_E(v) be the standard-trace Schur element and N_L=L(w₀).
The weighted Poincare numerator has valuation zero and degree 2N_L.
Consequently the generic-degree endpoints are exactly

`a_E = −valuation_v(s_E)/2`, `A_E = N_L − degree_v(s_E)/2`.

The implementation uses the existing single-row [Schur formulas](hecke-schur.md).
It also returns the least-power Schur coefficient as
`leadingSchurCoefficient`, an exact rational number.
For unequal parameters these are endpoints of the generic-degree rational
function; polynomiality or positivity is not inferred from those endpoints.

`X.ordinary` supplies the lazy native row axis.
`X.row(index)` accepts exact flat or factor indices; both D split labels
are retained and tensor Schur elements multiply. Native splitting conventions,
including G₂'s equal/cubic preference, follow the existing providers.
Neither a matrix representation nor a full character vector is constructed
to select a row.

For a reduced group word w let chi_E(t_w) denote its normalized generic
trace. The pinned virtual coefficients are

`ca_w(E) = [v^(−a_E)] (−1)^length(w) chi_E(t_w)`,

`A_w(E) = [v^(N_L−A_E)] chi_E(t_w)`.

Thus `lusztigaw` and `lusztigAw` differ in the extraction exponent and
the first one's sign. Their methods load the existing split
[generic trace reducer](hecke-cosets.md) only on request.
They return indexed vectors with `coefficient(row)` and explicit
`entries()` iteration in native row order, including zeros.
`maxTraceStates` uses that reducer's default 100000-state/support bound.
Group words are reduced first, whereas the underlying trace reducer also
supports arbitrary written T-products.

Independent equal-parameter scales on product factors retain these
definitions: normalized traces factor and each factor's endpoint bound
makes the extremal coefficient multiply. Rank zero has the single
coefficient 1. The API is generic; it makes no singular-specialization
irreducibility claim.

## Scope and validation

Connected unequal-parameter J multiplication and named virtual vectors
are guarded in this implementation. Known unequal cases need a separate
certified extension; this is not a statement that every unequal case is
mathematically open. The exact Schur endpoints remain available there.
J character tables, representations, the Lusztig homomorphism and
large-rank specialized multiplication algorithms remain separate work.

The [source notes](provenance.md#asymptotic-algebra-and-leading-characters)
give precise conventions and citations.
The [validation inventory](oracles.md#asymptotic-hecke-checks) distinguishes
the existing Julia literal oracles, the independent Alvis calculation and
the production C′-product calculation. It includes all A₂, A₃ and G₂
structure constants and explicit native G₂ virtual-character vectors.

`npm run test:hecke-asymptotic-package` runs the installed public
contracts and ESM data-isolation checks. It does not run a browser build.
