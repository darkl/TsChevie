# Semisimple classes in rational tori

`semisimpleTorusIntersection(splitting, torus, selected=0, options={})`
returns every distinct point of T^F in a specified rational semisimple class.
Each point carries all component-corrected torus transports into its connected
centralizer. Import the function from `tschevie/rootdata` or `tschevie`.

Construct `torus` as a root-free `subspets` of the same ambient datum and full
Frobenius used by `rationalSemisimpleClasses`. `selected` accepts a zero-based
index or the actual record from `splitting.classes`; the field size comes
from that splitting.

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
} from 'tschevie/rootdata';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const T = subspets(G, [], [0]);
const split = semisimpleTorusIntersection(splitting, T, 0);
const nonsplit = semisimpleTorusIntersection(splitting, T, 1);
console.log(split.torusOrder.toString(), split.points.length);
console.log(split.points[0].transports.length, nonsplit.points.length);
console.log(JSON.stringify(split.points[0].transports.map((t) => t.relativeWord).sort()));
```

```text
16 1
2 0
[[0],[1]]
```

The semisimple point is projective diag(I₂,−I₂), and T has cycle type (2,1,1).
The split rational class meets this torus in one point. Its two component
transports give different tori in C_G(s)^0: one twists the first A₁ factor,
and the other twists the second. The nonsplit rational class in the same
geometric orbit has an empty intersection with this T.

## Result and root frames

All result arrays and records are immutable.

| Property                        | Meaning                                                       |
| ------------------------------- | ------------------------------------------------------------- |
| `semisimple`, `semisimpleClass` | Original splitting and selected rational record               |
| `W`, `fieldSize`, `torus`       | Original ambient datum, exact field size and embedded torus   |
| `torusOrder`, `torusInvariants` | Exact rational torus order and nontrivial Smith factors       |
| `points`                        | Complete matching torus points in serialized-coordinate order |

Each point gives its `index`, coordinate `label`, exact `point`, chosen
`geometricTransporter`, and `transports`. The point's owner is the original
ambient W, so root characters and Weyl actions use the caller's lattice.
The enclosing result fixes its rational class and torus Frobenius.

Each transport retains the following data:

| Property                      | Convention                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `componentIndex`, `component` | A geometric component of C_G(s), correcting the chosen base transporter; it can be non-F-fixed |
| `weylWord`, `weylMatrix`      | Ambient Weyl action u carrying the matched point to the supplied geometric semisimple point    |
| `relativeWord`                | Word d in the connected centralizer's simple generators                                        |
| `centralizerTorus`            | Root-free subcoset of the selected connected centralizer, with full Frobenius u·F_T·u⁻¹=d·F_s  |

Ambient word entries address `W.simpleroots`. Relative word entries address
`splitting.centralizer.connected.simpleroots`. In the example, the latter
has the two ambient simple roots indexed 0 and 2, so relative words `[0]`
and `[1]` select different factors. The original full X/Y bases and central
directions stay on every subcoset.

These are geometric Weyl transports together with their connected Lang
twists. They provide exact root-datum inputs for subsequent Green evaluation.
Distinct component records are retained even when their torus matrices agree;
the PGL₃ fixtures exercise this case. Their unipotent transports and Green
contributions must remain attached to their respective records.

## Green values in a split coupled centralizer

Split coupled central-torus data with saturated root characters reuse their
adjoint quotient's factor Green tables and rational class labels. The public
`uc` record keeps the original embedded lattice and full Frobenius. This applies
to the split centralizer (GL₂×GL₂)/Gₘ above, retaining its original paired
lattice. Quotienting by the connected central torus preserves
unipotent classes, local systems, Green values and rational class sizes.

For regular unipotence in the first A₁ factor and identity in the second,
the two transports select different Green rows. In this rank-one-factor
example each reflection changes its own factor from the split torus row
(index 0) to the nonsplit row (index 1):

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
  mixedClasses,
  greenTable,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const mixed = mixedClasses(splitting);
const table = greenTable(mixed.unipotentClasses);
const match = semisimpleTorusIntersection(splitting, subspets(G, [], [0]));
const column = table.columnNames.indexOf('2,11');
const factorRows = table.factorRows;
if (factorRows === undefined) {
  throw new Error('Expected product Green rows');
}
const values = match.points[0].transports.map((transport) => {
  const factorRow = [0, 1].map((i) => Number(transport.relativeWord.includes(i)));
  const row = factorRows.findIndex((r) => r.every((v, i) => v === factorRow[i]));
  return table.scalar[row][column].toString();
});
console.log(values.join('; '));
```

