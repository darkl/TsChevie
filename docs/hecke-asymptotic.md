# Asymptotic Hecke algebra and leading characters

Import from `tschevie/hecke/asymptotic`, `tschevie/hecke` or `tschevie`.
The narrow entry also exports the existing `KazhdanLusztigBasis` constructor.
Its character factories load providers on demand. The
[J module facade](hecke-asymptotic-modules.md) transposes leading entries into
character rows and provides rational indexed actions.

Three different quantities use similar names:

| Operation                                | Meaning                                                                         | Current domain                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `J.a(word)`                              | Maximum degree of a C′ structure coefficient ending at that element             | Finite crystallographic equal-weight, positive rank-two or positive F₄ components |
| `X.row(i).a`, `X.row(i).A`               | Generic-degree endpoints of a native character, obtained from its Schur element | The existing positive integral weighted KL domain and supported Schur providers   |
| `X.lusztigaw(word)`, `X.lusztigAw(word)` | Pinned ca_w/A_w and their weighted leading-trace extensions                     | The same certified component domains as J                                         |

The vectors are not scalar functions on group elements. Generic Hecke traces,
ordinary Weyl character values and finite reductive ordinary values retain
their separate [semantics](chevie-parity.md#three-character-calculations).

## A finite asymptotic ring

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

The element a-function is the exact maximum

`a(z) = max_(x,y) degree_v h_(x,y,z)`

over all ordered pairs in the finite group. Then

`t_x t_y = sum_z [v^a(z)] h_(x,y,z) t_z`

defines its product. Here the symbols `t_x` in J are new ring-basis
elements, not the normalized Hecke generators. The conventional constant
`gamma_(x,y,z)` is the coefficient of `t_(z⁻¹)`; `structureConstants(x,y)`
returns coefficients of the displayed output word itself.
The a-values are not inferred from a degree or an assumed cell label.

The C′ convention matters; unequal structure constants need not be positive. For the native C convention,

`h^C_(x,y,z) = (−1)^(length(x)+length(y)−length(z)) h^C′_(x,y,z)`.

To see this, use C_w=(−1)^length(w) j(C′\_w), where j inverts v and
negates normalized generators. All h^C′ are bar invariant, so their
coefficient reversal has no further effect. In rank one C_s² has
coefficient −(v+v⁻¹), while C′\_s² has coefficient v+v⁻¹.
This facade's t_s²=t_s agrees with the pinned Alvis multiplication
algorithm.

For the unit, let Delta(w) be the negative of the highest v-exponent
in the coefficient of the identity normalized Hecke basis element in
C′\_w; a zero identity coefficient has Delta(w)=+infinity.
The distinguished elements satisfy a(w)=Delta(w).
They are involutions on the certified domains. If n_d is the coefficient
of v^(−Delta(d)) in that identity coefficient, then

`1_J = sum_(d distinguished) n_d t_d`, with `n_d = ±1`.

Both the involution and signed coefficient conditions are checked.
Equal-parameter components have n_d=+1. Unequal components can have
negative signs; `J.one` and `J.cell(word).one` include them. In particular,
the identity-word basis element t_identity is generally not 1_J.

The implementation obtains a and distinguished elements from left cells.
P4 makes a constant on a left cell Gamma. P1 gives a(w)≤Delta(w)
for every member, while P13 supplies a unique distinguished member d
with a(d)=Delta(d). Therefore

`a(w) = min_(y in Gamma) Delta(y)`,

and d is the unique minimizer. P5 and P6 give its sign n_d=±1 and
involution property. These are checked at construction of the cell data.
Neither a-values nor units require a scan over general ordered pairs.

These ring, unit and cell-block statements use Lusztig's established finite
equal-parameter theory, together with Geck's positive dihedral and F₄ theorems:
[0711.2522v4](https://arxiv.org/abs/0711.2522), Propositions 5.1–5.2. Lusztig,
[Hecke algebras with unequal parameters](https://arxiv.org/abs/math/0208154),
§§13–15 and 18.3, gives the definitions and signed unit. General
unequal-parameter properties are not assumed.
The existing default C′ left-cell quotient has the
[sign-dual convention](hecke-cells.md); its ordinary character labels
must not be used without that conversion to guess a(z).

## Both strict rank-two chambers

For I₂(m), with m=4 or 6, write a=L(small), b=L(large)>a.
Let Gamma_w be the sum of v^(L(y)−L(w)) t_y over y≤w in Bruhat order.
Lusztig's formulas, §§7.3–7.6, give C′\_w=Gamma_w for even length and

`C′_(large,2k+1) = sum_(j=0..k) (−1)^j v^(j(a−b)) Gamma_(large,2k+1−2j)`,

`C′_(small,2k+1) = Gamma_(small,2k+1) + v^(a−b) Gamma_(small,2k−1)`

for odd length below m; the second formula starts at k=1.
The longest element again has C′\_w=Gamma_w.
For the large-starting word of length m−1, the identity coefficient's
highest term comes from j=m/2−1, giving

`Delta = (m/2)b − (m/2−1)a`, `n = (−1)^(m/2−1)`.

It is distinguished. Its unit coefficient is therefore **−1 in B₂** and
**+1 in G₂**. This follows directly from the coefficient definition;
one must not use a uniform minus sign for both ranks. For example,
with B₂ weights [2,1], `J.one.coefficient([0,1,0])` is −1n and
`t_[0,1,0]^2 = −t_[0,1,0]`. The block's unit is −t\_[0,1,0].

There is no ratio cutoff. To certify an entire strict chamber independently,
the tests use u=v^a and d=v^(b−a) as separate indeterminates, the displayed
closed basis formulas, and pinned generic T-products. For each output z,
the union of all product supports has a monomial dominating every other
one in both exponents. It is therefore the exact maximum for every a>0,
b−a>0; equality in that degree occurs only at that monomial.
The two-variable calculation establishes the chamber's a-value and every
leading constant before any one-variable substitution. Exchanging the
generators certifies the other strict chamber; equal weights use the
established equal-parameter theorem.

## Products and resource bounds

The C′ basis and structure constants factor over connected components.
Degrees add and each component's maximum can be attained independently,
so a(z)=sum_i a_i(z_i). Leading coefficients multiply, as do the signed
unit coefficients. Thus J is the tensor product of the certified component
rings. Each component can have its own positive scale, and a rank-two
component can have independent positive weights. The guard is applied to
each component; a mixed product does not require a global common weight.

### Computation allowances

| Operation                      | Option                 | Default | Counted work                                                        |
| ------------------------------ | ---------------------- | ------: | ------------------------------------------------------------------- |
| Cell engine                    | `maximumElements`      |  100000 | Finite group order before enumeration                               |
| J multiplication               | `maximumProducts`      |   10000 | Distinct evaluated KL products, shared with parabolic reducers      |
| H→J map and J character facade | `maximumElements`      |     100 | Already enumerated full parent order                                |
| J model solve                  | `maximumLinearEntries` |   10000 | Square of the parent order, before the rational solve               |
| Generic trace reduction        | `maxTraceStates`       |  100000 | Newly visited states and intermediate T-support per local reduction |

The two `maximumElements` options belong to different constructors/factories.
The product and linear-entry allowances count different operations even though
their defaults coincide. None changes the mathematical certificate or bounds
all cell, polynomial and matrix costs.

The supplied `KazhdanLusztigCells` obeys its existing `maximumElements`
enumeration bound. `maximumProducts` now limits **distinct requested KL
products**, rather than requiring room for the group's entire square at
construction. Its default remains 10000. Cached pairs and zeros certified
by P8 in separate two-sided blocks spend no allowance. This budget is
shared by the parent and its parabolic reducers. Zero is a valid allowance:
cell data and units remain available, while an uncached same-block
multiplication is rejected before its KL product is evaluated.

An actual product uses the existing `basis.basis`, standard multiplication
and sparse `basis.coordinates`; its coefficients are extracted at the
certified a-values. Only requested leading products are retained. Nonzero
parabolic results are cached after transport into the parent axis; certified
zeros share an empty result.
P8 ensures that products in different two-sided blocks vanish.
Metadata construction still requires simple-generator cell actions,
C′ expansions and the relevant cell partitions. Those costs are separate
from `maximumProducts`; the option is not a bound on total CPU time.

### Certified proper parabolics

The C′ basis of a standard parabolic embeds in the parent's C′ basis.
P12 identifies the local and ambient a-values on that subgroup. Thus
a word's a-value, and a product whose two inputs lie in that subgroup,
can use the same smaller cell-minimum engine, with exactly the same
leading coefficients. The reducer is used only when the smaller subgroup
is itself in the admitted domain. Otherwise it uses the parent cell data.
`cells.parabolic(generators)` preserves the supplied generator order,
quadratic roots, weights and normalization, and supplies the explicit
local-to-parent generator map.

This does not identify a parabolic cell with a global cell.
`J.cell(word)` and `J.one` still require the parent's cell partition.
For example, the following F₄ entry uses a proper B₂ parabolic without
constructing all F₄ cells or allocating 1,327,104 possible products:

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import { KazhdanLusztigBasis, AsymptoticHeckeAlgebra } from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const B = new KazhdanLusztigBasis(
  new HeckeAlgebra(
    new Coxeter('F', 4),
    [1, 1, 2, 2].map((d) => [v.pow(2 * d), -1] as const),
  ),
  [1, 1, 2, 2],
);
const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(B), { maximumProducts: 1 });
console.log(J.a([2, 1, 2]));
console.log(J.structureConstants([2, 1, 2], [2, 1, 2])[0].coefficient.toString());
console.log(J.structureConstants([1], [2]).length);
```

```text
3
-1
0
```

Full F₄ cell construction remains costly. A bounded Node 24 profile of
weights [1,1,2,2] reported 451 of 1152 generator-action rows at 42.3 seconds
and stopped at 50 seconds before completion. The reported resident memory
was about 245 MB. These are partial profiling measurements, not a completed
cell calculation or a runtime guarantee. The shortcut avoids that work
for the displayed proper-parabolic entries; it does not make full-support
F₄ queries, global units or global cell membership cheap. Entrywise character
invariants and vectors do not require a Weyl-group cell enumeration.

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

For equal weights the following vectors are the pinned ca_w and A_w.
On certified unequal factors the API uses their **weighted leading-trace
extensions**, with the same displayed extraction formulas. No assertion
about positive almost characters, or an underlying reductive group,
is made for those extensions. Negative coefficients are retained.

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

For a strict rank-two chamber the character endpoints are explicit.
Writing `N=(m/2)(a+b)`, their a-values are 0 for the trivial character,
N for sign, a for the character negative only on the smaller generator,
(m/2)b−(m/2−1)a for the one negative only on the larger generator,
and b for every two-dimensional row. Also `A_E=N−a_(E tensor sign)`.
For a two-dimensional row, put `c=chi(t_small t_large)`, with c=0 in B₂
and c=±1 in G₂. Cayley–Hamilton gives
`tr((ST)^k S)=F_k(c)tr(S)+F_(k−1)(c)tr(T)`, where `F_0=1`, `F_1=c`,
`F_k=cF_(k−1)−F_(k−2)` and `F_(−1)=0`. Its leading coefficients,
together with the one-dimensional monomials, determine every weighted
vector throughout the chamber. In this domain A_w(E)=ca_w(E tensor sign).

For the latter identity, the sign automorphism sends `t_s` to `−t_s^(-1)`.
In these dihedral models its character is
`chi_(E tensor sign)(t_w)=(-1)^length(w) chi_E(t_w)(v^(-1))`.
The character-norm formula for Schur elements then gives
`s_(E tensor sign)(v)=s_E(v^(-1))`. Taking endpoints proves
`A_E=N−a_(E tensor sign)`, and extracting the displayed coefficients
proves the identity between A_w and ca_w. The same assertions factor
over products. This is a trace identity, without a positivity assertion.

G₂ retains the pinned determinant-root preference: equal determinants
use that determinant, cubic determinant pairs use the negative square,
and the remaining monomial fallback has positive coefficient.
For standard roots and weights [1,2], the two-dimensional ca\_[1,0,1]
coefficients are [−1,+1] in native row order. They are [+1,−1] at
weights [1,3]. Normalized roots have determinants −1,−1 and use the
equal preference, giving [+1,−1] also for weights [1,2]. These are
ordered root-sensitive generic labels: changing the ambient normalization
can exchange their ordinary specializations. No silent relabeling occurs.

Certified product factors retain the definitions: normalized traces factor and each factor's endpoint bound
makes the extremal coefficient multiply. Rank zero has the single
coefficient 1. The API is generic; it makes no singular-specialization
irreducibility claim.

## Scope and validation

Positive F₄ factors are admitted by Geck's Proposition 5.2, with the
computational limits above. Other connected unequal components of rank
greater than two remain guarded for J and the weighted vectors. This is
a software certificate boundary, not a claim that they are all mathematically open.
For arbitrary unequal `B_n` in a chosen one-variable order, this facade
does not assume P1–P15 or a conjectural equality with a representation-based
replacement ring. P4/P8 justify its cell blocks, and P2/P3/P5/P6 justify
the signed distinguished unit. These properties need a valid certificate
before that domain is admitted. The exact Schur endpoints remain available.
The [Lusztig homomorphism](hecke-lusztig-map.md) is available as a sparse
map into the Laurent extension of J, with a separate full-parent order guard.
[J characters and indexed representations](hecke-asymptotic-modules.md)
reuse the leading vectors and the map at v=1. Larger specialized multiplication
and representation algorithms remain separate work.

The [source notes](provenance.md#asymptotic-algebra-and-leading-characters)
give precise conventions and citations.
The [validation inventory](oracles.md#asymptotic-hecke-checks) distinguishes
the existing Julia literal oracles, the independent Alvis calculation and
the production C′-product calculation. It includes all A₂, A₃ and G₂
structure constants and explicit native G₂ virtual-character vectors,
all committed B₂/G₂ unequal leading products, signed block units,
complete strict-chamber certificates and every reduced-word weighted
vector in the selected pinned cases. Further tests compare the new minima
with the independent exhaustive references. Geck's corrected Table 1
anchors all 25 native F₄ a-values and least Schur coefficients at weights
(1,1), (1,2), (2,3), (1,3) and their reversals; A-values use sign duality.
Table 2 supplies independent character-family groupings checked for a-value
consistency and degree mass. Its full word-cell partition and global F₄
unit have not been independently recomputed here. Selected actual F₄
leading products, generator transport and reflection vectors are checked.

`npm run test:hecke-asymptotic-package` runs the installed public
contracts and ESM data-isolation checks. It does not run a browser build.
