# Hecke and Weyl tables of direct products

Use `heckeCharacterTable(H)` for any finite crystallographic Cartan
matrix accepted by `Coxeter`. Connected tables for A, B/C, D, G₂, F₄, E₆,
E₇ and E₈ combine automatically. For an ordinary Weyl table use
`heckeCharacterTable(new HeckeAlgebra(W, 1))` with the default root
choices. This specializes every pair to `(1,-1)`. Ordinary characters of
**finite reductive groups** have separate [symbolic inputs](ordinary-selection.md).

For products of type A, [B/C](hecke-bipartitions.md), [D](hecke-even-signed.md),
[G₂ or F₄](hecke-explicit.md), and E₆–E₈ components,
[the indexed dispatcher](hecke-representations.md#factor-order-and-splitting-choices)
also constructs the associated tensor module in this factor order.

## An interleaved A₂ × A₁

Generators 0 and 2 span A₂. Generator 1 spans A₁. The standard
two-dimensional character of the first factor and the one-row character
of the second give the row `21,2`. Its trace on a three-cycle times a
reflection is −xy, since the two lifts have traces −x and y.

```ts
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

const W = new Coxeter([
  [2, 0, -1],
  [0, 2, 0],
  [-1, 0, 2],
]);
const x = P.variable('x');
const y = P.variable('y');
const T = heckeCharacterTable(
  new HeckeAlgebra(W, [
    [x, -1],
    [y, -1],
    [x, -1],
  ]),
);

console.log(T.family, T.size.toString(), T.order.toString());
console.log(T.row([1, 1]).label, T.column([2, 1]).word.join(' '));
console.log(T.value(3n, 5n).equals(x.mul(y).neg()));
console.log(T.schurElement([1, 1]).equals(x.add(1).add(x.pow(-1)).mul(y.add(1))));

const ordinary = heckeCharacterTable(new HeckeAlgebra(W, 1));
console.log(ordinary.value([1, 1], [2, 1]).toString());
```

```text
product 6 12
21,2 0 2 1
true
true
-1
```

## Positions and generator frames

`W.cartantype` gives the factors and their ordered generator indices.
Each connected provider takes its quadratic pairs from those ambient
generators. Its class words return through the same frame. The product
word concatenates the transported words in component order. Generators
in different components commute and lengths add, so the lift stays
reduced and minimal in its class.

Both axes use the same Cartesian convention. The last component varies
fastest. For `factorSizes = [3, 2]`, position `[i, j]` has flat index
`2*i + j`. For more factors, start at zero and repeatedly multiply by
the next factor size and add its index. Each of `row`, `column`, `value`
and `schurElement` accepts zero-based positions as safe integers, exact
`bigint` values or one safe integer per component. The two arguments
of `value` may use different forms.

- `size` is the number of rows and also the number of columns. `order`
  is the Weyl group order. Both are exact `bigint` values.
- `row(i)` gives a display label and a parameter. `column(j)` also gives
  the ambient `word`, `classSize` and `centralizer`. Class sizes and
  centralizer orders multiply.
- With at least two components the family is `'product'`. The parameter
  contains `kind`, `indices` and the native `factors`, including any
  split D labels. Use these fields to identify rows and columns. Joined
  display names can contain commas within a single component.
- D₂ is A₁ × A₁, and D₃ uses the A₃ provider. A connected table retains
  its native labels. The empty diagram retains the package's unit label
  `1` in family A, with `factorSizes = []`. Its only position is `[]` or
  flat zero, its word is empty and its trace and Schur element are one.

## Exact traces and Schur elements

Across distinct components all braid relations are commutations. The
map from the tensor product of the factor algebras to the full algebra
sends the tensor of the standard basis elements to the standard basis
element indexed by the tuple. This is a bijection of bases and respects
the defining relations. Over a generic splitting field, the factors
are split semisimple. Tensoring their matrix blocks gives the simple
blocks of the product. Hence the irreducibles have product degrees,
and their traces on the specified lifts multiply.

The identity coefficient of a basis element is one precisely when
every component is the identity. The standard trace therefore factors.
Expanding each factor trace as the sum of its characters divided by
their [Schur elements](hecke-schur.md) gives

```text
tau(T_w) = product_k tau_k(T_wk)
         = sum_i (product_k chi_(k,ik)(T_wk)) / (product_k s_(k,ik)).
```

So `schurElement(i)` is the product of the aligned factor Schur elements.
The argument with reciprocals is generic. Exact specialization of the
formulas can give zero Schur elements or reducible traces. Schur
evaluation requires nonzero Laurent-monomial quadratic roots. Trace
evaluation permits polynomial, zero and repeated roots subject to the
factor splitting conditions.

## Independent root choices

Supply `factors` in `W.cartantype` order with one record per component.
Each record overrides the top-level defaults. Use `{}` to inherit them.
For example, on E₈ × E₈ with both pairs `(v²,-1)`, the options
`{ factors: [{ rootParameter: v }, { rootParameter: v.neg() }] }`
give opposite signs on the two factors. The trace at row `[61,61]`
and column `[64,64]` is then −v¹⁸.

- [G₂](hecke.md#g₂-character-tables) uses `rootProduct` with r²=abcd
  for ordered roots (a,b) and (c,d). The equal and cubic determinant
  conventions take precedence. Without an available root, only the
  rotation and its cube on the two-dimensional rows require an extension
  for traces. Their two Schur elements also require the root.
- [E₇](hecke-e7.md) and [E₈](hecke-e8.md) use `rootParameter` with
  r²=−ab. Their Schur elements and root-independent trace entries are
  available over the base ring.

Each requested factor entry must be defined in its coefficient ring.
The product evaluator does not adjoin missing roots or cancel them
between factors. Explicit hints are checked by the relevant providers.

## Large products

Use `row(i)`, `column(j)`, `value(i,j)` and `schurElement(i)` for single
requests. Construction prepares the connected tables' metadata, and
individual product entries are cached on demand. A, B/C and D compute
only the required hook recursions. The fixed 25-row F₄ and E₆ providers
may fill their connected matrix on first trace access.

Array getters such as `rowLabels`, `classWords` and `schurElements`
materialize their full axis. `values` requests the whole square matrix
and requires all splitting choices. An axis above the JavaScript array
limit raises `RangeError` on materialization. Even below that limit,
check `size` before requesting arrays. For example, E₈ × E₈ has 12,544
rows and 157,351,936 entries.

See the [source conventions](provenance.md#direct-products-of-hecke-and-weyl-tables)
and [independent checks](oracles.md#direct-product-table-checks).
