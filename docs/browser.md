# Browser bundles and ordinary characters

For a group picker, import `tschevie/ordinary`. Calling
`ordinarySelectionGroups()` lists the supported group templates, field
conditions and sizes. It needs no character tables. Call
`loadOrdinaryCharacterSelector(group, options)` when the user chooses a
group. The promise resolves to the same synchronous selector used in the
[ordinary character guide](ordinary-selection.md). Group and field validation,
replay IDs, marks, paging and exact coefficients follow that guide.

## Open a family on demand

In a bundled application, keep ESM imports and enable code splitting.
Use a recent browser with BigInt, private class fields, dynamic import and
`structuredClone`. The loader takes a snapshot of the plain group data
before waiting for the module. A provider can reject a field or mark after
loading. Fetch failures also reject the promise.

```ts
import { ordinarySelectionGroups, loadOrdinaryCharacterSelector } from 'tschevie/ordinary';

const choice = ordinarySelectionGroups().find(({ group }) => group.kind === 'gl');
if (choice?.group.kind !== 'gl') {
  throw new Error('Missing GL template');
}

// In an application, call this part from the selection handler.
const gl = await loadOrdinaryCharacterSelector({ ...choice.group, dimension: 2 });
const pair = {
  characterId: gl.characters({ limit: 1 }).items[0].id,
  classId: gl.classes({ limit: 1 }).items[0].id,
};
const { value } = gl.expression(pair);
if (value.kind === 'generic') {
  console.log(value.terms.items.map((term) => term.phase.kind).join(', '));
}
const point = { fieldSize: 5, character: [0, 2], eigenvalues: { x1: 0, x2: '1/2' } };
console.log(gl.specialize(pair, point).a.coefficients.join(', '));
```

```text
eigenvalues, eigenvalues
2
```

The first GL₂ principal series has two ordered eigenvalue phases. On the
diagonal class with eigenvalues 1 and −1, the trivial and quadratic
characters of the split torus contribute 1 in each order over the field
of size 5. The call to `expression` works before choosing the field.

For determinant families, call `await loadOrdinaryTypeABranches(request)`
after resizing or changing the central presentation. Choose one of the
returned groups, including its new `fieldIndex`. This operation loads the
determinant code. An application that only displays group choices can use
`tschevie/ordinary/groups` without including any provider imports.

Use `tschevie/green` for Green tables, unipotent classes and unipotent
values, `tschevie/hecke/algebra` for arithmetic in the standard basis and
`tschevie/rootdata` for root data. The synchronous
`ordinaryCharacterSelector` on `tschevie` and `tschevie/unipotent`
continues to support all groups in one module graph. Loading it on the
same page as the picker can load all its providers immediately. Native
browsers follow static imports even if the page reads only one named export.

For [indexed Hecke representations](hecke-representations.md), import
`heckeRepresentation` from `tschevie/hecke/representation` and use
`tschevie/hecke/algebra` for the parent. With ESM code splitting, the
focused entry keeps the graph catalogs out of the initial load. It still
includes the character-table code for synchronous `character()` calls.
The installed esbuild check follows every static dependency for this
entry and the equivalent named imports from `tschevie/hecke` and `tschevie`.
It verifies that all three defer the graph catalogs and keep the six E₇
and 42 E₈ data blocks in separate lazy chunks. Importing the synchronous
`irreducibleWGraph` as well brings in the F₄ and E₆ catalog.

## Build without an application bundler

Run the following commands in a source checkout.

```sh
npm ci
npm run build:browser
```

The second command rebuilds the normal ESM and declarations in `dist/`
and writes a separate minified ES2022 build of `tschevie/ordinary` in
`browser-dist/`. Each build replaces this generated directory. Deploy
`picker.js` with its entire `chunks/` directory and the accompanying
`LICENSE`, `LICENSES/` and `NOTICE`. Retain the relative paths and serve
JavaScript with a module-compatible MIME type over HTTP or HTTPS. For a
deployment under `/vendor/tschevie/`, place the following import map
before the first module script. The example above then uses the same
specifier in a browser.

```html
<script type="importmap">
  {
    "imports": {
      "tschevie/ordinary": "/vendor/tschevie/picker.js"
    }
  }
</script>
```

A direct import of `/vendor/tschevie/picker.js` also works. Keep cached
entry files and their referenced chunks available together during updates.
The hashed chunks can be cached across selections. Avoid preloading the
whole directory. The browser build stays outside the npm package.

## Measure transfer costs

`npm run build:browser` prints the initial and additional byte counts and
writes `browser-dist/sizes.json`. The `initial` entry includes every
static dependency of `picker.js`. Each `lazy` row includes the selected
provider and its static dependencies after subtracting the initial set.
The `chunks` map gives individual file sizes. To price two selections,
take the union of their file lists with the initial list, counting each
file once. Compressed sizes are estimates per JavaScript response using
gzip level 9 and Brotli quality 9. They exclude HTTP headers and depend
on the compressor and bundler versions.

The following cold loads include the picker. The measurements use the
installed package, esbuild 0.28.2, ESM, ES2022, minification and tree
shaking. Each row starts with an empty browser cache.

