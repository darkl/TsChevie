# Regular classes in the adjoint symplectic group

`projectiveSymplecticClassTypes(rootdatum('psp', 2*n))` describes regular
semisimple classes of the full rational adjoint group PGSp₂ₙ(q). Its rational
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

## Verified coverage

| Operation                                                 | Coverage                                                                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Regular semisimple PGSp catalog                           | Arbitrary rank, split adjoint lattice, odd characteristic and characteristic two           |
| Scalar strata and full centralizer orders                 | Common scalar action preserving spectrum and multiplier                                    |
| Marked rational class and connected-centralizer Frobenius | Exact phases in the original lattice, including reordered roots and integral basis changes |
| Covering GSp metadata                                     | Lazy existing primary parameters through `info.lift`                                       |
| Nonregular PGSp Jordan profiles                           | Future catalog extension                                                                   |
| Direct symbolic PGSp character formulas                   | Future formula adapter                                                                     |

Tests enumerate small-prime trace polynomials and all multipliers, then take
actual common scalar orbits independently of production. Complete signed-type
counts cover ranks one through four and a held-out rank-six case. Rank-one
inventories and centralizer components agree with PGL₂ at q=2,3,4,5,7,8,9.
Independent S₄ and S₆ size controls, noninvolutive signed return maps,
multiplier covariance, a bare-spectrum C₄ control and congruence coefficients
are replayed through the installed public API. Routine tests are Julia-free.
