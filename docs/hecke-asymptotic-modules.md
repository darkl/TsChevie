# Characters and indexed representations of J

`asymptoticCharacterTable(J)` provides native characters and rational
indexed models of the [asymptotic algebra](hecke-asymptotic.md). Import it
from `tschevie/hecke/asymptotic`, `tschevie/hecke` or `tschevie`.
Character entries use leading generic traces. Model traces are computed
from the factors of the sparse matrices obtained through
[Lusztig's map](hecke-lusztig-map.md).

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  asymptoticCharacterTable,
} from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const B = new KazhdanLusztigBasis(H, [1, 1]);
const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(B));
const table = await asymptoticCharacterTable(J);
const character = table.character(1);
const model = await table.representation(1);
console.log(
  character.degree.toString(),
  character.value([0]).toString(),
  model.trace(J.one).toString(),
);
console.log(model.trace(table.homomorphism.generatorImage(0)).toString());
```

```text
2 1 2
v^2 - 1
```

## Based elements and native rows

Columns are based elements `t_w`, indexed by group words in `J.words`.
They are not Weyl conjugacy classes. A word passed to `value`, `column`,
`matrix` or `trace` selects one such label after group reduction:
`[s,s]` selects `t_identity`, which is generally not `J.one`.
For a product, multiply J elements first or multiply their action matrices.
Character degree is its trace on the full signed unit.

The table has `algebra`, `homomorphism`, `ordinary` and `size` (row count).
Its `row(index)` and `rows()` retain the existing generic labels and a/A
metadata. Each row also has `specialization`, the actual native ordinary
Weyl row obtained at v=1. It is identified by the full ordered class
vector, rather than by degree or a-value. Flat and component-tuple row
indices follow the existing [product order](hecke-products.md).

The distinction matters for the native G₂ determinant root:

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  asymptoticCharacterTable,
} from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('G', 2), [
  [v.pow(2), -1],
  [v.pow(4), -1],
]);
const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(new KazhdanLusztigBasis(H, [1, 2])));
const table = await asymptoticCharacterTable(J);
const row = table.row(4);
console.log(row.index.toString(), row.specialization.index.toString());
console.log(
  table.value(4, [1, 0, 1]).toString(),
  (await table.representation(4)).trace(J.one).toString(),
);
```

```text
4 5
-1 2
```

The ordered generic degree-two rows exchange in this example. The
normalized realization and the native cubic-weight preferences can give
different specialization permutations. The generic model is therefore
selected before evaluating its generator columns at v=1. Constructing a
fresh default G₂ model after specialization would lose that information.

## Character normalization

Let `u_w=v^(-L(w))T_w` be the normalized Hecke basis in standard mode,
and let a_E be the existing
Schur endpoint. The implemented character is

`chi_E^J(t_w) = [v^(-a_E)] chi_E((C′_w)^dagger)
             = (−1)^length(w) [v^(-a_E)] chi_E(u_w)`.

Thus `table.value(E,w)` is the E-coordinate of the existing
`Lusztigaw(w)` vector. The two interfaces transpose the same entries:
one selects a character of J, the other a virtual Weyl-character vector.
The weighted length L(w) is used to normalize T_w; the sign uses ordinary
Coxeter length. Replacing that sign by `(−1)^a_E` is not valid for
general unequal or rescaled weights.

Here is the normalization argument on the certified P1–P15 domains.
The J-module corresponding to E is supported on a two-sided block of
a-value a_E. In the defining formula for phi on dagger C′, extracting
the coefficient of `v^(-a_E)` replaces the bar-invariant h-coefficients
by their leading constants. Summing the signed distinguished columns
then gives the action of `t_w` times the block unit, hence its trace.
Finally dagger C′ has top term `(−1)^length(w)u_w`; all lower normalized
coefficients have strictly positive v-powers. Since generic normalized
character traces have valuation at least −a_E, those terms do not
contribute. This proves the displayed equality and explains why the
existing leading-trace extraction is shared.

For a connected group write the cocenter expansion of the basis label
`T_w` as a sum of minimal class lifts with polynomial coefficients `p_j`.
To extract exponent k the algorithm pairs each power i in `p_j` with
power `k−i` in the native class trace. This also serves the upper endpoint
in `LusztigAw`. The class reductions and the indexed coefficients of each
requested lift are cached. Products retain their factorized trace calculation
and per-factor reduction limits. Neither calculation needs the cells.

The signed unit is retained. For example, at B₂ weights (2,1) its
coefficient at `t_[0,1,0]` is −1. The corresponding constituent has
value −1 there and value its degree on `J.one`; it is not renamed.

## Rational action through phi at v=1

