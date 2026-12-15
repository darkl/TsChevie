# Scalar transport for even orthogonal similitudes

Use `evenOrthogonalSimilitudeCharacterExpression` with an SO vector
datum of dimension 2n, n≥2, and its split or nonsplit Frobenius. The descriptor
`{ kind: 'gso', specialOrthogonal: S }` selects connected similitudes.
`{ kind: 'go', specialOrthogonal: S }` selects full similitudes, with an
ordered O character. Here GO means similarities of the quadratic form.

Supply normalized isometry data h and the multiplier μ in g=ch,
where c²=μ. The returned `group` and `coset` retain the underlying SO
vector datum. The `sources` retain the delegated SO/O expressions,
including their rational unipotent labels and connected orientations.
This API evaluates supplied representatives.

| Field  | Supported group                         | Scalar and character conditions                                                                          |
| ------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Even q | Full GSO or GO                          | c is the unique square root of μ in the base field. The scalar character is independent of the SO/O row. |
| Odd q  | Square-multiplier subgroup of GSO or GO | Supply a base-field root c. The scalar character and SO/O row must agree at −I.                          |

In even characteristic the [SO evaluator](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
handles every supplied connected class and row. The [outer O guards](outer-orthogonal-traces.md#domain-and-ordering)
still apply. At odd q all supplied SO/O rows and normalized rational
classes are available on the square subgroup. The degree refers to an
irreducible of that subgroup. It does not specify an irreducible of the
full group on nonsquare multipliers.

## A formula at even q

This example selects the nonsplit four-dimensional vector form and an
outer symmetry. Both the determinant character η and scalar character σ
remain formal. The terms have coefficient q−1 and arguments (1,c).

```ts
import {
  rootdatum,
  symbolicElement,
  Rational,
  CyclotomicNumber,
  evenOrthogonalSimilitudeCharacterExpression,
} from 'tschevie';

const multiplier = symbolicElement('mu', { fieldDegree: 1 });
const value = evenOrthogonalSimilitudeCharacterExpression(
  { kind: 'go', specialOrthogonal: rootdatum('so-', 4) },
  {
    orthogonal: {
      characteristic: 2,
      factors: [{ degree: 1, sign: -1, partition: [1], character: 'eta' }],
      residual: { rank: 1, form: 'split', characterIndex: 0 },
    },
    scalarCharacter: 'sigma',
    extension: 1,
  },
  {
    orthogonal: { kind: 'even-field', cycles: [], fixed: 'reflection' },
    multiplier,
  },
);
console.log(value.multiplierDomain);
console.log(value.scalarRoot.expression.kind);
console.log(value.terms[0].coefficient.toString());
console.log(value.characterCoordinates.map((x) => x.name).join(', '));
console.log(
  value
    .specialize({
      fieldSize: 4,
      eigenvalues: { mu: new Rational(1, 3) },
      character: [1, 1],
    })
    .value.equals(CyclotomicNumber.rootOfUnity(3, 2).mul(3)),
);
```

```text
all
even-square-root
q - 1
eta, sigma
true
```

The `even-square-root` expression is independent of a chosen generator
or numerical q. Its finite-field specialization uses the inverse of 2
modulo q−1. An optional supplied `scalarRoot` is checked against the same
equality. The parameter h describes g/c, so its nonfixed eigenvalues are
already normalized to reciprocal pairs.

## Odd q and the central-product condition

Keep both μ and c symbolic, with the separate class condition c²=μ.
A scalar character σ acts on c. To express a multiplier character ω,
choose σ=ω². The free character coordinates are the SO determinant
characters followed by σ, all in the existing root-of-unity calibration.

Let m*i be the sizes of the free dual GL/unitary partitions and k_i their
determinant-character residues. Let the fixed negative dual space have
rank t and Witt sign ε*−, with t=0 and ε_−=1 when absent. An isolated
negative plane means t=1. Set

$$
 A(q)=\frac{t(q-1)+1-\epsilon_-}{2}
   +j\frac{n(q-1)+1-\epsilon}{2},
$$

where ε is the ambient Witt sign and j is 1 exactly when the row has a
spinor twist. The scalar residue e must satisfy

$$
 e+\sum_i m_i k_i+A(q)\equiv0\pmod2.
$$

This is inspectable as a `scalar-trivial` character condition, with
weights (m₁,…,m_l,1), offset A(q), and modulus 2. The coefficient
polynomials and formal arguments are available before selecting any q.
Class conditions and dual-character conditions are checked even on a
zero trace.

For GO supply `extension: 1` or `-1` for a graph-invariant SO row.
The two choices agree on the identity component. For an interchanged
pair supply `extension: 'induced'`. On a connected class the
formula adds the two SO conjugates. On an outer class it is zero.

## Proof of the scalar reduction and the parity

The similitude convention agrees with [Kret–Shin, §2](https://www.cambridge.org/core/journals/journal-of-the-institute-of-mathematics-of-jussieu/article/galois-representations-for-even-general-special-orthogonal-groups/3A5DEC7990ECF37D160AB03D7F95FAF2).
The following finite-point statements and label translations follow
directly. They apply to either rational Witt form.

Let H be SO(V) or O(V) and let K be the corresponding similitude
subgroup with square multiplier. The homomorphism

$$
 \mathbb F_q^\times\times H(q)\longrightarrow K(q),\qquad (c,h)\longmapsto ch
$$

is onto by dividing by a square root of the multiplier. Its kernel
consists of the pairs (c,c⁻¹I) with c²=1. At even q this kernel is
trivial and every multiplier is a square. The square-root map on the
base field is multiplicative, giving a direct product. At odd q the
kernel is generated by (−1,−I). Thus σ⊗χ descends exactly when
σ(−1)ω_χ(−I)=1. Every irreducible of K arises this way, by pulling
back to the direct product and using its irreducible tensor factors.
The resulting character formula is exactly

$$
 \chi_{\sigma,\chi}(ch)=\sigma(c)\chi(h).
$$

This proves preservation of each rational label of h. At odd q the
other root gives (−c,−h). The same kernel condition makes the value
unchanged on this alternative presentation.

Here is the central-character computation in the library's coordinates.
The left action of a rational central element on the
[Deligne–Lusztig variety](https://doi.org/10.2307/1971021)
agrees with its right torus action. Hence the θ-isotypic virtual
representation has that central character, as does each constituent
with nonzero multiplicity. Every irreducible occurs in such an
induction. This determines the central character independently of
any missing nonuniform values.

On a free factor of size m_i the determinant of −I is (−1)^m_i.
Its contribution is (−1)^(m_i k_i). On the fixed negative dual factor,
write d_l and δ_l for the signed lengths of a rational torus.
Its prescribed quadratic characters contribute

$$
 (-1)^{\sum_l(q^{d_l}-\delta_l)/2}
 =(-1)^{(t(q-1)+1-\epsilon_-)/2}.
$$

Indeed q^d≡1+d(q−1) modulo four and the parity of the number
of negative torus cycles is determined by their product ε_−.
The positive unipotent factor has trivial rational central action.
The two individual SO constituents in one series have the same
central character.

Finally the [spinor convention](orthogonal-character-values.md#spinor-norm-twists)
gives ω_spin(−I)=κ(det V)=ε κ(−1)^n. One can see this by factoring
−I into the orthogonal reflections of a diagonal basis and multiplying
their quadratic values. This adds the second term of A(q). Combining
the factors proves the displayed parity for every odd q.

The two O extensions of an invariant SO row have the same central
character, since −I has determinant one. For a noninvariant row,
Clifford induction restricts to χ+χ^τ and vanishes off SO.
The two summands have the same central character because τ fixes
−I. This proves the same parity for both kinds of O labels. The graph
action on labels is the [existing fixed-symbol action](outer-orthogonal-traces.md#character-and-extension-labels).

These are scalar and normalization deductions from the published
isometry character inputs. They introduce no additional local trace
formula.

## The nonsquare-multiplier boundary

For odd q a nonsquare multiplier has no scalar root in the base field.
Its normalized isometry is defined over the quadratic extension and
satisfies h^q=−h. Its rational classes and traces therefore require a
different descent.

More precisely let d be a nonsquare-multiplier element of the full
group and K its square subgroup. For an invariant K representation π
one needs an intertwiner A with

$$
 A\pi(k)A^{-1}=\pi(dkd^{-1}),\qquad A^2=\pi(d^2),
 \qquad \widetilde\chi(dk)=\operatorname{Tr}(A\pi(k)).
$$

The current labels specify π. They do not specify this ordered trace.
If π is interchanged by d, Clifford induction gives zero off K and
the sum of the conjugates on K, after the action on labels has been
identified. If π is invariant its two extensions differ by the
quadratic multiplier character. Already the trivial K row has
extensions 1 and κ(multiplier), equal on every supported square class
and opposite on d. For general π the missing input is the normalized
intertwiner trace on each nonsquare rational class, together with the
similitude action on the rational labels. The API requires a supplied
base-field square root at odd q and preserves this boundary.

## Verification

The exact tests use both Witt forms, a nonuniform mixed connected
class, the paired W(2) outer column and its two extension signs, and an
induced O pair. Independent scalar-product expectations check the
formal square-root argument and coefficients. The odd-field tests
check the symbolic parity including fixed negative dual spaces and
spinor twists, both ordered constituents, and the alternative square
root. Finite specializations verify these translations and the rejected
nonsquare input. The tests exercise the public exports.
