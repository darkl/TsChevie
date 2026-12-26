# The shared Green computation

`green/UnipotentClasses.ts` selects a family once for the root datum and characteristic
using the registry and capability cache in `green/ClassProviders.ts`.
The selected class capability supplies geometric records and independently available
Springer, closure and rational-class metadata. Value entry points request
`valueProvider()` to obtain table operations and validate their supported domain.
Weyl character matrices and the polynomial solver are evaluated on demand.

| Provider                                     | Class capability                                                                          | Table capability                                                                                                                                                                                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TypeAProvider.ts`                           | Geometric records for split isogenies                                                     | Split values across isogenies via the common cyclic-component assembly; A₁ retains the C₁ adapter                                                                                                                                  |
| `UnitaryProvider.ts`                         | Geometric type-A records retaining the actual isogeny                                     | Unitary conventions for the common cyclic-component assembly                                                                                                                                                                       |
| `ClassicalBCProvider.ts`, `TypeDProvider.ts` | Checked B/C/D Springer, closure and rational-class data                                   | Split B/C/D across isogenies in characteristic 2; connected-center and Sp values in odd characteristic; order-two D Green in characteristic 2, unipotent values at ranks 4–8, and SO/connected-center values in odd characteristic |
| `TrialityProvider.ts`                        | Stable D₄ classes, Springer, closure and rational labels for supported triality forms     | Both value APIs in odd and even characteristic; characteristic-two rank-zero cuspidal series retained                                                                                                                              |
| `SpinProvider.ts`                            | Odd-characteristic semisimple Spin/half-spin geometry and closures                        | Split Spin B, split/order-two Spin D, and half-spin via `SpinValues.ts`, using field-selected Clifford components and faithful Springer series                                                                                     |
| `F4Provider.ts`                              | Characteristic-specific geometric classes, Springer series, closures and component labels | Generalized Green, ICC and actual values through `F4Green.ts`, retaining exact C₃/C₄ phases in bad characteristic                                                                                                                  |
| `ReeF4Provider.ts`                           | Ree-stable characteristic-two classes, component descent and Springer series              | All seven generalized Green and ICC blocks through `ReeF4Green.ts`, with integral interpolation in t=2^m and field size Q=2t²                                                                                                      |
| G₂ providers                                 | Characteristic-specific geometric records                                                 | Rational or Q(ζ₃) values, with the required residue branch                                                                                                                                                                         |

`F4Components.ts` enumerates rational columns once from ordinary or twisted
component labels. Both F₄ class providers use its frozen names, index pairs and
counts without constructing component characters. Green assembly separately
uses the same geometric-character indexing, including Ree D₈ preferred extensions;
split cyclotomic and Ree integral-parameter arithmetic remain in their providers.
`F4ClassData.ts` stores the canonical component/class/Springer profiles assembled
by `F4Provider.ts`. Ree actual restrictions are reconstructed in `ReeF4Values.ts`
from the factors cached by `ReeF4Green.ts`, preserving the v-shift and the distinct
almost-character row phases before the literal Fourier transpose.

At the A₁=C₁ boundary, `TypeARankOneValues.ts` uses the C₁ Springer input for
generalized Green rows and the existing type-A computation for unipotent rows.
It expands the latter along rational-class supports and retains type-A partition
labels. The type-A provider selects this adapter once from semisimple rank and
torsion in the integral root quotient; geometric class queries remain lazy.

The [class metadata matrix](unipotent-data.md#coverage-matrix) gives the precise
isogeny and twist domains. Each metadata field has its own availability check.
`ClassicalBCProvider.ts` uses the shared `CentralTorusQuotient.ts` lattice
reduction before selecting Spin or ordinary B/C inputs. Its induced semisimple
Frobenius must be the identity; the caller's full central action remains in the
public record. Class-only construction still leaves all Green factors lazy.
`TypeDProvider.ts` selects kernel-preserving half-spin actions before
`TypeDTwist.ts` validates canonical order-two and triality actions, using the
actual simple-root indices. `HalfSpinData.ts` supplies integral-kernel selection
and paired-root transport; `CliffordComponents.ts` supplies the shared
nondegenerate component-character formula.

`CentralTorusQuotient.ts` supplies the type-D family input G/T for the maximal
central torus T. Finite group-scheme centers remain in the quotient datum.
If R is the simple-root matrix and R·V has zero trailing columns after a
Smith basis change, the first s rows of V⁻¹ span X∩span_Q(R). The quotient
roots are the first s columns of R·V, and its coroots are the first s columns
of R∨·V⁻ᵀ. Frobenius becomes the leading block of V⁻¹·F·V. This saturated
integral construction distinguishes SO, PSO and Spin quotients and preserves
coupled ambient bases. The public class record keeps the original group and
full Frobenius. Each semisimple quotient uses its existing lazy class
provider and the shared Green solver.

The shared solver in `green/GreenKernel.ts` handles split A/B/C/D/F₄,
supported A/D twists and the seven stable Ree F₄ blocks. In
`green/factorization/`, `GreenInterpolation.ts` supplies finite-field
elimination, vector interpolation and rational reconstruction.
`GreenCertificate.ts` certifies the complete polynomial identity.
`GreenPolynomials.ts` keeps a common rational denominator and cancels
exact Green column ratios before field specialization.
Family providers supply partitions or symbols, Springer correspondences,
relative Weyl data and labels.
`TypeAFactorization.ts` caches one split-A mathematical decomposition per natural
representation degree. `TypeAValues.ts` applies its Green transform lazily and
shares X and class sizes with existing value consumers. `TypeAICC.ts` obtains
the stored transition P by transposing X and removing its row shifts. Cyclic
series of order d use the reduced degree m=n/d, actual support dimensions d\*b(mu)
and diagonal conjugation by q^((d−1)b(mu)). Their stored L/omega retain CHEVIE's
relative normalization q^(N_n−N_m+m−n). The [ICC API](icc.md) describes the
full-group pairing recovery factor. ICC retains the same mathematical factors
independently of either value-row transform.

`CyclicTypeAData.ts` shares the prime-to-p center, primitive phases and reduced
partitions with `CyclicTypeAValues.ts`. ICC series use source prime-power divisor
order; existing Green rows retain increasing central order. Component characters
of order two retain CHEVIE's sign-before-trivial indexing. Both assemblies use
the same relative factorization and preserve class-only laziness.

`SpringerGreen.ts` wraps one relative Weyl block, sharing immutable factors
between equivalent Springer series. It retains the raw pairing M and computes
Green rows lazily. `SpringerICC.ts` reads these same factors as
P[y,x]=q^(-b_x)X[x,y], L=Y and omega[i,j]=q^(-b_i-b_j)M[i,j], restoring
source A₁ order on both axes. Split D principal axes keep both degenerate
characters; `SpinICC.ts` uses the same normalization for quotient and faithful
series, with geometric component indices and field-stable central phases. It leaves the cuspidal-Levi half-power
shift for the provider’s Green scalar domain. `ClassicalFamily.ts` assembles
B/C/D local-system values into rational classes and performs row transforms.
It memoizes one immutable rational-column enumeration from the Frobenius-effective
Springer data. Labels, partitions, component-character expansion and class sizes
use that same order. Full geometric component records remain available separately,
notably for simply connected triality. Green and almost-character rows reuse
`SpringerGreenBlock.shift`; the unipotent Fourier transform stays deferred until
unipotent values are requested.
`ClassicalBCData.ts` and `TypeDData.ts` supply the SO/Spin Fourier and signed-cycle
conventions. `SpinData.ts` supplies family operations to the common Spin assembly;
`SpinBComponents.ts` and `SpinComponents.ts` provide Clifford characters and field
descent, while `SpinSpringer.ts` enumerates faithful bipartitions. `SpinValues.ts` combines
these inputs through the same kernel and preserves the geometric class record.
The table capability supplies scalar-domain and finite-field operations to the public table functions. G₂ providers supply
attributed character-sheaf inputs and Fourier transforms.

The normalization follows the MIT
[Chevie.jl Ucl module](https://github.com/jmichel7/Chevie.jl/blob/00aacd4d90da277a3ea1567802c254d94c052cc9/src/Ucl.jl)
and its block decomposition. Interpolation, reconstruction and the exact
certificate are implemented in the common kernel.

## Pairing and normalization

Let W be a relative Weyl group, d its reflection degrees, c a conjugacy class
with representative w_c, and χ_i its real integral irreducible characters.
The family supplies character rows, class sizes and the graded-regular values
in the same column order:

```text
R_c(q)   = product_d (q^d - 1) / det(q*I - w_c)
M_ij(q)  = q^E / |W| * sum_c |c| * χ_i(c) * χ_j(c) * R_c(q)
M        = X * Y * transpose(X)
```

This definition of R already includes the determinant-twist convention;
no additional determinant sign is inserted in `greenPairing`. In type A,
R on cycle partition λ is `product_(i=1..n)(q^i-1) / product_j(q^λ_j-1)`.
`TypeAProducts.ts` caches the common numerator for these graded-regular values
and the hook-formula character degrees; cycle and hook denominators retain their
respective definitions. `PartitionNames.ts` supplies the common compact partition
formatter for geometric and character labels. Type-A table axes retain their
existing unpunctuated labels, and characteristic-two epsilon markings use their
own class-label convention.
The kernel uses exact polynomial division, so a nonintegral pairing is an error.
For a Weyl coset, replace the numerator by `product_i(q^d_i-epsilon_i)` and
use `det(q*I-w_c*F)` in the denominator. In ²D the degree-rank factor is
`q^rank+1`; the other factors are `q^(2i)-1`. `TwistedDCharacters.ts` supplies
preferred signed-group extensions on the odd negative-cycle classes.
`TwistedDSymbols.ts` supplies actual symbols of defect 2 modulo 4, oriented
almost symbols of defect 0 modulo 4, and their Fourier matrix. Its `fourier`
field has almost-character rows and actual-character columns; `inverseFourier`
is the exact transpose used for reconstruction. The first nonsymmetric
six-single family appears at rank nine, so `TypeDData.ts` supplies the inverse
explicitly to the shared assembly. This changes
the provider data while retaining the pairing, factorization and certificate.

Local systems label both axes. Write b_i for the dimension of the Borel
variety containing their support class. Sort by decreasing b_i, stably within
each equal-dimension block. X is block lower triangular with diagonal blocks
`diag(q^b_i)`. Y vanishes outside equal-b blocks. This normalization fixes the
factorization; the solver restores the caller's ordering before returning.

The provider supplies a degree bound D for **both X and Y** and assumes their
entries have no negative powers under this normalization. Type A uses
`E=N`, `D=2N`, where N is its number of positive roots. B/C/D use
`E=N+relativeRank-rank` and `D=E+N(relative W)`. Use semisimple ranks in these
formulas. The exact certificate checks the resulting factorization against
the pairing.

## Exact interpolation shortcut

Direct rational-function elimination produces large intermediate expressions.
The kernel instead performs the same block elimination at finite-field nodes:

1. Choose a prime p for which every modular product and sum fits an exact
   JavaScript safe integer. Reduce before the next operation. Bigint is used
   for coefficients, CRT and the final certificate.
2. Evaluate M at the distinct nodes `2,-2,3,-3,...` modulo p, avoiding 0 and ±1.
   Factor the evaluated matrix by Schur complements in the prescribed blocks.
   Discard nodes with singular pivots; collect D+1 valid samples.
3. Compute Newton divided differences and convert the Newton basis to monomials.
   The same nodes and basis serve all entries of X and Y.
4. Combine coefficients across primes by the Chinese remainder theorem.
   Try balanced integer representatives first, then Euclidean rational
   reconstruction with numerator/denominator within the uniqueness bounds.
5. Certify the reconstructed polynomial identity exactly. Continue with more
   primes until it certifies, or raise a bounded failure with the degree and
   normalization assumptions identified.

The same polynomial normalization is retained across interpolation samples.
Bounds on nodes, unusable primes and CRT precision give a finite stopping rule.
Interpolation and reconstruction use exact arithmetic throughout.

## Why one large evaluation proves the identity

Clear the common positive denominators d_X and d_Y of the candidate factors,
obtaining integral polynomial matrices A=d_X*X and B=d_Y*Y. The difference is

```text
F(q) = A(q)*B(q)*transpose(A(q)) - d_X^2*d_Y*M(q).
```

For matrix size n and factor degree at most D, a coefficient of the triple
product has at most `n^2*(D+1)^2` summands. The maximum absolute input
coefficients therefore give a computable bound H on every coefficient of F.
At a positive integer T greater than `2H+1`, the leading nonzero term of any
entry of F dominates the sum of all its lower terms. Consequently `F(T)=0`
implies F is the zero polynomial. The kernel evaluates at `T=2H+3` with
bigint arithmetic, giving a deterministic certificate for the full identity.

## From local systems to table columns

Each family supplies the support class and component-group character of a
local system. To pass from support-local-system columns to a rational class
`(u,a)`, multiply by the component character value χ(a) and sum over systems
supported on u. B/C/D also apply the cuspidal character-sheaf normalization
`q^((rank-relativeRank)/2)` to X. The factorization and interpolation stay over
Q[q]. The relative Weyl transform commutes with this normalization, so the
common assembly applies it afterward as an exact polynomial in v=√q. This
retains the half-integral shifts in odd-characteristic Sp without adding a
family-specific solver. The half-power provider operation supplies those rows
to `greenTable(..., {squareRoots:true})`; rational entry points retain their
existing scalar contract.

Relative Weyl characters transform these rows into Green rows for each
Springer series. Each provider supplies the almost-character Fourier row indices
for every contributing series. In odd characteristic, `hc=0` series contribute
zero; Sp unipotent values consequently retain integral q exponents even when
its generalized Green rows have half-powers. In characteristic two every series
contributes, with its cuspidal-Levi normalization applied before the same Fourier
transform. XSP(4,2) defect d maps to B/C unipotent-symbol defect |2d−1|;
XSP(4,0) defect d maps to type D symbol defect 2d. Relative character order,
including degenerate D constituents, is retained. These shifts are integral:
the first Sp₄ and D₄ cuspidal blocks carry q and q², respectively. Class sizes are recovered from Y by the inverse component-character
transform on the trivial-local-system row. In the supported connected-center type A value cases, component groups are
trivial, so Y's diagonal gives the class sizes directly.

B/C Springer data distinguish symplectic and odd orthogonal partitions,
although the signed Weyl characters coincide. Type D uses even signed
characters, retains both periodic symbols and very-even classes, and supplies
its connected-center component-group quotients. These are provider inputs;
the solver is unchanged across these families.

## Triality input

`TrialityProvider.ts` selects the seven triality-stable principal local systems
from the rank-general split D₄ correspondence. Characteristic two retains the
additional regular sign local system in relative rank zero. The common
cuspidal-Levi shift is q², and the same row contributes to the second almost
Harish–Chandra series before the Fourier transform.

`TrialityCharacters.ts` supplies the seven preferred Weyl-coset characters,
class sizes, fake degrees and the eight-character Fourier matrix. Recovering
the graded regular value from fake degrees requires multiplication by the
preferred sign character: this converts the determinant convention to
`det(q*I-wF)`. The exporter and independent torus-order tests verify that
normalization exactly. Actual rows are indexed by the Fourier matrix, allowing
named triality characters alongside classical symbol labels. The pairing,
block solver and interpolation code are shared unchanged.

`TrialityDescent.ts` checks odd-characteristic simply connected descent on the
actual integral lattice: the root lattice and the rows of `F-I` must generate X.
Since q is odd, it acts trivially on the center C₂×C₂; triality leaves only the
trivial central character. The existing Spin geometry supplies the full
components. The class capability retains those records and lifts Springer
indices from the effective quotient to the full component characters. Value
inputs use the verified effective quotient and the same Green computation.
This distinction preserves geometric component orders while producing the
F-twisted rational columns.

## Verification boundary

Committed Chevie.jl fixtures compare complete symbolic coefficient arrays,
including Laurent exponents, reduced rational signs/denominators and Q(ζ₃)
coordinates where used. Numeric specializations additionally check finite-field
selection and the installed scalar API. B/C q=49 and D q=125 are held out
from the interpolation samples. Independent tests check character/Fourier
orthogonality, Steinberg and trivial characters, flag counts, total unipotent
counts, singular samples and incorrect degree assumptions.

The exact certificate verifies the solver's polynomial identity; upstream
fixtures and independent identities verify the family input and normalization.
See [coverage.md](coverage.md) for the checked ranks and
[fixture regeneration](oracles.md) for the explicit Julia step. Ordinary tests and CI never start Julia.

## Cyclic type A and unitary conventions

`CyclicTypeAValues.ts` assembles split and unitary isogenies over the same
`typeAValueData` computation and shared factorization/interpolation kernel.
`TypeAProvider.ts` and `UnitaryProvider.ts` supply polynomial transforms,
character labels and the Frobenius scalar ε=1 or −1. If m is the prime-to-p
root-quotient torsion order, the field Q retains gcd(m,Q−ε) cyclic characters;
the component on λ has order gcd(λ₁,λ₂,…,m,Q−ε). This selection preserves the
geometric class record and evaluates no Green blocks during a class-only query.

For the unitary convention, the principal unitary Green matrix
for n ≥ 3 is the split type-A matrix with q replaced by −q. The n=2 boundary
has trivial A₁ diagram action and uses the split matrix. For the unipotent row labeled
by a partition λ, the multiplier is (−1)^A(λ), where
A(λ)=n(n−1)/2−Σᵢ λᵢ(λᵢ−1)/2. This gives the positive generic degree under
Ennola substitution, including the U₁₀ cuspidal partition `(4,3,2,1)`.
`TypeADegrees.ts` provides these a/A statistics and the exact signed
substitution for both the value provider and standalone character records.
Their different generic/fake signs remain explicit at the call sites.

For either convention and a central character of order d, put m=n/d. The local-system supports are
the partitions dμ. The relative type-A Green entry is multiplied by
q^((d−1)b(μ)+(n−m)/2), where b(μ)=Σᵢ(i−1)μᵢ. The first part rescales the
Springer fiber dimension; the second is the independent cuspidal-Levi shift.
A relative A₁ has trivial diagram action, so its split matrix is used. Larger
relative groups use the selected split or unitary matrix. This treats order-two and order-six
SU₆ series separately without storing fixed-rank value tables.

The integral root quotient and the εQ action select central-character orders
for the branch field Q. Cyclic character tables expand local systems to
rational classes; the C₂ character order is sign first, as in CHEVIE.
Nonprincipal Springer series have hc=0, so unipotent values repeat the
principal values on the rational constituents. Their equal class sizes divide
the connected-center class-size polynomial by the retained component order.

Character labels use the two runners of a beta set to compute the 2-core and
2-quotient. CHEVIE's A₁ and relative C₂-to-B₂ label normalizations are retained.
The full symbolic fixtures test these conventions independently of numeric
specialization.

## Ree principal normalization

Ree F₄ uses Q=2t² and v=√Q=√2·t. Its preferred coset characters satisfy
χᵢ=aᵢCᵢ, where Cᵢ is integral and aᵢ² is 1 or 2. The last three preferred
rows have aᵢ=√2. For these rows the Springer dimension bᵢ is odd; it is even
for the other rows. With A=diag(aᵢ), the family supplies the exact polynomial
pairing M₀=A⁻¹MA⁻¹ in t to the existing shared solver. The input includes
the factor 2¹² from v²⁴=2¹²t²⁴. No factorization or interpolation algorithm
is duplicated for Ree groups. The interpolation bound is 48 in t: the
normalized pairing has degree at most 24+24, and every Springer dimension
is at most 24. The shared exact reconstruction certificate remains mandatory.

The kernel normalizes X₀ diagonally by t^bᵢ. Recover the ordinary Green row
transform with weights aᵢ²Cᵢ, then restore column i by
(√2)^bᵢ/aᵢ=2^floor(bᵢ/2) and its preferred-extension comparison sign.
For class sizes, restore both axes of Y₀ by the reciprocal column scales
before expanding the trivial component row. Component-coset characters use
full geometric row indices and F-twisted class weights. The D₈ packet has
weights 1/2,1/4,1/4; the regular C₄ packet has four weights 1/4.

Integral paired reflections compute det(I−t·wJ) by Newton identities for each
CHEVIE class word. Tests independently expand these determinants and compare
every coefficient with the pinned source. Reversing the determinant polynomial
and scaling its kth coefficient by 4/2^k gives det(vI−wF), where F=J/√2.
The graded regular factor divides the product of generalized degree factors
(v²−1)(v⁶+1)(v⁸−1)(v¹²+1) exactly. The empty-word identity flag polynomial
provides a separate normalization control.

At the public boundary, replace t by √Q/√2 in every coefficient. Exact
Phi₈ coordinates retain √2=ζ₈−ζ₈³ and half-integral Q exponents. Numeric
specialization absorbs positive √2 into an existing eighth-root coefficient
field, so the ordinary values are represented as integers at valid Ree fields.
The [oracle guide](oracles.md#ree-f4-springer-and-ordinary-green) records
fixtures, preferred row words and source-basis transport.

### Stable nonprincipal Ree blocks

The same construction handles relative ranks r=4,2,0. Its native pairing
exponent is e=24+r−4. The integral profile contains 2^(e/2) from
v^e=(√2t)^e, and the shared interpolation bounds are e+N_relative:
48 for F₄, 26 for Suzuki B₂ and 20 for a singleton. The relative B₂ frame is
short,long with coroot-first Cartan `[[2,-2],[-1,2]]` and integral pullback
`[[0,1],[2,0]]`. Its preferred character norms aᵢ² are 1,1,2.

Put κᵢ=(√2)^bᵢ/aᵢ. After substituting t=v/√2, the native matrices are

```text
X = A X0 κ
L = κ^-1 L0 κ^-1
P = κ P0 κ^-1
Ω = κ^-1 Ω0 κ^-1.
```

Here κ and A are diagonal; P₀,L₀,Ω₀ come from the existing cached
`springerICCBlock`. These formulas preserve PᵀLP=Ω exactly. In the Suzuki
block, the two-dimensional extension has b=2 and a=√2, so κ=√2 remains
cyclotomic. Its native P has genuine odd powers of v, including −v on the
F₄(a₂) local system of dimension two in the regular order-two character column.
The exact ICC boundary retains these as half-integral powers of Q; principal
and singleton matrices also convert to the existing rational domain.

Generalized Green rows use CᵀA²X₀κ and the separate cuspidal-Levi factor
v^((4−r)/2)=Q^((4−r)/4). Preferred-extension signs enter the Green columns and
both axes of the class-size pairing, separately from ICC. Component expansion
uses full geometric character indices and includes the D₈ extension and C₄
phases. All seven blocks share the same kernel and exact coefficient certificate;
ICC construction never requests their Green row transforms.

[Complete Ree fixtures](oracles.md#ree-f4-generalized-green-and-icc) compare
all transitions, pairings and Green values, with Ω independently reconstructed
from fake-degree tensor multiplicities in the pinned oracle.
