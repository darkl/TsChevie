# Characters and indexed representations of J

`asymptoticCharacterTable(J)` provides native characters and rational
indexed models of the [asymptotic algebra](hecke-asymptotic.md). Import it
from `tschevie/hecke/asymptotic`, `tschevie/hecke` or `tschevie`.
Character entries use leading generic traces. Model traces are computed
from actual sparse actions through [Lusztig's map](hecke-lusztig-map.md);
they do not substitute table entries.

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

The signed unit is retained. For example, at B₂ weights (2,1) its
coefficient at `t_[0,1,0]` is −1. The corresponding constituent has
value −1 there and value its degree on `J.one`; it is not renamed.

## Rational action through phi at v=1

On these certified finite domains, phi specializes to an isomorphism
`phi_1: Q[W] → QJ`. See [Geck, §2 following Theorem 2.9 and Theorem 2.12](https://arxiv.org/abs/0711.2522v4);
the [source notes](provenance.md#j-characters-and-rational-models) fix the
dagger convention. For the existing indexed generic model rho_E, set

`rho_E^J(t_z) = rho_E(1)(phi_1^(-1)(t_z))`.

This is a unital representation because phi_1 is an isomorphism.
The generic model's native root branch is preserved before specialization.
No balanced-basis assumption about its generic matrices is needed.

The implementation specializes the sparse images `phi(T_w)`, performs
one exact rational linear solve shared by all requested rows, and caches
only reached J action columns. It reuses the existing rational matrix
inverse and indexed generator-action code. It does not scan pairs of J
basis elements or spend J's `maximumProducts` allowance. Generator columns are
specialized before multiplying words, avoiding large generic polynomial
intermediates in the rational action.
The specialized source action is checked against every ordered ordinary
class value of the recorded constituent before returning a model.

The model has `algebra`, `dimension`, `character` and `hecke`, the
existing generic source model. Its `column(input,source)` uses target
rows/source columns; `matrix(input)` explicitly requests a dense matrix;
`trace(input)` sums actual diagonal actions. Inputs are a based word,
a same-parent integral J element or an `AsymptoticLaurentElement`.
Laurent scalar extension and wrong-parent rejection are shared with the
character's `trace(input)`. Characters have `value(word)` as well.

The rational J basis is the specialized source model's basis. The generic
pullback along phi has the same character as `model.hecke`; no matrix
identity in that original generic basis or generic conjugating
intertwiner is claimed. Likewise this construction does not assert
irreducibility at arbitrary singular Hecke parameters.

## Bounds and validation

The existing certified J domain and generic provider domains apply,
including their root and unit conditions. `maximumElements` defaults
to 100 before character or model data is loaded. Model requests separately
check `maximumLinearEntries`, default 10000, against the square of the
parent order before loading a model or constructing full cells.
Characters do not require that linear solve. `maxTraceStates` retains
the existing generic trace-reduction budget.

The [allowance summary](hecke-asymptotic.md#computation-allowances) distinguishes
the parent-order, leading-product and linear-system budgets.
The rational inverse has quadratic storage and cubic arithmetic cost;
the entry allowance does not bound all intermediate memory or cell costs.
Full ambient cells and signed units are still needed for the model.
The [F₄ cell checks](hecke-asymptotic.md#full-f₄-cells) and
[map comparisons](hecke-lusztig-map.md#validation) verify those inputs.
The full F₄ solve would have 1,327,104 matrix entries and exceeds the
default allowance. That solve and its rational J models have not been
independently validated.
Arbitrary connected unequal B_n remains outside the certificate.
The existing indexed leading-vector API remains useful for larger
character computations without constructing this bounded J facade.

The [validation inventory](oracles.md#asymptotic-characters-and-representations)
separates the pinned ordered G₂ table, independent full literal KL
coefficients, rank-three actions, formal generic trace identities and
ordinary specializations. `npm run test:hecke-asymptotic-package`
checks installed public types and lazy character/model access.
No sampled q-values or new Julia execution are used.
