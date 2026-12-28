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
whole directory. The npm package includes the source, ESM, declarations
and documentation, with no second copy of the browser build.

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
| Picker only                              |           2 |  16,043 |   5,511 |   5,288 |
| Orthogonal plane                         |           8 |  57,484 |  19,335 |  18,520 |
| Suzuki                                   |          12 |  70,119 |  24,673 |  23,568 |
| Rational torus                           |          12 |  74,759 |  26,286 |  25,141 |
| GL or GU                                 |          19 | 136,003 |  49,405 |  47,317 |
| Ree F₄                                   |          18 | 154,245 |  51,928 |  49,816 |
| Determinant family                       |          27 | 192,112 |  71,911 |  69,207 |
| E₈                                       |          31 | 431,273 | 144,190 | 137,593 |
| E₇                                       |          39 | 543,928 | 185,699 | 177,975 |
| Orthogonal or Spin in characteristic two |          41 | 649,923 | 211,566 | 200,760 |
| Spin, odd q                              |          40 | 840,534 | 280,866 | 265,574 |
| GSpin, odd q                             |          41 | 844,823 | 283,027 | 267,631 |
| Regular Spin embedding, odd q            |          43 | 854,563 | 287,640 | 272,085 |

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