```text
q + 1; -q + 1
```

Keep each value attached to its transport when assembling a Deligne–Lusztig
sum. The two mixed connected labels fuse under the semisimple component,
but their values at the two transported tori differ. Arbitrary-rank product
rows retain `factorRows` in the quotient provider's factor order; for larger
factors use the family's Weyl-class parameters instead of the rank-one rule
in this example. `unipotentValues` shares the same quotient labels and sizes.

## Algorithm and completeness

For the torus finite part F_T, the existing Smith kernel of qF_T−I enumerates
its rational points exactly. The shared geometric point-orbit traversal
retains a word for each point in the Weyl orbit of s. Reversing that word
gives a base transporter u₀ from the matching torus point to s.

For every representative b in the geometric component complement, form
u=b·u₀ and B=uF_Tu⁻¹. The torus point belongs to the selected rational class
exactly when some b makes D=B·F_s⁻¹ an element of W(C_G(s)^0). Connected left
descents identify D's component in the full ambient root action. This retains
component information even when the connected centralizer has no roots.

For each successful correction, D becomes the connected Weyl word d and
`subspets(selected.connectedFrobenius, [], d)` supplies the transported torus.
The full matrix is checked against B. The corrections form a torsor under
A(s)^F; each nonempty point record therefore contains exactly the selected
rational component-centralizer order of transports. This checks completeness
while retaining the actual individual words and matrices.

A different full ambient Frobenius is rejected even if its permutation of
roots agrees. A different root-datum owner also requires an explicit prior
identification. Reordered paired roots and integral changes of ambient basis
have exact matrix regressions.

## Limits and verified scope

| Option or scope                  | Contract                                                                                                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maximumPoints`                  | Positive safe-integer bound on the full rational torus order before point enumeration; default 100,000                                                                                   |
| `maximumElements`                | Positive safe-integer bound on distinct points in the geometric Weyl orbit; default 100,000                                                                                              |
| Ordinary finite root data/cosets | Uniform lattice, Weyl and component algorithm; no family-specific table                                                                                                                  |
| Independent verification         | GL through dimension five, SL₂, PGL₃/PGL₄, U₁/U₂, split/nonsplit tori and rational component branches                                                                                    |
| Further setup                    | Exceptional Frobenius isogenies and nested torus embeddings need corresponding explicit ambient transports                                                                               |
| Green assembly                   | Split coupled central-torus data with saturated root characters reuse the quotient's supported values; remaining diagram actions and ICC capabilities use their separate provider checks |

Invalid selections, incompatible embeddings and exceeded limits raise
`RangeError`; a returned intersection is complete. Field sizes follow the
existing safe-integer prime-power contract. Torus orders, Smith arithmetic,
and coordinates use exact bigint or reduced rational arithmetic.

The [oracle guide](oracles.md#rational-torus-intersections) describes the
independent finite-field cycle and symmetric-group calculation. Geometric
point and component conventions follow the existing
[CHEVIE semisimple API](https://jmichel7.github.io/Chevie.jl/stable/semisimple/).
See [Deligne–Lusztig class functions](deligne-lusztig.md#torus-and-semisimple-class-matching)
for composition with the current class-function API.
