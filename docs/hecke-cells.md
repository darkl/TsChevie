# Left-cell representations and characters

`cells.leftCellRepresentation(w)` gives the module of the left cell
containing the group element w. The basis consists of the images of the
cell's C′ elements, in the existing [left-cell order](hecke.md#cells-and-preorders).
The representation uses the parent algebra's normalization, weights,
Laurent variable and ambient generator indices.

## An ordered A₂ example

```ts
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  KazhdanLusztigBasis,
  KazhdanLusztigCells,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const v = P.variable('v');
const H = new HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H, [1, 1]));
const R = cells.leftCellRepresentation([0]);
console.log(JSON.stringify(R.cell));
console.log(
  R.generator(0)
    .map((row) => row.join(' '))
    .join(' / '),
);
console.log(R.trace([0, 1]).toString());
console.log(R.trace([0, 0]).toString(), R.trace(H.basis([0, 0])).toString());
const chi = R.character();
console.log(chi.values.map((x) => x.toString()).join(', '));
console.log(chi.constituents.map((i) => chi.table.row(i).label).join(' '));
```

```text
[[0],[1,0]]
v^2 v / 0 -1
-v^2
v^4 + 1 2
2, v^2 - 1, -v^2
21
```

In the displayed basis (s, ts) with s=0 and t=1, the **columns are
sources**. For instance the second column of the first matrix says
that the image of C′ₜₛ goes to v C′ₛ − C′ₜₛ in the quotient. The
normalized matrices are

```text
        [ v    1   ]             [ −v⁻¹   0 ]
t_s  =  [ 0   −v⁻¹ ]      t_t =  [   1    v ].
```

The standard matrices are v times these matrices. On the identity, s
and st, their traces are 2, v²−1 and −v². This is the row labelled `21`.

## Selecting and evaluating a module

The complete group axis is `cells.words`. `cells.wordIndex(word)` reduces a
group word and returns its position in that array without computing cell
actions or relations. The asymptotic algebra reuses the same axis. Column
source indices refer to the selected quotient's `cell` array.

- Any representative of the same left cell selects the same cached
  representation for a given convention. `cell` is the ordered list of
  canonical group words and `dimension` is its length.
- `generator(s)` selects a single simple matrix. `generators` returns
  the frozen list in generator order. Rows are targets.
- `matrix(word)` multiplies the matrices **as written**, from left to
  right. `trace(word)` takes the trace of that product. A nonreduced
  expression such as `[s,s]` retains its quadratic relation. Pass
  `H.basis(word)` for a reduced group lift. Both methods also accept
  arbitrary `HeckeElement` values in the same parent.
