# Classes in the adjoint symplectic group

`projectiveSymplecticClassTypes(rootdatum('psp', 2*n))` describes regular
semisimple classes by default in the full rational adjoint group PGSp₂ₙ(q). Its rational
points are GSp₂ₙ(q)/F_q×. At odd q this includes both multiplier square classes;
the image of Sp₂ₙ(q) is the square-multiplier subgroup of index two.
In characteristic two the square map is bijective and there is one branch.

The catalog keeps the supplied integral root datum and identity Frobenius.
A family records primitive signed trace degrees, the multiplier square class,
and the order of the common rational scalar stabilizer. Equal primary entries
mean distinct trace polynomials, each with multiplicity one. The condition
λ² ≠ μ excludes the self-dual roots on the regular locus.

## Select a family before choosing q

The trace key y = λ + μ/λ identifies a reciprocal pair. A degree-d trace
primary has sign +1 when x²−yx+μ splits over F\_(q^d), and sign −1 when
Frobenius exchanges the roots. These are the same signed primary pools as
in the [GSp catalog](symbolic-deligne-lusztig.md#q-free-symplectic-primary-catalogs).

```ts
import { rootdatum, projectiveSymplecticClassTypes, Rational } from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 6));
const selected = catalog.classInfo({
  primary: [
    { degree: 2, sign: 1 },
    { degree: 1, sign: -1 },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 2,
});
for (const branch of selected.classMultiplicity.branches) {
  console.log(
    branch.residue,
    branch.polynomial.coefficient(0).toString(),
    branch.polynomial.coefficient(1).toString(),
  );
}
console.log(selected.classExists(3), selected.classExists(5));

// The normalized degree-one primary is x1; the degree-two primary is x2.
const marked = selected.rationalRepresentative({
  fieldSize: 3,
  eigenvalues: { mu: new Rational(0), x1: new Rational(1, 4), x2: new Rational(1, 8) },
});
console.log(marked.scalarStabilizer.rationalOrder, marked.centralizerOrder);
console.log(marked.element.pow(3).act(marked.frobeniusWord).equals(marked.element));
```

```text
1 0 0
3 -1/2 1/2
true false
2 64n
true
```

The two count branches have modulus four. Here the family has (q−1)/2 classes
when q ≡ 3 mod 4 and zero when q ≡ 1 mod 4. Selecting the nonsquare multiplier
branch interchanges which residue can occur and removes the excluded
self-dual quadratic. Availability is separate from a torus intersection or a
character value.

`classTypes` is a reiterable lazy inventory, and `specialize(q)` retains the
nonempty families with exact bigint multiplicities. `classCount(q)` sums them;
`classCountFormula` exposes their exact congruence polynomials. Counting and
reading profiles constructs no Green or ICC tables. `info.lift` lazily supplies
the existing fixed-multiplier GSp metadata; `info.lift.parameter` is an input
for the covering GSp evaluator. The adjoint class remains represented in
`catalog.group`, with the weight map `catalog.coveringWeights` to natural
GSp weights (λ₁,…,λₙ,μ).

For characteristic two use `{ characteristic: 2 }`. Its count has one branch
of modulus one. The regular locus uses the unique multiplier square root,
one multiplier class and scalar stabilizer one.

## Scalar orbits and centralizers

A base-field scalar c acts on a lift by

- λᵢ ↦ cλᵢ on every eigenvalue;
- μ ↦ c²μ on its multiplier;
- h(y) ↦ cⁿh(y/c) on the monic trace polynomial.

At odd q, fix one multiplier in each square class. The remaining scalars are
1 and −1. Their negation action is simultaneous across all primary slots.
If T counts the fixed-multiplier trace selections and F counts selections
fixed by negation, the scalar-order-two stratum has F classes and the
scalar-order-one stratum has (T−F)/2 classes. This is one common quotient.

The connected projective centralizer is a torus of order
∏(q^d−ε), over the signed primary degrees (d,ε). Its full rational centralizer
has this order multiplied by the scalar stabilizer once. The group order is
q^(n²)∏\_(i=1)^n(q^(2i)−1). These are the orders of the full adjoint rational
group; `classSize` uses the full centralizer.

A scalar symmetry of the bare spectrum must also preserve μ. This forces
c² = 1, even when the spectrum itself has a C₄ symmetry. The marked class key
retains the multiplier with weight two under scalar rescaling. It therefore
keeps distinct rational forms on the same unordered spectrum separate.

`rationalRepresentative` returns the original-lattice geometric point, the
marked signed-cycle Frobenius word, its connected centralizer torus, rational
scalar components and exact individual size. Keep `rationalKey` when comparing
rational classes: one geometric point can have different rational labels.
Already in PGSp₂(3) ≅ PGL₂(3), the two involutions share one geometric point
but have rational centralizers of orders four and eight.

## Exact fixed-primary calculation

A negation-fixed irreducible trace primary is y, or has degree 2e with
α^(q^e) = −α. For the latter, exact-degree Möbius inversion gives

`B_e(q) = (1/(2e)) Σ_{r|e, r odd} μ_Mobius(r)(q^(e/r)−1)`.

Its quadratic discriminant lies in F\_(q^e), hence splits over F\_(q^(2e));
these fixed primaries have positive sign. At degree two in the nonsquare
multiplier branch remove y²−4μ, whose roots are self-dual. The degree-one
primary y has sign χ(−μ), giving the visible q mod 4 branch.

For a signed pool of size N with f fixed primaries, the other primaries form
(N−f)/2 negation pairs. Selecting m primaries invariantly gives
Σ_k binom(f,k) binom((N−f)/2,(m−k)/2), with m−k even. Multiply these counts
across the signed pools. Every operation is in Q[q], with no chosen field,
eigenvalues or numerical class enumeration in production.

The implementation reuses the GSp primary classification from
[Taylor](https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf), also described
in the [Magma handbook](https://magma.maths.usyd.edu.au/magma/handbook/text/726).
The scalar-orbit reduction and trace-negation formulas above are original
mathematical derivations implemented with exact arithmetic.

## Regular character formulas

The regular catalog supplies `expression(word, profile)`. It returns exact
Green coefficients and theta arguments in the original adjoint X basis. Each
row of `coveringWeights` expresses that basis in natural GSp weights
(λ₁,…,λₙ,μ). Its scalar weight is zero: a scalar c acts with weights one on
each λ and two on μ. Thus an integral character in this chart already descends
to PGSp; the multiplier is retained in the class parameters, rather than as an
extra adjoint character coordinate.

```ts
import {
  projectiveSymplecticClassTypes,
  rootdatum,
  Rational,
  torusCharacterPresentation,
} from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 2));
const formula = catalog.expression([], {
  primary: [{ degree: 1, sign: 1 }],
  multiplierSquareClass: 'nonsquare',
  scalarOrder: 2,
});
console.log(formula.terms.length, formula.coordinateWeights);
console.log(formula.terms.map((term) => term.coefficient.coefficients.map(String)));
console.log(torusCharacterPresentation(formula).specialize(3).order);
const result = formula.specialize({
  fieldSize: 3,
  eigenvalues: { mu: new Rational(1, 2), x1: 0 },
  character: [1],
});
console.log(result.terms.length, result.value.toString());
```

```text
2 [ [ 1 ] ]
[ [ '1' ], [ '1' ] ]
2n
1 -2
```

Before specialization, the two arguments are λ²/μ and μ/λ², each with
coefficient one. At μ=−1, λ=1 they give the same adjoint torus point −1, so
the specialized result has one term with coefficient two. The original GSp
character has exponents (2,−1) on (λ,μ) and gives the same value. Supplying those
constant marks through `deligneLusztigExpression(G, word, parameter)` also gives
one formal term with coefficient two, without choosing q.

There are two constructor routes:

| Input                         | Constructor                                               | Marks                                                           |
| ----------------------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| A catalog profile             | `catalog.expression(word, profile)`                       | Default names such as μ and x₁, x₂, …                           |
| An explicit regular parameter | `deligneLusztigExpression(groupOrCoset, word, parameter)` | The supplied symbolic variables, constants and norm constraints |

`formula.parameter` retains the actual `ProjectiveSymplecticParameter` used
for the formula: primitive signed cycles, multiplier, characteristic branch,
multiplier square class and scalar order. A catalog record supplies default
marks through `catalog.classInfo(profile).parameter`. Replace its cycle
elements or multiplier to select explicit marks for the global constructor.
`formula.classInfo` describes the normalized q-free family; its own parameter
uses the catalog defaults. Inspect `formula.parameter` for the supplied marks.

The result retains `scalarCondition` and `classExists(q)` separately from its
terms. `conditions` exposes regularity and characteristic guards;
`torusConditions` records the coupled qF equations on original-X chart
placeholders. `torusCharacterPresentation(formula)` presents that exact lattice
by qF−I, including nonsplit signed cycles.

The provider reuses the regular GSp signed-cycle matcher, reconstructs the full
half-spectrum with the inverse Frobenius along each torus edge, and projects
through `coveringWeights`. Equal formal points receive the sum of their lift
contributions. Specialization also combines points that become equal at the
chosen marks, before applying theta; distinct points stay separate when their
character values agree or cancel. The covering computation already provides
the component weights. There is no additional scalar-orbit sum or averaging.

This regular adapter works in arbitrary rank in either catalog characteristic
branch, preserving reordered roots and integral basis changes. The all-Jordan
scope below uses the same projection for mixed classes.

## Mixed Jordan profiles

Select `{ scope: 'all' }` for arbitrary unipotent partitions in the GL and unitary
primary factors, together with the existing exact rational labels in self-dual
Sp factors. The multiplier branch and all eigenvalue parameters remain symbolic.
The regular default and its marked representative API retain their existing types.

```ts
import { projectiveSymplecticClassTypes, rootdatum } from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 8), { scope: 'all' });
const profile = {
  primary: [],
  selfDual: [
    { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
    { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
  ],
  multiplierSquareClass: 'square' as const,
  scalarOrder: 1 as const,
};
const mixed = catalog.classInfo(profile);
const exchanged = catalog.classInfo({ ...profile, scalarOrder: 2 });
console.log(mixed.isSemisimple, mixed.rationalScalarAction.selfDualFixed);
console.log(mixed.lift.selfDualClasses.map((block) => block.partition));
console.log(mixed.classExists(3), exchanged.classExists(3));
console.log(mixed.centralizerOrder.evaluate(3).toBigInt());
```

```text
false false
[ [ 2, 2 ], [ 2, 2 ] ]
true false
23328n
```

Both self-dual factors have Jordan partition (2,2). Their rational quadratic forms
are different. Multiplying a lift by −1 exchanges the factors and preserves its
semisimple spectrum, but breaks the rational unipotent decoration. Accordingly
`scalarOrder: 1` occurs and `scalarOrder: 2` is absent. Swapping the two input
rooted factors gives the same normalized projective family. The label comparison
uses one joint GSp similitude orbit: two different literal Sp labels can be
exchanged when a common nonsquare similitude also exchanges both labels.

Every equal signed primary entry means a distinct trace polynomial. Negation
must preserve its entire partition decoration. The exact fixed-set calculation
therefore assigns partition colors jointly to fixed single primaries and to
negation pairs. If the self-dual tuple is fixed under exchange modulo the common
similitude orbit, the two scalar strata still have counts F and (T−F)/2. If the
tuple is not fixed, its partner is a different profile type: the normalized
scalar-order-one family has T classes and the order-two stratum is empty.
Characteristic two has a unique self-dual root and no residual negation.

For each mixed profile, let r be the size of its common nonsquare-similitude
orbit of Sp labels, and let h be its decoration-preserving rational scalar order.
The full rational projective centralizer has order

`(h/r) × product C_GL_or_U(u) × product C_Sp(u)`.

Use q raised to the trace degree in a GL/unitary factor, and q² in an exchanged
self-dual Sp factor. The index r concerns the image of the common multiplier in
the lifted mixed centralizer; it is not an independent quotient of each Sp
factor. `rationalScalarAction.similitudeOrbitSize` records r. Existing exact Sp
class sizes supply the unipotent centralizers lazily. Counts, profiles and formal
GSp parameter getters construct no Green or ICC factors.

`classCountFormula` sums all scalar strata without selecting a field. The mixed
`lift.parameter` retains its covering GSp lattice, rational labels, eigenvalue
relations and return fields. Its projective class metadata stays in the original
`catalog.group`. Each mixed record also exposes `parameter`, which pairs the
normalized projective `profile` with these marked covering data in `lift`.
Reading either parameter constructs no Green or ICC factors.

## Mixed character formulas

Use `catalog.expression(word, profile)` in the all-Jordan scope. The original
adjoint lattice supplies scalar-trivial character coordinates, while the
covering GSp matcher supplies the GL/unitary and symplectic Green factors.
Repeated degree-d primaries use the return field q^d; exchanged self-dual
factors use q². One common similitude acts on the entire tuple of rational Sp
labels. The resulting `ProjectiveSymplecticJordanExpression` keeps its selected
`classInfo`, marked `parameter`, exact coefficients and formal theta arguments.

```ts
import { rootdatum, projectiveSymplecticClassTypes } from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 8), { scope: 'all' });
const formula = catalog.expression([], {
  primary: [],
  selfDual: [
    { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
    { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
});
console.log(formula.classExists(3), formula.classInfo.rationalScalarAction.selfDualFixed);
console.log(formula.terms.length, JSON.stringify(formula.terms[0].coefficient.toJSON()));
console.log(formula.terms[0].theta.argument.every((argument) => argument.kind === 'constant'));
console.log(formula.specialize({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } }).value.toString());
```

```text
true false
3 {"coefficients":["2","8","6"],"valuation":0}
true
240
```

Here the split and anisotropic (2,2) classes have respectively 3q+1 and q+1
stable isotropic flags on a symplectic four-space. The split symmetric form has
two isotropic lines, giving 2(q+1)+(q−1) flags; the anisotropic form has none,
giving q+1. Six covering matches project in pairs to three points, each with
coefficient 2(3q+1)(q+1). Equal rational labels instead give a different class
and can restore the scalar-order-two symmetry, even when their Jordan
partitions agree. These are coefficient identities before choosing q.

For explicit marks, start from `info.parameter`, replace eigenvalue elements or
the multiplier inside its `lift`, and pass the whole parameter to
`deligneLusztigExpression(catalog.group, word, parameter)`. Preserve the parallel
primary/block order and the profile's partitions and rational labels. Conditions
retain distinct primitive orbits, square-root relations and signed norms.
Known symbolic collisions are rejected instead of merging the selected profile
into another family. An allowed class can still have an empty torus intersection;
`classExists(q)` and `scalarCondition` remain separate from its terms.

Specialization validates the multiplier square class and the scalar subgroup
preserving the full mixed decoration. It canonicalizes `rationalKey` over base-field
scalars and the single joint similitude orbit, so different rational Sp-label
tuples remain distinct when their uniform values happen to agree. Equal actual
projective points combine before theta is applied. The scalar quotient introduces
no additional sum or averaging: a character pulled back through `coveringWeights`
gives the same value on the GSp lift.

## Mark a mixed class

After selecting a q-free family, use `info.rationalRepresentative(options)` to
resolve exact eigenvalue phases at a compatible field size. This follows the
marked PGL/PGU convention: `element` is the semisimple torus point, and structured
Jordan partitions plus rational Sp-label tuples specify the unipotent part.
The record retains the supplied projective lattice and the full Frobenius of
its embedded connected semisimple centralizer.

```ts
import { rootdatum, projectiveSymplecticClassTypes, deligneLusztigExpression } from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 8), { scope: 'all' });
const info = catalog.classInfo({
  primary: [],
  selfDual: [
    { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
    { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
});
const formula = deligneLusztigExpression(catalog.group, [], info.parameter);
const marked = info.rationalRepresentative({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } });
console.log(marked.element.coordinates.map(String).join(','));
console.log(marked.semisimpleScalarStabilizer.rationalOrder, marked.scalarStabilizer.rationalOrder);
console.log(marked.semisimpleCentralizerOrder, marked.centralizerOrder);
console.log(marked.element.pow(marked.fieldSize).act(marked.frobeniusWord).equals(marked.element));
console.log(
  formula.specialize({ fieldSize: marked.fieldSize, eigenvalues: marked.eigenvalues })
    .rationalKey === marked.rationalKey,
);
```

```text
0,0,1/2,0
2 1
5374771200n 23328n
true
true
```

`semisimpleScalarStabilizer` describes the scalar components of C(s), retaining
semisimple eigenvalue multiplicities. `scalarStabilizer` is the image of the
full rational mixed centralizer C(su)^F in those scalar components. In the
example, negation exchanges the two semisimple eigenspaces, but their split and
anisotropic rational unipotent forms give scalar image order one. Its type,
`ProjectiveSymplecticJordanScalarStabilizer`, records this rational image
without conflating it with the other unipotent components. A scalar-order-two
mixed label instead keeps the exchange, modulo the single common similitude.

`eigenvaluePhases` lists distinct eigenvalues; `unipotentPartitions` gives the
parallel Jordan partitions. `classInfo.lift.selfDualClasses` retains the exact
rooted Sp partitions, geometric indices and component representatives in each
native covering factor. `classInfo.lift.selfDualUnipotentOrbit` retains their
joint GSp orbit. These indices follow the catalog's rooted factors; the
embedded `connectedCentralizer` has its own root inclusion and normalization.
Use `parameter` to reuse the selected class in a formula, and `eigenvalues` to
reuse the immutable normalized mark dictionary during specialization.

The transporter repeats every eigenspace's vector positions through its signed
Frobenius cycle. A negative return takes λ to μ/λ. An exchanged self-dual pair
swaps its Sp factors and has return field q². Vanishing ambient roots produce
`connectedCentralizer` in the unchanged full lattice; its `inputF` retains the
written return action and `F` is its positive-chamber normalization.

Marking and `semisimpleCentralizerOrder` use class metadata and root data,
independently of Green and ICC tables. `centralizerOrder` and `classSize` belong
to the full mixed class and retain the catalog's existing lazy unipotent-size
computation. Availability, field membership, norms, primitive orbit conditions
and the decoration-preserving scalar order are checked before returning a
record. The same method is available on records from `catalog.specialize(q)`.

## Choose torus-character parameters

Both catalog scopes use the shared `torusCharacterPresentation(formula)` API.
Read `generators` for parameter names and original-X weights, `relations` for
the complete polynomial qF−I domain, and `argumentWeights` for the map to the
ordered theta arguments. This works before selecting a field size. The same
presentation applies to every class evaluated on that torus.

`formula.coveringWeights` gives the pullback to the natural GSp weights
(λ₁,…,λₙ,μ). For a row (v₁,…,vₙ,m), the scalar weight is
Σvᵢ+2m=0. Thus every integral character in the adjoint presentation already
kills the common scalar torus. For a presentation-generator tuple k, first
apply `generators[i].weight` to obtain its original-X character, then apply
`coveringWeights` to obtain the natural GSp character. There is one multiplier
weight in this calculation. No extra scalar quotient is applied to the domain.
`formula.scalarCondition` specifies the selected class stabilizer; character
descent and the torus-character domain are separate data.

This example selects a repeated norm primary with regular unipotence in U₂(q)
and a regular rational Sp₂ label, then inspects its (+2,−1) torus and character
parameters. The two Green coefficients are one; the theta arguments retain
reciprocal eigenvalues as typed expression trees.

```ts
import {
  rootdatum,
  projectiveSymplecticClassTypes,
  torusCharacterPresentation,
  Rational,
} from 'tschevie';

const catalog = projectiveSymplecticClassTypes(rootdatum('psp', 6), { scope: 'all' });
const selected = catalog.classInfo({
  primary: [{ degree: 1, sign: -1, partition: [2] }],
  selfDual: [{ root: 'plus', rank: 1, unipotentLabel: '2(11)' }],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
});
const formula = catalog.expression([0, 2], selected.profile);
const character = torusCharacterPresentation(formula, ['r', 's', 't']);
console.log(character.generators.map(({ name, index }) => name + ':' + index).join(','));
console.log(character.relations.map((row) => row.map((p) => p.coefficient(1))));
console.log(
  formula.coveringWeights.map((row) => row.slice(0, 3).reduce((sum, v) => sum + v, 2 * row[3])),
);
console.log(
  formula.terms.map(({ coefficient, theta }) => [
    coefficient.coefficient(0),
    theta.argument[1].kind,
  ]),
);

// Choose q and exact eigenvalue phases after inspecting the symbolic records.
const marked = selected.rationalRepresentative({
  fieldSize: 3,
  eigenvalues: { mu: 0, rho: 0, x1: new Rational(1, 4) },
});
const finite = character.specialize(marked.fieldSize);
const value = formula.specialize({
  fieldSize: marked.fieldSize,
  eigenvalues: marked.eigenvalues,
  character: finite.argumentExponents([0n, 0n, 1n]),
});
console.log(finite.invariantFactors);
console.log(value.value.toString(), value.rationalKey === marked.rationalKey);
```

```text
r:0,s:1,t:2
[ [ -1n, 0n, 0n ], [ 1n, 1n, 1n ], [ 0n, 0n, -1n ] ]
[ 0, 0, 0 ]
[ [ 1n, 'product' ], [ 1n, 'product' ] ]
[ 4n, 8n ]
-2 true
```

The relation rows are (−q−1,0,0), (q,q−1,q), (0,0,−q−1). They describe
the character group of order (q−1)(q+1)², with Smith factors q+1 and q²−1.
Adding a relation row to k gives the same finite character and every theta
value is unchanged. Use `finite.argumentExponents(k)` to pass from the
presentation tuple to `formula.specialize({ character })`.

Domains can depend on parity even when torus orders agree. In PGSp₄ the
positive two-cycle has relation rows (q−1,2q), (0,−q−1). Its group is cyclic
of order q²−1 for even q; for odd q its Smith factors are 2 and (q²−1)/2.
The polynomial relation matrix exposes both possibilities without selecting q
or imposing separate moduli on its coordinates.

Keep class availability alongside this torus domain. For example, the single
negative primary with partition [2], square multiplier and scalar order one
in PGSp₄ is absent at q=3 and present at q=7, while its positive two-cycle
torus exists at both fields. Rational labels also remain independent of the
chosen character: the two exchanged-Sp₂ regular labels at q=3 have distinct
`rationalKey` values and both give −2 for the same descending character.

## Verified coverage

| Operation                                                 | Coverage                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Regular semisimple and mixed PGSp catalogs                | Arbitrary rank, split adjoint lattice, odd characteristic and characteristic two                       |
| Scalar strata and full mixed centralizer orders           | Common scalar action preserving rational unipotent labels and partitions                               |
| Marked rational class and connected-centralizer Frobenius | Both scopes; exact phases, rational Jordan labels, reordered roots and integral basis changes          |
| Covering GSp metadata                                     | Existing primary parameters and rational self-dual label tuples through `info.lift`                    |
| Direct symbolic PGSp character formulas                   | Regular and all-Jordan scopes in arbitrary rank; exact adjoint theta arguments and GSp pullback parity |

Tests enumerate small-prime trace polynomials and all multipliers, then take
actual common scalar orbits independently of production. Regular signed-type
counts cover ranks one through four and a held-out rank-six case. The mixed
rank-one inventories agree with PGL₂ at q=2,3,4,5,7,8,9. Complete S₄ and S₆
centralizer multisets, class-size sums in ranks two and three, and independent
colored trace orbits over F₃, F₅, F₇ and F₁₁ check mixed counts and sizes. The
rank-four rational decoration control enumerates O₂ forms directly over F₃:
the two Sp₄ centralizers have orders 108 and 216. Installed-package and native
browser tests replay the public class-side, regular and mixed formula workflows. Regular
formula checks compare exact arguments and GSp scalar-trivial characters, including
scalar-stabilized lifts, both odd multiplier branches, a noninvolutive return cycle
and characteristic two. Routine tests are Julia-free.

Mixed formula controls compare exact GL/U coefficient arrays, a degree-two
return field, the independent (2,2) flag counts above, distinct joint rational
labels with equal values, scalar covariance, all six Sp₄(2) labels via S₆
flag counts, characteristic two and valid empty
intersections. Decorated negative primaries over F₃ test a semisimple scalar
symmetry broken by different Jordan partitions. The same controls compare
scalar-trivial covering characters and run against a fresh package installation.

Marked mixed controls also distinguish equal semisimple points with different
rational unipotent labels or connected Frobenius forms, verify component images
that shrink under decorations, and compare exact centralizer orders. Repeated
unitary primaries and higher-rank exchanged Sp factors exercise ordered return
maps at q=3 and q=9. Spies reject any Green factorization or cached class-size
access during marking; fresh-package and browser tests replay the picker-to-
formula workflow.