| Selection                                | JS requests |   Bytes |    gzip |  Brotli |
| ---------------------------------------- | ----------: | ------: | ------: | ------: |
| Picker only                              |           2 |  16,043 |   5,515 |   5,290 |
| Orthogonal plane                         |           8 |  57,703 |  19,419 |  18,611 |
| Suzuki                                   |          12 |  70,338 |  24,745 |  23,653 |
| Rational torus                           |          10 |  56,690 |  19,285 |  18,438 |
| GL or GU                                 |          18 | 138,861 |  50,083 |  48,013 |
| Ree F₄                                   |          17 | 157,103 |  52,612 |  50,510 |
| Determinant family                       |          26 | 195,019 |  72,629 |  69,941 |
| E₈                                       |          30 | 433,501 | 144,708 | 138,149 |
| E₇                                       |          38 | 546,113 | 186,176 | 178,504 |
| Orthogonal or Spin in characteristic two |          40 | 652,534 | 212,193 | 201,428 |
| Spin, odd q                              |          39 | 843,143 | 281,493 | 266,235 |
| GSpin, odd q                             |          40 | 847,432 | 283,652 | 268,289 |
| Regular Spin embedding, odd q            |          42 | 857,172 | 288,254 | 272,739 |

The ordinary providers call the embedded-subgroup operation directly.
They omit the [diagram twisting index](root-data.md#diagram-twistings)
even when they use rational tori. The rational-torus selector checks
the supplied Frobenius matrix without loading root datum constructors.
For an independent diagram calculation the named `diagramTwistings`
import from `tschevie/rootdata` measures 31,156 bytes, 10,626 gzip and
10,311 Brotli. It includes no character tables.

In characteristic two, Spin, Ω, PΩ, half-spin and its image use the
rational SO classes. GSpin uses GSO, and the regular Spin embedding
retains its central torus coordinates. All seven choices load the
orthogonal provider directly and keep their original group and replay
IDs. In odd characteristic the Spin providers load their restriction
formulas independently of the orthogonal selector and the E₇ transport
calculations.

Each selection loads the mathematics for its whole family. For example,
Spin restrictions use Green functions on Levi subgroups. The shared
Green and unipotent character dispatchers still include tables for
several root systems. Switching between related groups can reuse many
files. Opening every provider eventually costs more than a single
synchronous bundle.

After `npm run build`, run `npm run test:bundle` for installed-package size
limits and import checks. Use `npm run test:browser:bundle` for a separate
[Chromium check](testing.md#packed-browser-check) of actual module requests,
exact GL₂, torus and Spin₃ values, and cache reuse.

## Indexed Hecke transfer costs

The same installed-package check retains only `heckeRepresentation` from
`tschevie/hecke/representation` in a separate consumer. These figures
exclude application code and the ordinary picker. The named KL API
was measured in an independent consumer retaining
`KazhdanLusztigBasis` and `kazhdanLusztigPolynomial`. It includes no
character or graph providers. The dispatcher includes
the character-table providers used by synchronous `character()` calls.
A, B/C and D selection needs no stored graphs. Direct G₂ and F₄ formulas
load independently, without either formula family loading the other.
Loading an exceptional graph adds the catalog module, which includes
the small F₄ and E₆ graphs, then at most one E₇ or E₈ block.

| Selection                           | JS requests |   Bytes |    gzip |  Brotli |
| ----------------------------------- | ----------: | ------: | ------: | ------: |
| Named KL API                        |           1 |  23,500 |   7,380 |   7,149 |
| Dispatcher                          |           4 | 511,696 | 150,595 | 136,177 |
| Dispatcher and direct G₂ formulas   |           5 | 512,596 | 151,140 | 136,670 |
| Dispatcher and direct F₄ formulas   |           5 | 519,484 | 153,319 | 138,747 |
| Dispatcher and largest E₇ selection |           6 | 554,240 | 165,094 | 149,858 |
| Dispatcher and largest E₈ selection |           6 | 727,662 | 285,071 | 270,086 |

The block sizes range from 5,656 to 7,815 gzip bytes for E₇ and from
8,500 to 127,792 for E₈. The two cold totals include the largest block
by gzip size in each family. A literal and its Curtis dual share a block.
An application that needs only standard multiplication can import
`HeckeAlgebra` from `tschevie/hecke/algebra` and avoid the trace tables.

The npm archive includes all providers, declarations, guides and
sources for debugging. The 42 generated E₈ data modules account for
2,673,748 unpacked bytes including their declarations. They contain
the 65 encoded literals in the emitted ESM with the original attribution.
The package omits the duplicate TypeScript strings and their maps.
Use a repository checkout for rebuilding or regenerating catalogs.

## Asymptotic entries

The [asymptotic kernel](hecke-asymptotic.md) can be retained separately as
`AsymptoticHeckeAlgebra` and `lusztigHomomorphism`. The asynchronous
[J character/model facade](hecke-asymptotic-modules.md) has its own split
points. Initial imports contain algebra and coefficient operations;
character tables, cell construction and model catalogs load on request.
The character-table module's static closure excludes the matrix dispatcher
and stored graphs. Selecting a representation loads its model adapter.
These sizes use named imports from the root under the same settings.

| Retained entry    | Minified bytes |  gzip | Brotli |
| ----------------- | -------------: | ----: | -----: |
| J kernel          |         19,435 | 6,155 |  5,971 |
| J factory initial |         15,770 | 6,581 |  6,146 |

The kernel is one bundle; the factory figure sums independently compressed
initial responses from a split build. Neither figure includes the caller's
construction of its weighted basis and cell engine.

`npm run test:bundle` checks both the root and narrow asymptotic entries
against raw/gzip/Brotli limits and examines their contributing modules.
These checks complement the installed load-hook tests without running
group cells or a browser. The [computation allowances](hecke-asymptotic.md#computation-allowances)
limit actual algebra queries separately from transfer size.
