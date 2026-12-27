# Semisimple classes and dual series in split F₄

Choose a prime-power residue modulo 12. The same choice specifies every
field condition in this catalog, including characteristics two and three.
The field size stays formal in the coefficients, the torus lattices and
the character phases.

## A split torus

```ts
import { splitF4Catalog } from 'tschevie';

const g = splitF4Catalog({ qMod12: 1 });
const c = g.classFamily('T:1');
const s = g.characterSeries('T:1');
const theta = s.phase(c);

c.multiplicity.evaluate(13).toBigInt(); // 1n
c.moduli(13); // [12n, 12n, 12n, 12n]
theta.evaluate(13, [1, 1, 1, 1], [1, 1, 1, 1]).toString(); // '7/12'
```

Here `T:1` is the regular semisimple family with split torus centralizer.
On this branch its multiplicity is
$(q^4-28q^3+286q^2-1260q+2153)/1152$. The phase in the example means
$\exp(2\pi i\,7/12)$. It is **one torus character evaluation**. An ordinary
character formula also needs its Weyl sum and local Green coefficients.

## Selecting a family

`g.classes` gives semisimple class families. Each orbit of a family supplies
one class, of size `classSize`. On the other side `g.series` gives the
parameters of rational Lusztig series. Each dual orbit supplies one series.
Its `semisimpleDegree` is the prime-to-$p$ index of the centralizer, hence
the degree corresponding to the trivial unipotent character there.
An arbitrary row in the series needs a further unipotent label.

- `type` describes the geometric root system. A tilde distinguishes
  short-root components of type A. `lengths` follows the ordered simple
  roots on the selected side.
- `centralizer` is an embedded [root datum coset](root-data.md). Inspect
  `W.simpleroots`, `W.simplecoroots` and `rootInclusion` in the full ambient
  lattices. `phi` acts on the subsystem roots and `F` acts on point columns
  before multiplication by $q$. `centralizerOrder` includes the central torus.
- `id` consists of the zero-based embedded simple indices (or `T`),
  followed by the twist word in zero-based generators. An empty word is `1`.
  Use the id from the intended side. The dual pinning reverses the diagram
  and retains the integral pairing with the original lattice.
- `multiplicity` counts parameter orbits. The condition for existence is
  that this polynomial be positive at the field size in question. Identically
  empty families on the chosen residue are omitted. This leaves 76 types
  in characteristic two, 98 in characteristic three and 99 in other
  characteristics. At $q=2$ only 15 types contribute, giving 16 classes.

## Coordinates and orbits

A parameter is a chart `mark` and an integer column $k$ of length
`dimension`. Write $D=$ `returnMatrix`. Take $k$ modulo the **columns** of
`relations`, the matrix $qD-I$. In turns the ambient point is

$$
y = \frac{N(q)(1,k)^t}{d(q)} \pmod{\mathbb Z^4},
$$

where $N,d$ are the chosen chart's `numerator` and `denominator`.
For each row $\alpha$ of `exclusions` require $\alpha y\notin\mathbb Z$.
Identify two surviving points if some matrix in `actions` carries one
column to the other modulo $\mathbb Z^4$. This comparison includes
different charts. For example, the two nonzero marks of the isolated
$A_2+\widetilde A_2$ type represent one orbit. When $3\mid q$ that
type is absent. For $q\equiv -1\bmod 3$ both factors have unitary return.

`point(size, k, mark)` makes a [semisimple element](root-data.md) and
checks the exclusions. For reduced coordinates use `moduli(size)` and
`fromDigits(size, digits, mark)`. They use the Smith presentation of
$qD-I$. The default mark is the first listed in `charts`.

### A local dual torus

```ts
import { splitF4Catalog, twistings } from 'tschevie';

const g = splitF4Catalog({ qMod12: 1 });
const s = g.characterSeries('1:1');
const c = g.classFamily('T:s0');
const torus = twistings(s.centralizer, []).find((t) => t.order === 2)!;
const theta = s.phase(c, { torus, transporter: [0, 1] });
theta.evaluate(13, [1, 1, 1], [1, 1, 1, 1]).toString(); // '2/3'
```