- `character()` gives the ordered class-lift traces in `values`, with
  `multiplicities` indexed by rows of `table`. `constituents` lists
  zero-based row numbers repeated according to multiplicity. Supply
  `character(table)` to select a particular table of the same parent,
  including any [splitting choices](hecke-products.md#independent-root-choices).

The empty diagram has one one-dimensional module, no generators, and
trace one on the empty product. All operations inherit the finite group
enumeration and positive integral weight restrictions of
`KazhdanLusztigCells`. The default `maximumElements` is 100000.
Computing the left partition needs the simple left actions on the full
group. There is no need to materialize the dense preorder. Generator
matrices take quadratic space in the cell dimension. Use `trace` for
individual words when a full class decomposition is unnecessary.

## Why the projected matrices act

Write Γ for the chosen cell. Let I be the span of the C′ elements of
cells below or equal to Γ in the left preorder. Let J use just the
cells strictly below Γ. In a simple product C′ₛ C′ᵧ, each nonzero
target x satisfies x ≤ᴸ y by the defining edge relation. Transitivity
keeps I stable, and a strict lower cell cannot return to Γ without
being in the same strongly connected component. This keeps J stable
as well. The simple C′ elements and the identity generate the algebra,
so I and J are left ideals.

In I/J the surviving basis is indexed by Γ. Discarding the other
targets of a simple action gives its quotient matrix Aₛ. This step
matters even in A₁, where C′ₛ C′₁ leaves the span of C′₁.

For d=L(s), the definition C′ₛ = tₛ + v⁻ᵈ gives

```text
normalized      M_s = A_s − v^(-d) I
standard        M_s = v^d A_s − I.
```

Here I denotes the identity matrix in the two formulas. The resulting
A₁ identity singleton affords sign, and the longest singleton affords
the trivial character. Unequal weights can produce Laurent polynomials
off the diagonal. For B₂ of weights (1,2), the cell ordered as (t,st)
has entry v+v⁻¹ in row 0, column 1 of the normalized t-generator.

## The sign dual and the reference convention

Use `cells.leftCellRepresentation(w, 'sign-dual')` for the explicit
twist of the default `'cprime'` action. For the ordered quadratic roots
(aₛ,bₛ) it applies

```text
M_s ↦ (a_s + b_s) I − M_s = a_s b_s M_s^(-1).
```

The equality follows from the quadratic relation, which the new
matrix also satisfies. Inversion reverses an alternating braid and
preserves its equality. The extra products of scalars agree on both
sides, since even braids have matching counts and weights coincide on
odd edges. Thus the twist works for unequal weights too.

Use [`leftCellWGraph(cells, w)`](hecke-wgraphs.md#from-a-computed-left-cell)
to recover the descent labels and symmetric μ-coefficients in this same
basis order. The default graph conversion returns the sign-dual action.

At equal weights this gives the descent convention of the pinned
Chevie.jl matrix conversion with the positive parameter root. On a
descent the standard diagonal is −1, on an ascent it is v²ᵈ, and an
edge of weight μ contributes −vᵈ μ. Match the node order first since
the reference sorts by descents. Its graph converter requires equal
parameters. The [source comparison](provenance.md#left-cell-matrices-and-characters)
also records a G₂ discrepancy between preassigned character indices
and the generator matrices. Here both conventions compute the
character of the matrices actually returned.

## Certifying the decomposition

The table rows specialize at v=1 to real irreducible Weyl characters.
For the class lift wⱼ of size cⱼ, let fⱼ be its module trace and Xᵢⱼ
its trace in row i of the same table. Ordinary character orthogonality
gives the candidate multiplicities

```text
m_i = sum_j c_j f_j(1) X_ij(1) / |W|.
```

The calculation uses exact integers and the chosen table's own
specialization, so a root choice cannot silently permute the rows.
For direct products the scalar product is applied one component at
a time. Only nonnegative integral results are accepted. Finally the
algorithm verifies fⱼ = ∑ᵢ mᵢ Xᵢⱼ **as Laurent polynomials** for every
class lift. The determinant of the generic table is nonzero because
it specializes to an invertible Weyl table. The expansion on these
lifts is therefore unique. It describes generic characters and makes
no assertion of irreducibility at singular specializations.

The [verification notes](oracles.md#left-cell-quotient-checks) include
a separate regular-trace check over the full standard basis.

## Standard parabolics

`cells.parabolic(generators)` returns a `KazhdanLusztigParabolic` with
`{cells, generators}`, where the
returned generator list maps local indices into the parent. Input order
is preserved; repeated or invalid simple-generator indices are rejected.
Arrays with unfilled slots are rejected before subgroup construction.
The restricted engine inherits ordered quadratic roots, weights, Laurent
variable and normalization. It enumerates only the subgroup and computes
its actions/cells lazily. Repeating the same request returns the cached
restriction.

A local cell need not be a global cell. The [asymptotic facade](hecke-asymptotic.md#certified-proper-parabolics)
uses P12 to preserve a-values and leading products on certified restrictions;
it retains the parent's partition for global cell membership and units.

## Sparse columns

Every left-cell quotient also provides `column(input, source)`, with
the same row-target/column-source convention as its matrices. A word is
a written T-product; a same-parent Hecke element supplies a linear
combination. Generator columns reuse the exact projected C′ actions and
retain unequal-weight Laurent coefficients. Dense matrices are assembled
only when requested by `generator` or `matrix`.

The [Lusztig map](hecke-lusztig-map.md) uses the distinguished column of
each sign-dual quotient. The quotient is still an H-representation;
it is distinct from a representation or character table of J.

## Canonical basis columns

`cells.leftCellPrimeAction(x, y)` gives the action of $C'_x$ on the class
of $C'_y$ in its left-cell quotient. Both arguments are reduced group
labels. The frozen terms carry target words in the parent enumeration order
and exact Laurent coefficients. The default convention `cprime` retains
precisely $h_{x,y,z}$ with $z$ in the left cell of $y$.
`cells.leftCellPrimeAction(x, y, 'sign-dual')` applies $(C'_x)^\dagger$
to that same source column.

For a reduced expression $x=su$, the [simple action](hecke.md#triangular-construction)
gives $C'_s C'_u=C'_x+\sum_z m_z C'_z$, with all $z$ shorter than $x$.
Write $A_x$ for the desired quotient operator. Its source column follows from

$$
A_x e_y=A_s(A_u e_y)-\sum_z m_z A_z e_y.
$$

The identity acts as the identity matrix. This recurrence terminates by
length and uses only sparse columns. Terms strictly below the source cell
remain in the lower left ideal under further multiplication, so projection
at every step gives the same result as projection of the full product.
For the sign-dual convention replace each simple operator by
$(v^{L(s)}+v^{-L(s)})I-A_s$. Dagger fixes all $m_z$.

Each call remembers the shorter columns it visits for this source and
discards them on return. Simple actions and the decomposition at the
first letter are reused across calls. No asymptotic algebra hypotheses
are needed for this quotient calculation.
