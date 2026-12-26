# Ordinary characters of even orthogonal similitudes

For odd q, [full connected GSO](#full-connected-gso-at-odd-q) accepts
either multiplier class. The [outer GO calculation](#nonsquare-outer-go)
covers all graph-invariant unipotent rows and multiplier twists on
the nonsquare coset, using native vector character indices. The [two polar constituents](#the-two-polar-constituents-on-nonsquare-outer-classes)
also cover arbitrary supplied Jordan classes in rank at least three.
The [weighted singular-line construction](#weighted-singular-line-characters)
adds nontrivial line characters with the same mixed-class domain.
Their [Steinberg-quotient partners](orthogonal-line-steinberg.md) have
canonical ordered extensions on every supplied Jordan class as well.
The [ordered polar quotient fibres](orthogonal-line-polar.md) add two
further weighted-line families and their Alvis–Curtis duals in ambient
rank at least four.
The [polar dual rows](orthogonal-polar-duality.md) give the two individual
Alvis–Curtis partners in the trivial-line Steinberg induction, with canonical
ordered extensions on arbitrary supplied Jordan classes in rank at least three.
For the scalar product construction use the
[scalar transport interface](#scalar-transport).

## Route map

These operations evaluate supplied irreducible labels and rational representatives
in both Witt forms. Choose the finite group first: full adjoint fixed points and
the rational image of SO/O use different input data and scalar conditions.

| Finite group or route                                                    | Supplied-label coverage                                                                                                               | Input and restriction                                                         |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Full rational adjoint PSO at odd q, both Witt forms                      | All GSO source rows and both multiplier classes                                                                                       | Adjoint datum, rational GSO lift, alpha divisible by q−1                      |
| Rational image of SO at odd q                                            | All SO source rows and rational SO lifts                                                                                              | Vector datum, central character trivial at −I                                 |
| Rational image of O at odd q                                             | Both determinant components within the O source scope                                                                                 | Vector datum, ordered extension or induction, central character trivial at −I |
| Full rational PGO on its nonsquare outer component                       | All graph-invariant unipotent rows and weighted-line fibres: trivial/Steinberg quotient for n≥3, polar or dual polar quotient for n≥4 | Adjoint datum, scalar condition on the supplied character coordinates         |
| [Clifford-induced full GO/PGO](#clifford-induced-full-go-and-pgo), odd q | Certified GSO rows with graph-noninvariant SO restriction, on all component/multiplier branches                                       | Marked GSO row and rational lift; scalar-triviality also required for PGO     |
| Characteristic-two isogeny variants                                      | Existing SO transport and scalar routes                                                                                               | Same Frobenius, with existing O outer-trace guards                            |

The labels retain the SO/GSO source row, graph orbit or ordered extension,
and the rational class orientation. Independent tensor and Hermitian checks
below pin the stated matrix conventions; general external GO/PGO row-number
matching remains open. An induced zero on an outer component still validates
the class and central character.
The general selector [unipotent](#general-unipotent-rows) evaluates all
graph-invariant unipotent GSO rows with multiplier twists on the nonsquare
outer component. It uses the [odd-height exchange theorem](orthogonal-outer-exchange.md).
The [ordinary transport theorem](orthogonal-outer-ordinary.md) gives
the mathematical formula for all remaining odd-q GSO labels. The
table below lists the available selectors.

## Choosing a nonsquare outer GO row

Use `goNonsquareOuterCharacterExpression` with the vector SO datum, or
`projectiveOrthogonalOuterCharacterExpression` with the corresponding adjoint
datum for full rational PGO. Both accept the same character and class labels.

| Character `row`                                            | Construction                                                                                                                  | Minimum vector rank | Character coordinates                                         |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------- |
| `unipotent`                                                | All graph-invariant unipotent rows, by native vector character index                                                          | 2                   | Multiplier $\omega$                                           |
| `trivial`, `steinberg`                                     | Canonical trivial or Steinberg extension                                                                                      | 2                   | Multiplier $\omega$                                           |
| `polar-r`, `polar-s`                                       | The two ordered singular-line permutation summands                                                                            | 3                   | Multiplier $\omega$                                           |
| `polar-r-dual`, `polar-s-dual`                             | Their [Alvis–Curtis partners](orthogonal-polar-duality.md)                                                                    | 3                   | Multiplier $\omega$                                           |
| `weighted-line`, `weighted-line-steinberg`                 | [Line induction](#weighted-singular-line-characters) with trivial or [Steinberg quotient fibre](orthogonal-line-steinberg.md) | 3                   | Nontrivial line character $\lambda$, then multiplier $\omega$ |
| `weighted-line-polar-r`, `weighted-line-polar-s`           | [Line induction with either ordered polar quotient fibre](orthogonal-line-polar.md)                                           | 4                   | Nontrivial line character $\lambda$, then multiplier $\omega$ |
| `weighted-line-polar-r-dual`, `weighted-line-polar-s-dual` | [Line induction with their ordered dual quotient fibres](orthogonal-line-polar.md#dual-polar-quotient-fibres)                 | 4                   | Nontrivial line character $\lambda$, then multiplier $\omega$ |

Every row accepts arbitrary supplied Jordan partitions and native exchanged
return labels at every odd q, in either Witt form. The minimum rank records
the dimension needed for its quotient representation. The `multiplierCharacter`
and optional `lineCharacter` fields name the formal character coordinates.
Quadratic nontrivial line characters are included.

Choose `extension: 1` for the canonical action. For a polar row this is the
action on its singular-line eigenspace. Its dual is the corresponding
summand in trivial-line Steinberg induction. For a weighted line it is the
actual induced quotient action. Choose `extension: -1` for the component
twist by $\nu=\det/\mu^n$.

A `GONonsquareOuterClass` records the multiplier $\mu$, its quadratic-field
root c with $c^2=\mu$ and $c^q=-c$, and the signed primaries of g itself.
Its `exchanged.rank` is r for one odd return space of dimension $2r+1$
over $\mathbb F_{q^2}$. The implementation merges identical primary orbits,
sorts the Jordan partitions, and retains an immutable class snapshot.
Supply the native unipotent label on that return space when it is nonidentity.
The [class convention](#nonsquare-class-marks) describes the signs and field
conditions.

Specialization takes character residues in `characterCoordinates` order.
Full rational PGO additionally requires $2k_\omega=0\bmod(q-1)$ for an
unweighted row, or $k_\lambda+2k_\omega=0\bmod(q-1)$ for a weighted line.
Both class and character conditions are checked when the trace is zero.

### General unipotent rows

Use `row: 'unipotent'` with a native `unipotentCharacters` index
in the supplied vector form. This selects any graph-invariant
unipotent GSO row, with one multiplier character. It accepts every
odd q, either Witt form and arbitrary supplied rational Jordan
classes in vector rank at least two. A degenerate D symbol uses the
[Clifford-induced route](#clifford-induced-full-go-and-pgo).

The positive extension is the one whose restriction to O has
`extension: 1` in the ordered O formula. The other sign tensors it
by $\nu=\det/\mu^n$. The evaluator combines the ordered Fourier
coefficients with the [odd-height exchange theorem](orthogonal-outer-exchange.md#ordered-character-formula).
It retains the native rational return label over $\mathbb F_{q^2}$.
Ordinary GL and unitary primaries retain their supplied partitions.

The first nonuniform height is three. The split special symbol below
has value $(q^8+3q^4)/4$ on the indicated class.

```ts
import {
  ClassicalSymbol,
  goNonsquareOuterCharacterExpression,
  rootdatum,
  symbolicElement,
  unipotentCharacters,
} from 'tschevie';

const group = rootdatum('so', 18);
const symbol = new ClassicalSymbol([
  [1, 3, 5],
  [0, 2, 4],
]);
const characterIndex = unipotentCharacters(group).characters.findIndex(
  (record) => record.parameter.kind === 'symbol' && record.parameter.symbol.equals(symbol),
);
const expression = goNonsquareOuterCharacterExpression(
  group,
  { row: 'unipotent', characterIndex, extension: 1, multiplierCharacter: 'omega' },
  {
    multiplier: symbolicElement('mu', { fieldDegree: 1 }),
    scalarRoot: symbolicElement('c', { fieldDegree: 2 }),
    cycles: [],
    exchanged: { rank: 4, unipotentLabel: '531(11,11)' },
  },
);
console.log(String(expression.terms[0].coefficient));
```

For PGO use `projectiveOrthogonalOuterCharacterExpression` with the
adjoint datum and the same vector character index. Its multiplier
residue must satisfy $2k_\omega=0\bmod(q-1)$, including when the trace
vanishes. The scalar root may be replaced by its negative, and
scalar relifts preserve the projective value.

The public type `GOUnipotentCharacter` records this selector.
`GOOuterCharacter` is the union with the canonical and weighted-line
selectors. A native unipotent degree has type `ValuePolynomial`,
allowing rational coefficients. Existing fixed selectors retain
`LaurentPolynomial` degrees. The fourth argument to either factory,
`maximumTerms`, is an optional computational bound on the exact
Fourier and local-partition sums, defaulting to 100,000.

## Scalar transport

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
still apply. At odd q the square-subgroup calculation delegates to the
supported SO/O source rows and normalized rational classes. The degree refers to an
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

Let $m_i$ be the sizes of the free dual GL/unitary partitions and $k_i$ their
determinant-character residues. Let the fixed negative dual space have
rank t and Witt sign $\epsilon_-$, with $t=0$ and $\epsilon_-=1$ when absent. An isolated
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

## Full connected GSO at odd q

Use `gsoCharacterExpression` on either SO vector datum in dimension
$2n\ge4$. This computes one full GSO irreducible on a supplied class.
The following example uses the two members of the split four-dimensional
tensor frame. The multiplier character stays formal.

```ts
import { gsoCharacterExpression, rootdatum, symbolicElement } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
for (const orientation of ['even', 'odd'] as const) {
  const f = gsoCharacterExpression(
    rootdatum('so', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, characterIndex: 1 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      cycles: [],
      exchanged: { rank: 1, form: 'split' },
      orientation,
    },
  );
  console.log(orientation, String(f.terms[0].coefficient), f.characterCoordinates[0].name);
}
```

```text
even 1 omega
odd -1 omega
```

The following deductions use the [SO character calculation](orthogonal-character-values.md#localizing-the-other-fourier-columns)
and its hypotheses, including the [all-odd-field comparison](orthogonal-character-values.md#passing-from-large-fields-to-every-odd-q).
They concern **supplied labels**, with the same finite expansion budget.
No enumeration of all characters or all eigenvalues is needed.

### Nonsquare class marks

Put $K=\mathbb F_{q^2}$ and choose $c\in K^\times$ with $c^2=\mu$ and
$c^q=-c$. In a rational basis $h=g/c$ satisfies $F(h)=-h$.
Use the eigenvalues of **g** for this branch. Match x to $\mu/x$.
The nonfixed primaries are signed cycles of degree d, multiplicity m,
and sign $\tau$. The return satisfies $x^{q^d}=x$ or $\mu/x$
respectively. They use the same primitive-orbit, disjointness and
partition conditions as the [signed-cycle construction](symbolic-deligne-lusztig.md).
A positive block is hyperbolic and a negative one has Witt sign
$(-1)^m$, by the GL pair and Hermitian descriptions.

The remaining two eigenspaces for $c,-c$ are nondegenerate, exchanged,
and each has dimension M. Taking determinants on the pairs gives

$$
 \det(g)/\mu^n=(-1)^M.
$$

For GSO write $M=2r$. Supply `exchanged` of rank r with one
K-form and one native rational SO label for its unipotent part.
Omit it for $r=0$. To see the form rule, descend the two spaces by
the trace of the K-bilinear form. Each diagonal line of coefficient b
gives determinant of square class $\Delta N(b)$, where $\Delta$ is
a nonsquare (the trace pairing has determinant $4\Delta$ in the basis
$1,\sqrt\Delta$). Thus in even K-dimension the Witt sign is unchanged.
Multiply it by the free-block signs to get the prescribed ambient sign.
A simultaneous determinant change on both members is proper and
rational. Consequently the return unipotent mark is taken up to
**full** K-isometry, including fusion of a very-even pair. All base
multipliers are squares in K, so they add no further fusion on this
block. The nonfixed centralizer factors are GL or unitary, where
partitions suffice.

There is still an ambient orientation. Write
$K_0=\mathbb F_q^\times\mathrm{SO}(q)$ and use orientation and
multiplier square class as coordinates on $\mathrm{GO}(q)/K_0$.
Both bits occur independently by reflections and surjectivity of
the multiplier on GSO (Lang's theorem for SO). A square-multiplier
element centralizing g rescales to an isometry. It has determinant
one on every reciprocal pair, and equal determinants on the two
conjugate fixed spaces, hence determinant one in total. Since g
itself centralizes g, the image of its centralizer is precisely
$\langle gK_0\rangle$. Thus each nonsquare GO class gives two
$K_0$-orbits. For proper g these are the two GSO classes exchanged
by graph conjugation. For improper g the two orbits fuse under GSO.

Use `orientation: 'even'` for forward Frobenius lists with the marked x
on each copy. On the exchanged block mark r double-length cycles
starting at c, all positive except one negative if the return is
nonsplit. The other orientation reverses one hyperbolic pair.
Witt extension gives an isometry realizing any identification of the
primary data, and the determinant argument proves that the two
choices differ by exactly this orientation. Changing c to $-c$
requires toggling that bit precisely on a nonsplit return, since
moving the start across a negative wrap reverses one pair.
The tests check both the mark and its effect on character arguments.

### Choosing the extension

Supply an [SO Jordan row](orthogonal-character-values.md#character-and-class-parameters),
including its embedding mark. Write A and B for the dual positive
and negative symbols, counting an absent space as degenerate.
If both symbols are nondegenerate, choose either SO constituent and
`extension: 'induced'`. Otherwise choose `1` for the marked lift or
`-1` for its twist by the quadratic multiplier. In all cases append
one multiplier character $\omega$ with exponent b. These labels
allow equivalent presentations.

Here is the justification. The inclusion of SO in GSO is a regular
embedding. The dual map from GSpin to SO has connected central
kernel, and the derived group upstairs is simply connected. The
centralizer of a lifted parameter is connected. Its projection is
the identity component of the projected centralizer, since the
commutator on the inverse image of that component takes values in
the finite intersection of the central kernel with the derived group.
Lang's theorem gives rational lifts. The component outside the
connected centralizer exists exactly when both fixed spaces occur.
It reverses their two orientations simultaneously. It takes a lift
to its translate by the nontrivial central element of order two,
because the commutator is nontrivial and its square is trivial.
In character terms this is the quadratic multiplier twist.

By connected-centre Jordan decomposition and equivariance under
central twists ([Geck–Malle, §4.7](https://doi.org/10.1017/9781108779081)),
the twist stabilizes the row exactly when both fixed labels are
nondegenerate. Indeed it fixes the unordered nondegenerate symbols
and exchanges each degenerate fork. No larger multiplier self-twist
is possible since scalar multipliers include all squares. The
[SO stabilizer calculation](orthogonal-character-values.md#the-two-symbol-calculation)
then gives the same constituents on restriction. Equivalently
Clifford theory for the cyclic multiplier quotient gives multiplicity
one, and the squared restriction norm is the self-twist order. In
the pair case the two constituents are interchanged by a nonsquare
similitude. The induced trace vanishes on nonsquares, **after**
validating the class, and adds both rows on the square subgroup.

On `kind: 'square'` supply $h=g/c$ over the base field. Multiply the
SO value or sum by the scalar character of exponent

$$
  A(q)+\sum_i m_i k_i+2b
$$

on c with the offset above. The choice of root changes both factors
by the same sign. This recovers every permitted central character,
since $2b$ ranges over the even residues.

### Torus phase and connected reduction

Use the common multiplier lattice. On a unitary dual primary of
degree d, size m, the determinant generator to power $q^d+1$ is
$\mu^m$. Hence changing its residue by $q^d+1$ also changes b by m.
Positive primaries have modulus $q^d-1$ with no shift. On a relative
cycle of length j use the norm for GL and for a unitary factor use

$$
 \prod_{i=0}^{j-1}
  \mu^{[i\ \mathrm{odd}]}x^{(-1)^i q^{di}} .
$$

This follows by taking determinants on one half of the pairs along
the signed return. On the dual side each odd turn exchanges d pairs,
contributing parity $d\lfloor j/2\rfloor$. In the SO signed-word
convention a negative cycle of length l reads the other $l-1$
entries in the reciprocal half, relative to the forward list. Add
that conversion for every negative free cycle when using forward
coordinates. At relative length one this gives the original SO
character frame. The same alternating-turn correction is required in
SO on either characteristic branch. Omitting it separates two tori
in a single unitary factor into different embeddings.

For a fixed negative space B of Witt bit $e_B$ (one for nonsplit)
put, on its marked torus with k negative cycles,

$$
 \lambda_B=\mu^{(e_B-k)/2}\prod_{(l,\tau,x)} x^{(q^l-\tau)/2}.
$$

These powers are formal multiplicative character arguments in the
common root-of-unity chart. A fork reversal multiplies the phase
by $\kappa(\mu)$. The [lattice calculation for the spin lift](symplectic-character-formulas.md#similitude-series-and-descent)
applies word for word because the coordinates here are also the
chosen vector half and the multiplier. Applying $q\phi-1$ to
the half mark on B gives the displayed powers and evaluating at
$cI$ gives the B part of $A(q)$. For a spinor twist apply the
analogous $\lambda_V$ on the marked element torus, once. When B
is evaluated by a nonuniform term, use its complement J instead,

$$
 \lambda_B=\lambda_V\lambda_J^{-1}\mu^{e_B e_J}.
$$

This follows by adding the half marks and using
$e_V=e_B+e_J-2e_Be_J$. Use the complement fork in this division.
The ambient orientation of the chosen row is applied to the torus
embedding. A separate spinor twist always uses the original element
frame.

Expand each free dual row in its GL/U torus basis. Apply the
[SO single-symbol transform](orthogonal-character-values.md#from-an-ordered-symbol-to-a-weighted-average)
to each fixed label. Its uniform part uses both D fork indices,
with ordinary torus multiplicity divided by the rational Weyl
centralizer. A plane contributes just its one signed cycle. In the
extension case at most one fixed symbol has higher terms because
a degenerate symbol is uniform. Thus one may expand the other fixed
factor entirely into tori. Connected-centre compatibility with
Lusztig induction (Geck–Malle, Theorem 4.7.2) proves this substitution
by applying it to the Levi retaining the remaining fixed space.
For a remaining negative space first use the full spin twist and
inverse complementary phase just computed. The overall sign is
$\epsilon_G\epsilon_{C^*}$ with $\epsilon$ equal to minus one to
the rational split rank. The two intermediate Levi signs cancel.
The common scalar torus cancels too. The fixed factors contribute
ranks $r-e$ each and the free factors contribute m or
$\lfloor m/2\rfloor$ for GL or U. This gives the induction sign
used in the ordinary SO formula.

For positive even height h, expand the remaining almost column
as the signed-cycle average of induction from its cuspidal almost
column in rank $h^2$. The weight on w is its bipartition character
divided by the signed centralizer order, with the same Fourier
weight $2F$ as in SO. To justify this class-function identity
use [Waldspurger, §§3.1–3.3, 3.7–3.8, Theorem 5.1](https://www.numdam.org/item/MSMF_2004_2_96__1_0/)
first over sufficiently large odd fields. The rank sign cancels the
induction shift [as in SO](orthogonal-character-values.md#relative-tori-and-local-rows).
The identity of coefficients is field independent. Indeed successive
restrictions at signed cycles on these graph-invariant symbols have
the [hook and cohook matrices](orthogonal-character-values.md#nonuniform-localization-at-every-even-q)
by Asai's rule and the positive-length restriction argument there,
which uses only unipotent Harish–Chandra series and works also at
odd q. All remaining ranks are at least $h^2$. Equivalently one can
apply signed base change and the SO comparison on these unipotent
rows. Restriction from GSO to SO identifies the unipotent bases
([Geck, Lemma 4.4](https://arxiv.org/pdf/2105.00722#page=16)).
It commutes with these inductions since the Levi maps onto the same
multiplier torus, with connected kernel. In the induction variety
the rational multiplier fibres are permuted transitively by right
Levi multiplication and the fibre at one is the SO variety. Taking
the Levi tensor product therefore gives precisely the restricted
induction. This proves the expansion upstairs.

### Return Green function and its sign

The next argument determines the exchange sign. It is a deduction
using the cited cuspidal-sheaf and SO results. Write
$\delta=\kappa(-1)$, $E_h=(h^3-h)/3$ and let $\xi$ be the Witt
sign of the whole return block.

Allocate signed cycles to primary blocks with each distinct starting
value counted once. GL/U blocks keep their usual Green coefficients.
On the exchanged block only even lengths can occur. Divide the
length by two and keep the sign, since the first step exchanges c and
$-c$ and the reciprocal map fixes each of them.

- At height zero the return cycles must have product sign $\xi$.
  Select the ambient parity by comparing the marked lists. A
  changed start on a negative cycle changes this parity. Sum the
  direct and reversed SO Green transports over K. Even when the
  two numbers agree they are separate terms.
- At positive height h reserve $h^2$ dimensions of the K-space
  for the cuspidal seed. Insufficient space gives zero. Allow either
  sign for the remaining torus. Use one shifted generalized Green
  function $\mathcal G_h$ on the supplied rational label, evaluated
  over K, multiplied by
  $$
      \sigma_h\,\delta^{h/2}\,\xi .
  $$
  Use the [full-isometry normalization](orthogonal-character-values.md#the-full-orthogonal-lift-on-nonsplit-blocks)
  in $\mathcal G_h$. The identity and very-even supports give zero
  at positive height. The recursion below specifies $\sigma_h$.

**Seed comparison.** Work in the adjoint group on the image of
the semisimple element. Unipotent characters pull back along the
central torus quotient with their labels, as also follows by
restriction of the torus rows, whose multiplicities separate the
unipotents. Use [Shoji, §§3.1(b)(iii), 3.2 and 4.2–4.4](https://arxiv.org/pdf/0712.2296#page=8)
for the odd-characteristic cuspidal datum and rank-one order-two
local systems, and the almost-character comparison of Shoji
([Geck, Theorem 2.7 and the paragraph following it](https://arxiv.org/pdf/1711.05778v2#page=5),
including the nonsplit case). The adjoint group has connected centre
and simple quotient, and odd p is good. The unipotent cuspidal
sheaf in split rank $h^2$ has two orthogonal spaces of dimension
$h^2$ with partition $(2h-1,2h-3,\ldots,1)$ on each, modulo central
scalars. Cleanness gives zero off this support. The same sheaf is
graph stable by uniqueness. Its trace spans the cuspidal almost
line also for the graph Frobenius. Indeed the other unipotent
almost columns are obtained by relative induction from smaller
ranks or from tori, by the preceding expansion. The orthogonal
complement is one-dimensional at this source rank in either form.
The cuspidal trace belongs to that complement by cuspidality and the
unipotent comparison. This argument does not require the existence
of a cuspidal **irreducible** of the twisted form at that rank.

At the split origin take two identical split representatives with
the same ordered chains. By the
[SO local signs](orthogonal-character-values.md#signs-and-local-system-coordinates)
the almost trace there is $\delta^{h/2}q^{E_h}$. The plain exchange
P of the two spaces has determinant one, order two and centralizes
the projective point. It acts on the stalk by a sign $\sigma_h$,
independent of the power of Frobenius for fixed characteristic.
Indeed the same geometric unipotent sheaf and the same exchange
are used for each power. The arbitrary scalar of a Frobenius
isomorphism cancels in the ratio to the origin. Lang's theorem
realizes this twist in the adjoint group. The two-step return has
unchanged split mark since $P^2=1$. On lifting to GSO its scalar
satisfies $c^q=-c$, as required.

For the nonsplit form compose Frobenius at the origin with the
reflection R on the shortest chain of the second space. The SO
trace there acquires a minus sign. Twisting this Frobenius by P
has the **same** stalk ratio $\sigma_h$, and the return now acts by
R on both members since $(PR)^2$ is their pair of shortest-chain
reflections. This is exactly the nonsplit return origin. More
generally twists on the two spaces enter the return by their
product. Their common alternating chain mask selects the first,
third and subsequent alternate sizes in increasing order. The
product of the two signs is its value on the return twist. This
proves the seed formula since $(q^2)^{E_h/2}=q^{E_h}$.

**Induction at a marked point.** Apply
[Malle–Rotilio, Theorem 2.1](https://arxiv.org/abs/2003.14231)
with the torus slots and residual seed. A matched point determines
the remaining K-form by orthogonal subtraction. At height zero
there are two components in the semisimple centralizer if the
exchanged block is present. A determinant reversal over K has base
determinant one and represents the additional component. The
torus has connected centralizer within itself, so the two transports
both contribute. Without the exchanged block the ordinary oriented
GL/U rule applies. At positive height an isometry of the remaining
space permits determinant correction over the algebraic closure,
and the torus assignment determines one rational class in the
inducing group. More explicitly, of the two orientations
in the inducing group exactly one agrees with the given ambient
orientation after inserting the marked tori. Both produce the same
seed value since this unipotent almost column is graph invariant.
The simultaneous reversal on the two seed spaces represents the
extra centralizer component already in the Levi. Thus the component
indices cancel and each point contributes once.

On the connected centralizer the two-step induction is ordinary
induction over K. Write $F(x,y)=(F_2(y),F_1(x))$ on the exchanged
product and take radicals $U_1=F_2(U_2)$. In the induction variety
$y=F_1(x)v$ for $v\in U_2$, and $x^{-1}F_2F_1(x)\in U_1$.
Projection has affine fibre $U_2$, contributing its degree-one
action in even top compactly supported cohomology. The common
multiplier cancels by the same fibre argument as above. A negative
relative cycle lifts with a reversal on the **longest** seed
chain, unselected by the positive mask. Thus the initial Witt
factor is that of the whole K-block. Applying the full-isometry
lift on each rational support gives precisely $\xi\mathcal G_h$,
including the change of shortest chain at the nonsplit origin.
This also proves independence of the residual orientation.

### Determining the geometric exchange

At $h=2$ use the split D₄ cuspidal irreducible on the return
$(3,1)$ class marked `2,2(11)`. In its uniform projection only
$(-2,-2)$ can contribute, with weight $-1/8$. Two starts survive
the parity condition and each gives two regular Green values one.
The higher Fourier entry is $1/2$. Hence the trace is
$(-1+\sigma_2\delta q^2)/2$. The projective semisimple part has
order two, so reduction modulo two of this trace gives the trace
at u alone. This follows by decomposing into its two eigenspaces,
which are stable under u. On restriction of scalars u has partition
$(3,3,1,1)$. Each primitive multiplicity line of square class b
over K becomes a plane of sign $-\delta\kappa_K(b)$ by the trace
determinant above. On the chosen mark both lines are square since
$-1$ is square over K. Thus both planes are nonsplit if $\delta=1$
and split otherwise. The split SO₈ unipotent column calculation
gives $q^3$ on `3311(2)` and zero on `3311(11)` for this row.
These two inputs can be reproduced independently of the exchange:
use the ordinary torus projection of `D4` at u in SO and omit
the positive height, since the opposite fixed space is empty.
Consequently the value is odd exactly when $\delta=1$. Since
$q^2\equiv1\bmod4$, this forces $\sigma_2=-1$ in each odd
characteristic. Changing to `2,2(2)` changes both primitive signs.
For the nonsplit return the shortest chain is changed first.
In particular the corresponding `.3` check uses $(+2,-2)$
and the opposite sign of the nonuniform coefficient.

For even $h\ge4$ use the split special row with singles
$0,\ldots,2h-1$ and alternating rows. The Fourier denominator is
$2^{h-1}$, all signs positive. Take the split exchanged origin in
rank $h^2$. For even $0\le d<h$ let $S_d$ be the bipartitions
obtained by distributing those singles with row-length difference
$2d$ and subtracting staircases. Keep both orders when $d=0$.
For a signed partition x let $D x$ double lengths retaining signs,
and let $z_B(x)$ be its full signed Weyl centralizer. Compute

$$
 L_h=\sum_{d=0,2,\ldots,h-2}\sigma_d
 \sum_{|x|=(h^2-d^2)/2}
 \frac{\sum_{\rho\in S_d}\operatorname{tr}\rho(Dx)}{z_B(x)}
 \mathcal G_d(x,u;1),
 \qquad \sigma_0=1.
$$

For $d=0$ retain only positive total sign and use one ordinary
return Green value. To verify the weights, if x has l cycles then
$z_B(Dx)=2^l z_B(x)$. At positive d there are $2^l$ starts and
one transport. At zero height with a negative cycle half the starts
survive, the D centralizer is half as large, and there are two
transports. If all cycles are positive only one fork survives with
all starts, the full centralizer, and two transports. Both counts
at zero height give the factor two accounted for by the two
orders. The remaining top contribution at formal $q=1$ is just
$\sigma_h$.

For each fixed odd p take $q=p^{2^j}$, $j\to\infty$. These tend
to one 2-adically and have $\delta=1$ for $j>0$. At each q take
a fresh nonsquare and the same split geometric marking. The
special-row trace is rational by the formula, hence an integer by
character integrality. The rational polynomials in the lower
terms have fixed denominators. Passing to the limit gives

$$
 (L_h+\sigma_h)/2^{h-1}\in\mathbb Z_2 .
$$

Exactly one sign can work since their difference is $2^{2-h}$.
Existence follows from the geometric comparison. Induction now
determines the same sign in every odd characteristic. This is a
finite rational recursion, with no specialization of the requested
formula. For example $L_4=3-4=-1$, forcing $\sigma_4=1$.
The GSO₃₂ regression checks the $q^{20}/8$ top term and the
$-\delta q^{14}/2$ lower coefficient on `7531(11,11,11)`.

### Nonsquare outer GO

Use `goNonsquareOuterCharacterExpression` with `row: 'steinberg'`
or `'trivial'`, an extension sign and a multiplier character.
Here M is odd, so `exchanged: { rank: r }` specifies $M=2r+1$.
It accepts the native odd SO unipotent label. The trace determinant
determines the K-discriminant uniquely from the ambient form and the
free blocks. Scaling the odd form gives the same isometry group.
An outer element of the full isometry group of the K-block acts by
an inner automorphism since $-I$ has determinant minus one.
These labels specify the fused class needed for a GO value.

The trivial extension has value one before twisting. For the
canonical Steinberg extension use [Digne–Michel, Proposition 2.13](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=11).
At odd p quasi-semisimplicity here is equivalent to semisimplicity:
the graph component has order two and the unipotent part of a
quasi-semisimple element would lie in the torus of a normalized
Borel pair. Conversely the eigenspace decomposition of a semisimple
outer element gives such a pair by leaving a single swapped
hyperbolic plane and diagonalizing the other pairs over the closure.
Thus a nonidentity unipotent part gives zero. Otherwise put

$$
 R=r+\sum_{\tau_i=1}m_i+\sum_{\tau_i=-1}\lfloor m_i/2\rfloor,
 \qquad D=2r^2+\sum_i d_i m_i(m_i-1)/2 .
$$

The value before twisting is $(-1)^{n-1-R}q^D$. The connected
centralizer has one odd SO factor over K and GL/U factors over
the indicated return fields. They give rank R and p-part $q^D$.
The additional split scalar dimension occurs in both ranks in the
sign. Multiply either result by the extension sign and $\omega(\mu)$.

In dimension four use the tensor model for the split form and
Hermitian matrices for the nonsplit form. The map on the first is
$(A,B)\mapsto A\otimes B$ with kernel the opposite scalars.
On the second it is $X\mapsto AX\bar A^t$ with kernel the norm-one
scalars. The determinant multiplier is respectively $\det A\det B$
and $N(\det A)$. The kernel computations and group orders give
surjectivity. In the connected tests the first model gives a
product of two GL₂ values, the second a GL₂ over K value.
For the positive outer extension the split flip contracts the
Steinberg tensor to the trace at AB. In the other form q-Frobenius
acts on the projective line over K, and its twisted permutation
trace counts the lines fixed by the semilinear product. For regular
norm, those lines are eigenlines of its square, fixed individually
for split norm and exchanged for nonsplit norm. Subtracting the
constant gives $+1,-1$ respectively, just as for AB. These checks
fix the extension sign independently in both forms.

For any graph-invariant unipotent GSO row the
[ordered formula](orthogonal-outer-exchange.md#ordered-character-formula)
uses one shifted odd SO Green value over K at each positive odd height h.
Its sign is $\epsilon_0^{(h-1)/2}$ with $\epsilon_0$ the Witt sign
of the entire exchanged summand over the base field. It preserves the
native rational return mark. The [polar calculation](#polar-traces-on-mixed-nonsquare-outer-classes)
gives an independent determination for two of these rows.
The [weighted line inductions](#weighted-singular-line-characters)
give mixed values through their canonical monomial action. The
[Clifford-induced route](#clifford-induced-full-go-and-pgo) separately
covers the certified graph-noninvariant GSO family.

### The two polar constituents on nonsquare outer classes

Use `row: 'polar-r'` or `row: 'polar-s'` with
`goNonsquareOuterCharacterExpression` on an SO vector datum, or
`projectiveOrthogonalOuterCharacterExpression` on the adjoint datum.
The two labels refer to the eigenvalues of the nonperpendicular-line
matrix in the theorem below. They do not denote external table numbers.
Both Witt forms and every odd field are supported for vector rank
$n\ge3$, with arbitrary supplied rational unipotent parts.
The [mixed-class theorem](#polar-traces-on-mixed-nonsquare-outer-classes)
proves the formula using the number of Jordan blocks on each singleton.
Class and scalar conditions are checked even when the trace vanishes.

Keep the multiplier character formal. The following nonsplit mixed
example uses a quadratic norm primary with partition $(2,1)$ and
its exchanged line. Two Jordan blocks give the same coefficients
as two identity blocks, although the ambient dimensions differ.

```ts
import { projectiveOrthogonalOuterCharacterExpression, rootdatum, symbolicElement } from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const z = symbolicElement('z', { fieldDegree: 2, norm: mu });
for (const row of ['polar-r', 'polar-s'] as const) {
  const f = projectiveOrthogonalOuterCharacterExpression(
    rootdatum('pso-', 8),
    { row, extension: 1, multiplierCharacter: 'omega' },
    {
      multiplier: mu,
      scalarRoot: c,
      exchanged: { rank: 0 },
      cycles: [{ length: 1, sign: -1, multiplicity: 3, unipotentPartition: [2, 1], element: z }],
    },
  );
  console.log(row, String(f.terms[0].coefficient), f.terms[0].theta.argument[0].kind);
}
```

```text
polar-r q - 1 eigenvalue
polar-s -q eigenvalue
```

Each term multiplies the displayed coefficient by $\omega(\mu)$.
The `extension` sign selects the permutation realization or its
component-character twist. PGO additionally checks scalar descent
when specializing.

**Theorem.** Let $q$ be odd, $n\ge3$ and $V$ a nonsingular quadratic
space of dimension $2n$ and Witt sign $\epsilon=\pm1$ over $\mathbb F_q$.
Write $G=\mathrm{GO}(V)$, $H=\mathrm{GSO}(V)$ for the finite groups and
$\nu(g)=\det(g)/\mu(g)^n$ for the component character. Assume $g$
is semisimple, $\nu(g)=-1$ and $\mu=\mu(g)$ is nonsquare.
Use the **eigenvalues of g** in the marked primary data. Put
$[m]_z=1+z+\cdots+z^{m-1}$ and form two polynomials

$$
 P=\sum_{(d_i,\tau_i)=(1,+1)} [m_i]_q,\qquad
 U=\sum_{(d_i,\tau_i)=(1,-1)} [m_i]_{-q}.
$$

Each distinct primary contributes once with its full multiplicity.
In particular, the negative singleton has
$x^q=\mu/x$ and $x\notin\mathbb F_q$. Its norm is $\mu$.
Neither longer cycles nor the exchanged odd spaces enter these sums.

Let $X$ be the set of rational singular lines and $D$ the matrix with
$D_{L,M}=1$ for nonperpendicular lines and zero otherwise. On the
augmentation of $\mathbb C[X]$ write $R,S$ for the two eigenspaces

| Row | Eigenvalue of $D$   | Degree                                      |
| --- | ------------------- | ------------------------------------------- |
| $R$ | $\epsilon q^{n-2}$  | $\sum_{j=1}^{n-1}q^{2j}$                    |
| $S$ | $-\epsilon q^{n-1}$ | $\epsilon q^{n-1}+\sum_{j=1}^{n-1}q^{2j-1}$ |

Both are irreducible on restriction to H. Order their extensions by taking
the actual permutation operator $e_L\mapsto e_{gL}$ on each space
as the positive choice. The negative choice tensors with $\nu$.
For $a=0,1$ and any multiplicative character $\omega$ of the base field,

$$
 \boxed{\begin{aligned}
 (\nu^a R\otimes(\omega\circ\mu))(g)&=(-1)^a\omega(\mu)(P-U),\\
 (\nu^a S\otimes(\omega\circ\mu))(g)&=(-1)^a\omega(\mu)(P+U-1).
 \end{aligned}}
$$

The same letters denote the corresponding characters. For
**collinearity** adjacency (distinct perpendicular lines), the order
positive then negative eigenvalue is $(S,R)$ for the split form and
$(R,S)$ for the nonsplit form. The eigenvalue convention matters even
when no free primary occurs.

**Why this computes an ordered uniform pairing.** Normalize the scalar
product on the outer component by $1/|H|$ and take it linear in its
first variable. The element $g$ is quasi-semisimple by the Borel-pair
argument above. By [Digne–Michel, Proposition 6.4](https://msp.org/pjm/2015/279-1/pjm-v279-n1-p10-p.pdf#page=17)
the indicator $\pi_g$ of its H-class scaled by $|C_H(g)|$ is uniform.
Consequently $f(g)=\langle f,\pi_g\rangle=\langle p_{\rm unif}f,\pi_g\rangle$.
This statement fixes the test function. It does not choose a sign
for $f$. We compute this pairing by an explicit intertwiner.

Indeed SO has three orbits on ordered pairs in $X^2$, given by equality,
distinct perpendicularity and nonperpendicularity. All occur since
the Witt index is at least two. Witt extension applies to each pair
after scaling representatives to equalize their pairing. An improper
extension can be corrected by a reflection in a nonsingular vector
perpendicular to both lines. Such a vector exists even for a totally
singular two-space, since its perpendicular modulo that space has
dimension $2n-4>0$. The permutation character thus has squared norm
three and the trivial character occurs once. The other two summands
are distinct irreducibles already on SO. Every similitude commutes
with $D$ in this action. In particular, for a rational reflection
$\gamma$ the permutation operator on either summand squares to one
and conjugates $\rho(h)$ to $\rho(\gamma h\gamma^{-1})$ for all $h\in H$.
This fixes one extension of each graph-invariant H row globally.
The other is its unique component twist by Schur's lemma.

For the spectrum use [Bailey–Spiga, Lemma 2.1](https://link.springer.com/article/10.1007/s00013-023-01829-2#Sec2)
with polar parameters $(n,0)$ or $(n-1,2)$ respectively.
The opposite matrix $D$ is the all-ones matrix minus the identity and
the collinearity matrix. It has valency $q^{2n-2}$, and the displayed
degrees also follow from $\operatorname{tr}D=0$ and

$$
 |X|=(q^n-\epsilon)(q^{n-1}+\epsilon)/(q-1).
$$

Let $F$ count fixed lines and $J$ count lines nonperpendicular to
their image. Pairing the two permutation traces with $\pi_g$ gives

$$
 R(g)+S(g)=F-1,\qquad
 R(g)-q S(g)=\frac{J-q^{2n-2}}{\epsilon q^{n-2}}.
$$

The second equation uses the trace of $D$ times the specified
permutation operator. It supplies precisely the information absent
from the first equation. This computes the two required pairings
without assuming a table of disconnected torus scalar products.

**The quadratic pencil.** Put $B(v,w)=Q(v+w)-Q(v)-Q(w)$,
$T=g+\mu g^{-1}$ and
$N=\#\{v\mid Q(v)=B(v,gv)=0\}$, including zero. Then $T$ is self-adjoint,
$B(v,gv)=B(v,Tv)/2$ and $J=|X|-(N-1)/(q-1)$. The only rational
eigenlines of $g$ occur in split singleton pairs. Each eigenvalue
there has an entirely singular $m_i$-space since $x^2\ne\mu$.
Thus $F=2P$.

Over the algebraic closure the two eigenspaces of $g$ at $c,-c$,
$c^2=\mu$, have the same odd dimension $M=2r+1$, since Frobenius
exchanges them and $\nu(g)=(-1)^M$. On these spaces $T$ has
eigenvalues $2c,-2c$. Every other eigenvalue $t=x+\mu/x$ of $T$
has even multiplicity, since $x$ and $\mu/x$ give a paired sum.
The rational ones correspond precisely to the singletons. Set

$$
 \delta_t=\kappa(t^2-4\mu),\qquad
 \epsilon_t=\begin{cases}1&\delta_t=1,\\(-1)^{m_t}&\delta_t=-1,\end{cases}
$$

where $\kappa$ is the quadratic character. The $2m_t$-space at $t$
has sign $\epsilon_t$. It is nondegenerate because $T$ is semisimple
and self-adjoint. A split pair is hyperbolic. In the other case
the two conjugate halves give a Hermitian space over $\mathbb F_{q^2}$,
whose diagonalization yields $m_t$ anisotropic norm planes over the
base field.

Apply additive orthogonality to the two equations for $N$.
For a nontrivial additive character and a nonsingular quadratic
form of dimension $2h$, the vector sum of the character of the form
is its Witt sign times $q^h$. A hyperbolic plane gives q by summing
one coordinate first, and a norm plane gives $1-(q+1)=-q$ by its
norm fibres. A radical of dimension j multiplies the sum by $q^j$.
All ranks in this pencil are even, so the answer is constant on
each nonzero scalar orbit of pencils.

For $[a:b]\in\mathbb P^1(\mathbb F_q)$ consider
$B(v,(aI+bT)v)/2$. At nonsingular parameters its sign is
$\epsilon\kappa(a^2-4\mu b^2)$. Indeed the determinant on the
exchanged spaces contributes $(a^2-4\mu b^2)^M$, and every other
orbit contributes a square in the base field, by taking the norm
of its factor to an even power. The sum of these generic signs
over **all** projective parameters is zero. The affine sum of
$\kappa(t^2-4\mu)$ is $-1$, by counting the $q-1$ factorizations
$(t-y)(t+y)=4\mu$, and infinity contributes one.

At $[-t:1]$ remove the entire $2m_t$-space. Its orthogonal
complement originally had sign $\epsilon\epsilon_t$ and the
remaining operator has determinant character $\delta_t$ by the
same orbit argument. The vector sum there is consequently
$\epsilon\epsilon_t\delta_t q^{n+m_t}$. Replacing the corresponding
generic term and including the zero pencil gives

$$
 N=q^{2n-2}+(q-1)\epsilon q^{n-2}
     \sum_t\delta_t(\epsilon_t q^{m_t}-1)
  =q^{2n-2}+(q-1)\epsilon q^{n-2}\big((q-1)P+(q+1)U\big).
$$

The first equality includes the factor $(q-1)/q^2$ for each
projective direction. Substitution gives
$R(g)-q S(g)=q-(q-1)P-(q+1)U$. Solving with $F=2P$ proves
the formula, including the constant $-1$ and the order of the rows.

**Connected and isometry labels.** In the positive fixed dual space
of rank n use the following symbols, with no negative dual space,
free dual factors or spinor twist. This identifies the rows in the
[marked vector frame](outer-orthogonal-traces.md#the-ordered-formula).

| Row | Split         | Nonsplit              |
| --- | ------------- | --------------------- |
| $R$ | $(1,n)/(0,1)$ | $(0,1,n)/(1)$         |
| $S$ | $(n-1)/(1)$   | $(1,n-1)/\varnothing$ |

Here is a check of the identification independent of external row
numbers. On SO let $I_\pm$ be Lusztig induction of the trivial
character from a signed singleton Levi with the remaining orthogonal
factor of sign $\pm\epsilon$. The positive induction is the singular-line
permutation module. By [Asai's restriction rule, Lübeck–Malle,
Theorem 3.2](https://arxiv.org/pdf/1508.01627v4#page=7), the trivial row
and each of the two displayed labels occur once in $I_+$. To obtain
the residual trivial symbol delete a 1-hook from the entry 1
in the top and bottom rows respectively for split R and S, and
in the bottom and top respectively for nonsplit R and S. The residual
trivial symbols are $(n-1)/(0)$ and $(0,n-1)/\varnothing$, up to
shift and interchange. This exhausts $I_+$ by the rank-three argument.
For $I_-$ transfer the entry 1 to 0 in the opposite row, from the
bottom for split R and S, from the top for nonsplit R and S.
Including the type D cohook sign gives $+1,-1$ respectively. Indeed
the source row has one smaller entry for R and none for S, and
there is no entry smaller than 0 in the target row.
The trivial coefficient is one.

For completeness $I_-$ also has squared norm three. Expand the
residual trivial character in its connected Weyl average and use
transitivity. Appending a negative singleton gives torus weight
$2p_-$, where $p_-$ counts negative singletons of the total signed
permutation. Indeed each deletion specifies a negative slot and its
two starts. Equivalently average over the signed permutations of
the residual rank with prescribed total sign and adjoin one such slot.
This samples the ambient coset with density $2p_-$ relative to the
uniform law. Any two D forks with the same signed type are retained
with equal weight in the residual average. No ambient type with a
negative singleton splits. By connected torus orthogonality the
squared norm is the mean of $4p_-^2$. Since $n\ge3$, prescribing one
or two fixed points and their signs still leaves a sign to impose
the required parity. Thus the first two factorial moments of $p_-$
are $1/2,1/4$, proving the norm assertion. The three coefficients
already found exhaust it. The connected degree formula gives

$$
 I_+(1)=\frac{(q^n-\epsilon)(q^{n-1}+\epsilon)}{q-1},
 \qquad I_-(1)=\frac{(q^n-\epsilon)(q^{n-1}-\epsilon)}{q+1}.
$$

Here $I_-$ has even rational rank difference. Thus $I_+=1+R+S$ and
$I_-=1+R-S$ on SO. Solving these two degree equations gives
exactly the R and S degrees above, distinct
for $n\ge3$. In particular no choice among equal-degree triality
labels was made from degrees alone.

The permutation action of H is likewise induction of the trivial
character from its rational line parabolic. Both summands are
unipotent and restrict to the indicated SO rows, so they use the
[connected GSO lift](#choosing-the-extension) with extension $+1$
and trivial multiplier character. Indeed this is the unipotent
lift with trivial torus character. Regular embedding identifies
the unipotent bases as in the proof of [Geck, Lemma 4.4](https://arxiv.org/pdf/2105.00722#page=16).
The other lift with the same scalar action is the quadratic
multiplier twist. This choice is independent of the component sign $a$.

One can check the positive O-extension convention on a reflection
$\gamma$. Its fixed singular lines are those of its odd mirror,
so $F=(q^{2n-2}-1)/(q-1)$, and every moved line is opposite its image.
The trace equations give

$$
 R(\gamma)=q\,\frac{q^{2n-2}-1}{q^2-1},\qquad
 S(\gamma)=\frac{q^{2n-2}-1}{q^2-1}-1.
$$

These are the positive marked traces of the odd-field O formula.
In fact each displayed symbol has two single entries. In the
[ordered transform](outer-orthogonal-traces.md#the-ordered-formula)
with empty negative symbol the only retained output puts both
singles on top, giving height one and doubled weight $+1$.
For a split input the original upper single is the larger, and for
a nonsplit input the two top singles give even self-pairing. Removing
staircases gives $((n-2),(1))$ for R and $((n-2,1),\varnothing)$
for S. The signed Weyl characters in rank $n-1$ are
$p_+-p_-$ and $p_++p_--1$. At a reflection the negative fixed
space is a line. The positive mirror receives all cycles. Its
connected identity Green averages with weights $2p_+,2p_-$ are
$(q^{2n-2}-1)/(q-1)$ and $-(q^{2n-2}-1)/(q+1)$ by singleton
deletion and the odd SO rational rank sign. They give the two
nonzero values just calculated. This pins the two signs on the
isometry subgroup. The permutation model itself supplies the
extension on nonsquare multipliers.

**Projective descent.** Scalars fix every line and $\nu(zI)=1$.
Thus the scalar character on the twisted rows is $\omega(z^2)$.
The [full rational scalar quotient](#the-two-scalar-quotients) uses
the connected scalar torus also on this component. Both extensions
descend to full PGO precisely when $2b=0\bmod(q-1)$ for the multiplier
residue b. Relifting by z sends $x$ to $zx$ and $\mu$ to $z^2\mu$,
preserving the primary signs and multiplicities. The displayed
value is used once. On the nonsquare outer locus the quadratic multiplier
twist and the component twist have the same effect, although they
are different characters of GO.

**Exact checks.** For odd $n$ with $g^2=\mu I$ one gets $(R,S)=(0,-1)$.
For one exchanged line over the quadratic field and just one other
pair of multiplicity two, the values are $(q+1,q)$ for a split pair
and $(q-1,-q)$ for a norm pair. These are checks in both Witt forms.
For a direct vector-count check set $q=3$, $\mu=2$ and write
$K=\mathbb F_3[c]$, $c^2=2$. An exchanged plane has form
$\operatorname{Tr}_{K/\mathbb F_3}(a v^2)/2$ and action $v\mapsto cv$.
Use $a=1$ on each such plane for the split examples below, and
replace one coefficient by $1+c$ for the nonsplit examples.
A split singleton plane has form $xy$ and action $(x,y)\mapsto(x,2y)$.
A norm plane has form $N_{K/\mathbb F_3}(v)$ and action
$v\mapsto(1+c)v$. Enumerating the $3^6$ vectors, counting the
simultaneous zeros and the two rational eigenline sets gives

| Orthogonal sum                                     | $(N,F)$ split | $(N,F)$ nonsplit | $(R,S)$  |
| -------------------------------------------------- | ------------- | ---------------- | -------- |
| Three exchanged planes                             | $(81,0)$      | $(81,0)$         | $(0,-1)$ |
| One exchanged plane and two split singleton planes | $(129,8)$     | $(33,8)$         | $(4,3)$  |
| One exchanged plane and two norm planes            | $(33,0)$      | $(129,0)$        | $(2,-3)$ |

These counts check the semisimple pencil and the row order.

### Polar traces on mixed nonsquare outer classes

The two permutation extensions admit an evaluation on **every**
Jordan class in the nonsquare outer domain. The proof uses the
permutation operators directly, without any uniformity assumption
on mixed class indicators.

**Theorem.** Let $g\in\mathrm{GO}_{2n}^{\epsilon}(q)$ with $n\ge3$,
$q$ odd and $\epsilon=\pm1$. Assume $\nu(g)=-1$ and nonsquare
multiplier $\mu$. Write $g=su$ for the commuting semisimple and
unipotent parts. Use the [marked primary data](#nonsquare-class-marks)
of $s$ and the partition $\lambda_i$ of $m_i$ on each GL or unitary
return. Put $k_i=\ell(\lambda_i)$, the number of Jordan blocks on
**one** member of the pair. Split the degree-one primaries by sign and put

$$
 P_u=\sum_{(d_i,\tau_i)=(1,+1)}[k_i]_q,\qquad
 U_u=\sum_{(d_i,\tau_i)=(1,-1)}[k_i]_{-q}.
$$

In the nonperpendicular-line order $R,S$ of the
[permutation extensions](#the-two-polar-constituents-on-nonsquare-outer-classes),
the canonical values are

$$
 \boxed{ R(g)=P_u-U_u,\qquad S(g)=P_u+U_u-1. }
$$

With component and multiplier twists each value acquires the factor
$(-1)^a\omega(\mu)$ as above. The formula allows arbitrary rational
unipotence on the exchanged odd return space and arbitrary partitions
on the longer cycles. None of those labels affects these two traces.
At $\lambda_i=(1^{m_i})$ one has $k_i=m_i$, recovering the semisimple
formula.

**Proof.** The action on lines fixes the extension on the entire group.
In particular both trace equations for $F,J$ hold at $su$, by taking
the traces of the permutation matrix and its product with $D$.
The only rational eigenvalues occur on split singleton pairs. Each
eigenspace there is totally singular, since $x^2\ne\mu$. Its dimension
is $k_i$ on either side, as the unipotent operators are contragredient.
Thus $F=2P_u$.

As before let $T=g+\mu g^{-1}$, self-adjoint for $B$. Decompose
orthogonally by the **semisimple** operator $T_0=s+\mu s^{-1}$.
The multiplier of $s$ is $\mu$ and $u$ is an isometry since the
multiplier group has order prime to the characteristic. Thus $s$
has adjoint $\mu s^{-1}$. On an $s$-eigenspace of eigenvalue $x$,
$T$ has sole eigenvalue $t=x+\mu/x$, even if it has a nilpotent part.
In particular $\det(aI+bT)=\det(aI+bT_0)$ for every $a,b$.
The exchanged eigenvalues $2c,-2c$ of $T_0$ are nonrational and have
equal odd multiplicity $M$ since $\nu(g)=(-1)^M$. All the others
occur with even multiplicity.
Each rational eigenvalue $t$ determines a Frobenius-stable pair of
distinct roots of $X^2-tX+\mu$, hence a single degree-one primary.
Consequently the nonsingular projective directions
still have sign $\epsilon\kappa(a^2-4\mu b^2)$.

**Singular direction.** Fix such a $t$, write $m=m_i$, $k=k_i$ and
$\delta=\kappa(t^2-4\mu)=\tau_i$. Put $W=\ker(T_0-tI)$ of dimension
$2m$ and $L=T-tI$. The pencil at $[-t:1]$ has polar form
$B_L(v,w)=B(v,Lw)$. The operator $L$ is invertible on $W^\perp$.
On the $x$-half of $W$ over the splitting field,

$$
 L=(u-I)\big(xI-(\mu/x)u^{-1}\big).
$$

The second factor has sole eigenvalue $x-\mu/x\ne0$, so the kernel
has dimension $\dim\ker(u-I)=k$ on this half. The other half gives
the same dimension by duality or Frobenius. Thus the radical is
$\ker(L|_W)$, of base-field dimension $2k$. In odd
characteristic the quadratic form vanishes on this radical. Its
nonsingular quotient on $W$ has dimension $2(m-k)$. It carries the
pairing $B_L$, even when the kernel is degenerate for the original $B$.

The original form and the quotient have Witt signs

$$
 \epsilon(W)=\delta^m,\qquad
 \epsilon\big(W/\ker(L|_W),B_L\big)=\delta^{m-k}.
$$

For a split pair, each half is totally singular for both forms
because $L$ preserves the halves. Modulo the radical the two
$(m-k)$-spaces pair perfectly. For a norm pair, $K=\mathbb F_q[s|_W]$
is quadratic and the adjoint sends $s$ to $\mu s^{-1}=s^q$ on $W$.
Thus $B(av,w)=B(v,\bar a w)$ for $a\in K$. Since $L$ commutes with
$K$, its kernel is a $K$-space and the quotient form has the same
adjoint rule. For either nonsingular pairing $C$, choose $v$ with
$C(v,v)\ne0$ if the space is nonzero. The form on $Kv$ is a
nonzero multiple of the norm, since $C(av,av)=N_{K/\mathbb F_q}(a)C(v,v)$.
Its perpendicular is $K$-stable. Induction gives one anisotropic plane
per $K$-dimension, proving both signs, including the empty quotient.

For a nondegenerate symmetric Gram matrix $C$ of size $2h$ the Witt
sign is $\kappa((-1)^h\det C)$, as one sees on hyperbolic and norm
planes. On $W^\perp$ the original sign is $\epsilon\delta^m$ and the
determinant character of $L$ is $\delta$, from the factor
$(t^2-4\mu)^M$ on the exchanged spaces. Every other Frobenius orbit
in this complement contributes a nonzero square. Multiplying the
sign on the complement by the local quotient sign gives total
nonsingular sign $\epsilon\delta^{1+k}$, since $2m-k$ and $k$
have the same parity. The vector sum at this direction is therefore

$$
 q^{2k}\,\epsilon\delta^{1+k}q^{n-k}
   =\epsilon\delta^{1+k}q^{n+k}.
$$

**Summation.** The generic projective sum still vanishes by the
same factorization of $t^2-y^2=4\mu$. At each rational eigenvalue
replace the formal generic value
$\epsilon\delta q^n$ by the singular sum just computed. Additive
orthogonality, with the zero pencil included, gives

$$
 \begin{aligned}
 N&=q^{2n-2}+(q-1)\epsilon q^{n-2}
       \sum_{d_i=1}\tau_i\big((\tau_i q)^{k_i}-1\big)\\
  &=q^{2n-2}+(q-1)\epsilon q^{n-2}
       \big((q-1)P_u+(q+1)U_u\big).
 \end{aligned}
$$

Here $N$ counts vectors satisfying $Q(v)=B(v,gv)=0$, including zero.
Using $J=|X|-(N-1)/(q-1)$ yields $R-qS=q-(q-1)P_u-(q+1)U_u$.
Together with $R+S=2P_u-1$ this proves the ordered result.

A scalar relift multiplies the eigenvalues by the scalar and leaves
$u$ unchanged. Hence all $k_i$, primary signs and the component
character are unchanged. The twisted character descends to full PGO
precisely when $\omega(z^2)=1$ for every scalar $z$, equivalently
$2b\equiv0\pmod{q-1}$ for multiplier residue $b$. Its value is
computed at any one lift.

**Reading the class data.** Count the parts of the normalized
`unipotentPartition` once per distinct singleton. When the same
primary is supplied in several slots, concatenate the partitions
before forming the geometric sum. Validate all primaries and the
exchanged label even when a trace vanishes. Both the rank bound and
the intrinsic row order agree with the semisimple case.

**Exact mixed checks.** With one exchanged line over $K$ and one
other primary the following table gives $(R,S)$ before twisting.

| Partition on the primary | Split singleton | Norm singleton |
| ------------------------ | --------------- | -------------- |
| $(2)$                    | $(1,0)$         | $(-1,0)$       |
| $(2,1)$                  | $(q+1,q)$       | $(q-1,-q)$     |
| $(3)$                    | $(1,0)$         | $(-1,0)$       |
| $(2,2)$                  | $(q+1,q)$       | $(q-1,-q)$     |

A split $(2,1)$ and a norm $(2)$ together give $(q,q+1)$ in rank
six. Interchanging the partitions gives $(q,1-q)$. With only an
exchanged three-space over $K$ and a regular unipotent return,
the values are $(0,-1)$ even though $g^2\ne\mu I$.

For independent vector counts take $q=3$, $\mu=2$, $K=\mathbb F_3[c]$
as above, $z=1+c$. Use the following orthogonal summands.

- The exchanged line has $Q(v)=\operatorname{Tr}(a v^2)/2$ and
  action $cv$. Choose $a=1$ or $1+c$ for sign $+1$ or $-1$ of
  this summand, respectively.
- For split $(2)$ take $Q(v,w)=v^t w$ on two base-field two-spaces,
  with action $(J_2v,2J_2^{-t}w)$ for the upper unipotent block $J_2$.
- For norm $(2)$ take $Q(v,w)=\operatorname{Tr}(\bar v w)$ on $K^2$,
  with action $z(v+cw,w)$. The shear preserves $Q$ since $\bar c=-c$.
- For $(2,1)$ add the corresponding singleton plane from the
  semisimple check with the same eigenvalues. The additional norm
  plane reverses the sign, so switch $a$ to keep the ambient form.
- For the exchanged three-space alone take
  $Q(v,w,l)=\operatorname{Tr}(a(2vl+w^2))/2$ and action
  $c(v-w-l/2,w+l,l)$. Its return has a single block of size three.

Counting vectors at $q=3$ gives the following pairs $(N,F)$.
For each summand record $Q(v)$, $B(v,gv)=Q(v+gv)-(1+\mu)Q(v)$
and the rational eigenvalue if present. In a direct sum add the
two form values and require a common eigenvalue on every nonzero
component when counting fixed lines. Divide the number of nonzero
vectors on these lines by $q-1$.

| Free primary or return       | Split $(N,F)$ | Nonsplit $(N,F)$ | $(R,S)$  |
| ---------------------------- | ------------- | ---------------- | -------- |
| Split $(2)$                  | $(93,2)$      | $(69,2)$         | $(1,0)$  |
| Norm $(2)$                   | $(105,0)$     | $(57,0)$         | $(-1,0)$ |
| Split $(2,1)$                | $(873,8)$     | $(585,8)$        | $(4,3)$  |
| Norm $(2,1)$                 | $(585,0)$     | $(873,0)$        | $(2,-3)$ |
| Split $(2,1)$ and norm $(2)$ | $(60993,8)$   | $(57105,8)$      | $(3,4)$  |
| Exchanged $(3)$ alone        | $(81,0)$      | $(81,0)$         | $(0,-1)$ |

At $q=5$ the same recipe with $c^2=2$, $z=2c$ and $a=c,1$ for the
two signs of the exchanged line gives $(N,F)=(705,2),(545,2)$ for
split $(2)$ and $(745,0),(505,0)$ for norm $(2)$, in ambient split
then nonsplit order. These checks use the line traces directly.
The proof applies to all odd prime powers, including when the
characteristic divides a Jordan block size.

### Weighted singular-line characters

Use `row: 'weighted-line'` in the existing GO or PGO entry point.
A `GOWeightedLineCharacter` supplies two distinct coordinate names,
`lineCharacter` and `multiplierCharacter`, in that order. The free
character $\lambda$ on the line must be nontrivial. Its typed
`nontrivial-character` condition requires a nonzero residue modulo
$q-1$. The free multiplier character $\omega$ has no such restriction.
Both even Witt forms and every odd $q$ are supported for $n\ge3$,
on the nonsquare outer Jordan classes described above.

This label specifies induction from a singular-line stabilizer.
Its restriction to GSO is irreducible. Quadratic $\lambda$ is
allowed, including when the restriction from GSO to SO splits.
The input carries the canonical GO extension of that GSO row.

**Theorem.** Let $G=\mathrm{GO}_{2n}^{\epsilon}(q)$, $H=\mathrm{GSO}_{2n}^{\epsilon}(q)$,
$q$ odd, $n\ge3$ and $\epsilon=\pm1$. Fix a rational singular line
$L_0$ and let $P=G_{L_0}$. If $p$ acts on $L_0$ as the scalar
$\alpha(p)$, put

$$
 \theta_{\lambda,\omega}(p)=\lambda(\alpha(p))\omega(\mu(p)),\qquad
 \Pi_{\lambda,\omega}=\operatorname{Ind}_P^G\theta_{\lambda,\omega}.
$$

Assume $\lambda\ne1$. Then $\Pi_{\lambda,\omega}|_H$ is irreducible.
The induced action is the canonical positive extension. Its component
twist is $\nu\Pi_{\lambda,\omega}$, where $\nu=\det/\mu^n$.

For a supplied $g=su$ with $\nu(g)=-1$ and nonsquare multiplier $\mu$,
sum over the distinct split degree-one primary pairs
$(a_i,\mu/a_i)$ of $s$. With $\rho_i$ denoting the unipotent
partition on one side and $k_i=\ell(\rho_i)$,

$$
 \boxed{
 (\nu^e\Pi_{\lambda,\omega})(g)
  =(-1)^e\omega(\mu)
       \sum_{(d_i,\tau_i)=(1,+1)}
       [k_i]_q\big(\lambda(a_i)+\lambda(\mu/a_i)\big).
 }
$$

Here $e=0,1$ records the component twist and $[k]_q=(q^k-1)/(q-1)$.
The row has degree

$$
 \Pi_{\lambda,\omega}(1)
   =\frac{(q^n-\epsilon)(q^{n-1}+\epsilon)}{q-1}.
$$

These are evaluations on supplied rational classes. External ordinary
table numbers and choices of individual SO constituents are separate
labels.

To prove irreducibility, first note that $P$ contains an improper
reflection fixing $L_0$. A reflecting vector can be chosen
nonsingular in $L_0^\perp$. Hence $G=HP$, and restriction of the
induced module to $H$ is induction from $P_0=P\cap H$ of
$\theta_{\lambda,\omega}|_{P_0}$. The three ordered line-pair
orbits from the polar proof are also the $P_0$ double cosets in $H$.
They are equality, distinct perpendicularity and nonperpendicularity.

An intertwining matrix on this monomial module has one possible
entry per ordered orbit. Equivariance allows that entry precisely
when the two stabilizer characters agree on the common stabilizer.
This is the double-coset intertwining form of Mackey's formula.
The equality orbit contributes one dimension.

For perpendicular distinct lines choose a Witt basis extending
them. A determinant-one isometry can scale the first line by any
$t\in\mathbb F_q^\times$ and fix the second, scaling the dual line
by $t^{-1}$. Its multiplier is one. The two characters on the
common stabilizer have ratio $\lambda(t)$, so this orbit contributes
zero since $\lambda\ne1$.

For a nonperpendicular pair use their hyperbolic plane. Scale its
two lines by $1,t$. This has multiplier $t$ and determinant $t$.
On the perpendicular complement choose a proper similitude of
multiplier $t$. Such a map exists in either form by decomposing into
hyperbolic planes, with action $(x,y)\mapsto(x,ty)$, and, when
present, an anisotropic norm plane with action $v\mapsto bv$,
$N(b)=t$. The norm map is onto. Each plane has determinant $t$,
so the complete map lies in $H$. The two stabilizer characters
are $\omega(t)$ and $\lambda(t)\omega(t)$. This orbit likewise
contributes zero. Thus the endomorphism space on restriction to $H$
has dimension one. Over $\mathbb C$ this proves irreducibility,
and also proves that the full induced $G$-module is irreducible.

For quadratic $\lambda$, the restriction further to SO has
endomorphism dimension two. In the last common stabilizer,
$\mu=1$ forces opposite line scalars $\alpha,\alpha^{-1}$,
whose quadratic characters agree. The perpendicular contribution
remains zero. Consequently that restriction has two distinct
irreducible constituents. This explains the GSO scope of the input.

The extension and its traces are fixed directly by the induced
monomial action. Choose a nonzero vector $v_L$ on each singular
line. If $gv_L=b_{g,L}v_{gL}$, let $g$ send the corresponding basis
vector to $\lambda(b_{g,L})\omega(\mu(g))$ times the basis vector
of $gL$. The identity
$b_{gh,L}=b_{g,hL}b_{h,L}$ proves that these are actual group
operators. Changing the selected vectors conjugates the operators
by a diagonal matrix and preserves every trace. The negative
extension multiplies the operators by $\nu$.

A fixed rational line has eigenvalue in $\mathbb F_q^\times$.
When $\mu$ is nonsquare every such line is singular, since
$(a^2-\mu)Q(v)=0$ and $a^2\ne\mu$. The primitive primary conditions
place these eigenvalues exactly in the split singleton pairs.
In each pair the two eigenspaces of $su$ have dimensions
$\dim\ker(u-I)=k_i$ on the contragredient halves. Each therefore
contains $[k_i]_q$ rational lines, all with its given eigenvalue.
Taking the monomial trace proves the formula for every Jordan
partition. Longer primaries, norm primaries and exchanged unipotent
labels have no rational eigenlines. They remain part of class
validation. Taking $g=1$ in the induced construction gives its
degree as the number of singular lines.

The same opposite-line intertwining argument gives

$$
 \Pi_{\lambda,\omega}
    =\Pi_{\lambda^{-1},\,\omega\lambda}.
$$

Indeed on the common stabilizer the scalars satisfy
$\alpha\beta=\mu$. The two inducing characters agree there,
because $\lambda^{-1}(\beta)(\omega\lambda)(\mu)
=\lambda(\alpha)\omega(\mu)$. This agreement holds in the full
GO stabilizer, so it intertwines the two canonical extensions,
including their common component twist. For nontrivial quadratic
$\lambda$ one also sees the nonsquare zero directly from
$\lambda(\mu/a)=-\lambda(a)$. The free-character expression retains
its two terms until specialization. A class with no rational eigenline
has an empty formal sum. Quadratic cancellation occurs between the
retained terms.

Scalars act on the induced module by $\lambda(z)\omega(z^2)$.
Thus full PGO descent is exactly the coupled condition

$$
 k_\lambda+2k_\omega\equiv0\pmod{q-1}.
$$

It is retained as a typed scalar condition with weights $(1,2)$.
A scalar relift replaces $a_i,\mu$ by $za_i,z^2\mu$ and leaves
the unipotent partitions unchanged. Its effect on the displayed
sum is precisely $\lambda(z)\omega(z^2)$, proving lift independence
when the scalar condition holds. Each lift is used once.

The following mixed-class example constructs the expression before
choosing the finite field or either character residue.

```ts
import {
  projectiveOrthogonalOuterCharacterExpression,
  rootdatum,
  symbolicElement,
  symbolicConstant,
  Rational,
  type GOWeightedLineCharacter,
} from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const row: GOWeightedLineCharacter = {
  row: 'weighted-line',
  lineCharacter: 'lambda',
  multiplierCharacter: 'omega',
  extension: 1,
};
const f = projectiveOrthogonalOuterCharacterExpression(rootdatum('pso', 6), row, {
  multiplier: mu,
  scalarRoot: c,
  exchanged: { rank: 0 },
  cycles: [
    {
      length: 1,
      sign: 1,
      element: symbolicConstant(1),
      multiplicity: 2,
      unipotentPartition: [2],
    },
  ],
});
console.log(
  f.terms.length,
  String(f.terms[0].coefficient),
  f.characterCoordinates.map((c) => c.name).join(','),
);
console.log(
  String(
    f.specialize({
      fieldSize: 7,
      character: [2, 2],
      eigenvalues: { mu: new Rational(1, 6), c: new Rational(1, 12) },
    }).value,
  ),
);
```

```text
2 1 lambda,omega
-1
```

For an independent matrix check at $q=7$, use $\mu=3$ with the
primitive scalar $3$ and $\lambda(3)=\omega(3)=\zeta_3$.
On the exchanged plane take
$Q(x,y)=x^2+3y^2+\delta xy$, $\delta=0$ or $6$, and map
$(x,y)\mapsto(3y,x)$. Its Witt sign is respectively $+1$ or $-1$.
The other four-space is hyperbolic with $Q(u,v,w,z)=uv+wz$.
Use either $(u,3v,w,3z)$ or $(u+w,3v,w,3z-3v)$ for its action.
The latter has partition $(2)$ on both eigenspaces. Both actions
have multiplier three and component minus one. The fixed-line
counts at eigenvalues $1,3$ are respectively $(8,8)$ and $(1,1)$
in both ambient forms. Their weighted traces are $-8$ and $-1$,
because $\zeta_3(1+\zeta_3)=-1$. The component twist negates them.
These direct counts verify the stated generator and extension
convention. They assign no external table row number.

## Projective orthogonal values at odd q

For $n\ge2$ the adjoint datum $\mathrm{PSO}_{2n}$ denotes the
full rational fixed-point group. Use
`projectiveOrthogonalCharacterExpression` with
`rootdatum('pso', 2*n)` or `rootdatum('pso-', 2*n)`.
Its supplied class is a rational GSO lift, in either multiplier class.
The character is the marked GSO row above, with the additional scalar
condition below. The returned `group` and `coset` retain the original
adjoint datum. The integral `coveringWeights` pull its character basis
back to the SO vector lattice and intertwine the full Frobenius.
The returned `rootOrder` specifies the vector fork used by the native
SO labels, including in D₄.

For the finite image of SO use `orthogonalImageCharacterExpression`
with an SO vector datum, an individual SO character and an actual
rational SO class lift. This returns `kind: 'so-image'`. The
`group` is that supplied vector datum. For the full adjoint calculation
`kind` is `'adjoint'`, and `multiplierClass` distinguishes the two
rational multiplier square classes.

The following example evaluates a Steinberg row of
$\mathrm{PSO}_4^-(q)\simeq\mathrm{PGL}_2(q^2)$ on an elliptic
semisimple lift with nonsquare multiplier. Construction fixes no q.
The coefficient −1 is the fixed-line permutation character minus one.

```ts
import {
  projectiveOrthogonalCharacterExpression,
  Rational,
  rootdatum,
  symbolicElement,
} from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const formula = projectiveOrthogonalCharacterExpression(
  rootdatum('pso-', 4),
  {
    orthogonal: {
      factors: [],
      residual: { rank: 2, form: 'nonsplit', characterIndex: 0 },
    },
    extension: 1,
    multiplierCharacter: 'omega',
  },
  {
    kind: 'nonsquare',
    multiplier: mu,
    scalarRoot: c,
    cycles: [],
    exchanged: { rank: 1, form: 'nonsplit' },
    orientation: 'even',
  },
);
console.log(formula.kind, formula.multiplierClass);
console.log(String(formula.terms[0].coefficient));
console.log(formula.characterConditions.at(-1)?.kind);
console.log(
  String(
    formula.specialize({
      fieldSize: 5,
      eigenvalues: { mu: new Rational(1, 4), c: new Rational(1, 8) },
      character: [2],
    }).value,
  ),
);
```

```text
adjoint nonsquare
-1
scalar-trivial
1
```

### The two scalar quotients

Write H for SO, S for GSO, and Z for its algebraic scalar torus.
Over an algebraic closure the quotient S/Z is adjoint PSO.
Indeed rescaling by a square root of the multiplier gives a proper
isometry, and its scalar ambiguity is precisely the scalar kernel.
The map S to S/Z is defined over the base field in both Witt forms.
Its rational fibres are torsors under the connected split torus Z.
[Lang's theorem, Milne, Corollary 17.98](https://www.jmilne.org/math/Books/iAG2017.pdf#page=394)
makes them trivial. Hence

$$
 (S/Z)^F=S^F/\mathbb F_q^\times.
$$

This proves that every supplied adjoint rational class has a rational
GSO lift. In contrast the rational image of H is
$H^F/\{I,-I\}$. It has index two in the full adjoint group.
To prove the index, the rational multiplier map on S is onto, since
its kernel H is connected and Lang's theorem applies. Modulo scalars
it gives a surjection to
$\mathbb F_q^\times/(\mathbb F_q^\times)^2$.
A square multiplier can be rescaled over the base field to a proper
isometry, so the kernel is exactly the image of H.

Let k_i be the determinant character residues on the free dual
factors, let m_i be their partition sizes, and let b be the single
multiplier residue. Set

$$
 A(q)=\frac{q-1}{2}(n_-+t n)+e_-+t e.
$$

Here n*- is the negative fixed dual rank, e*- is its Witt bit,
e is the ambient Witt bit, and t is one for a spinor twist and
zero otherwise. The scalar calculation above gives the central
character of the GSO pullback on zI as the character with exponent

$$
 \alpha=A(q)+\sum_i m_i k_i+2b.
$$

Therefore an irreducible descends to the full adjoint group exactly
when $\alpha\equiv0\pmod{q-1}$. For an SO irreducible its central
action on −I instead gives the condition
$A(q)+\sum_i m_i k_i\equiv0\pmod2$.
Both are returned as typed `scalar-trivial` character conditions,
with their exact polynomial modulus, weights and offset. They are
checked by `specialize`, including when the source trace is zero.
The class conditions remain independently accessible in `conditions`.

For a proof of the character assertion, an irreducible
representation of a group factors through a central quotient if
and only if its central character is trivial on the kernel.
Inflation then identifies irreducibles on the quotient with exactly
these irreducibles upstairs and leaves every value and degree
unchanged. Substituting the scalar exponent proves each congruence.
For a negative free primary, changing its residue by $q^d+1$
and b by −m_i changes alpha by $m_i(q^d-1)$, divisible by q−1.
Thus the condition respects the coupled unitary generator relation.
This proves descent in every odd field, using the normalization and
scope of the GSO or SO source.

### Rational representatives and class labels

A class downstairs is represented by a supplied rational lift.
Two GSO lifts represent the same adjoint class exactly when one is
GSO-conjugate to a rational scalar multiple of the other.
Lift a conjugating element using the surjectivity just proved to
obtain this criterion. The analogous criterion for the rational SO
image uses SO conjugation and the two scalars ±1.

The APIs preserve the chosen lift and all its rational unipotent
and orientation marks. They do not construct a canonical catalog of
these scalar orbits. Scalar-stabilized lifts contribute their original
character value once. No factor from a scalar stabilizer or number
of lifts occurs in a central quotient value. A square-multiplier
parameter is evaluated through its normalized SO element and its
scalar root. A nonsquare parameter keeps its two-step return
Frobenius and rational orthogonal label over the quadratic field.
Consequently rational classes with the same geometric Jordan
partition can retain different coefficients.

In split dimension four the tensor action of GL₂×GL₂ gives the
quotient $\mathrm{PGL}_2(q)\times\mathrm{PGL}_2(q)$.
Its SO image consists of pairs with equal determinant square
classes. A pair of unequal determinant square classes provides
an independent nonsquare test of the full adjoint route.
For the nonsplit Hermitian action the quotient is
$\mathrm{PGL}_2(q^2)$, while its SO image is the subgroup with
square determinant. These identifications follow by taking the
scalar quotient of the tensor and Hermitian models above.
They establish the split and nonsplit low-rank controls without
using values from the new quotient adapter as expected data.

### Other projective variants and the remaining boundary

Use `fullOrthogonalImageCharacterExpression` on an SO vector datum
for the rational image $\mathrm O^F/\{I,-I\}$.
It takes the existing SO row and its O extension or Clifford
induction, together with a connected or outer rational isometry
class. The order-two central condition is the same one above.
The implementation reuses scalar transport with scalar character
zero and retains every source outer-trace guard.

Use `projectiveOrthogonalOuterCharacterExpression` on the adjoint
datum for all graph-invariant unipotent GO extensions on arbitrary
supplied Jordan classes in the nonsquare outer component of full rational
PGO. The general selector requires vector rank at least two.
The canonical polar selectors require rank at least three.
Their multiplier twist descends exactly when $2b=0\pmod{q-1}$.
The weighted-line rows and their [Steinberg](orthogonal-line-steinberg.md) and
[polar quotient partners](orthogonal-line-polar.md) use the two coordinates $\lambda,\omega$
with $k_\lambda+2k_\omega=0\pmod{q-1}$ as proved above.
This is a direct central quotient of the proved
[nonsquare outer GO formula](#nonsquare-outer-go).

See the [route map](#route-map) for the supplied-label coverage of these quotients.

The adjoint quotient introduces no new local character trace.
For graph-invariant unipotent rows, the [exchange theorem](orthogonal-outer-exchange.md)
fixes the extension by its ordered restriction to O. The
[ordinary calculation](orthogonal-outer-ordinary.md#the-ordinary-formula)
adds the second fixed symbol, arbitrary free primaries and the spinor
phase, with the [same scalar descent](orthogonal-outer-ordinary.md#scalar-descent).
The general ordinary formula awaits implementation.
Odd-characteristic Spin and half-spin characters with nontrivial
covering-center action require additional character data.
Even their center-trivial pullbacks can restrict to reducible
characters on the rational image of a covering group, so an
individual constituent needs its Clifford label and trace.
The faithful degree-two SL₂(5) row inside
$\mathrm{Spin}_4^+(5)=\mathrm{SL}_2(5)\times\mathrm{SL}_2(5)$
already has no SO-descending label. These are separate character
problems. Supplied class evaluation here makes no claim to enumerate
every projective class or character.

## Clifford-induced full GO and PGO

At odd q use `goInducedCharacterExpression` for a GSO row whose
restriction to SO is graph-noninvariant. The certified family has
two degenerate fixed dual symbols, counting an absent symbol as empty.
It includes arbitrary free GL/unitary primaries and degenerate fixed
unipotent rows in every rank where these labels exist. This is a
supplied-label evaluator on both Witt forms. The
[graph stabilizer table](orthogonal-outer-ordinary.md#which-rows-extend)
also identifies an induced family with invariant SO restriction.
That family is outside the current induced selector.

Supply the existing `GSOCharacter` and one `GOInducedClass`. A connected
class contains its ordinary square or nonsquare GSO lift. The two outer
variants contain either a base-field scalar times an O class, or the
existing nonsquare improper similitude data. All outer values in this
family are zero. Class validity and full dual-orbit conditions are still
checked there. In particular a zero value does not make a square
multiplier valid in the nonsquare chart.

For full rational PGO use `projectiveOrthogonalInducedCharacterExpression`
on the adjoint datum. It imposes the same scalar-triviality condition as
the GSO source, including the multiplier coordinate once. The criterion
is checked even on zero outer values.

### Proof and normalization

Write $H=\mathrm{GSO}_{2n}^{\epsilon}(q)$ and
$G=\mathrm{GO}_{2n}^{\epsilon}(q)$, with q odd and $\epsilon=\pm1$.
Choose a rational improper isometry $\gamma$.
Let $\chi$ be the supplied irreducible H row and let $\rho$ be its
irreducible restriction to SO. The row certificate above is the same
graph action on degenerate symbols used by the
[O source](outer-orthogonal-traces.md#character-and-extension-labels).
It gives $\rho^\gamma\ne\rho$, hence $\chi^\gamma\ne\chi$.
The connected GSO extension is therefore one of the two marked
extensions of this SO row, with its multiplier character.

Put $I=\operatorname{Ind}_H^G\chi$. The index-two induction formula gives

$$
 I(g)=
 \begin{cases}
   \chi(g)+\chi(\gamma g\gamma^{-1}),&g\in H,\\
   0,&g\notin H .
 \end{cases}
$$

Restriction is $\chi+\chi^\gamma$. Frobenius reciprocity gives
$\langle I,I\rangle_G=1$, proving irreducibility.
Its degree is $2\chi(1)$. This argument fixes the whole row without
choosing an extension trace on the outer component.

On a square multiplier g=ch, the scalar c is graph-fixed.
The existing SO fork action gives the second summand by toggling
the character's orientation. The quadratic multiplier extension
takes value one on this coset, so its mark is unchanged.

On a nonsquare multiplier, keep the character fixed and toggle the
_class_ orientation. The [rational class proof](#nonsquare-class-marks)
shows these are exactly the two GSO classes exchanged by graph
conjugation. The exchanged return label is already taken up to full
return-field isometry. This prescription also transports the spin
lift, which changes by $\kappa(\mu)$ under a fork reversal. Merely
renaming the SO row could miss that factor.

Every scalar z lies in H and is fixed by graph conjugation.
Both summands have the same central character $\xi(z)$, so I descends
to $G/Z$ exactly when $\xi$ is trivial. There is one scalar condition,
with no additional factor from induction or from alternative lifts.
This proves the PGO route and invariance under scalar relifting.

### Independent checks

For split GSO₄ use $(A,B)\mapsto A\otimes B$ with the opposite
scalars as kernel. The induced pair from the two Steinberg tensor
axes has value $\mathrm{St}(A)+\mathrm{St}(B)$.
For $A=\operatorname{diag}(1,\mu)$ and B equal to $J_2$ or $I_2$,
with $\mu$ nonsquare, these are 1 and q+1. The tests assert both
polynomials before fixing q and retain the formal multiplier character.
The spin-twisted pair gives
$\mathrm{St}(A)\eta(\det B)+\mathrm{St}(B)\eta(\det A)$,
hence 1 and 1−q in the marked positive lift. Indeed on the split
tensor torus $x_1=s_1t_1,\ x_2=s_1t_2$,
$\eta(x_1x_2)=\eta(\det B)$.
The test also checks the opposite connected marks that give +1 and −1
separately and cancel in induction.

The complete split D₄ degenerate-pair unipotent column is compared
coefficient by coefficient with the separate unipotent table.
A nonsplit free-primary control in rank three checks the same general
algorithm. Both outer multiplier domains, invalid class data, dual
conditions and projective central obstructions are exercised through
the public entry points.

### Public induced-character example

The connected nonsquare class below is the semisimple tensor example.
Its single formal term has coefficient q+1 and argument mu, without
choosing a field or a multiplier character.

```ts
import {
  goInducedCharacterExpression,
  rootdatum,
  symbolicConstant,
  symbolicElement,
} from 'tschevie';

const mu = symbolicElement('mu', { fieldDegree: 1 });
const c = symbolicElement('c', { fieldDegree: 2 });
const f = goInducedCharacterExpression(
  rootdatum('so', 4),
  {
    orthogonal: { factors: [], residual: { rank: 2, characterIndex: 1 } },
    extension: 1,
    multiplierCharacter: 'omega',
  },
  {
    kind: 'connected',
    class: {
      kind: 'nonsquare',
      multiplier: mu,
      scalarRoot: c,
      orientation: 'even',
      cycles: [
        {
          length: 1,
          sign: 1,
          multiplicity: 2,
          unipotentPartition: [1, 1],
          element: symbolicConstant(1),
        },
      ],
    },
  },
);
console.log(String(f.degree), String(f.terms[0].coefficient), f.terms[0].theta.argument[0].kind);
```

```text
2q q + 1 eigenvalue
```

## Verification

The exact tests use both Witt forms, a nonuniform mixed connected
class, the paired W(2) outer column and its two extension signs, and an
induced O pair. Independent scalar-product expectations check the
formal square-root argument and coefficients. The odd-field tests
check the symbolic parity including fixed negative dual spaces and
spinor twists, both ordered constituents, and the alternative square
root. Finite specializations verify these translations and the rejected
nonsquare input in the scalar-only interface. The tests exercise the public exports.

The polar regressions assert the exact coefficients, degrees and formal
multiplier arguments in both Witt forms. They cover split and norm
singletons with nontrivial partitions, unequal mixed allocations,
repeated primary slots, longer signed cycles, distinct exchanged
rational labels and the semisimple involution control. They retain
both extension signs and PGO scalar relifting, and validate partitions,
native labels, fields and descent conditions even on a zero trace.

The [polar dual regressions](orthogonal-polar-duality.md#exact-checks) separate
the individual values from their induced sum, retain the canonical Steinberg
sign, and check support, scalar relifts and large return ranks. The local
unitary dual coefficients and connected symbols use stored Julia fixtures.

The weighted-line tests assert the two ordered character arguments,
mixed block-count coefficients and singular-line degree. They include
quadratic cancellation, a class with no rational eigenline, distinct
exchanged labels, scalar relifts and the opposite-line equivalence.
Direct matrix counts over F7 fix the positive monomial extension in
both Witt forms, with values −8 and −1. The PGO tests enforce the
coupled scalar condition even on a zero value.

The [Steinberg-quotient tests](orthogonal-line-steinberg.md#independent-checks-and-remaining-scope)
add exact semisimple and image-line coefficients, arbitrary-rank
return powers and mixed-support zeros. Stored Julia residual-degree
fixtures and an independent symbolic fixed-flag sum check the labels
and quotient extension sign.

The [polar quotient tests](orthogonal-line-polar.md#checks-and-remaining-boundary)
use general Jordan line branching with exact mixed coefficients through
rank nineteen. They compare connected degrees in both generic and
quadratic line series and pin the quotient labels to stored Julia fixtures.

The [exchange checks](orthogonal-outer-exchange.md#implementation-and-exact-checks)
compare the general unipotent formula with the six canonical height-one
constructions and give exact higher-column predictions using stored
Julia Green functions and connected symbol labels.
The general selector is tested on all four height-three seed marks,
both Witt forms and extension signs, mixed norm primaries and
positive relative ranks through the stored B6 Green data. The public
type checks retain integral degree signatures for the canonical selectors.