On these certified finite domains, phi specializes to an isomorphism
`phi_1: Q[W] → QJ` by [Geck, Remark 2.11 and Theorem 2.12](https://arxiv.org/abs/0711.2522v4).
The [source notes](provenance.md#j-characters-and-rational-models) fix the
dagger convention. For the existing indexed generic model rho_E, set

`rho_E^J(t_z) = rho_E(1)(phi_1^(-1)(t_z))`.

This is a unital representation because phi_1 is an isomorphism.
The generic model's native root branch is preserved before specialization.
No balanced-basis assumption about its generic matrices is needed.

### Factoring the inverse through left cells

For the left cell Γ with distinguished involution d put `e_d = n_d t_d`.
By P8 and the signed unit formula, `t_x e_d` equals `t_x` for x in Γ
and vanishes otherwise. Thus the `e_d` are orthogonal idempotents and
`V_Γ = QJ e_d` has the ordered basis `t_x` for x in Γ. Under phi_1,
a simple reflection acts on this basis by the sign-dual cell quotient,
`I − C′_s(1)`, where the second term denotes the projected C′ action.
This is the [P15 identity for generator images](hecke-lusztig-map.md#validation)
at v=1 in either generator normalization.

Let E have the matrices of the chosen ordinary specialization, in their
original basis. The isomorphism phi*1 identifies W-intertwiners from
`V*Γ`to E with J-module maps. Evaluation`F ↦ F(e_d)`identifies this
space with`e_d E`. Indeed `F(e_d) = e_d F(e_d)`, and given u in `e_d E`the inverse sends`j e_d`to`j u`. Since the idempotents sum to the unit,
evaluating bases of the intertwiner spaces over all cells gives a basis U
of E. Its columns are `n_d F(t_d)`. In particular, the sign is essential
even when a cell contributes just one column.

For each column u of U, `t_x u = F(t_x e_d)`. Therefore in the native
basis the answer is the sum of the rank-one matrices

`F(t_x) (U⁻¹)_[F,:]`

over the maps for the left cell of x. This handles arbitrary multiplicities.
The only dense inverse has order `dim E`. For a trace, each row of `U⁻¹`
is paired with the corresponding vector `F(t_x)`. This contracts the same
matrix factors used by `column` and uses no leading character values.

### Finding all intertwiners

Only cells with `a(d) = a_E` can contribute, by
[Geck, Lemma 3.2, Proposition 3.6 and Remark 4.2](https://arxiv.org/abs/0711.2522v4).
All cells satisfying that necessary condition are considered, including
distinct two-sided blocks with the same a-value.

1. Start with `t_d`. Apply every simple generator to every new pivot,
   reducing each result against earlier pivots by rational elimination.
   Normalize a nonzero remainder to create the next pivot. Keep every
   transition, including those with zero remainder. This reaches the
   whole cell because `t_d` generates `QJ e_d` and phi_1 is onto.
2. A map F is determined by `F(t_d)`. Begin with the ordinary basis of E
   as candidate images. Each new pivot has a forced image by the recorded
   transition. Each dependent transition imposes a homogeneous relation.
   Eliminate the defects, applying the same column operations to all
   previously determined images. This keeps a basis of all solutions
   through each step.
3. The surviving maps commute with every generator on a basis, hence
   are exactly the intertwiners. Back substitution gives their values on
   the ordered `t_x`. The implementation checks the number of columns of U
   against the degree and its invertibility over the rationals.

The cell presentations are shared across requested rows. The specialized
indexed source action is checked against every ordered ordinary class
value of the recorded constituent before returning a model.

The model has `algebra`, `dimension`, `character` and `hecke`, the
existing generic source model. Its `column(input,source)` uses target
rows and source columns. `matrix(input)` explicitly requests a dense matrix.
`trace(input)` computes the trace from the same factors. Inputs are a based word,
a same-parent integral J element or an `AsymptoticLaurentElement`.
Laurent scalar extension and wrong-parent rejection are shared with the
character's `trace(input)`. Characters have `value(word)` as well.

The rational J basis is the specialized source model's basis. The generic
pullback along phi has the same character as `model.hecke`; no matrix
identity in that original generic basis or generic conjugating
intertwiner is claimed. Likewise this construction does not assert
irreducibility at arbitrary singular Hecke parameters.

## Full F₄ models

At weights (1,1,2,2) the degree-16 model has fractional entries in its
native basis. The signed idempotent `−t_[2,1,2]` has rank one on the
degree-two row of index 4, so the trace of `t_[2,1,2]` is −1. Both
actions can be requested with zero J product allowance.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  asymptoticCharacterTable,
} from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const weights = [1, 1, 2, 2];
const H = new HeckeAlgebra(
  new Coxeter('F', 4),
  weights.map((d) => [v.pow(2 * d), -1] as const),
);
const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H, weights));
const J = new AsymptoticHeckeAlgebra(cells, { maximumProducts: 0 });
const table = await asymptoticCharacterTable(J, { maximumElements: 1152 });
const model = await table.representation(24);
console.log(model.matrix([0, 2, 3, 2])[0][0].toString(), model.trace(J.one).toString());
console.log((await table.representation(4)).trace([2, 1, 2]).toString());
```

```text
1/3 16
-1
```

## Bounds and validation

The [certified J domain](hecke-asymptotic.md#scope-and-validation) and
generic provider domains apply, including root and unit conditions.
Arbitrary unequal connected B_n remains outside this certificate.
`maximumElements` still defaults to 100. F₄ needs the explicit parent
allowance above. `maxTraceStates` retains the generic reduction budget.
Characters are available independently of model construction.

`maximumLinearEntries` defaults to 10000. A model request checks the
square of its degree before constructing cells, then the square of each
candidate left-cell size before loading the indexed model. This replaces
the former parent-order square. A single allowance bounds each local
system separately. The transition lists, surviving candidate images and
cached factors also take space. The limit gives no total memory guarantee.
Constructing the full [cell index and signed unit](hecke-asymptotic.md#full-f₄-cells)
remains necessary. No model request spends `maximumProducts`.

For the F₄ pairs (1,1), (1,2), (2,3) and (1,3), with weight order
(a,a,b,b), the largest left cells have sizes 72, 34, 34 and 34.
The largest square checked is 5184 entries. The largest dense inverse
has 256 entries. In one fresh Node 24 process at (1,2), after importing
the package, setup and row metadata took 0.33 s, all 28,800 leading
values 2.17 s, the cell index and unit 1.07 s, all 25 models 0.82 s and
their full trace comparison 0.15 s. Peak resident memory was 364 MiB.
These measurements depend on the machine.

The [validation inventory](oracles.md#asymptotic-characters-and-representations)
records the independent trace equations from pinned generic class values,
the matrix identities on all based labels, selected actual products and
the transported normalized example. `npm run test:hecke-asymptotic-package`
checks installed public types and lazy character/model access.