Let $H$ be the transpose of the chosen dual torus return, defaulting to
the transpose of `s.centralizer.F`. The transporter $A$ acts on the
ordinary point. The condition $HAy=AFy$ modulo the lattice is checked
on the free directions and the selected translate of the class. For a
dual point $x$ the exponent is $x^t(qH-I)Ay$ in turns. The factor
$x^t(qH-I)$ is integral. A change of lift of $x$ contributes an integer
since $(qH-I)Ay$ is integral as well. The phase matrix has a leading
constant coordinate on **both** sides. Use `characterMark` and `classMark`
to select the two translates independently.

## How the counts are obtained

The affine alcove description of semisimple classes gives the possible
vanishing roots up to Weyl conjugacy. Take the proper subsets of the
simple roots together with the negative highest root, close under
reflections and take all Weyl translates. The resulting 413 embedded
root systems fall into 20 geometric types. For a positive base of $R$,
its stabilizer in $W$ realizes $N_W(R)/W(R)$, exposed as `relativeWeyl`.
The conjugacy classes in this quotient give 101 candidate returns.
`relativeFrobenius` is the permutation induced by $w\mapsto FwF^{-1}$.
Its fixed elements form `actions`.

For a stable subsystem, put the vanishing equations in Smith form.
In type F₄ the torsion part is cyclic of order $t$ dividing 12.
The last constrained coordinate is $j/t$ and all earlier ones are zero
modulo one. In this basis let $a$ give the action on that cyclic group
and $b$ the column from this coordinate into the free directions.
The point equations become

$$
(qa-1)j=0 \pmod t,\qquad (qD-I)z=k-qb\,j/t .
$$

Thus each fixed mark gives $|\det(qD-I)|$ points before exclusions.
The translation involving $b$ matters when a lattice basis does not split
the return. For $D$ of order $e$, the inverse on free directions is
$\sum_{i=0}^{e-1} q^iD^i/(q^e-1)$.

The exact vanishing system of a fixed point is stable under $F$ since
the point has order prime to the characteristic. Subtract the exact counts
for all strictly larger stable systems in descending order. Centralizers
are connected by Steinberg's theorem for simply connected groups.
Consequently the Weyl stabilizer of a point with exact system $R$ is
$W(R)$, so the rational relative action is free. Division by its order
gives the multiplicity. The sum over all rational types is $q^4$.

## Sources and independent comparisons

- J. An, G. Hiss and F. Lübeck, [The inductive blockwise Alperin weight
  condition for the Chevalley groups F₄(q)](https://www.math.rwth-aachen.de/homes/Gerhard.Hiss/Preprints/alperinF4_08032021_arxiv.pdf),
  Sections 4.9–4.12 and 9.2–9.3, especially Tables 22–25, describe the
  embeddings, twisting, duality and fusion of rational tori.
- F. Lübeck's [centralizer data](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/)
  and [F₄ file](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_F4.txt)
  supply all 101 triples $(i,1,k)$. The tests match the embedded roots
  and the multiset of ambient torus classes **before** comparing all
  909 count polynomials, including zeros. The ambient classes use the
  [Chevie.jl Weyl representatives](https://github.com/jmichel7/Chevie.jl/blob/dfbb4cef4f148d6c271613a22cc807833ea45f34/src/tbl/weylf4.jl#L31-L54)
  by conjugation on the roots.
- Lübeck's [degrees and multiplicities](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#F4)
  give eight polynomial files for residues 1, 2 or 8, 3, 4, 5, 7, 9 and 11
  modulo 12. By Jordan decomposition the prime-to-$p$ index multiplies
  the unipotent degree. Only the trivial unipotent label has nonzero
  constant degree here. Collecting those lines checks the multiplicities
  by degree, including coincident degrees. The [class-count data](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/nrclasses/nrclasses.html?LANG=en)
  independently check the class counts and element counts for the
  semisimple and regular semisimple sets.

These sources determine counts and rational types. They leave the choice
of cyclic generators for comparison with external labels to the reader.
The catalog uses the displayed lattice coordinates throughout. Mixed
Jordan classes and individual ordinary values require additional local
class labels and character coefficients.
