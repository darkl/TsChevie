# Testing

Development and CI use Node.js 26.14.0, pinned in `.node-version`. The published
package retains its Node.js 22.18 source-build minimum and browser-compatible ESM exports.
For routine changes, run focused tests locally and use the hosted fast gate
on the ready checkpoint. The complete fast selection is also available locally:

```sh
npm run check:fast
```

This builds the package, strictly type-checks tests, fixture helpers and tooling without
emitting JavaScript, audits source and declaration types, runs fast unit
tests, compares representative complete exact matrices, installs the package
in a separate consumer, and executes the README and guide examples. JavaScript
and TypeScript guide fences both run against that installation and pass the
strict no-emit compiler check. Hosted CI runs
these same stages concurrently on Node 26.14.0; the local command remains serial.
Routine tests use committed oracle fixtures; Julia is used by the explicit
fixture-generation scripts.

## Packed browser check

For [browser payloads](browser.md#measure-transfer-costs), run
`npm run build:browser` to generate the deployable picker and its size
report. Two independent commands use a fresh installation of the current
build. Neither runs the exhaustive suite.

- `npm run test:bundle` checks minified, gzip and Brotli budgets, named
  imports and the static dependency set of each dynamic entry. It compares
  all 65 packed E₈ graph literals with the generated TypeScript, checks
  all 48 E₇ and E₈ split points, and reports the [indexed dispatcher and
  graph costs](browser.md#indexed-hecke-transfer-costs). It needs no browser.
- `npm run test:browser:bundle` serves the split output to Chromium over
  loopback. The server compares the requested JavaScript files with the
  bundler's dependency graph after each selection, counting shared files
  only once. The page lists the groups, evaluates a GL₂ principal series
  and a split torus character, then checks the Steinberg degree of
  Spin₃(2) and a faithful character of Spin₃(3) at −I. The order checks
  that the odd Spin catalog stays unloaded on the first Spin request.

The hosted `exhaustive` job runs the packed-browser smoke test after
`npm run check:full`. It uses the pinned Node version from `.node-version`
and explicitly installs stable Chrome for Testing with
[browser-actions/setup-chrome](https://github.com/browser-actions/setup-chrome).
The browser's returned executable path is passed through `BROWSER_BIN`.
The ephemeral GitHub runner sets `BROWSER_NO_SANDBOX=1`.

Routine coding uses focused local tests and the hosted fast gate. The
periodic exhaustive run supplies browser coverage, so another local
browser run is unnecessary. For browser-specific diagnosis, the
existing optional command remains available after building:

```sh
npm run build
npm run test:browser
```

`BROWSER_BIN` selects another Chromium executable, including `chrome-headless-shell`.
Containers whose Chromium setup requires it can set `BROWSER_NO_SANDBOX=1`.
The runner packs and installs a fresh copy, serves its compiled ESM on loopback
and imports the synchronous root and family modules through a browser import map.
The checks cover character degrees, unequal-parameter Hecke arithmetic,
symbolic signed cycles, prescribed norms and cyclotomic specialization.
The Sp₆ (+1,−2) chart checks q−1 and q²+1 character moduli alongside distinct
ordinary-Frobenius and reciprocal theta nodes. Source and installed tests also
cover both coordinate orders, Sp₂/Sp₈, exact periods and transported root frames.
GSp checks retain the common multiplier in qF−I. Source tests compare every
generator and relation on the existing finite-torus lattice at q=2,3,5;
installed and browser checks include the negative GSp₂ torus's cyclic C₈
character group and its exact theta value at q=3.
The browser also exercises Sp/GSp counts, the two SO₄ orientations,
[SO₅ label fusion](symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula),
the nonsplit `2(q²+1)θ(−1,−1)` contribution and the embedded D₄ frame.
It verifies the [joint SO₈ labels](symbolic-deligne-lusztig.md#even-orthogonal-jordan-families)
and the [mixed U₈ character](symbolic-deligne-lusztig.md#two-allocations-on-one-unitary-torus)
through the installed class catalogs. The shared SL/SU formula constructor is
checked on the [SL₆ and SU₆ relative labels](symbolic-deligne-lusztig.md#determinant-one-class-formulas),
with exact cyclotomic values on both labels.
Mixed PGL and PGU checks select a class, form its symbolic torus sum and
specialize an exact value in the original projective lattice. The shared
[class-selection acceptance cases](symbolic-deligne-lusztig.md#select-a-class-family-before-q)
also compare exact q-free count terms, retain availability conditions beside
the formula, and distinguish an absent scalar stratum from a valid torus miss.
They run through the packed browser entry points and fast Vitest suite.
Field-condition acceptance also checks the scalar-order-three PGL₃/PGU₃
congruences, using the count's typed `divisibilitySign` before q is selected.
Committed Green fixtures pin the Sp₄ odd/characteristic-two coefficients.
The packed browser checks inspect their typed characteristic guards, compare the exact
coefficients, and reject specialization in the wrong characteristic. A nonempty
PGL₂ sum has value two for trivial theta and cancels for the exponent-one
character while the class remains available. Together with the absent-family
and torus-miss cases, these checks keep all four outcomes distinct.
Mixed-class metadata acceptance inspects GSp₈ norm relations, rooted Jordan
partitions and the two joint rational component orbits, plus a GL₆ primary
control. The same exact cases run against the public API and a fresh package;
the packed browser also reads the structured records before choosing q.
The guide's U₄ workflow is replayed in Vitest and the packed browser, from
class and torus selection to character moduli and typed inverse-Frobenius
arguments. Browser acceptance helpers are grouped in `test/browser/` by class
selection, field conditions and the complete character workflow.
The TypeScript torus/character acceptance checks select GL₆ and GL₉ cyclic
tori, compare exact residue moduli and Green coefficients, and inspect
Frobenius and norm nodes. They run in Vitest and the installed symbolic
fixture batch, with a later exact period check. Unitary controls cover both
orders of the mixed (2,3) chart, U₁, U₂ and the higher-rank U₈ allocations.
They distinguish inverse-q argument transport from the signed torus return
and check an integral change of root frame.
Odd-SO character controls cover signed cycles in SO₃, SO₇ and SO₉, the
mixed U₂/SO₃ Green coefficient, exact reciprocal arguments and character
evaluations on every point of the finite torus lattice at q=3,5. The installed
and browser checks also exercise the public mixed-class workflow.
Even-SO character checks cover both Witt forms through rank five, including
both exact order-ten SO₄⁻ orientations, mixed inverse phases and full outer
Frobenius transport. The finite-lattice controls compare generators and relations
on every rational torus point; the browser and installed API retain both labels.
SL/SU character checks compare the primitive determinant-one lattice with
every fixed torus point at q=2,3,5. Exact (2,3) determinant polynomials
distinguish ordinary and inverse-q transport; mixed (2,4) cases retain
both rational labels and agree after a determinant twist. The installed
and browser workflows inspect this metadata before specialization.
PGL/PGU character checks compare complete symbolic relation coefficients and
scalar-trivial pullbacks, then enumerate every covering torus point at q=2,3,5.
The scalar fibers have orders q−1 and q+1. Mixed C₂-stabilized classes retain
their rational labels and agree with covering GL/U characters.
Installed-package and native-browser checks replay the character transport and
verify that scalar lifts contribute once.
PGSp character checks use the existing original-X presentation in both catalog
scopes. Independent defining-weight actions pin every coefficient of qF−I in
ranks two and three, including parity-dependent Smith factors. Source tests
compare all generators and relations on every torus point at q=3,4,5 and in a
transported root frame. Installed and browser workflows retain scalar-trivial
GSp pullback, typed reciprocal arguments and the separate class-availability
predicate. Marked mixed classes keep exact rational keys, including two labels
with equal values under the same descending character.

The runtime uses native ESM without a bundler or Node polyfills.
The browser and temporary installation are released when the check finishes.
The hosted browser stage shares the existing exhaustive job and its
failure status. The six-commit cadence, manual exhaustive option and
three fast lanes retain their existing triggers and checks.

## Independent symbolic comparisons

`test/fixtures/OrthogonalSimilitudes.ts` shares vector/adjoint datum selection
and the public GO/PGO entry-point setup. Each test retains its expected
polynomials, matrix counts and independently labelled oracle inputs.
The outer-class tests verify that canonical values and Clifford-induced zeros
share normalization and class constraints, retain immutable snapshots, and
reject invalid return labels or partitions before specialization.
Jordan line-quotient tests compare polynomial coefficients directly.

`test/nonsquare-go-polar-dual.test.ts` checks the
[ordered polar Alvis–Curtis duals](orthogonal-polar-duality.md) through the
public GO/PGO entry points. Exact coefficients separate norm transvections
whose total induced trace is zero, pin the canonical Steinberg summand sign,
and cover mixed support, both forms and extension signs, large exchanged
ranks and scalar descent. `test/nonsquare-go-polar-dual-oracles.test.ts`
compares every local norm coefficient with 92 stored Julia unipotent Green
columns and the dual symbols/degrees with 24 stored split/twisted D rows.

`test/nonsquare-go-line-polar.test.ts`,
`test/nonsquare-go-line-polar-dual.test.ts` and
`test/linear-jordan-line-quotients.test.ts` verify the
[ordered polar quotient inductions](orthogonal-line-polar.md): exact
Hall line-branch counts, mixed coefficients, quadratic line series and
PGO descent. The dual tests recompute support after every quotient,
including deletion of an exhausted primary and unchanged nonidentity
return labels. Both ordered dual coefficients, the canonical Steinberg sign
and rank-nineteen return powers are checked separately. Stored Julia
quotient-label degrees and reflected dual symbols are compared in ranks
three, four, six and nine, and connected induced degrees through rank ten.

`test/nonsquare-go-line-steinberg.test.ts` checks the
[canonical Steinberg-quotient line induction](orthogonal-line-steinberg.md)
with exact coefficient polynomials in both Witt forms, mixed support,
return powers and scalar descent. Stored Julia split/twisted D degree
fixtures pin its connected quotient labels. An independent fixed-flag
alternating sum gives the rank-three quotient trace q symbolically.

These fixtures retain exact q coefficients and formal theta arguments. The
source notes linked below give the literal row, class and generator alignment,
character domain and Deligne–Lusztig normalization.

| Evidence                      | Cases and source notes                                                                                  | Normalization                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Published table entries       | [GSp₄, Breeding Table 8 C1/C3/C4/C5/C6](symbolic-symplectic.md#published-split-torus-comparisons)       | Split-torus `R_T` is Borel induction; χ₁, χ₂ and σ remain independent.                                        |
| Literature-derived formulas   | [GSp₄, Breeding Table 9 D2/D5](symbolic-symplectic.md#published-positive-two-cycle-comparisons)         | Positive two-cycle: `R_T = −(π_Λ ⋊ σ)`; the GL₂ cuspidal sign cancels.                                        |
| Published table entries       | [Sp₄, Enomoto χ₅ / B₅, A₁, A₂](symbolic-symplectic.md#published-even-characteristic-quartic-comparison) | Even q≥4; quartic torus has positive sign, four formal phases; selected entries agree with corrected `Sp4.0`. |
| Literature-derived formulas   | [SO₅ norm-plane pair](symbolic-deligne-lusztig.md#literature-derived-so₅-comparison)                    | Breeding D2/D5 under Zinoviev's full scalar quotient; paired-root and Frobenius certificate.                  |
| Published table entries       | [SU₃, Simpson–Frame C4/C5/C7](symbolic-deligne-lusztig.md#published-su₃-borel-comparisons)              | Rational Borel `R_T = χ_rt` on admissible indices; inverse-q transport.                                       |
| Published table entries       | [SL₃, Simpson–Frame C4/C5/C7](symbolic-deligne-lusztig.md#published-sl₃-nonsplit-comparisons)           | Nonsplit (2,1) torus: `R_T = −χ_rt` in the stated subfamily.                                                  |
| Published constituent entries | [SL₃ elliptic C8](symbolic-deligne-lusztig.md#frobenius-fixed-elliptic-character)                       | Nontrivial Frobenius-fixed θ: the three constituents sum to 3 θ(hᵏ).                                          |
| Selected generic-table entry  | [G₂, G2.111 X₃ on k₍₃,₁₎](symbolic-deligne-lusztig.md#g₂-supplied-class-literature-comparisons)         | q ≡ 1 modulo 12; exact primitive-character calibration, degree and centralizer.                               |
| Literature-derived formulas   | [G₂ mixed long-root A₂](symbolic-deligne-lusztig.md#g₂-supplied-class-literature-comparisons)           | Geck's geometry and the classical Green identity give the two 1∓q branches.                                   |
| Transport control             | [G₂ Coxeter torus, Oï](symbolic-deligne-lusztig.md#g₂-supplied-class-literature-comparisons)            | Six formal Φ₆ transports and a degree check.                                                                  |

Run the focused comparisons with:

```sh
npx vitest run test/breeding-symbolic-comparisons.test.ts test/breeding-siegel-comparisons.test.ts test/so5-literature-comparisons.test.ts test/enomoto-sp4-comparisons.test.ts test/su3-published-comparisons.test.ts test/sl3-published-comparisons.test.ts test/g2-literature-comparisons.test.ts
```

The same verifiers run in the installed symbolic fixture batches selected by
fast CI. The comparisons check typed argument trees, full torus points and
class guards before applying a stated character restriction. They collect
phases separately from Green coefficients: a valid torus miss, a theta
cancellation and an unavailable class retain separate checks.

Literal expected expressions stay in their named source fixtures. Shared
test code supplies the exact integer schema and elementary phase arithmetic;
source-specific generator alignments and mathematically different quotient
relations stay in their own verifiers. [Provenance](provenance.md#published-symbolic-gsp₄-comparisons)
records the public sources and the distinction between transcribed entries,
literature-derived formulas and transport checks.

### Ordinary Sp₄ rows

Run `npx vitest run test/sp4-ordinary-literature-comparisons.test.ts` for
[the two odd-field ordinary character checks](unipotent-mixed-values.md#two-symbolic-checks-in-sp₄).
The ordered Weil phases come from the published An–Hiss table. The mixed
cuspidal value follows from Deshpande's projection. Both comparisons retain
q symbolically, including the two residue classes modulo four for the Weil row.

### Ordinary odd SO rows

Run `npx vitest run test/orthogonal-odd-dual.test.ts` for the
[two symplectic factors](orthogonal-character-values.md#two-symplectic-factors-in-odd-so).
The fast checks include mixed linear and unitary torus phases.
The exhaustive suite adds `test/orthogonal-odd-dual-higher.test.ts`,
which averages all eight rational marks on (7,5,3,1) for both orders
of the dual symbols and both negative-space Witt signs in SO₁₇.

## Hosted checks and checkpoints

Main pushes, pull requests, tags and ordinary branch pushes run fast CI.
Branches under `codex/` ending in `-temp` store draft checkpoints, including
test-first work. Their backup pushes preserve the commit on GitHub while
validation proceeds locally.

Select a committed checkpoint for the hosted fast gate by copying it to a
fresh ready ref:

```sh
git push origin HEAD:refs/heads/codex/ready-$(git rev-parse HEAD)-temp
```

This uses repository push permission. The ready ref names the full commit SHA,
and GitHub runs every fast stage against that exact commit. Verify the run's
SHA and successful `fast` gate before updating main. A pull request from a draft
branch runs the normal PR checks as well.

The hosted lanes run on separate runners with independent builds:

| Job              | Checks                                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `fast_checks`    | Formatting, build, strict test/tooling types, source and declaration quality                                     |
| `fast_unit`      | Build and the complete fast Vitest selection                                                                     |
| `fast_installed` | Build, fresh package installation, exports/declarations, every fast fixture batch and all documentation examples |

The required `fast` job waits for all three lanes and accepts only explicit
success from each. Failure, cancellation, a skipped lane or a missing result
fails the gate. Vitest and installed-package comparisons run concurrently;
fixtures and their exact coefficient assertions stay unchanged. Each computation
lane retains its fifteen-minute deadline. The static lane has five minutes and
the final gate has two. `test/fast-ci-gate.test.ts` exercises success and every
non-success lane state through the actual gate program, and checks that the
workflow preserves the local fast stage list and dependency wiring.

The push filters retain ordinary branches, exclude draft refs, and then
include `codex/ready-*-temp` explicitly. Their order follows GitHub's
[branch-filter rules](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onpushbranchestagsbranches-ignoretags-ignore).
Manual fast and exhaustive dispatch remain available in GitHub Actions.

For an authorized exhaustive check of a ready checkpoint, select that exact
ref in the existing manual CI dispatch and choose `suite=exhaustive`.
The exhaustive checkout is pinned to `github.sha` from the event. Confirm
the run's head SHA equals the verified checkpoint before accepting its
browser result. Actions dispatch needs an authenticated API session with
the required permission in addition to Git push access. Creating a ready
ref still starts only fast CI.

## Local validation stages

The fast consumer stage, `npm run test:installed:fast`, packs and installs once,
then checks exports and declarations, every selected exact fixture, and all
packaged documentation against that same disposable installation. Computational
smoke and fixture programs retain separate default-heap Node processes, so
mathematical caches are released between batches. Individual `test:package`,
`test:fixtures:fast`, and `test:docs` commands each prepare their own fresh
installation when run separately. The exhaustive schedule and full selection
are unchanged.

`npm run check:types` checks all tests, fixture verifiers and tooling with strict
no-emit TypeScript. It also checks Node's erasable syntax and rejects loose types.
The installed smoke program exercises the public entry points at runtime.
`test/package-declarations.ts` imports the type contracts by subject from
`test/package-declarations/`. Add each new contract to that index. The package
check compiles the same files against the installed declarations, with exact
optional properties and checks for unresolved side-effect imports. A marked
negative example must produce its expected type error.

The strict compiler diagnostics and the precision audit share a TypeScript
program. Native erasable-syntax validation runs separately.

Named fixture contracts and recursive guards are generated from the committed
JSON data. After changing a fixture shape, regenerate and check those contracts:

```sh
node scripts/generate-fixture-types.ts
npx prettier --write test/fixtures/OracleFixtureTypes.ts test/fixtures/OracleFixtureSchemas.ts
npm run check:types
```

Levi fixture verifiers share `test/fixtures/LeviDegrees.ts` for exact degree
recomposition. `test/gspin-levi.test.ts` and the installed GSpin Levi batch
replay complete native-constructor, connected-quotient and Clifford-basis
comparisons from the same committed exact fixtures. Each target degree is converted once per case, and sparse matrix
rows sum their nonzero contributions. Every matrix entry, including zero
coefficients, and every recomposed degree still compares against the committed
oracle. Both source tests and installed-package batches use these same helpers.

The representative manifest in `test/fixtures/representative.ts` reuses the
full sweep's comparison helpers. The checked programs in `scripts/installed-fixtures/`
retain the full and representative comparisons. Both schedules share
`scripts/fixture-consumer.ts`: one package installation, serial default-heap
Node processes, and cache release at each process exit. Fast value comparisons,
standalone character records and ICC inventories use
separate processes. The manifest covers every current value family,
rational and local-system columns, cyclotomic and half-power coefficients,
isogeny controls, defining-characteristic branches, and split/unitary field branches.
`vitest.fast.config.ts` selects the ordinary unit tests and omits the large
provider sweeps. The full test configuration retains every test and fixture. When adding a large
provider sweep, retain it in the full suite, add bounded cases to the representative
manifest, and list the sweep file in the fast configuration exclusions.

After changing a provider, run its exact regression file as well. For example:

```sh
npm test -- test/even-twisted-d-higher.test.ts
```

`test/gspin-values.test.ts` checks every new GSpin record and all corrected
Spin × Gm records in both column modes. `test/central-torus.test.ts` keeps
bounded exact quotient, paired-basis and central-inversion controls in fast CI.
The complete installed replay runs GSpin and Spin × Gm in separate processes,
releasing their fixture data and caches between sweeps.

`test/split-a-values.test.ts` replays the complete disconnected-center type-A
inventory through both APIs and column modes. The fast
`test/split-a-center.test.ts` checks SL₃(F₇), SL₄/μ₂ fusion, defining-characteristic
descent, exact scalar requirements, paired basis changes and central tori.
The representative manifest retains bounded complete matrices from these cases;
the full installed runner gives the entire split-A inventory its own process.

The twisted-D file checks all five forms at ranks six and seven.
`test/even-twisted-d-rank-eight.test.ts` retains the complete rank-eight sweep
for all five forms. The fast
manifest uses one form at each rank and verifies both complete symbolic sign
certificates; the full sweep retains every coefficient comparison. The fast
`test/affine-sign-chain.test.ts` also verifies the complete compact rank-eight
certificate and forty-sign regressions, while the installed package smoke test
checks the newly enabled rank-eight entry point. The projected-Hecke regression
compares the complete exact rank-nine decomposition matrices and the provider's
inverse Fourier orientation. Partial-search tests preserve unresolved signs,
accept either proved relative sign, and reject a false completeness claim.
`test/elliptic-comparison.test.ts` verifies the automatically generated exact
linear system, the full coefficient equations and regular anchor. It checks
absolute minimality, a 40-variable control, incomplete row spaces, corrupted
coefficients and a forged rank minor. The rank-nine class labels are also
checked through the public API and an installed consumer; value-table coverage
remains explicit.

The separate `test/d-eight-oracle.test.ts` checks the patched reference digest,
complete D₆ control, canonical coefficient schema and exact overflow regression.
`test/d-eight-values.test.ts` retains the full D₈ tables for all six named forms,
with both public APIs, both column modes and three finite fields. It runs in
the exhaustive entry point and the installed full fixture replay.

Run the complete suite, full coverage thresholds, and every installed oracle
comparison with:

```sh
npm run check:full
```

This is the exhaustive local entry point. In hosted CI the same job
then installs Chromium and runs `npm run test:browser`. Main pushes
start the exhaustive job automatically
when the first-parent commit count crosses a multiple of six. The gate compares
the counts at the push event’s `before` and `after` commits: for example,
11 → 12 and 11 → 19 each start one exhaustive run on Node 26.14.0, while
12 → 17 starts none. Merged side-branch commits do not increment this count.
The full-history checkout prevents shallow-history truncation; unavailable
commits or a non-forward update fail the gate visibly. Pull requests, ready
refs and ordinary branches keep the fast checks, with no automatic exhaustive run.

In GitHub Actions choose **CI**,
**Run workflow**, and the **exhaustive** suite. A manual **fast** suite is also available. GitHub documents
[manual workflow dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch),
including ref selection. Full validation is useful periodically and before a release;
its higher-rank symbolic tables take substantially longer than the default checks.
`test/exhaustive-ci-gate.test.ts` exercises the gate in a synthetic Git history
with merges, single and multiple boundary crossings, branch creation/deletion,
non-main events and invalid/incomplete history. The gate needs only Node and
Git; it installs no packages and launches no Julia process.

Individual commands remain available: `npm test` runs all unit tests,
`npm run coverage` adds full coverage, `npm run test:fixtures` replays every
installed fixture, and `npm run test:fixtures:fast` replays the representative
selection against an installed package. [Oracle methodology](oracles.md)
records source pins, exact coefficient schemas and explicit regeneration.

`test/unitary-characters.test.ts` compares every standalone unitary character
fixture in the fast suite. It checks actual/almost Harish–Chandra structures,
U₁₀'s cuspidal sign, higher-rank independence from Green computation, immutable
records and the retained input coset. The installed fast consumer replays the
same complete metadata/coefficient inventory; the exhaustive runner also gives
it a separate process. `test/unitary-values.test.ts` preserves every earlier
unitary value-table comparison after partition-label code is shared.

`test/bc-characters.test.ts` compares every split B/C character fixture in the
fast suite, including the first defect-five cuspidal series at rank six. It
also checks exact central-isogeny invariance with the source labels, C₂ Levi
orientation, paired lattices, central Frobenius and standalone construction
with Green/Weyl-table builders blocked. Both installed fixture runners replay
all 42 cases in a separate process. Shared symbol Fourier changes also require
the existing classical value regressions in rational-class and local-system
coordinates; those comparisons retain every exact coefficient assertion.

`test/d-characters.test.ts` compares the complete split-D metadata inventory
in fast CI. It keeps the two degenerate constituents and singleton families
separate, checks nonprincipal series, central-isogeny invariance, central
Frobenius and root-permuted Levi indices, and computes rank-ten fake degrees
with Green/Weyl-table construction blocked. Both installed fixture runners
replay all 50 records in their own default-heap process. The B/C character
fixtures check the shared exact family and fake-degree arithmetic after the
D restriction formula is added.

`test/twisted-d-characters.test.ts` replays all order-two D metadata fixtures
in fast CI, including the rank-nine distinction between actual and almost
series and the nonsymmetric Fourier family. It checks preferred fake degrees
coefficient by coefficient, oriented almost symbols, full ambient Frobenius,
conjugate D₄ involutions, input-root transport and agreement with the identity
value column. The rank-ten standalone test blocks Green/Weyl-table builders
and global Fourier expansion. Both installed runners replay the complete
50-case inventory in a default-heap child process. Changes to the shared
symbol basis also require targeted twisted-D value and projected-Hecke
regressions to preserve the existing matrix orientation and both column modes.

`test/triality-characters.test.ts` compares every complete standalone triality
fixture in fast CI: all three forms, both ambient graph orientations, exact
coefficients, phases, family member order and both series structures. Its first
construction blocks Weyl, Springer and Green-table access before the metadata
cache is filled. Additional checks preserve the full central action under an
integral ambient basis change and compare exact identity degrees with all
earlier even/odd triality value fixtures. The targeted companion is
`test/triality-values.test.ts`, which preserves full tables, both column modes,
preferred Weyl traces and the independent Spaltenstein regressions. Its nineteen
value cases include characteristic-two inverse triality for simply connected
³D₄ and ³gpin₈, with the full Frobenius checked against the ICC records. Both
installed fixture runners replay all six metadata cases in their own process.

`test/icc-a.test.ts` compares all connected-center split-A ICC fixtures in the
fast suite, including the full stored transition and both pairings. It checks
GL₄ orientation, exact coefficient recomposition, repeated dimension blocks,
tori and central actions, field/index errors, and both factor-cache request
orders. The cache test blocks Green row transforms and value-table construction
while requesting ICC. Installed fast and exhaustive replays each give this
inventory a separate default-heap process. The installed [ICC examples](icc.md)
and declaration smoke tests cover the root and unipotent entry points.

`test/icc-split-a-center.test.ts` checks every new ICC series and all of its
canonical P/L/omega coefficients. It covers central-character phases, defining
primes, local-system labels, Levi subsets and actual support dimensions. Cache
checks block value construction during ICC and verify relative-factor reuse
before and after cyclic Green requests. Composite center 12 pins the source
series enumeration and preserves existing Green-row labels without constructing
those value matrices. Field tests distinguish stable central characters from
invalid specializations and retain the chosen geometric class record.
The targeted companions are the complete split/unitary/rank-one value files,
class records and value-assembly tests. Fast CI and both installed fixture
runners retain the complete ICC inventory.

`test/icc-unitary.test.ts` compares all unitary ICC fixtures coefficient by
coefficient, including the principal and every selected nonprincipal block.
U₃ fixes the preferred-extension signs, and SU₆ fixes the support shifts,
nontrivial relative Frobenius and geometric component-character pullback.
Separate constructor-field branches exercise catalog-dependent indexing and
cache keys. Characteristics dividing the center, intermediate quotients,
central actions, reordered roots and paired lattices retain exact metadata.
The first construction blocks both value-row paths, then checks shared factors
in both ICC-first and Green-first order. Fast CI and both installed runners
retain the whole inventory in a separate default-heap process; the installed
unitary guide example and strict declarations check both public namespaces.

The split-SO inventory validates canonical coefficients in all four stored
table views. Its normalization cache is local to one validation call and keyed by literal
polynomial content; every cell still checks canonical coefficients, even
exponents in v=√q and a zero imaginary coordinate. Mutation regressions
exercise noncanonical fractions, odd exponents and imaginary coefficients.
The large inventory test has an explicit 60-second timeout for coverage runs;
the global test timeout and default fast selection are unchanged.

`test/icc-bc.test.ts` compares every committed B/C ICC series through the public
API, including full transition/pairing coefficients, support blocks, local-system
indices and nonprincipal shifts. Exact recomposition verifies Pᵀ L P=omega;
cache tests block value construction and check both ICC-first and Green-first
requests. The independent Clifford control keeps Spin₁₅ Q₈ geometry separate
from the source's D₈ diagnostic. Fast installed replay uses bounded complete
rank-2/3/4 cases; the full installed entry point retains every higher-rank
nonprincipal comparison in its own default-heap process.

`test/icc-d.test.ts` retains the complete split-D coefficient sweep. The fast
`test/icc-d-controls.test.ts` uses the same exact verifier on bounded complete
cases and checks degenerate labels, nonprincipal shifts, C₄ Frobenius descent,
both half-spin kernels and central-torus quotients. Its cache test blocks both
value transforms and checks factor reuse in both request orders. The large
inventory normalizes repeated coefficient strings through a pass-local cache;
every cell still checks its full canonical polynomial, with mutation regressions
for noncanonical fractions and zero terms. It has a local 60-second timeout;
the global timeout is unchanged. The complete installed replay keeps all higher
nonprincipal cases; fast installed replay uses the bounded selection. Both run
in isolated default-heap processes and never start Julia.

`test/icc-twisted-d.test.ts` compares every committed odd-characteristic
order-two D ICC coefficient, preferred-extension label and geometric component
index. The fast control file selects complete rank-four forms and every
rank-five Spin field branch, with independent C₄/C₂×C₂ descent, nonprincipal
normalization, original ambient Frobenius and factor-reuse controls. Its
standalone ICC requests block Green and value transforms. Full and fast installed
replays use the same verifier in isolated default-heap processes; fixture
generation remains an explicit pinned Julia step. The shared D inventory checker
preserves every exact assertion for split and twisted fixtures.

`test/icc-triality.test.ts` retains every exact ICC comparison across adjoint,
simply connected and ³gpin₈ data, both graph orientations and both characteristic
branches. It also checks the independent odd trivial/reflection Ω polynomials,
even cuspidal normalization, full V₄ component indices, integral basis changes
and shared-factor laziness. The complete small inventory runs in fast CI and
in its own default-heap installed-package batch. The source exporter uses a
fresh ICC cache for each input to check both orientations independently.

`test/icc-half-spin-twisted.test.ts` compares every coefficient and label for
both kernel-preserving D₄ half-spin orientations in odd characteristic.
Independent integral checks certify paired roots/coroots, ambient Frobenius,
weighted-Dynkin supports and center-generator transport. Controls distinguish
relative B₂ from the split C₂ convention, retain geometric component indices,
validate stable odd-field catalogs, and check paired basis changes, central
tori and cache/laziness behavior in both request orders. The complete small
inventory runs in fast CI and both installed-fixture entry points without Julia.

`test/a-class-metadata.test.ts` replays the complete split-A metadata inventory
through `unipotentClasses`, including every formal series, closure cover,
component label and finite-field branch. The first metadata construction blocks
Green, value and ICC factorization. Independent SL₄(F₃) coset checks distinguish
rational generator powers from inflated character exponents. Both installed
runners use the same exact checks in an isolated default-heap process; normal
tests never start Julia. Existing type-A ICC and value fixtures retain all
coefficient comparisons after sharing the pure support and Levi mapping.

`test/unitary-class-metadata.test.ts` checks every unitary metadata field and
relative-frame certificate against the committed exact oracle. Its first
construction blocks Green, value and ICC factorization. Independent cyclic
coset checks distinguish SU₄(q=5) character exponents from class powers; SU₆
at q=5/25 exercises distinct stable catalogs and rational splitting. The split-A
metadata tests remain unchanged apart from their obsolete unsupported-unitary
boundary assertion. Both installed runners replay all 94 unitary inputs in a
fresh default-heap process. Targeted existing unitary values and ICC tests keep
every exact coefficient and both column conventions; no ordinary test starts Julia.

`test/spin-b-class-metadata.test.ts` compares all 14 committed Spin B metadata
inputs and their odd-field branches in fast CI. It blocks quotient/Weyl, Green,
ICC and value builders while querying rank-twelve metadata. The independent
Clifford tests in `test/spin-descent.test.ts` verify centers, rational counts
and the Spin₁₅ quaternion/source-dihedral distinction. Both installed fixture
runners replay the complete metadata inventory in a separate process. Shared
Spin catalog or rational-column changes also require the exact Spin B/D and
half-spin ICC/value regressions in both column modes.

`test/spin-d-class-metadata.test.ts` compares all 32 Spin D/half-spin metadata
fixtures and their 104 field branches in fast CI. It blocks Weyl tables, Green
and ICC factors, and value construction during metadata queries. Independent
Spin₁₀ singleton and Spin₈ half-spin weight computations check conventions
where raw source component data require correction. Both installed fixture
runners replay the complete inventory. Existing Spin D/half-spin ICC and value
sweeps preserve all coefficient comparisons in both column modes.

`test/icc-triality.test.ts` and both installed fixture runners check the field
metadata getters against all 24 existing triality ICC/component fixtures.
The test blocks Green factors and value construction, and retains the existing
rational labels for both graph orientations and characteristic branches.

`test/f4-class-metadata.test.ts` replays all nine complete good-characteristic
F₄ fixtures and their 20 field branches through the public class API. It checks
frozen records, labels, Springer series and closure covers. Independent S₄
permutation characters, weighted-Dynkin dimensions and S₃-quotient reflection
matrices pin the component and Alvis–Carter conventions; all 24 paired-root
reorderings preserve the assignments. Class-only queries block Weyl, Green and
ICC builders. Both installed-fixture runners replay the same assertions in a
fresh default-heap process. Ordinary tests never start Julia; fixture regeneration
is the explicit step documented in [oracle methodology](oracles.md#split-f₄-class-metadata).

`test/f4-bad-class-metadata.test.ts` compares every characteristic-two and
characteristic-three F₄ fixture and finite-field branch through the public API.
It checks exact cyclic coefficients in the declared cyclotomic basis, Hermitian
orthogonality, the regular-class series, S₃/D₈ structure and the complete
35-local-system characteristic-two catalog. All paired-root permutations retain
source character order and transport the relative B₂ Levi. Explicit bad
Springer-fiber dimensions and available weighted diagrams are checked separately.
Generic records reject fields that require another characteristic branch.
Both installed runners use the same exact assertions in a fresh process;
class-only tests block Weyl, Green, ICC and value builders. Existing F₄ good
fixtures and their Alvis–Carter controls are retained.

## Split F₄ Green and ICC

`npx vitest run test/f4-green-icc.test.ts` compares all committed Green and ICC
coefficients, labels and component indices for the nine good-characteristic
inputs. It verifies the inverse S₄/C₂ component transform against local-system
fixtures, exact class sizes, the q⁶ sign row, q¹² cuspidal ICC pairing and the
independent identity flag polynomial. ICC-first tests block Green row transforms
and value-provider selection, then check that later Green requests reuse the
two factorizations. Both installed-fixture entry points replay every case.
The explicit [Lübeck comparison](oracles.md#split-f₄-green-and-icc-tables) is
separate from Julia-free routine tests.

The bad-characteristic extension uses `test/f4-bad-green-icc.test.ts`. Its complete
coefficient fixtures cover all12 inputs/66 Springer series, exact C₃/C₄ powers,
full rational and inverse local-system Green transforms, class sizes and ICC
P/L/omega. It retains the characteristic-two S₃ sign singleton and B₂ block,
checks direct numeric characteristic selection, and blocks Green row/value
construction during ICC queries. Normal CI uses the committed fixtures;
[explicit external comparisons](oracles.md#split-f₄-green-and-icc-in-bad-characteristic)
require separately downloaded Lübeck files.

## Split F₄ character records and actual values

`npx vitest run test/f4-unipotent.test.ts` checks the complete committed
character and good-characteristic actual-value fixtures. Each polynomial is
compared coefficientwise in the canonical exact schema. Both column
conventions, all character metadata and the Geck nonuniform normalization are
checked. Supplemental numeric tests retain rational local-system values.

The standalone test blocks Weyl character-table, class-metadata and Green
access before constructing its first record. The value test confirms that
cached ICC factors are reused and only the family Fourier transforms are
computed, with no ordinary Green row transform. The same complete fixture
assertions run through an installed package in both fixture entry points.
[Regeneration and normalization](oracles.md#split-f₄-character-records-and-actual-values)
are explicit Julia steps; routine tests need no Julia process.

## Split F₄ actual values in characteristics two and three

`npx vitest run test/f4-bad-values.test.ts` compares every actual-value
coefficient in both rational-class and inverse component-character conventions
against twelve complete committed Julia cases. It checks literal labels,
class sizes, concrete cyclotomic scalar types, regular C₃/C₄ phase differences,
all Table 6.B regular entries and its Remark 4.5 reduction,
paired-root transport and reuse of every cached ICC block. Exact finite-field
samples are supplemental. Characteristic three also checks the existing
`Cyclotomic3` API; rational controls retain their default types.

The test-first checkpoint passed its fixture inventory and failed 32 checks
for the missing bad-characteristic actual values and exact public overload.
The same assertions pass after the shared Fourier assembly is extended to
cyclotomic coefficients. Both installed-fixture entry points run the complete
new fixture, with no Julia dependency. See the
[oracle inventory](oracles.md#split-f₄-actual-values-in-bad-characteristic)
for independent comparison scope and explicit fixture generation.

## Ree F4 class metadata

`npx vitest run test/ree-f4-classes.test.ts` checks five exact paired frames,
field-aware geometry/labels, the full Q=2 group and arbitrary bigint
isogeny pullbacks through m=100. Every pullback squares to QI and reverses
reflections. All normalized root and paired-coroot images are checked.
Independent D₈ enumeration and the Himstedt–Huang fusion packets distinguish
three twisted component classes from five ordinary geometric classes.

Ordinary coset rejection tests preserve its strict unimodular paired-root
validation. Class-only tests block Green factorization. Both installed-fixture
entry points run the same exact assertions; public root and unipotent
subpaths verify the isogeny type and readonly bigint declarations.
[Fixture regeneration](oracles.md#ree-f4-isogeny-and-class-metadata) is an
explicit pinned Julia step; routine checks need no Julia.

## Ree F4 stable Springer and ordinary Green

`npx vitest run test/ree-f4-green.test.ts test/ree-f4-classes.test.ts` checks
all seven stable Springer blocks and every coefficient of the eleven ordinary
coset rows on nineteen columns. Rational-class and inverse local-system columns
use the same exact Phi₈ schema on both sides. Tests align rows by generator
words, distinguish the repeated `8a` labels, verify paired relative pullbacks
and expand det(I−t·wJ) independently. The identity flag polynomial and all Q=2
centralizers provide independent normalization controls. GAP parabolic induction
also checks nine signed Green values on the identity and both involutions,
including the mean of the two source Suzuki torus rows. Characteristic-two
split F₄ and existing cyclotomic tests cover the reused component basis and
exact numeric specialization.

The entire five-frame fixture runs in its own installed-consumer batch in both
fast and exhaustive replay. Public declaration checks retain readonly words,
relative pullbacks and exact comparison metadata. Class-only tests block the
shared solver, preserving metadata laziness. [Fixture generation](oracles.md#ree-f4-springer-and-ordinary-green)
is an explicit Julia step; routine tests use the committed fixture.

## Ree F4 generalized Green and ICC

`npx vitest run test/ree-f4-icc.test.ts test/ree-f4-green.test.ts test/ree-f4-classes.test.ts`
compares all seven stable blocks and every exact P/L/Ω/Green coefficient in
five paired frames, together with PᵀLP=Ω, local-system labels, coset norms and
torus determinants. Both Green column conventions and four field sizes remain
covered. The old ordinary fixture is unchanged and checked as a subset by
Springer-series index and class word. Exact/rational cache separation, genuine
Suzuki radicals and ICC-first/Green-factor reuse have separate regressions.

`check:fast` and the installed fixture stages include the same complete Ree
comparison. Fixture generation is an explicit [Julia step](oracles.md#ree-f4-generalized-green-and-icc);
routine tests use committed coefficients and require no reference process.

## Ree F4 character catalog

`npx vitest run test/ree-f4-characters.test.ts` compares every generic and fake
degree coefficient, label, parameter, a/A-value, eigenvalue, actual/almost
Harish–Chandra series and Fourier block against five exact Julia catalogs.
Paired-root permutations and an ambient shear check retained lattices and Levi
transport. Dependency-blocking tests exercise the standalone API while class,
Weyl-table and Green construction is disabled. A reordered-term regression
checks canonical rational signs, denominator reduction, cancellation and
half-integral exponents in the shared Φ₁₆ schema.

All 21 degree specializations at Q=2,8,32,128 are supplemental exact checks.
The Q=2 degree multiset is compared to the full GAP ordinary table with
multiplicities, including the second linear character. Both installed-fixture
entry points run the same complete catalog helper. Regeneration is a separate
[explicit Julia step](oracles.md#ree-f4-character-catalog); normal tests remain
Julia-free.

## Ree F4 actual values

`npx vitest run test/ree-f4-values.test.ts` compares the full 21-by-19 symbolic
matrix in each paired frame and the inverse component-character convention.
It checks every exact exponent/coefficient, both axes and geometric indices,
identity degrees, all four field controls and scalar-domain/field validation.
ICC-first tests block Green row transforms and verify factor reuse.

Independent regressions check Himstedt Table A.1's Suzuki-series phases,
the full Q=2 restriction certificate, the index-two linear character and the
outer order-four degree 1728 values ±16i. The standalone GAP recheck is an
[explicit source step](oracles.md#ree-f4-actual-values). Both installed-fixture
runners reuse the same coefficient assertions; normal tests start no Julia
or GAP process.

## Rational type-D Levi maps

`npx vitest run test/lusztig-d.test.ts test/lusztig-bc.test.ts test/harish-chandra-d.test.ts`
compares complete exact rational type-D maps, source/target labels and generic,
fake and induced degree coefficients, as well as the shared B/C and standard-D
paths. The tests retain constituent indices, actual Levi lattices, normalized
Frobenius and adjunction. Independent checks include degenerate D₄ torus
differences, signed-word round trips and a held-out D₉ torus with Green/ICC
construction disabled. Both installed-fixture entry points execute every D
coefficient comparison in their own default-heap process. Fixture regeneration
is a separate explicit [Julia step](oracles.md#rational-levis-in-split-d).

## Coupled SO₄ Levi maps

`npx vitest run test/so-four-levi.test.ts test/product-levi.test.ts test/split-so-four.test.ts`
checks full exact SO₄ induction and restriction matrices, native labels and
partition parameters, degree recomposition and adjunction. It verifies the
actual coupled datum, both GL₂ maximal Levi lattices, full root-fixed central
Frobenius and every rational torus type in seven paired frames. Spin₄/PSO₄
controls distinguish the integral product paths; blocked-dependency tests keep
Green and integral factor decomposition out of the SO₄ map construction.
Both installed-fixture schedules replay every committed SO₄ map in a fresh
process. [Fixture generation](oracles.md#split-so₄-levi-maps) is explicit;
routine checks use exact committed coefficients and require no Julia process.

## Interchanging D₂ Levi maps

`npx vitest run test/twisted-d-two-levi.test.ts test/so-four-levi.test.ts test/product-levi.test.ts`
compares every native rational-Levi coefficient, label, generic/fake degree,
phase and actual lattice/Frobenius matrix across the seven forms. It checks
all 300 nonnormalizing singleton cases in both adjoint directions. Exact Green
recomposition, the q² flag and order-four torus supply independent controls;
blocked-dependency tests keep Green construction and integral factor decomposition
out of character-only induction. Existing split-SO₄ coefficients use the same
shared native verifier. Both installed-fixture schedules replay the complete
inventory, and the generic product guard retains a swapped A₂-pair regression.
See [explicit regeneration](oracles.md#twisted-d₂-levi-maps); routine checks
start no Julia process.

`test/product-normalization.test.ts` checks the exact SO₄×SL₂ table and Levi
oracles through ordinary and explicit products. It retains the coupled SO₄
lattice under an integral basis change and interleaved simple roots, exercises
multiple coupled blocks and a reductive factor, and checks central Frobenius,
map caching and unsupported coupled-quotient guards. Installed product batches
replay both input forms, including the explicit unitary Frobenius control.

`test/twisted-d2-product-levi.test.ts` checks twelve complete exact product maps
and their adjoints for explicit PSO₄⁻/Spin₄⁻/SO₄⁻ × SL₂. Coupled SO₄⁻ ordinary
inputs remain independent controls. Spies block automatic factor decomposition
and Green construction, while supplied factor grouping, original lattices,
full Frobenius, character labels and caching remain observable. A separate
anisotropic torus checks central action; ordinary unlabeled factor-cycle
rejections remain in place. The installed product-Levi batch replays every
`mode: "explicit"` record without Julia.

`test/factor-cycle-levi.test.ts` compares every exact whole-coset fixture in both
adjoint directions. It retains the native axes and independently exported
return-factor labels, degrees and phases. The same verifier runs as its own
default-heap installed batch in both schedules. `test/levi-degrees.test.ts`
also checks rational Laurent substitution at q^d and invalid field degrees;
previous fixed-product, coupled SO₄ and explicit twisted-D₂ regressions remain active.

`test/symplectic-class-types.test.ts` checks q-free Sp/GSp primary profiles,
coefficientwise trace-pool formulas, conditional full class counts, common
similitude orbits and symbolic parameter reuse. The independent polynomial
oracle shares no production matching or enumeration code. Both installed
fixture schedules replay the committed exact controls via
`verify-symplectic-class-types.ts`; installed declaration tests and the native
browser smoke also use the exported catalog API. Routine catalog tests use
these mathematical fixtures independently of Julia.

`test/symplectic-even-class-types.test.ts` adds the characteristic-two branch.
`EvenSymplecticOracle.ts` extracts the published class-number generating
function independently of production metadata, comparing complete rational
coefficient polynomials through rank six. Quotient-field arithmetic checks
primitive trace pools over F₂; S₃/S₆ class counts and S₆ fixed flags provide
small-group controls. `verify-symplectic-even-class-types.ts` replays every
ordinary Green coefficient and exact rational label in the rank-two/rank-three
committed characteristic-two oracles through catalog parameters. Both installed
fixture schedules run these same checks, including GSp's unique multiplier
square root; normal tests require no Julia process.

`test/orthogonal-centralizer-frame.test.ts` checks embedded D frames through the
public mixed-label and symbolic contribution APIs. Independent split/nonsplit
SO₈ degree polynomials in SO₉ and a rank-six degree product fix signs and full
coefficients. The committed half-spin oracle contributes 520 exact generalized
Green polynomial comparisons in its original canonical class basis. Reordered
roots, a paired lattice shear, a D₄×SO₃ centralizer, root-fixed unique-label
factors, and all split/twisted torus rows at ranks four/five check the shared
transport rule. Metadata tests block Green factorization. Both installed-fixture
schedules replay the new contribution and table checks in the existing mixed
batch; packed-browser smoke adds the embedded D₄ case without Node polyfills.

## Adjoint symplectic regular class catalogs

`test/projective-symplectic-class-types.test.ts` compares the rank-general
catalog with independently enumerated monic squarefree trace polynomials and
all nonzero multipliers at small primes. The oracle takes actual scalar orbits
of (mu,h) and counts stabilizers jointly, retaining the multiplier with weight
two. Exact count-branch coefficients, full centralizer orders, PGSp₂/PGL₂
agreement, S₄/S₆ regular-element masses, common scalar covariance, frame
transport and lazy counting have separate controls. The existing installed
symplectic batch replays the new public API; the native browser inspects its
q-free conditions and a marked mixed signed-cycle family. No Julia process is
started. The [catalog guide](projective-symplectic-classes.md) gives the exact
fixed-primary derivation and verified scope.

## Adjoint symplectic mixed formulas

`test/projective-symplectic-mixed-expressions.test.ts` starts from public catalog
profiles and compares polynomial coefficients and formal original-X arguments.
Independent controls use GL₂/U₂ signed degrees and isotropic flags for the two
rational Sp₄ classes of Jordan type (2,2). Tests distinguish the semisimple scalar
stabilizer from the subgroup preserving rational Jordan decorations. Degree-two
GL return fields, exchanged symplectic factors, the common similitude action,
all six self-dual Sp₄(2) labels via independent S₆ flag counts, scalar covariance
and valid empty intersections have separate
checks. A known-primary-collision regression prevents GSp normalization from
silently changing the selected projective family.

`verify-projective-symplectic-mixed-expressions.ts` replays literal exact
coefficient arrays and scalar-trivial GSp pullback comparisons in the existing
installed symplectic batch. The packed browser inspects the same mixed rational
profile, polynomial coefficients and typed theta arguments through public ESM
imports. These quotient controls reuse the already fixture-verified GSp Green
solver; normal tests start no Julia process.

## Marked mixed adjoint symplectic classes

`test/projective-symplectic-mixed-representatives.test.ts` checks original-lattice
semisimple points together with full Jordan partitions and joint rational Sp
labels. Exact controls use Sp₄(3), O₂ split/anisotropic centralizers, U₂(3), and
unitary and symplectic return factors over q². The tests distinguish semisimple
scalar components from the image preserving the rational mixed decoration.
Equal points, orders or uniform values retain separate rational keys when the
unipotent labels differ. Root reordering, an integral shear, characteristic two,
invalid marks and repeated calls at different fields have separate regressions.

Green-factorization and class-size getter spies prove that marking and
semisimple-order queries stay independent of value-table computation, even
when caches are warm. `verify-projective-symplectic-mixed-representatives.ts`
replays the exact class marks, centralizer orders and formula-key comparisons
through the fresh installed package. The packed browser passes the normalized
mark dictionary back to the public symbolic formula specialization.
