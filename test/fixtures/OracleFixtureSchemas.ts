// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
import type { JsonSchema } from './JsonSchema.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
const schema0: JsonSchema = { kind: 'number' };
const schema1: JsonSchema = { kind: 'array', element: schema0 };
const schema2: JsonSchema = { kind: 'array', element: schema1 };
const schema3: JsonSchema = { kind: 'string' };
const schema4: JsonSchema = { kind: 'tuple', elements: [schema0, schema3, schema3] };
const schema5: JsonSchema = { kind: 'array', element: schema4 };
const schema6: JsonSchema = { kind: 'array', element: schema5 };
const schema7: JsonSchema = { kind: 'array', element: schema3 };
const schema8: JsonSchema = { kind: 'boolean' };
const schema9: JsonSchema = { kind: 'literal', value: 'spin' };
const schema10: JsonSchema = { kind: 'literal', value: 'sp' };
const schema11: JsonSchema = { kind: 'literal', value: 'psp' };
const schema12: JsonSchema = { kind: 'literal', value: 'csp' };
const schema13: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema10, schema11, schema12],
};
const schema14: JsonSchema = { kind: 'array', element: schema7 };
const schema15: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema16: JsonSchema = { kind: 'array', element: schema15 };
const schema17: JsonSchema = { kind: 'array', element: schema6 };
const schema18: JsonSchema = { kind: 'tuple', elements: [schema0, schema0] };
const schema19: JsonSchema = { kind: 'array', element: schema18 };
const schema20: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    order: { optional: false, schema: schema0 },
  },
};
const schema21: JsonSchema = { kind: 'array', element: schema20 };
const schema22: JsonSchema = { kind: 'null' };
const schema23: JsonSchema = { kind: 'union', alternatives: [schema0, schema22] };
const schema24: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema25: JsonSchema = { kind: 'array', element: schema24 };
const schema26: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrders: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
  },
};
const schema27: JsonSchema = { kind: 'array', element: schema26 };
const schema28: JsonSchema = { kind: 'literal', value: 'spin-torus' };
const schema29: JsonSchema = { kind: 'literal', value: 'spin-torus-identity' };
const schema30: JsonSchema = { kind: 'literal', value: 'spin-torus-inverse' };
const schema31: JsonSchema = { kind: 'literal', value: 'spin-torus-shear' };
const schema32: JsonSchema = { kind: 'literal', value: 'sp-identity' };
const schema33: JsonSchema = { kind: 'literal', value: 'psp-identity' };
const schema34: JsonSchema = { kind: 'literal', value: 'csp-identity' };
const schema35: JsonSchema = { kind: 'literal', value: 'csp-inverse' };
const schema36: JsonSchema = {
  kind: 'union',
  alternatives: [schema28, schema29, schema30, schema31, schema32, schema33, schema34, schema35],
};
const schema37: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema13 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema16 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema25 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema27 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    variant: { optional: false, schema: schema36 },
  },
};
const schema38: JsonSchema = { kind: 'array', element: schema37 };
const schema39: JsonSchema = { kind: 'literal', value: 'chevie-exact-half-laurent-v1' };
const schema40: JsonSchema = { kind: 'literal', value: 'chevie-bc-extensions-v1' };
const schema41: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema42: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema41 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema43: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema38 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema40 },
    source: { optional: false, schema: schema42 },
  },
};
const schema44: JsonSchema = { kind: 'union', alternatives: [schema5, schema3] };
const schema45: JsonSchema = { kind: 'array', element: schema44 };
const schema46: JsonSchema = { kind: 'literal', value: 'pso' };
const schema47: JsonSchema = { kind: 'union', alternatives: [schema46, schema11] };
const schema48: JsonSchema = { kind: 'array', element: schema45 };
const schema49: JsonSchema = { kind: 'union', alternatives: [schema1, schema0] };
const schema50: JsonSchema = { kind: 'array', element: schema49 };
const schema51: JsonSchema = { kind: 'array', element: schema50 };
const schema52: JsonSchema = { kind: 'array', element: schema51 };
const schema53: JsonSchema = { kind: 'array', element: schema52 };
const schema54: JsonSchema = { kind: 'array', element: schema2 };
const schema55: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema47 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema56: JsonSchema = { kind: 'array', element: schema55 };
const schema57: JsonSchema = { kind: 'literal', value: 'Q' };
const schema58: JsonSchema = { kind: 'literal', value: 'chevie-exact-laurent-v1' };
const schema59: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema60: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema56 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema61: JsonSchema = { kind: 'union', alternatives: [schema46, schema11, schema12] };
const schema62: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema61 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema63: JsonSchema = { kind: 'array', element: schema62 };
const schema64: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema63 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema65: JsonSchema = { kind: 'literal', value: 'sl' };
const schema66: JsonSchema = { kind: 'literal', value: 'pgl' };
const schema67: JsonSchema = { kind: 'literal', value: 'gl' };
const schema68: JsonSchema = { kind: 'literal', value: 'so' };
const schema69: JsonSchema = { kind: 'literal', value: 'gpin' };
const schema70: JsonSchema = { kind: 'literal', value: 'cso' };
const schema71: JsonSchema = { kind: 'literal', value: 'halfspin' };
const schema72: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema65,
    schema66,
    schema67,
    schema46,
    schema68,
    schema9,
    schema69,
    schema70,
    schema71,
  ],
};
const schema73: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema74: JsonSchema = { kind: 'array', element: schema73 };
const schema75: JsonSchema = { kind: 'union', alternatives: [schema22, schema0] };
const schema76: JsonSchema = { kind: 'array', element: schema75 };
const schema77: JsonSchema = { kind: 'union', alternatives: [schema0, schema1] };
const schema78: JsonSchema = { kind: 'array', element: schema77 };
const schema79: JsonSchema = { kind: 'array', element: schema78 };
const schema80: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema81: JsonSchema = { kind: 'array', element: schema80 };
const schema82: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema75 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema83: JsonSchema = { kind: 'array', element: schema82 };
const schema84: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema72 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema79 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema83 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema85: JsonSchema = { kind: 'array', element: schema84 };
const schema86: JsonSchema = { kind: 'literal', value: 'D' };
const schema87: JsonSchema = {
  kind: 'record',
  fields: {
    actual: { optional: false, schema: schema3 },
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema86 },
    fieldSize: { optional: false, schema: schema3 },
    observedEntry: { optional: false, schema: schema3 },
    observedForm: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    reason: { optional: false, schema: schema3 },
    sourceScalarType: { optional: false, schema: schema3 },
  },
};
const schema88: JsonSchema = { kind: 'array', element: schema87 };
const schema89: JsonSchema = { kind: 'literal', value: 'chevie-classical-p2-values-v1' };
const schema90: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema85 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema88 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema89 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema91: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema92: JsonSchema = { kind: 'array', element: schema91 };
const schema93: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema69,
    schema10,
    schema11,
    schema12,
    schema70,
    schema71,
  ],
};
const schema94: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema95: JsonSchema = { kind: 'array', element: schema94 };
const schema96: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema92 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema93 },
    fieldSize: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema97: JsonSchema = { kind: 'array', element: schema96 };
const schema98: JsonSchema = { kind: 'literal', value: 'chevie-classical-class-metadata-v1' };
const schema99: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema97 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema98 },
    source: { optional: false, schema: schema59 },
  },
};
const schema100: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema70, schema69, schema71],
};
const schema101: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema0 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema102: JsonSchema = { kind: 'array', element: schema101 };
const schema103: JsonSchema = { kind: 'array', element: schema23 };
const schema104: JsonSchema = { kind: 'never' };
const schema105: JsonSchema = { kind: 'array', element: schema104 };
const schema106: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema100 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema102 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema105 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema107: JsonSchema = { kind: 'array', element: schema106 };
const schema108: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema46 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema109: JsonSchema = { kind: 'array', element: schema108 };
const schema110: JsonSchema = {
  kind: 'record',
  fields: {
    column: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema100 },
    fieldSize: { optional: false, schema: schema3 },
    iccBlocks: { optional: false, schema: schema0 },
    legacy: { optional: false, schema: schema3 },
    legacyReproduction: { optional: false, schema: schema3 },
    legacyScalarType: { optional: false, schema: schema3 },
    patched: { optional: false, schema: schema3 },
    patchedScalarType: { optional: false, schema: schema3 },
    reflectionDegrees: { optional: false, schema: schema1 },
    row: { optional: false, schema: schema0 },
  },
};
const schema111: JsonSchema = { kind: 'array', element: schema110 };
const schema112: JsonSchema = { kind: 'literal', value: 'chevie-split-d-eight-p2-v1' };
const schema113: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    patchedSourceSha256: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema114: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema113 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema115: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema107 },
    coefficientBasis: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema109 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    regressions: { optional: false, schema: schema111 },
    schema: { optional: false, schema: schema112 },
    source: { optional: false, schema: schema114 },
    status: { optional: false, schema: schema3 },
  },
};
const schema116: JsonSchema = { kind: 'union', alternatives: [schema46, schema70] };
const schema117: JsonSchema = {
  kind: 'record',
  fields: {
    defect: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema118: JsonSchema = { kind: 'array', element: schema117 };
const schema119: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema118 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    torusBipartitions: { optional: false, schema: schema54 },
    torusDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema120: JsonSchema = { kind: 'array', element: schema119 };
const schema121: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema120 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema122: JsonSchema = { kind: 'literal', value: 'so-' };
const schema123: JsonSchema = { kind: 'literal', value: 'pso-' };
const schema124: JsonSchema = { kind: 'literal', value: 'so-torus' };
const schema125: JsonSchema = { kind: 'literal', value: 'sp-reordered' };
const schema126: JsonSchema = { kind: 'literal', value: 'so-shear' };
const schema127: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema68,
    schema46,
    schema122,
    schema123,
    schema32,
    schema35,
    schema124,
    schema125,
    schema126,
    schema9,
    schema71,
  ],
};
const schema128: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema129: JsonSchema = { kind: 'array', element: schema128 };
const schema130: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema131: JsonSchema = { kind: 'array', element: schema130 };
const schema132: JsonSchema = {
  kind: 'record',
  fields: {
    classes: { optional: false, schema: schema129 },
    closureCovers: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema131 },
  },
};
const schema133: JsonSchema = { kind: 'array', element: schema132 };
const schema134: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema127 },
    fields: { optional: false, schema: schema133 },
    formal: { optional: false, schema: schema132 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema135: JsonSchema = { kind: 'array', element: schema134 };
const schema136: JsonSchema = { kind: 'literal', value: 'chevie-classical-fields-v1' };
const schema137: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema135 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema136 },
    source: { optional: false, schema: schema59 },
  },
};
const schema138: JsonSchema = { kind: 'union', alternatives: [schema10, schema11, schema12] };
const schema139: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema140: JsonSchema = { kind: 'array', element: schema139 };
const schema141: JsonSchema = {
  kind: 'record',
  fields: {
    a: { optional: false, schema: schema3 },
    b: { optional: false, schema: schema3 },
    radicand: { optional: false, schema: schema3 },
  },
};
const schema142: JsonSchema = { kind: 'array', element: schema141 };
const schema143: JsonSchema = { kind: 'array', element: schema142 };
const schema144: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: false, schema: schema143 },
  },
};
const schema145: JsonSchema = { kind: 'array', element: schema144 };
const schema146: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema147: JsonSchema = { kind: 'array', element: schema146 };
const schema148: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema138 },
    geometricClasses: { optional: false, schema: schema140 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema147 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema149: JsonSchema = { kind: 'array', element: schema148 };
const schema150: JsonSchema = { kind: 'literal', value: 'chevie-symplectic-values-v1' };
const schema151: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema149 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema150 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema152: JsonSchema = {
  kind: 'record',
  fields: {
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    positive: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
  },
};
const schema153: JsonSchema = { kind: 'literal', value: 'spin-' };
const schema154: JsonSchema = { kind: 'literal', value: 'cso-' };
const schema155: JsonSchema = { kind: 'literal', value: 'gpin-' };
const schema156: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema153, schema154, schema155],
};
const schema157: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema156 },
    frobenius: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema158: JsonSchema = { kind: 'array', element: schema157 };
const schema159: JsonSchema = {
  kind: 'record',
  fields: {
    heckeClass: { optional: false, schema: schema0 },
    mask: { optional: false, schema: schema0 },
    polynomial: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
    shiftedPolynomial: { optional: false, schema: schema5 },
    signs: { optional: false, schema: schema1 },
  },
};
const schema160: JsonSchema = { kind: 'array', element: schema159 };
const schema161: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema152 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    negativeWitnesses: { optional: false, schema: schema160 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema162: JsonSchema = { kind: 'array', element: schema161 };
const schema163: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotentError: { optional: false, schema: schema3 },
  },
};
const schema164: JsonSchema = { kind: 'array', element: schema163 };
const schema165: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema166: JsonSchema = { kind: 'array', element: schema165 };
const schema167: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema164 },
    springerSeries: { optional: false, schema: schema166 },
    unipotentErrors: { optional: false, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema168: JsonSchema = { kind: 'array', element: schema167 };
const schema169: JsonSchema = {
  kind: 'record',
  fields: {
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema170: JsonSchema = { kind: 'array', element: schema169 };
const schema171: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-higher-v1' };
const schema172: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    almostSymbols: { optional: false, schema: schema54 },
    fourier: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    symbols: { optional: false, schema: schema54 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassParameters: { optional: false, schema: schema54 },
    weylClassSizes: { optional: false, schema: schema7 },
  },
};
const schema173: JsonSchema = { kind: 'array', element: schema172 };
const schema174: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema162 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema168 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema171 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema173 },
  },
};
const schema175: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-chain-v1' };
const schema176: JsonSchema = { kind: 'literal', value: -1 };
const schema177: JsonSchema = { kind: 'literal', value: 1 };
const schema178: JsonSchema = { kind: 'union', alternatives: [schema176, schema177] };
const schema179: JsonSchema = {
  kind: 'record',
  fields: {
    index: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema178 },
    shiftedBound: { optional: false, schema: schema5 },
    tracePair: { optional: false, schema: schema0 },
  },
};
const schema180: JsonSchema = { kind: 'array', element: schema179 };
const schema181: JsonSchema = {
  kind: 'record',
  fields: {
    columns: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
  },
};
const schema182: JsonSchema = { kind: 'array', element: schema181 };
const schema183: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema175 },
    steps: { optional: false, schema: schema180 },
    tracePairs: { optional: false, schema: schema182 },
    width: { optional: false, schema: schema0 },
  },
};
const schema184: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema152 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    comparisonCertificate: { optional: false, schema: schema183 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema185: JsonSchema = { kind: 'array', element: schema184 };
const schema186: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema185 },
    certificateRelation: { optional: false, schema: schema3 },
    certificateVariable: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema168 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema171 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema105 },
  },
};
const schema187: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema188: JsonSchema = { kind: 'array', element: schema187 };
const schema189: JsonSchema = {
  kind: 'record',
  fields: {
    authors: { optional: false, schema: schema3 },
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema190: JsonSchema = { kind: 'array', element: schema189 };
const schema191: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-reconstruction-v1' };
const schema192: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema188 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema190 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema191 },
    status: { optional: false, schema: schema3 },
  },
};
const schema193: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema194: JsonSchema = { kind: 'array', element: schema193 };
const schema195: JsonSchema = { kind: 'array', element: schema14 };
const schema196: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    elementOrderCounts: { optional: false, schema: schema2 },
    generatorPowers: { optional: true, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema197: JsonSchema = { kind: 'array', element: schema196 };
const schema198: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema199: JsonSchema = { kind: 'array', element: schema198 };
const schema200: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema199 },
  },
};
const schema201: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema200 },
  },
};
const schema202: JsonSchema = { kind: 'array', element: schema201 };
const schema203: JsonSchema = { kind: 'union', alternatives: [schema1, schema22] };
const schema204: JsonSchema = { kind: 'array', element: schema203 };
const schema205: JsonSchema = {
  kind: 'record',
  fields: {
    carter: { optional: false, schema: schema3 },
    degree: { optional: false, schema: schema0 },
    kondo: { optional: false, schema: schema3 },
    simpleReflectionTraces: { optional: false, schema: schema7 },
  },
};
const schema206: JsonSchema = { kind: 'array', element: schema205 };
const schema207: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    components: { optional: false, schema: schema197 },
    fields: { optional: false, schema: schema202 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema200 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema204 },
    weylCharacters: { optional: false, schema: schema206 },
  },
};
const schema208: JsonSchema = { kind: 'array', element: schema207 };
const schema209: JsonSchema = {
  kind: 'record',
  fields: {
    check: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema210: JsonSchema = { kind: 'array', element: schema209 };
const schema211: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-class-metadata-v1' };
const schema212: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema208 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReferences: { optional: false, schema: schema210 },
    schema: { optional: false, schema: schema211 },
    source: { optional: false, schema: schema59 },
  },
};
const schema213: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema214: JsonSchema = { kind: 'array', element: schema213 };
const schema215: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema14 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema14 },
    scalar: { optional: false, schema: schema14 },
  },
};
const schema216: JsonSchema = { kind: 'array', element: schema215 };
const schema217: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema218: JsonSchema = { kind: 'array', element: schema217 };
const schema219: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema195 },
  },
};
const schema220: JsonSchema = { kind: 'array', element: schema219 };
const schema221: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema214 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema218 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema220 },
    springerSeries: { optional: false, schema: schema199 },
  },
};
const schema222: JsonSchema = { kind: 'array', element: schema221 };
const schema223: JsonSchema = { kind: 'literal', value: 'chevie-exact-cyclotomic-laurent-v1' };
const schema224: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-green-icc-v1' };
const schema225: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    uclSha256: { optional: false, schema: schema3 },
  },
};
const schema226: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema222 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema223 },
    schema: { optional: false, schema: schema224 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
  },
};
const schema227: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema195 },
    unipotent: { optional: false, schema: schema195 },
  },
};
const schema228: JsonSchema = { kind: 'array', element: schema227 };
const schema229: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema214 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    regularComponentColumns: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema228 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema199 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema230: JsonSchema = { kind: 'array', element: schema229 };
const schema231: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-unipotent-values-v1' };
const schema232: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema230 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema223 },
    schema: { optional: false, schema: schema231 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
  },
};
const schema233: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema14 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema234: JsonSchema = { kind: 'array', element: schema233 };
const schema235: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema236: JsonSchema = { kind: 'tuple', elements: [schema198, schema235] };
const schema237: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema236 },
  },
};
const schema238: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema237 },
  },
};
const schema239: JsonSchema = { kind: 'array', element: schema238 };
const schema240: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema194 },
    components: { optional: false, schema: schema234 },
    fields: { optional: false, schema: schema239 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema237 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema2 },
    weylCharacters: { optional: false, schema: schema206 },
  },
};
const schema241: JsonSchema = { kind: 'array', element: schema240 };
const schema242: JsonSchema = { kind: 'literal', value: 'chevie-f4-class-metadata-v1' };
const schema243: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema241 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema242 },
    source: { optional: false, schema: schema59 },
  },
};
const schema244: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema245: JsonSchema = { kind: 'tuple', elements: [schema217, schema244] };
const schema246: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
  },
};
const schema247: JsonSchema = { kind: 'array', element: schema246 };
const schema248: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema234 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema245 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema247 },
    springerSeries: { optional: false, schema: schema236 },
  },
};
const schema249: JsonSchema = { kind: 'array', element: schema248 };
const schema250: JsonSchema = { kind: 'literal', value: 'chevie-f4-green-icc-v1' };
const schema251: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema14 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    determinantIndex: { optional: false, schema: schema0 },
    fakeDegrees: { optional: false, schema: schema6 },
    kondoNames: { optional: false, schema: schema7 },
    order: { optional: false, schema: schema3 },
  },
};
const schema252: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema249 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema250 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema251 },
  },
};
const schema253: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema254: JsonSchema = { kind: 'array', element: schema253 };
const schema255: JsonSchema = { kind: 'literal', value: 'harishChandra' };
const schema256: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema255 },
    relativeParameter: { optional: false, schema: schema1 },
  },
};
const schema257: JsonSchema = { kind: 'literal', value: 'harishChandraBipartition' };
const schema258: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema257 },
    relativeParameter: { optional: false, schema: schema2 },
  },
};
const schema259: JsonSchema = { kind: 'union', alternatives: [schema256, schema258] };
const schema260: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema259 },
  },
};
const schema261: JsonSchema = { kind: 'array', element: schema260 };
const schema262: JsonSchema = {
  kind: 'record',
  fields: {
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema263: JsonSchema = { kind: 'array', element: schema262 };
const schema264: JsonSchema = {
  kind: 'record',
  fields: { a: { optional: false, schema: schema3 }, b: { optional: false, schema: schema3 } },
};
const schema265: JsonSchema = { kind: 'array', element: schema264 };
const schema266: JsonSchema = { kind: 'array', element: schema265 };
const schema267: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema266 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema268: JsonSchema = { kind: 'array', element: schema267 };
const schema269: JsonSchema = { kind: 'literal', value: 'F4' };
const schema270: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema271: JsonSchema = { kind: 'array', element: schema270 };
const schema272: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema261 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema269 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema105 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema273: JsonSchema = { kind: 'array', element: schema272 };
const schema274: JsonSchema = { kind: 'literal', value: 'chevie-f4-unipotent-v1' };
const schema275: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema276: JsonSchema = { kind: 'array', element: schema275 };
const schema277: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema234 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema276 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema236 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema278: JsonSchema = { kind: 'array', element: schema277 };
const schema279: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema273 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema274 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    status: { optional: false, schema: schema3 },
    values: { optional: false, schema: schema278 },
  },
};
const schema280: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
  },
};
const schema281: JsonSchema = { kind: 'array', element: schema280 };
const schema282: JsonSchema = { kind: 'literal', value: 2 };
const schema283: JsonSchema = { kind: 'union', alternatives: [schema177, schema282] };
const schema284: JsonSchema = {
  kind: 'record',
  fields: {
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema285: JsonSchema = { kind: 'array', element: schema284 };
const schema286: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    fourierRows: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema283 },
    springerSeries: { optional: false, schema: schema285 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema287: JsonSchema = { kind: 'array', element: schema286 };
const schema288: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema287 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema289: JsonSchema = { kind: 'union', alternatives: [schema5, schema264] };
const schema290: JsonSchema = { kind: 'array', element: schema289 };
const schema291: JsonSchema = { kind: 'array', element: schema290 };
const schema292: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema290 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema291 },
    relation: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema285 },
    unipotent: { optional: false, schema: schema291 },
  },
};
const schema293: JsonSchema = { kind: 'array', element: schema292 };
const schema294: JsonSchema = { kind: 'literal', value: 'Q(zeta3)' };
const schema295: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema293 },
    coefficientDomain: { optional: false, schema: schema294 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema296: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema283 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema297: JsonSchema = { kind: 'array', element: schema296 };
const schema298: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema297 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema299: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema300: JsonSchema = { kind: 'array', element: schema299 };
const schema301: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    groupOrder: { optional: false, schema: schema3 },
    regularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema302: JsonSchema = { kind: 'array', element: schema301 };
const schema303: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema300 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    invertCenter: { optional: false, schema: schema8 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema302 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema304: JsonSchema = { kind: 'array', element: schema303 };
const schema305: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    invertedCase: { optional: false, schema: schema0 },
    invertedRegularCentralizers: { optional: false, schema: schema7 },
    splitCase: { optional: false, schema: schema0 },
    splitRegularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema306: JsonSchema = { kind: 'literal', value: 'chevie-gspin-values-v1' };
const schema307: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema304 },
    centralInversionControl: { optional: false, schema: schema305 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema306 },
    source: { optional: false, schema: schema42 },
  },
};
const schema308: JsonSchema = {
  kind: 'record',
  fields: {
    corootCoordinates: { optional: false, schema: schema7 },
    phase: { optional: false, schema: schema0 },
    weightLatticeImage: { optional: false, schema: schema2 },
    word: { optional: false, schema: schema1 },
  },
};
const schema309: JsonSchema = { kind: 'tuple', elements: [schema0, schema7] };
const schema310: JsonSchema = { kind: 'array', element: schema309 };
const schema311: JsonSchema = { kind: 'array', element: schema310 };
const schema312: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dynkin: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema313: JsonSchema = { kind: 'array', element: schema312 };
const schema314: JsonSchema = { kind: 'array', element: schema311 };
const schema315: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    classes: { optional: false, schema: schema8 },
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema316: JsonSchema = { kind: 'array', element: schema315 };
const schema317: JsonSchema = { kind: 'literal', value: 0 };
const schema318: JsonSchema = { kind: 'union', alternatives: [schema317, schema177] };
const schema319: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    sourceCentralCharacter: { optional: false, schema: schema1 },
  },
};
const schema320: JsonSchema = { kind: 'array', element: schema319 };
const schema321: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
  },
};
const schema322: JsonSchema = { kind: 'union', alternatives: [schema22, schema321] };
const schema323: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema308 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema313 },
    green: { optional: false, schema: schema314 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    nativeObservations: { optional: false, schema: schema316 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema320 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    transport: { optional: false, schema: schema322 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema324: JsonSchema = { kind: 'array', element: schema323 };
const schema325: JsonSchema = {
  kind: 'record',
  fields: {
    levi: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    supports: { optional: false, schema: schema7 },
  },
};
const schema326: JsonSchema = { kind: 'array', element: schema325 };
const schema327: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema308 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema326 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema317 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema328: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema308 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema326 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema177 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema329: JsonSchema = { kind: 'tuple', elements: [schema327, schema328] };
const schema330: JsonSchema = { kind: 'literal', value: 'chevie-cyclotomic-half-laurent-v1' };
const schema331: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema14 },
    kernelAction: { optional: false, schema: schema3 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema332: JsonSchema = { kind: 'array', element: schema331 };
const schema333: JsonSchema = { kind: 'literal', value: 'chevie-half-spin-values-v1' };
const schema334: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema324 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema329 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema169 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    rejectionCases: { optional: false, schema: schema332 },
    schema: { optional: false, schema: schema333 },
    source: { optional: false, schema: schema59 },
  },
};
const schema335: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema336: JsonSchema = { kind: 'array', element: schema335 };
const schema337: JsonSchema = { kind: 'array', element: schema336 };
const schema338: JsonSchema = { kind: 'literal', value: 'slmod' };
const schema339: JsonSchema = { kind: 'literal', value: 'tgl' };
const schema340: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema338, schema339],
};
const schema341: JsonSchema = { kind: 'union', alternatives: [schema22, schema1] };
const schema342: JsonSchema = {
  kind: 'record',
  fields: {
    blockCharacters: { optional: false, schema: schema337 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema340 },
    groupCharacters: { optional: false, schema: schema336 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeSubgroupDegrees: { optional: false, schema: schema6 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema343: JsonSchema = { kind: 'array', element: schema342 };
const schema344: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-a-v1' };
const schema345: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema346: JsonSchema = { kind: 'array', element: schema345 };
const schema347: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema343 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema344 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema348: JsonSchema = { kind: 'literal', value: 'partition' };
const schema349: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema348 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema350: JsonSchema = { kind: 'literal', value: 'symbol' };
const schema351: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema350 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema352: JsonSchema = { kind: 'union', alternatives: [schema349, schema351] };
const schema353: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema352 },
  },
};
const schema354: JsonSchema = { kind: 'array', element: schema353 };
const schema355: JsonSchema = { kind: 'array', element: schema354 };
const schema356: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema10, schema11, schema12, schema46],
};
const schema357: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema351 },
  },
};
const schema358: JsonSchema = { kind: 'array', element: schema357 };
const schema359: JsonSchema = { kind: 'array', element: schema352 };
const schema360: JsonSchema = { kind: 'array', element: schema359 };
const schema361: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema355 },
    family: { optional: false, schema: schema356 },
    groupCharacters: { optional: false, schema: schema358 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema360 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema362: JsonSchema = { kind: 'array', element: schema361 };
const schema363: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-bc-v1' };
const schema364: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema362 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema363 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema365: JsonSchema = { kind: 'array', element: schema349 };
const schema366: JsonSchema = { kind: 'literal', value: 'product' };
const schema367: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema365 },
    kind: { optional: false, schema: schema366 },
  },
};
const schema368: JsonSchema = {
  kind: 'record',
  fields: {
    degeneracy: { optional: true, schema: schema318 },
    kind: { optional: false, schema: schema350 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema369: JsonSchema = { kind: 'union', alternatives: [schema349, schema367, schema368] };
const schema370: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema369 },
  },
};
const schema371: JsonSchema = { kind: 'array', element: schema370 };
const schema372: JsonSchema = { kind: 'array', element: schema371 };
const schema373: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema46, schema71, schema70, schema69],
};
const schema374: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema368 },
  },
};
const schema375: JsonSchema = { kind: 'array', element: schema374 };
const schema376: JsonSchema = { kind: 'array', element: schema369 };
const schema377: JsonSchema = { kind: 'array', element: schema376 };
const schema378: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema372 },
    family: { optional: false, schema: schema373 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema375 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema377 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeChain: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema377 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema379: JsonSchema = { kind: 'array', element: schema378 };
const schema380: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-d-v1' };
const schema381: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema379 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema380 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema382: JsonSchema = { kind: 'array', element: schema105 };
const schema383: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema349 },
  },
};
const schema384: JsonSchema = { kind: 'array', element: schema383 };
const schema385: JsonSchema = { kind: 'array', element: schema384 };
const schema386: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
  },
};
const schema387: JsonSchema = { kind: 'array', element: schema386 };
const schema388: JsonSchema = { kind: 'literal', value: '3D4' };
const schema389: JsonSchema = { kind: 'literal', value: '3D4sc' };
const schema390: JsonSchema = { kind: 'literal', value: '3gpin8' };
const schema391: JsonSchema = { kind: 'union', alternatives: [schema388, schema389, schema390] };
const schema392: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema256 },
  },
};
const schema393: JsonSchema = { kind: 'array', element: schema392 };
const schema394: JsonSchema = { kind: 'literal', value: 'borel' };
const schema395: JsonSchema = { kind: 'array', element: schema365 };
const schema396: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema382 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema394 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema397: JsonSchema = { kind: 'literal', value: 'central' };
const schema398: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema397 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema399: JsonSchema = { kind: 'literal', value: 'arms' };
const schema400: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema399 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema401: JsonSchema = { kind: 'array', element: schema393 };
const schema402: JsonSchema = { kind: 'literal', value: 'full' };
const schema403: JsonSchema = { kind: 'array', element: schema256 };
const schema404: JsonSchema = { kind: 'array', element: schema403 };
const schema405: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema401 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema402 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema404 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema406: JsonSchema = {
  kind: 'union',
  alternatives: [schema396, schema398, schema400, schema405],
};
const schema407: JsonSchema = { kind: 'array', element: schema406 };
const schema408: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-triality-v1' };
const schema409: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema407 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema408 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema410: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema352 },
  },
};
const schema411: JsonSchema = { kind: 'array', element: schema410 };
const schema412: JsonSchema = { kind: 'array', element: schema411 };
const schema413: JsonSchema = { kind: 'literal', value: 'gspin-' };
const schema414: JsonSchema = { kind: 'literal', value: 'spin-torus-' };
const schema415: JsonSchema = { kind: 'literal', value: 'halfspin-' };
const schema416: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema122,
    schema153,
    schema123,
    schema154,
    schema155,
    schema413,
    schema414,
    schema415,
  ],
};
const schema417: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema351 },
  },
};
const schema418: JsonSchema = { kind: 'array', element: schema417 };
const schema419: JsonSchema = { kind: 'literal', value: 'standard' };
const schema420: JsonSchema = { kind: 'literal', value: 'swap03' };
const schema421: JsonSchema = { kind: 'literal', value: 'swap13' };
const schema422: JsonSchema = { kind: 'literal', value: 'preserving' };
const schema423: JsonSchema = {
  kind: 'union',
  alternatives: [schema419, schema420, schema421, schema422],
};
const schema424: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema412 },
    family: { optional: false, schema: schema416 },
    groupCharacters: { optional: false, schema: schema418 },
    groupHCSeries: { optional: false, schema: schema271 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema360 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema423 },
  },
};
const schema425: JsonSchema = { kind: 'array', element: schema424 };
const schema426: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-twisted-d-v1' };
const schema427: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema425 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema426 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema428: JsonSchema = { kind: 'literal', value: 'gl-torus' };
const schema429: JsonSchema = { kind: 'literal', value: 'pgl-torus' };
const schema430: JsonSchema = { kind: 'literal', value: 'pgl-torus-inverse' };
const schema431: JsonSchema = { kind: 'literal', value: 'gl-shear' };
const schema432: JsonSchema = { kind: 'literal', value: 'torus' };
const schema433: JsonSchema = { kind: 'literal', value: 'torus-inverse' };
const schema434: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema339,
    schema338,
    schema428,
    schema429,
    schema430,
    schema431,
    schema432,
    schema433,
  ],
};
const schema435: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema436: JsonSchema = { kind: 'array', element: schema435 };
const schema437: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema434 },
    geometricClasses: { optional: false, schema: schema436 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema438: JsonSchema = { kind: 'array', element: schema437 };
const schema439: JsonSchema = { kind: 'literal', value: 'chevie-icc-a-v1' };
const schema440: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema438 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema439 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema441: JsonSchema = { kind: 'literal', value: 'sp-torus' };
const schema442: JsonSchema = { kind: 'literal', value: 'csp-shear' };
const schema443: JsonSchema = { kind: 'literal', value: 'so-reordered' };
const schema444: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema10,
    schema11,
    schema12,
    schema441,
    schema442,
    schema443,
  ],
};
const schema445: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema446: JsonSchema = { kind: 'array', element: schema445 };
const schema447: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema448: JsonSchema = { kind: 'array', element: schema447 };
const schema449: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema444 },
    geometricClasses: { optional: false, schema: schema446 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema448 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema450: JsonSchema = { kind: 'array', element: schema449 };
const schema451: JsonSchema = { kind: 'literal', value: 'chevie-icc-bc-v1' };
const schema452: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema450 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema451 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema453: JsonSchema = { kind: 'literal', value: 'gspin' };
const schema454: JsonSchema = { kind: 'literal', value: 'gspin-inverse' };
const schema455: JsonSchema = { kind: 'literal', value: 'halfspin-torus' };
const schema456: JsonSchema = { kind: 'literal', value: 'cso-shear' };
const schema457: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema453,
    schema71,
    schema454,
    schema28,
    schema455,
    schema443,
    schema456,
  ],
};
const schema458: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
  },
};
const schema459: JsonSchema = { kind: 'array', element: schema458 };
const schema460: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrders: { optional: false, schema: schema1 },
    series: { optional: false, schema: schema459 },
    status: { optional: false, schema: schema3 },
  },
};
const schema461: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema2 },
    inverseBasis: { optional: false, schema: schema2 },
    referenceOnlyNative: { optional: false, schema: schema460 },
    sourceSimpleCoroots: { optional: false, schema: schema2 },
    sourceSimpleRoots: { optional: false, schema: schema2 },
    sourceToInputRoots: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
  },
};
const schema462: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema463: JsonSchema = { kind: 'array', element: schema462 };
const schema464: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema457 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema446 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rootTransport: { optional: true, schema: schema461 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema463 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema465: JsonSchema = { kind: 'array', element: schema464 };
const schema466: JsonSchema = { kind: 'literal', value: 'chevie-icc-d-v1' };
const schema467: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema465 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema466 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema468: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    inputGeneratorWords: { optional: false, schema: schema2 },
    twiceCoweights: { optional: false, schema: schema2 },
  },
};
const schema469: JsonSchema = {
  kind: 'record',
  fields: {
    baseComponentGroupOrder: { optional: false, schema: schema0 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: false, schema: schema0 },
    sourceElementOrders: { optional: false, schema: schema2 },
    sourceWeightedDynkin: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema1 },
  },
};
const schema470: JsonSchema = { kind: 'array', element: schema469 };
const schema471: JsonSchema = {
  kind: 'record',
  fields: {
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema472: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
    sourceToGeometricClasses: { optional: false, schema: schema1 },
  },
};
const schema473: JsonSchema = { kind: 'literal', value: false };
const schema474: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema473 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    quotientLocalSystems: { optional: false, schema: schema2 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema475: JsonSchema = { kind: 'literal', value: true };
const schema476: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema475 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema477: JsonSchema = { kind: 'tuple', elements: [schema474, schema476] };
const schema478: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    centerTransport: { optional: false, schema: schema468 },
    centralKernel: { optional: false, schema: schema308 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema470 },
    nativeICC: { optional: false, schema: schema471 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema472 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema477 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
    twisted: { optional: false, schema: schema475 },
  },
};
const schema479: JsonSchema = { kind: 'array', element: schema478 };
const schema480: JsonSchema = { kind: 'literal', value: 'chevie-icc-half-spin-twisted-v1' };
const schema481: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema479 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema480 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema482: JsonSchema = { kind: 'literal', value: 'sl-torus' };
const schema483: JsonSchema = { kind: 'literal', value: 'slmod-torus' };
const schema484: JsonSchema = { kind: 'literal', value: 'sl-torus-inverse' };
const schema485: JsonSchema = { kind: 'literal', value: 'sl-shear' };
const schema486: JsonSchema = { kind: 'literal', value: 'slmod-shear' };
const schema487: JsonSchema = { kind: 'literal', value: 'sl-roots-reordered' };
const schema488: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema65,
    schema338,
    schema67,
    schema66,
    schema482,
    schema483,
    schema484,
    schema485,
    schema486,
    schema487,
  ],
};
const schema489: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema490: JsonSchema = { kind: 'array', element: schema489 };
const schema491: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentCharacterNames: { optional: false, schema: schema14 },
    family: { optional: false, schema: schema488 },
    geometricClasses: { optional: false, schema: schema436 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema490 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema492: JsonSchema = { kind: 'array', element: schema491 };
const schema493: JsonSchema = { kind: 'literal', value: 'chevie-icc-split-a-center-v1' };
const schema494: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema492 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema493 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema495: JsonSchema = {
  kind: 'record',
  fields: {
    characterCentralValues: { optional: false, schema: schema2 },
    componentCharacterFrobenius: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassFrobenius: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    effectiveCharacterLifts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    rationalClassRepresentatives: { optional: false, schema: schema1 },
    retainedCharacters: { optional: false, schema: schema1 },
  },
};
const schema496: JsonSchema = { kind: 'array', element: schema495 };
const schema497: JsonSchema = {
  kind: 'record',
  fields: {
    centerGeneratorImages: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema496 },
  },
};
const schema498: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema473 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema499: JsonSchema = { kind: 'array', element: schema498 };
const schema500: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentDescent: { optional: true, schema: schema497 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema391 },
    fieldBranch: { optional: false, schema: schema22 },
    geometricClasses: { optional: false, schema: schema446 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema499 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema501: JsonSchema = { kind: 'array', element: schema500 };
const schema502: JsonSchema = { kind: 'literal', value: 'chevie-icc-triality-v1' };
const schema503: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema501 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema502 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema504: JsonSchema = { kind: 'literal', value: 'gspin-inverse-' };
const schema505: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema153,
    schema154,
    schema155,
    schema413,
    schema414,
    schema504,
  ],
};
const schema506: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema507: JsonSchema = { kind: 'array', element: schema506 };
const schema508: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema509: JsonSchema = { kind: 'array', element: schema508 };
const schema510: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema505 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema507 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema509 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema511: JsonSchema = { kind: 'array', element: schema510 };
const schema512: JsonSchema = { kind: 'literal', value: 'chevie-icc-twisted-d-v1' };
const schema513: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema511 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema512 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema514: JsonSchema = { kind: 'literal', value: 'u' };
const schema515: JsonSchema = { kind: 'literal', value: 'su' };
const schema516: JsonSchema = { kind: 'literal', value: 'psu' };
const schema517: JsonSchema = { kind: 'literal', value: 'sumod' };
const schema518: JsonSchema = { kind: 'literal', value: 'su-shear' };
const schema519: JsonSchema = { kind: 'literal', value: 'sumod-shear' };
const schema520: JsonSchema = { kind: 'literal', value: 'su-torus' };
const schema521: JsonSchema = { kind: 'literal', value: 'su-torus-central-inverse' };
const schema522: JsonSchema = { kind: 'literal', value: 'sumod-torus' };
const schema523: JsonSchema = { kind: 'literal', value: 'su-roots-reordered' };
const schema524: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema514,
    schema515,
    schema516,
    schema517,
    schema518,
    schema519,
    schema520,
    schema521,
    schema522,
    schema523,
  ],
};
const schema525: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    effectiveLocalSystems: { optional: false, schema: schema2 },
    effectiveRowNames: { optional: false, schema: schema7 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema526: JsonSchema = { kind: 'array', element: schema525 };
const schema527: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    effectiveComponentCharacterNames: { optional: false, schema: schema14 },
    effectiveComponentOrders: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema524 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema436 },
    geometricComponentCharacterNames: { optional: false, schema: schema14 },
    parameters: { optional: false, schema: schema1 },
    rootFrobenius: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema526 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema528: JsonSchema = { kind: 'array', element: schema527 };
const schema529: JsonSchema = { kind: 'literal', value: 'chevie-icc-unitary-a-v1' };
const schema530: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema528 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema529 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema531: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema337 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema340 },
    groupCharacters: { optional: false, schema: schema336 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema532: JsonSchema = { kind: 'array', element: schema531 };
const schema533: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-a-v1' };
const schema534: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema532 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema533 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema535: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: true, schema: schema475 },
  },
};
const schema536: JsonSchema = { kind: 'array', element: schema535 };
const schema537: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema68, schema9, schema11, schema12, schema46],
};
const schema538: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
  },
};
const schema539: JsonSchema = { kind: 'array', element: schema538 };
const schema540: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema355 },
    factors: { optional: false, schema: schema536 },
    family: { optional: false, schema: schema537 },
    groupCharacters: { optional: false, schema: schema358 },
    groupMetadata: { optional: false, schema: schema539 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema539 },
    leviParameters: { optional: false, schema: schema360 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema541: JsonSchema = { kind: 'array', element: schema540 };
const schema542: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-bc-v1' };
const schema543: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema541 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema542 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema544: JsonSchema = { kind: 'union', alternatives: [schema349, schema368] };
const schema545: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema544 },
  },
};
const schema546: JsonSchema = { kind: 'array', element: schema545 };
const schema547: JsonSchema = { kind: 'array', element: schema546 };
const schema548: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema71, schema46, schema70, schema69],
};
const schema549: JsonSchema = { kind: 'array', element: schema544 };
const schema550: JsonSchema = { kind: 'array', element: schema549 };
const schema551: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalAction: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema547 },
    factors: { optional: false, schema: schema536 },
    family: { optional: false, schema: schema548 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema375 },
    groupMetadata: { optional: false, schema: schema539 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema539 },
    leviParameters: { optional: false, schema: schema550 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema550 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema318 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema552: JsonSchema = { kind: 'array', element: schema551 };
const schema553: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-d-v1' };
const schema554: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema552 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema553 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema555: JsonSchema = { kind: 'literal', value: 'a2-split' };
const schema556: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema555 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema473 },
  },
};
const schema557: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: false, schema: schema475 },
  },
};
const schema558: JsonSchema = { kind: 'array', element: schema557 };
const schema559: JsonSchema = { kind: 'literal', value: 'a2-unitary' };
const schema560: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema558 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema559 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema473 },
  },
};
const schema561: JsonSchema = { kind: 'union', alternatives: [schema556, schema560] };
const schema562: JsonSchema = { kind: 'array', element: schema561 };
const schema563: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-a2-v1' };
const schema564: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema562 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema563 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema565: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema432 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema3 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema473 },
  },
};
const schema566: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema397 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema473 },
  },
};
const schema567: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema399 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema473 },
  },
};
const schema568: JsonSchema = { kind: 'literal', value: 'central-nonsplit' };
const schema569: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema568 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema570: JsonSchema = { kind: 'literal', value: 'arms-nonsplit' };
const schema571: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema385 },
    factors: { optional: false, schema: schema387 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema570 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema395 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema572: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema401 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema391 },
    groupCharacters: { optional: false, schema: schema393 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema402 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema404 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema473 },
  },
};
const schema573: JsonSchema = {
  kind: 'union',
  alternatives: [schema565, schema566, schema567, schema569, schema571, schema572],
};
const schema574: JsonSchema = { kind: 'array', element: schema573 };
const schema575: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-v1' };
const schema576: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema574 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema575 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema577: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema369 },
  },
};
const schema578: JsonSchema = { kind: 'array', element: schema577 };
const schema579: JsonSchema = { kind: 'array', element: schema578 };
const schema580: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema579 },
    factors: { optional: false, schema: schema536 },
    family: { optional: false, schema: schema416 },
    groupCharacters: { optional: false, schema: schema418 },
    groupHCSeries: { optional: false, schema: schema271 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema377 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema318 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema423 },
    within: { optional: false, schema: schema8 },
  },
};
const schema581: JsonSchema = { kind: 'array', element: schema580 };
const schema582: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-twisted-d-v1' };
const schema583: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema581 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema582 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema584: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema203 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema585: JsonSchema = { kind: 'array', element: schema584 };
const schema586: JsonSchema = { kind: 'union', alternatives: [schema9, schema71] };
const schema587: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema23 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema588: JsonSchema = { kind: 'array', element: schema587 };
const schema589: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema585 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema586 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema588 },
  },
};
const schema590: JsonSchema = { kind: 'array', element: schema589 };
const schema591: JsonSchema = { kind: 'literal', value: 'chevie-odd-orthogonal-classes-v1' };
const schema592: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema590 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema591 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema593: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema594: JsonSchema = { kind: 'array', element: schema593 };
const schema595: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema122, schema123, schema46, schema10, schema11, schema12, schema155],
};
const schema596: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema597: JsonSchema = { kind: 'array', element: schema596 };
const schema598: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema594 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema595 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema597 },
  },
};
const schema599: JsonSchema = { kind: 'array', element: schema598 };
const schema600: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema599 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema591 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema601: JsonSchema = { kind: 'union', alternatives: [schema17, schema22] };
const schema602: JsonSchema = { kind: 'tuple', elements: [schema3, schema78] };
const schema603: JsonSchema = { kind: 'array', element: schema602 };
const schema604: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema603 },
  },
};
const schema605: JsonSchema = { kind: 'array', element: schema604 };
const schema606: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema601 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema605 },
    targetCharacters: { optional: false, schema: schema605 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema607: JsonSchema = { kind: 'array', element: schema606 };
const schema608: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema607 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema601 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema605 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema605 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema609: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema605 },
    targetCharacters: { optional: false, schema: schema605 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema610: JsonSchema = { kind: 'tuple', elements: [schema3, schema1] };
const schema611: JsonSchema = { kind: 'array', element: schema610 };
const schema612: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema611 },
  },
};
const schema613: JsonSchema = { kind: 'array', element: schema612 };
const schema614: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema473 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema605 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema615: JsonSchema = { kind: 'tuple', elements: [schema609, schema614] };
const schema616: JsonSchema = { kind: 'literal', value: 'lusztig' };
const schema617: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema615 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema616 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema605 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema605 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema618: JsonSchema = { kind: 'union', alternatives: [schema608, schema617] };
const schema619: JsonSchema = { kind: 'array', element: schema618 };
const schema620: JsonSchema = { kind: 'literal', value: 'chevie-product-levi-v1' };
const schema621: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema619 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema620 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema622: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema623: JsonSchema = { kind: 'array', element: schema622 };
const schema624: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema310 },
    fakeDegree: { optional: false, schema: schema310 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema352 },
  },
};
const schema625: JsonSchema = { kind: 'array', element: schema624 };
const schema626: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema195 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema627: JsonSchema = { kind: 'array', element: schema626 };
const schema628: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema629: JsonSchema = { kind: 'array', element: schema628 };
const schema630: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema623 },
    characters: { optional: false, schema: schema625 },
    families: { optional: false, schema: schema627 },
    harishChandraSeries: { optional: false, schema: schema629 },
  },
};
const schema631: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema632: JsonSchema = { kind: 'array', element: schema631 };
const schema633: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema314 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema314 },
    scalar: { optional: false, schema: schema314 },
  },
};
const schema634: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema633 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema635: JsonSchema = { kind: 'array', element: schema634 };
const schema636: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema630 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema632 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema473 },
    series: { optional: false, schema: schema635 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema637: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema638: JsonSchema = { kind: 'array', element: schema637 };
const schema639: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema310 },
    fakeDegree: { optional: false, schema: schema310 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema349 },
  },
};
const schema640: JsonSchema = { kind: 'array', element: schema639 };
const schema641: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema638 },
    characters: { optional: false, schema: schema640 },
    families: { optional: false, schema: schema627 },
    harishChandraSeries: { optional: false, schema: schema629 },
  },
};
const schema642: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema633 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema643: JsonSchema = { kind: 'array', element: schema642 };
const schema644: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema641 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema632 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema473 },
    series: { optional: false, schema: schema643 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema645: JsonSchema = { kind: 'tuple', elements: [schema636, schema644] };
const schema646: JsonSchema = { kind: 'union', alternatives: [schema65, schema10, schema514] };
const schema647: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema646 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema648: JsonSchema = { kind: 'union', alternatives: [schema65, schema67] };
const schema649: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema648 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema650: JsonSchema = { kind: 'tuple', elements: [schema647, schema649] };
const schema651: JsonSchema = { kind: 'tuple', elements: [schema352, schema349] };
const schema652: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema651 },
    kind: { optional: false, schema: schema366 },
  },
};
const schema653: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema310 },
    fakeDegree: { optional: false, schema: schema310 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema652 },
  },
};
const schema654: JsonSchema = { kind: 'array', element: schema653 };
const schema655: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema638 },
    characters: { optional: false, schema: schema654 },
    families: { optional: false, schema: schema627 },
    harishChandraSeries: { optional: false, schema: schema629 },
  },
};
const schema656: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: true, schema: schema2 },
    catalog: { optional: true, schema: schema655 },
    classSizes: { optional: true, schema: schema311 },
    classes: { optional: true, schema: schema632 },
    closure: { optional: true, schema: schema2 },
    error: { optional: true, schema: schema3 },
    green: { optional: true, schema: schema314 },
    localGreen: { optional: true, schema: schema314 },
    localSystems: { optional: true, schema: schema19 },
    localUnipotent: { optional: true, schema: schema314 },
    rank: { optional: true, schema: schema0 },
    rationalClasses: { optional: true, schema: schema19 },
    ree: { optional: true, schema: schema473 },
    series: { optional: true, schema: schema643 },
    simpleCoroots: { optional: true, schema: schema2 },
    simpleRoots: { optional: true, schema: schema2 },
    unipotent: { optional: true, schema: schema314 },
  },
};
const schema657: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factorData: { optional: false, schema: schema645 },
    factors: { optional: false, schema: schema650 },
    fieldSize: { optional: false, schema: schema0 },
    whole: { optional: false, schema: schema656 },
  },
};
const schema658: JsonSchema = { kind: 'array', element: schema657 };
const schema659: JsonSchema = { kind: 'literal', value: 'chevie-products-v1' };
const schema660: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema658 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema659 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
    sourceOverlay: { optional: false, schema: schema345 },
  },
};
const schema661: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema65, schema11, schema66, schema12, schema67],
};
const schema662: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema663: JsonSchema = { kind: 'array', element: schema662 };
const schema664: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema661 },
    geometricClasses: { optional: false, schema: schema663 },
    green: { optional: false, schema: schema17 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema665: JsonSchema = { kind: 'array', element: schema664 };
const schema666: JsonSchema = { kind: 'literal', value: 'chevie-rank-one-values-v1' };
const schema667: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema665 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema666 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema668: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema669: JsonSchema = { kind: 'array', element: schema668 };
const schema670: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema310 },
    fakeDegree: { optional: false, schema: schema310 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema256 },
  },
};
const schema671: JsonSchema = { kind: 'array', element: schema670 };
const schema672: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema669 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema671 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema627 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema629 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema673: JsonSchema = { kind: 'array', element: schema672 };
const schema674: JsonSchema = {
  kind: 'record',
  fields: {
    comparison: { optional: false, schema: schema3 },
    ordinaryDegrees: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema675: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-characters-v1' };
const schema676: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema673 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema674 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema675 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema677: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema678: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentFrobenius: { optional: true, schema: schema677 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema679: JsonSchema = { kind: 'array', element: schema678 };
const schema680: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
  },
};
const schema681: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema680 },
  },
};
const schema682: JsonSchema = { kind: 'array', element: schema681 };
const schema683: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    m: { optional: false, schema: schema0 },
    matrix: { optional: false, schema: schema14 },
    t: { optional: false, schema: schema3 },
  },
};
const schema684: JsonSchema = { kind: 'array', element: schema683 };
const schema685: JsonSchema = {
  kind: 'record',
  fields: {
    basePullback: { optional: false, schema: schema2 },
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema679 },
    fields: { optional: false, schema: schema682 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema680 },
    permutation: { optional: false, schema: schema1 },
    pullbacks: { optional: false, schema: schema684 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootPermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    stableSplitClassIndices: { optional: false, schema: schema1 },
  },
};
const schema686: JsonSchema = { kind: 'array', element: schema685 };
const schema687: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-class-metadata-v1' };
const schema688: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema686 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema687 },
    source: { optional: false, schema: schema59 },
  },
};
const schema689: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    geometricCharacterIndices: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema690: JsonSchema = { kind: 'array', element: schema689 };
const schema691: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    frobeniusScalars: { optional: true, schema: schema21 },
    greenSigns: { optional: true, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeFrobeniusPullback: { optional: true, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema692: JsonSchema = { kind: 'array', element: schema691 };
const schema693: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema690 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema247 },
    springerSeries: { optional: false, schema: schema692 },
  },
};
const schema694: JsonSchema = { kind: 'array', element: schema693 };
const schema695: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-green-v1' };
const schema696: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    fakeDegrees: { optional: false, schema: schema311 },
    order: { optional: false, schema: schema3 },
    restrictions: { optional: false, schema: schema1 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema697: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema694 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema695 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema696 },
  },
};
const schema698: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema195 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema195 },
    scalar: { optional: false, schema: schema195 },
  },
};
const schema699: JsonSchema = { kind: 'array', element: schema698 };
const schema700: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema314 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema314 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema203 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema314 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema699 },
  },
};
const schema701: JsonSchema = { kind: 'array', element: schema700 };
const schema702: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema690 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema314 },
    greenIndices: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema701 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowSeries: { optional: false, schema: schema1 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema220 },
    springerSeries: { optional: false, schema: schema692 },
  },
};
const schema703: JsonSchema = { kind: 'array', element: schema702 };
const schema704: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-icc-v1' };
const schema705: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema311 },
    order: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema706: JsonSchema = { kind: 'array', element: schema705 };
const schema707: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema703 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema704 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema706 },
  },
};
const schema708: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema690 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema228 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema692 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema709: JsonSchema = { kind: 'array', element: schema708 };
const schema710: JsonSchema = {
  kind: 'record',
  fields: {
    centralizers: { optional: false, schema: schema1 },
    columnIndices: { optional: false, schema: schema1 },
    comparedEntries: { optional: false, schema: schema0 },
    comparedMatrixSha256: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    elementOrders: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    rowIndices: { optional: false, schema: schema1 },
    sha256: { optional: false, schema: schema3 },
    squareColumns: { optional: false, schema: schema1 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema711: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    columnNames: { optional: false, schema: schema7 },
    convention: { optional: false, schema: schema3 },
    epsilon4: { optional: false, schema: schema20 },
    polynomialVariable: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema712: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-values-v1' };
const schema713: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema709 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema710 },
    generator: { optional: false, schema: schema3 },
    himstedtControl: { optional: false, schema: schema711 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema712 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
    sourceOverlay: { optional: false, schema: schema345 },
  },
};
const schema714: JsonSchema = { kind: 'literal', value: 'identity' };
const schema715: JsonSchema = { kind: 'literal', value: 'reordered' };
const schema716: JsonSchema = { kind: 'literal', value: 'shear' };
const schema717: JsonSchema = { kind: 'literal', value: 'torus-shear' };
const schema718: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema714, schema715, schema716, schema432, schema433, schema717],
};
const schema719: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema718 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema720: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema616 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema718 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema721: JsonSchema = { kind: 'union', alternatives: [schema719, schema720] };
const schema722: JsonSchema = { kind: 'array', element: schema721 };
const schema723: JsonSchema = { kind: 'union', alternatives: [schema46, schema9] };
const schema724: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema473 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema723 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema725: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema473 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema616 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema723 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema726: JsonSchema = { kind: 'union', alternatives: [schema724, schema725] };
const schema727: JsonSchema = { kind: 'array', element: schema726 };
const schema728: JsonSchema = { kind: 'literal', value: 'chevie-so-four-levi-v1' };
const schema729: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema722 },
    coefficientDomain: { optional: false, schema: schema57 },
    controls: { optional: false, schema: schema727 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema728 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema730: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema731: JsonSchema = { kind: 'array', element: schema730 };
const schema732: JsonSchema = { kind: 'literal', value: 'spin-shear' };
const schema733: JsonSchema = { kind: 'literal', value: 'spin-reordered' };
const schema734: JsonSchema = { kind: 'union', alternatives: [schema9, schema732, schema733] };
const schema735: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema736: JsonSchema = { kind: 'array', element: schema735 };
const schema737: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema738: JsonSchema = {
  kind: 'record',
  fields: {
    classIndex: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema2 },
    normalizedCharacterTable: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema0 },
  },
};
const schema739: JsonSchema = { kind: 'array', element: schema738 };
const schema740: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema734 },
    fields: { optional: false, schema: schema736 },
    formal: { optional: false, schema: schema737 },
    rank: { optional: false, schema: schema0 },
    referenceDiagnostics: { optional: false, schema: schema739 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema741: JsonSchema = { kind: 'array', element: schema740 };
const schema742: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema743: JsonSchema = { kind: 'array', element: schema742 };
const schema744: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-class-metadata-v1' };
const schema745: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema741 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleGaps: { optional: false, schema: schema743 },
    schema: { optional: false, schema: schema744 },
    source: { optional: false, schema: schema59 },
  },
};
const schema746: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rawSourceElementOrders: { optional: false, schema: schema2 },
    rawSourceOrder: { optional: false, schema: schema0 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema747: JsonSchema = { kind: 'array', element: schema746 };
const schema748: JsonSchema = { kind: 'array', element: schema22 };
const schema749: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema750: JsonSchema = { kind: 'array', element: schema749 };
const schema751: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema9 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema747 },
    green: { optional: false, schema: schema314 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema748 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema750 },
    symbolDegeneracies: { optional: false, schema: schema748 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema752: JsonSchema = { kind: 'array', element: schema751 };
const schema753: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema754: JsonSchema = { kind: 'array', element: schema753 };
const schema755: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-values-v1' };
const schema756: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema752 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema169 },
    oracleGaps: { optional: false, schema: schema754 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema755 },
    source: { optional: false, schema: schema59 },
  },
};
const schema757: JsonSchema = { kind: 'union', alternatives: [schema9, schema71, schema153] };
const schema758: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema203 },
    order: { optional: false, schema: schema0 },
  },
};
const schema759: JsonSchema = { kind: 'array', element: schema758 };
const schema760: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema757 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema759 },
    springerSeries: { optional: false, schema: schema588 },
    untwistedComponents: { optional: false, schema: schema759 },
  },
};
const schema761: JsonSchema = { kind: 'array', element: schema760 };
const schema762: JsonSchema = { kind: 'literal', value: 'chevie-spin-class-records-v1' };
const schema763: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema761 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema762 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema764: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema765: JsonSchema = { kind: 'array', element: schema764 };
const schema766: JsonSchema = { kind: 'literal', value: 'halfspin-twist' };
const schema767: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema153, schema71, schema766],
};
const schema768: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema769: JsonSchema = { kind: 'array', element: schema768 };
const schema770: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    referenceDiagnostics: { optional: false, schema: schema769 },
    retainedClasses: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema597 },
  },
};
const schema771: JsonSchema = { kind: 'array', element: schema770 };
const schema772: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    components: { optional: false, schema: schema765 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema767 },
    fields: { optional: false, schema: schema771 },
    formal: { optional: false, schema: schema770 },
    orientation: { optional: false, schema: schema318 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema322 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema773: JsonSchema = { kind: 'array', element: schema772 };
const schema774: JsonSchema = { kind: 'literal', value: 'chevie-spin-d-class-metadata-v1' };
const schema775: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema773 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema774 },
    source: { optional: false, schema: schema59 },
  },
};
const schema776: JsonSchema = {
  kind: 'record',
  fields: {
    centerElementOrders: { optional: false, schema: schema2 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema777: JsonSchema = {
  kind: 'record',
  fields: {
    geometricComponent: { optional: false, schema: schema776 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rationalClassCount: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    sourceComponent: { optional: false, schema: schema776 },
  },
};
const schema778: JsonSchema = { kind: 'array', element: schema777 };
const schema779: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema778 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema757 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema780: JsonSchema = { kind: 'array', element: schema779 };
const schema781: JsonSchema = { kind: 'literal', value: 'chevie-spin-descent-v1' };
const schema782: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema780 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema781 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema783: JsonSchema = { kind: 'union', alternatives: [schema9, schema153] };
const schema784: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema785: JsonSchema = { kind: 'array', element: schema784 };
const schema786: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema783 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema785 },
    springerSeries: { optional: false, schema: schema588 },
    untwistedComponents: { optional: false, schema: schema785 },
  },
};
const schema787: JsonSchema = { kind: 'array', element: schema786 };
const schema788: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema787 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema105 },
    schema: { optional: false, schema: schema762 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema789: JsonSchema = { kind: 'union', alternatives: [schema153, schema9] };
const schema790: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema791: JsonSchema = { kind: 'array', element: schema790 };
const schema792: JsonSchema = {
  kind: 'record',
  fields: {
    classCount: { optional: false, schema: schema0 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema793: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    faithfulRetained: { optional: false, schema: schema8 },
    family: { optional: false, schema: schema789 },
    fieldBranch: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema791 },
    green: { optional: false, schema: schema314 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rawSourceRegular: { optional: false, schema: schema792 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema750 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema794: JsonSchema = { kind: 'array', element: schema793 };
const schema795: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    outer: { optional: false, schema: schema8 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema796: JsonSchema = { kind: 'array', element: schema795 };
const schema797: JsonSchema = { kind: 'literal', value: 'chevie-spin-values-v1' };
const schema798: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema794 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema796 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema797 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema799: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema338, schema67, schema66],
};
const schema800: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    effectiveComponentOrder: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema801: JsonSchema = { kind: 'array', element: schema800 };
const schema802: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema20 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    order: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema0 },
    relativeTwisted: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
  },
};
const schema803: JsonSchema = { kind: 'array', element: schema802 };
const schema804: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema799 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema801 },
    green: { optional: false, schema: schema314 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema803 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema805: JsonSchema = { kind: 'array', element: schema804 };
const schema806: JsonSchema = { kind: 'literal', value: 'chevie-split-a-center-values-v1' };
const schema807: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema805 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema806 },
    source: { optional: false, schema: schema42 },
  },
};
const schema808: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema65,
    schema338,
    schema339,
    schema482,
    schema484,
    schema485,
    schema487,
  ],
};
const schema809: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema810: JsonSchema = { kind: 'array', element: schema809 };
const schema811: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema812: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema808 },
    fields: { optional: false, schema: schema810 },
    formal: { optional: false, schema: schema811 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema813: JsonSchema = { kind: 'array', element: schema812 };
const schema814: JsonSchema = { kind: 'literal', value: 'chevie-split-a-class-metadata-v1' };
const schema815: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema813 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema814 },
    source: { optional: false, schema: schema59 },
  },
};
const schema816: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema310 },
    fakeDegree: { optional: false, schema: schema310 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema367 },
  },
};
const schema817: JsonSchema = { kind: 'array', element: schema816 };
const schema818: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema638 },
    characters: { optional: false, schema: schema817 },
    families: { optional: false, schema: schema627 },
    harishChandraSeries: { optional: false, schema: schema629 },
  },
};
const schema819: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rootPartitions: { optional: false, schema: schema2 },
  },
};
const schema820: JsonSchema = { kind: 'array', element: schema819 };
const schema821: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema314 },
    blocks: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema314 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema314 },
  },
};
const schema822: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema821 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema823: JsonSchema = { kind: 'array', element: schema822 };
const schema824: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema818 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema820 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema473 },
    series: { optional: false, schema: schema823 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema825: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema824 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema718 },
  },
};
const schema826: JsonSchema = { kind: 'array', element: schema825 };
const schema827: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema821 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema828: JsonSchema = { kind: 'array', element: schema827 };
const schema829: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema818 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema820 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema473 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema473 },
    series: { optional: false, schema: schema828 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema830: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema829 },
    family: { optional: false, schema: schema723 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema831: JsonSchema = { kind: 'array', element: schema830 };
const schema832: JsonSchema = { kind: 'literal', value: 'chevie-split-so-four-v1' };
const schema833: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema826 },
    controls: { optional: false, schema: schema831 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema832 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
    sourceOverlay: { optional: false, schema: schema345 },
  },
};
const schema834: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
  },
};
const schema835: JsonSchema = { kind: 'array', element: schema834 };
const schema836: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema837: JsonSchema = { kind: 'array', element: schema836 };
const schema838: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    adjointGreenRows: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema68 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema791 },
    green: { optional: false, schema: schema314 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema835 },
    springerSeries: { optional: false, schema: schema837 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema839: JsonSchema = { kind: 'array', element: schema838 };
const schema840: JsonSchema = { kind: 'literal', value: 'chevie-split-so-values-v1' };
const schema841: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema839 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema840 },
    source: { optional: false, schema: schema59 },
  },
};
const schema842: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema843: JsonSchema = { kind: 'array', element: schema842 };
const schema844: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema845: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema314 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    greenRowNames: { optional: false, schema: schema7 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema314 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema314 },
  },
};
const schema846: JsonSchema = { kind: 'array', element: schema845 };
const schema847: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema843 },
    closureCovers: { optional: false, schema: schema2 },
    datum: { optional: false, schema: schema844 },
    green: { optional: false, schema: schema314 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema846 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema848: JsonSchema = { kind: 'array', element: schema847 };
const schema849: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factors: { optional: false, schema: schema848 },
    fieldSize: { optional: false, schema: schema0 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    whole: { optional: false, schema: schema847 },
  },
};
const schema850: JsonSchema = { kind: 'array', element: schema849 };
const schema851: JsonSchema = { kind: 'literal', value: 'chevie-torus-tables-v1' };
const schema852: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema850 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema851 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema853: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema6 },
    fourier: { optional: false, schema: schema14 },
    gradedRegular: { optional: false, schema: schema6 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassNames: { optional: false, schema: schema7 },
    weylClassSizes: { optional: false, schema: schema7 },
    weylOrder: { optional: false, schema: schema3 },
  },
};
const schema854: JsonSchema = { kind: 'literal', value: '3D4-inverse' };
const schema855: JsonSchema = { kind: 'literal', value: '3D4sc-inverse' };
const schema856: JsonSchema = {
  kind: 'union',
  alternatives: [schema388, schema390, schema854, schema389, schema855],
};
const schema857: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema858: JsonSchema = { kind: 'array', element: schema857 };
const schema859: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema7 },
  },
};
const schema860: JsonSchema = { kind: 'array', element: schema859 };
const schema861: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: true, schema: schema497 },
    family: { optional: false, schema: schema856 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema858 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema860 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema862: JsonSchema = { kind: 'array', element: schema861 };
const schema863: JsonSchema = {
  kind: 'record',
  fields: {
    split: { optional: false, schema: schema3 },
    twisted: { optional: false, schema: schema3 },
  },
};
const schema864: JsonSchema = {
  kind: 'record',
  fields: {
    rho1: { optional: false, schema: schema3 },
    rho2: { optional: false, schema: schema3 },
  },
};
const schema865: JsonSchema = {
  kind: 'record',
  fields: {
    regularColumns: { optional: false, schema: schema863 },
    rowAlignment: { optional: false, schema: schema864 },
    sections: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema866: JsonSchema = { kind: 'literal', value: 'chevie-triality-values-v1' };
const schema867: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema853 },
    cases: { optional: false, schema: schema862 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReference: { optional: false, schema: schema865 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema866 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema868: JsonSchema = { kind: 'literal', value: 'vanishing' };
const schema869: JsonSchema = { kind: 'literal', value: 'boundary-remainder' };
const schema870: JsonSchema = { kind: 'union', alternatives: [schema868, schema869] };
const schema871: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema870 },
    row: { optional: false, schema: schema7 },
  },
};
const schema872: JsonSchema = { kind: 'array', element: schema871 };
const schema873: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema105 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema874: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema5 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema875: JsonSchema = {
  kind: 'record',
  fields: {
    '110:107': { optional: false, schema: schema873 },
    '110:108': { optional: false, schema: schema873 },
    '110:109': { optional: false, schema: schema873 },
    '110:110': { optional: false, schema: schema873 },
    '110:132': { optional: false, schema: schema873 },
    '110:133': { optional: false, schema: schema873 },
    '110:137': { optional: false, schema: schema873 },
    '110:138': { optional: false, schema: schema873 },
    '110:157': { optional: false, schema: schema873 },
    '110:158': { optional: false, schema: schema873 },
    '110:159': { optional: false, schema: schema873 },
    '110:16': { optional: false, schema: schema873 },
    '110:160': { optional: false, schema: schema873 },
    '110:164': { optional: false, schema: schema873 },
    '110:165': { optional: false, schema: schema873 },
    '110:17': { optional: false, schema: schema873 },
    '110:25': { optional: false, schema: schema873 },
    '110:26': { optional: false, schema: schema873 },
    '110:30': { optional: false, schema: schema873 },
    '110:31': { optional: false, schema: schema873 },
    '110:34': { optional: false, schema: schema873 },
    '110:35': { optional: false, schema: schema873 },
    '110:36': { optional: false, schema: schema873 },
    '110:37': { optional: false, schema: schema873 },
    '110:47': { optional: false, schema: schema873 },
    '110:48': { optional: false, schema: schema873 },
    '110:52': { optional: false, schema: schema873 },
    '110:53': { optional: false, schema: schema873 },
    '110:76': { optional: false, schema: schema873 },
    '110:77': { optional: false, schema: schema873 },
    '110:8': { optional: false, schema: schema873 },
    '110:81': { optional: false, schema: schema873 },
    '110:82': { optional: false, schema: schema873 },
    '110:84': { optional: false, schema: schema873 },
    '110:85': { optional: false, schema: schema873 },
    '110:89': { optional: false, schema: schema873 },
    '110:9': { optional: false, schema: schema873 },
    '110:90': { optional: false, schema: schema873 },
    '110:93': { optional: false, schema: schema873 },
    '110:94': { optional: false, schema: schema873 },
    '120:132': { optional: false, schema: schema874 },
    '120:133': { optional: false, schema: schema874 },
    '120:137': { optional: false, schema: schema873 },
    '120:138': { optional: false, schema: schema873 },
    '120:16': { optional: false, schema: schema873 },
    '120:17': { optional: false, schema: schema873 },
    '120:25': { optional: false, schema: schema873 },
    '120:26': { optional: false, schema: schema873 },
    '120:30': { optional: false, schema: schema873 },
    '120:31': { optional: false, schema: schema873 },
    '120:34': { optional: false, schema: schema873 },
    '120:35': { optional: false, schema: schema873 },
    '120:36': { optional: false, schema: schema873 },
    '120:37': { optional: false, schema: schema873 },
    '120:47': { optional: false, schema: schema873 },
    '120:48': { optional: false, schema: schema873 },
    '120:52': { optional: false, schema: schema873 },
    '120:53': { optional: false, schema: schema873 },
    '120:76': { optional: false, schema: schema873 },
    '120:77': { optional: false, schema: schema873 },
    '120:8': { optional: false, schema: schema873 },
    '120:9': { optional: false, schema: schema873 },
    '120:93': { optional: false, schema: schema873 },
    '120:94': { optional: false, schema: schema873 },
    '138:107': { optional: false, schema: schema873 },
    '138:108': { optional: false, schema: schema873 },
    '138:109': { optional: false, schema: schema873 },
    '138:110': { optional: false, schema: schema873 },
    '138:132': { optional: false, schema: schema873 },
    '138:133': { optional: false, schema: schema873 },
    '138:137': { optional: false, schema: schema873 },
    '138:138': { optional: false, schema: schema873 },
    '138:153': { optional: false, schema: schema874 },
    '138:154': { optional: false, schema: schema874 },
    '138:157': { optional: false, schema: schema873 },
    '138:158': { optional: false, schema: schema873 },
    '138:159': { optional: false, schema: schema873 },
    '138:16': { optional: false, schema: schema873 },
    '138:160': { optional: false, schema: schema873 },
    '138:164': { optional: false, schema: schema873 },
    '138:165': { optional: false, schema: schema873 },
    '138:17': { optional: false, schema: schema873 },
    '138:25': { optional: false, schema: schema873 },
    '138:26': { optional: false, schema: schema873 },
    '138:30': { optional: false, schema: schema873 },
    '138:31': { optional: false, schema: schema873 },
    '138:34': { optional: false, schema: schema873 },
    '138:35': { optional: false, schema: schema873 },
    '138:36': { optional: false, schema: schema873 },
    '138:37': { optional: false, schema: schema873 },
    '138:47': { optional: false, schema: schema873 },
    '138:48': { optional: false, schema: schema873 },
    '138:52': { optional: false, schema: schema873 },
    '138:53': { optional: false, schema: schema873 },
    '138:65': { optional: false, schema: schema873 },
    '138:66': { optional: false, schema: schema873 },
    '138:67': { optional: false, schema: schema873 },
    '138:68': { optional: false, schema: schema873 },
    '138:76': { optional: false, schema: schema873 },
    '138:77': { optional: false, schema: schema873 },
    '138:8': { optional: false, schema: schema873 },
    '138:81': { optional: false, schema: schema873 },
    '138:82': { optional: false, schema: schema873 },
    '138:84': { optional: false, schema: schema873 },
    '138:85': { optional: false, schema: schema873 },
    '138:89': { optional: false, schema: schema873 },
    '138:9': { optional: false, schema: schema873 },
    '138:90': { optional: false, schema: schema873 },
    '138:93': { optional: false, schema: schema873 },
    '138:94': { optional: false, schema: schema873 },
    '146:107': { optional: false, schema: schema873 },
    '146:108': { optional: false, schema: schema873 },
    '146:109': { optional: false, schema: schema873 },
    '146:110': { optional: false, schema: schema873 },
    '146:132': { optional: false, schema: schema873 },
    '146:133': { optional: false, schema: schema873 },
    '146:137': { optional: false, schema: schema873 },
    '146:138': { optional: false, schema: schema873 },
    '146:151': { optional: false, schema: schema873 },
    '146:152': { optional: false, schema: schema873 },
    '146:153': { optional: false, schema: schema873 },
    '146:154': { optional: false, schema: schema873 },
    '146:157': { optional: false, schema: schema873 },
    '146:158': { optional: false, schema: schema873 },
    '146:159': { optional: false, schema: schema873 },
    '146:16': { optional: false, schema: schema873 },
    '146:160': { optional: false, schema: schema873 },
    '146:164': { optional: false, schema: schema873 },
    '146:165': { optional: false, schema: schema873 },
    '146:17': { optional: false, schema: schema873 },
    '146:175': { optional: false, schema: schema873 },
    '146:176': { optional: false, schema: schema873 },
    '146:25': { optional: false, schema: schema873 },
    '146:26': { optional: false, schema: schema873 },
    '146:30': { optional: false, schema: schema873 },
    '146:31': { optional: false, schema: schema873 },
    '146:34': { optional: false, schema: schema873 },
    '146:35': { optional: false, schema: schema873 },
    '146:36': { optional: false, schema: schema873 },
    '146:37': { optional: false, schema: schema873 },
    '146:47': { optional: false, schema: schema873 },
    '146:48': { optional: false, schema: schema873 },
    '146:52': { optional: false, schema: schema873 },
    '146:53': { optional: false, schema: schema873 },
    '146:55': { optional: false, schema: schema873 },
    '146:56': { optional: false, schema: schema873 },
    '146:65': { optional: false, schema: schema873 },
    '146:66': { optional: false, schema: schema873 },
    '146:67': { optional: false, schema: schema873 },
    '146:68': { optional: false, schema: schema873 },
    '146:76': { optional: false, schema: schema873 },
    '146:77': { optional: false, schema: schema873 },
    '146:8': { optional: false, schema: schema873 },
    '146:81': { optional: false, schema: schema873 },
    '146:82': { optional: false, schema: schema873 },
    '146:84': { optional: false, schema: schema873 },
    '146:85': { optional: false, schema: schema873 },
    '146:89': { optional: false, schema: schema873 },
    '146:9': { optional: false, schema: schema873 },
    '146:90': { optional: false, schema: schema873 },
    '146:93': { optional: false, schema: schema873 },
    '146:94': { optional: false, schema: schema873 },
    '165:107': { optional: false, schema: schema873 },
    '165:108': { optional: false, schema: schema873 },
    '165:109': { optional: false, schema: schema873 },
    '165:110': { optional: false, schema: schema873 },
    '165:132': { optional: false, schema: schema873 },
    '165:133': { optional: false, schema: schema873 },
    '165:137': { optional: false, schema: schema873 },
    '165:138': { optional: false, schema: schema873 },
    '165:144': { optional: false, schema: schema874 },
    '165:145': { optional: false, schema: schema874 },
    '165:151': { optional: false, schema: schema873 },
    '165:152': { optional: false, schema: schema873 },
    '165:153': { optional: false, schema: schema873 },
    '165:154': { optional: false, schema: schema873 },
    '165:157': { optional: false, schema: schema873 },
    '165:158': { optional: false, schema: schema873 },
    '165:159': { optional: false, schema: schema873 },
    '165:16': { optional: false, schema: schema873 },
    '165:160': { optional: false, schema: schema873 },
    '165:164': { optional: false, schema: schema873 },
    '165:165': { optional: false, schema: schema873 },
    '165:17': { optional: false, schema: schema873 },
    '165:175': { optional: false, schema: schema873 },
    '165:176': { optional: false, schema: schema873 },
    '165:25': { optional: false, schema: schema873 },
    '165:26': { optional: false, schema: schema873 },
    '165:30': { optional: false, schema: schema873 },
    '165:31': { optional: false, schema: schema873 },
    '165:34': { optional: false, schema: schema873 },
    '165:35': { optional: false, schema: schema873 },
    '165:36': { optional: false, schema: schema873 },
    '165:37': { optional: false, schema: schema873 },
    '165:47': { optional: false, schema: schema873 },
    '165:48': { optional: false, schema: schema873 },
    '165:52': { optional: false, schema: schema873 },
    '165:53': { optional: false, schema: schema873 },
    '165:55': { optional: false, schema: schema873 },
    '165:56': { optional: false, schema: schema873 },
    '165:65': { optional: false, schema: schema873 },
    '165:66': { optional: false, schema: schema873 },
    '165:67': { optional: false, schema: schema873 },
    '165:68': { optional: false, schema: schema873 },
    '165:76': { optional: false, schema: schema873 },
    '165:77': { optional: false, schema: schema873 },
    '165:8': { optional: false, schema: schema873 },
    '165:81': { optional: false, schema: schema873 },
    '165:82': { optional: false, schema: schema873 },
    '165:84': { optional: false, schema: schema873 },
    '165:85': { optional: false, schema: schema873 },
    '165:89': { optional: false, schema: schema873 },
    '165:9': { optional: false, schema: schema873 },
    '165:90': { optional: false, schema: schema873 },
    '165:93': { optional: false, schema: schema873 },
    '165:94': { optional: false, schema: schema873 },
    '175:107': { optional: false, schema: schema873 },
    '175:108': { optional: false, schema: schema873 },
    '175:109': { optional: false, schema: schema873 },
    '175:110': { optional: false, schema: schema873 },
    '175:122': { optional: false, schema: schema873 },
    '175:123': { optional: false, schema: schema873 },
    '175:124': { optional: false, schema: schema873 },
    '175:125': { optional: false, schema: schema873 },
    '175:132': { optional: false, schema: schema873 },
    '175:133': { optional: false, schema: schema873 },
    '175:137': { optional: false, schema: schema873 },
    '175:138': { optional: false, schema: schema873 },
    '175:140': { optional: false, schema: schema874 },
    '175:141': { optional: false, schema: schema874 },
    '175:144': { optional: false, schema: schema873 },
    '175:145': { optional: false, schema: schema873 },
    '175:151': { optional: false, schema: schema873 },
    '175:152': { optional: false, schema: schema873 },
    '175:153': { optional: false, schema: schema873 },
    '175:154': { optional: false, schema: schema873 },
    '175:157': { optional: false, schema: schema873 },
    '175:158': { optional: false, schema: schema873 },
    '175:159': { optional: false, schema: schema873 },
    '175:16': { optional: false, schema: schema873 },
    '175:160': { optional: false, schema: schema873 },
    '175:164': { optional: false, schema: schema873 },
    '175:165': { optional: false, schema: schema873 },
    '175:17': { optional: false, schema: schema873 },
    '175:175': { optional: false, schema: schema873 },
    '175:176': { optional: false, schema: schema873 },
    '175:25': { optional: false, schema: schema873 },
    '175:26': { optional: false, schema: schema873 },
    '175:30': { optional: false, schema: schema873 },
    '175:31': { optional: false, schema: schema873 },
    '175:34': { optional: false, schema: schema873 },
    '175:35': { optional: false, schema: schema873 },
    '175:36': { optional: false, schema: schema873 },
    '175:37': { optional: false, schema: schema873 },
    '175:47': { optional: false, schema: schema873 },
    '175:48': { optional: false, schema: schema873 },
    '175:52': { optional: false, schema: schema873 },
    '175:53': { optional: false, schema: schema873 },
    '175:55': { optional: false, schema: schema873 },
    '175:56': { optional: false, schema: schema873 },
    '175:65': { optional: false, schema: schema873 },
    '175:66': { optional: false, schema: schema873 },
    '175:67': { optional: false, schema: schema873 },
    '175:68': { optional: false, schema: schema873 },
    '175:76': { optional: false, schema: schema873 },
    '175:77': { optional: false, schema: schema873 },
    '175:8': { optional: false, schema: schema873 },
    '175:81': { optional: false, schema: schema873 },
    '175:82': { optional: false, schema: schema873 },
    '175:84': { optional: false, schema: schema873 },
    '175:85': { optional: false, schema: schema873 },
    '175:89': { optional: false, schema: schema873 },
    '175:9': { optional: false, schema: schema873 },
    '175:90': { optional: false, schema: schema873 },
    '175:93': { optional: false, schema: schema873 },
    '175:94': { optional: false, schema: schema873 },
    '185:132': { optional: false, schema: schema873 },
    '185:133': { optional: false, schema: schema873 },
    '185:137': { optional: false, schema: schema873 },
    '185:138': { optional: false, schema: schema873 },
    '185:140': { optional: false, schema: schema873 },
    '185:141': { optional: false, schema: schema873 },
    '185:151': { optional: false, schema: schema873 },
    '185:152': { optional: false, schema: schema873 },
    '185:157': { optional: false, schema: schema873 },
    '185:158': { optional: false, schema: schema873 },
    '185:159': { optional: false, schema: schema873 },
    '185:16': { optional: false, schema: schema873 },
    '185:160': { optional: false, schema: schema873 },
    '185:17': { optional: false, schema: schema873 },
    '185:25': { optional: false, schema: schema873 },
    '185:26': { optional: false, schema: schema873 },
    '185:30': { optional: false, schema: schema873 },
    '185:31': { optional: false, schema: schema873 },
    '185:47': { optional: false, schema: schema873 },
    '185:48': { optional: false, schema: schema873 },
    '185:52': { optional: false, schema: schema873 },
    '185:53': { optional: false, schema: schema873 },
    '185:55': { optional: false, schema: schema873 },
    '185:56': { optional: false, schema: schema873 },
    '185:76': { optional: false, schema: schema873 },
    '185:77': { optional: false, schema: schema873 },
    '185:8': { optional: false, schema: schema873 },
    '185:81': { optional: false, schema: schema873 },
    '185:82': { optional: false, schema: schema873 },
    '185:89': { optional: false, schema: schema873 },
    '185:9': { optional: false, schema: schema873 },
    '185:90': { optional: false, schema: schema873 },
    '185:93': { optional: false, schema: schema873 },
    '185:94': { optional: false, schema: schema873 },
    '185:95': { optional: false, schema: schema873 },
    '185:96': { optional: false, schema: schema873 },
    '23:8': { optional: false, schema: schema873 },
    '23:9': { optional: false, schema: schema873 },
    '50:16': { optional: false, schema: schema873 },
    '50:17': { optional: false, schema: schema873 },
    '50:25': { optional: false, schema: schema873 },
    '50:26': { optional: false, schema: schema873 },
    '50:52': { optional: false, schema: schema873 },
    '50:53': { optional: false, schema: schema873 },
    '50:76': { optional: false, schema: schema873 },
    '50:77': { optional: false, schema: schema873 },
    '50:8': { optional: false, schema: schema873 },
    '50:9': { optional: false, schema: schema873 },
    '83:137': { optional: false, schema: schema873 },
    '83:138': { optional: false, schema: schema873 },
    '83:16': { optional: false, schema: schema873 },
    '83:17': { optional: false, schema: schema873 },
    '83:25': { optional: false, schema: schema873 },
    '83:26': { optional: false, schema: schema873 },
    '83:34': { optional: false, schema: schema873 },
    '83:35': { optional: false, schema: schema873 },
    '83:36': { optional: false, schema: schema873 },
    '83:37': { optional: false, schema: schema873 },
    '83:47': { optional: false, schema: schema873 },
    '83:48': { optional: false, schema: schema873 },
    '83:52': { optional: false, schema: schema873 },
    '83:53': { optional: false, schema: schema873 },
    '83:76': { optional: false, schema: schema873 },
    '83:77': { optional: false, schema: schema873 },
    '83:8': { optional: false, schema: schema873 },
    '83:9': { optional: false, schema: schema873 },
  },
};
const schema876: JsonSchema = {
  kind: 'record',
  fields: {
    base: { optional: false, schema: schema5 },
    coefficients: { optional: false, schema: schema6 },
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    negativeColumn: { optional: false, schema: schema0 },
    positive: { optional: false, schema: schema5 },
    positiveColumn: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
    regularFunction: { optional: false, schema: schema5 },
  },
};
const schema877: JsonSchema = {
  kind: 'record',
  fields: {
    pivot: { optional: false, schema: schema0 },
    row: { optional: false, schema: schema7 },
  },
};
const schema878: JsonSchema = { kind: 'array', element: schema877 };
const schema879: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema868 },
    row: { optional: false, schema: schema7 },
  },
};
const schema880: JsonSchema = { kind: 'array', element: schema879 };
const schema881: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema105 },
    heckeClass: { optional: false, schema: schema0 },
    minimumLength: { optional: false, schema: schema0 },
    negativeCycles: { optional: false, schema: schema1 },
    phiPartition: { optional: false, schema: schema1 },
    signedImages: { optional: false, schema: schema1 },
    word: { optional: false, schema: schema1 },
  },
};
const schema882: JsonSchema = { kind: 'array', element: schema881 };
const schema883: JsonSchema = {
  kind: 'record',
  fields: {
    actualCharacters: { optional: false, schema: schema0 },
    basisIndices: { optional: false, schema: schema1 },
    centralizers: { optional: false, schema: schema6 },
    characteristic: { optional: false, schema: schema0 },
    constraintRank: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    eligibleWordCount: { optional: false, schema: schema0 },
    equations: { optional: false, schema: schema872 },
    family: { optional: false, schema: schema123 },
    frames: { optional: false, schema: schema875 },
    geometryMode: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema2 },
    inversePivotMatrix: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonzeroRows: { optional: false, schema: schema0 },
    normalization: { optional: false, schema: schema1 },
    pivotColumns: { optional: false, schema: schema1 },
    principalCharacters: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regressionConstraintRank: { optional: false, schema: schema0 },
    regressionMatches: { optional: false, schema: schema1 },
    regressionSignedImages: { optional: false, schema: schema1 },
    regularAnchor: { optional: false, schema: schema876 },
    rref: { optional: false, schema: schema878 },
    selectedRows: { optional: false, schema: schema880 },
    status: { optional: false, schema: schema3 },
    width: { optional: false, schema: schema0 },
    words: { optional: false, schema: schema882 },
  },
};
const schema884: JsonSchema = { kind: 'array', element: schema883 };
const schema885: JsonSchema = { kind: 'literal', value: 'chevie-elliptic-comparison-v1' };
const schema886: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema884 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema885 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema887: JsonSchema = {
  kind: 'record',
  fields: {
    atTwo: { optional: false, schema: schema3 },
    polynomial: { optional: false, schema: schema5 },
    shiftedPolynomial: { optional: false, schema: schema5 },
  },
};
const schema888: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-search-v2' };
const schema889: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    candidatePairs: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema888 },
    relativeSigns: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
    steps: { optional: false, schema: schema105 },
    tracePairs: { optional: false, schema: schema105 },
    unresolved: { optional: false, schema: schema1 },
    width: { optional: false, schema: schema0 },
  },
};
const schema890: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    arithmeticRegression: { optional: false, schema: schema887 },
    characteristic: { optional: false, schema: schema0 },
    comparisonSearch: { optional: false, schema: schema889 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema2 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    omittedRows: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema891: JsonSchema = { kind: 'array', element: schema890 };
const schema892: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-reduction-v1' };
const schema893: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema891 },
    certificateRelation: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema892 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema894: JsonSchema = { kind: 'literal', value: 'gl-orbit' };
const schema895: JsonSchema = {
  kind: 'union',
  alternatives: [schema122, schema123, schema153, schema155, schema154, schema413, schema894],
};
const schema896: JsonSchema = { kind: 'literal', value: 'central-inverse' };
const schema897: JsonSchema = { kind: 'literal', value: 'central-shear' };
const schema898: JsonSchema = { kind: 'literal', value: 'central-four' };
const schema899: JsonSchema = {
  kind: 'union',
  alternatives: [schema419, schema715, schema716, schema896, schema897, schema898],
};
const schema900: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema475 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema895 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema899 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema901: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema475 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema895 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema616 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema613 },
    targetCharacters: { optional: false, schema: schema613 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema899 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema902: JsonSchema = { kind: 'union', alternatives: [schema900, schema901] };
const schema903: JsonSchema = { kind: 'array', element: schema902 };
const schema904: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema895 },
    kind: { optional: false, schema: schema255 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema899 },
  },
};
const schema905: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema895 },
    kind: { optional: false, schema: schema616 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema899 },
  },
};
const schema906: JsonSchema = { kind: 'union', alternatives: [schema904, schema905] };
const schema907: JsonSchema = { kind: 'array', element: schema906 };
const schema908: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-levi-v1' };
const schema909: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema903 },
    characteristicScope: { optional: false, schema: schema3 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    rejections: { optional: false, schema: schema907 },
    schema: { optional: false, schema: schema908 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema910: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema911: JsonSchema = { kind: 'array', element: schema910 };
const schema912: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema911 },
    characters: { optional: false, schema: schema640 },
    families: { optional: false, schema: schema627 },
    harishChandraSeries: { optional: false, schema: schema629 },
  },
};
const schema913: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    representatives: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema914: JsonSchema = { kind: 'array', element: schema913 };
const schema915: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema314 },
    blocks: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema314 },
    scalar: { optional: false, schema: schema314 },
  },
};
const schema916: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema915 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema917: JsonSchema = { kind: 'array', element: schema916 };
const schema918: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    adjointValueControl: { optional: false, schema: schema314 },
    catalog: { optional: false, schema: schema912 },
    classSizes: { optional: false, schema: schema311 },
    classes: { optional: false, schema: schema820 },
    closure: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: false, schema: schema914 },
    geometricClasses: { optional: false, schema: schema820 },
    green: { optional: false, schema: schema314 },
    localGreen: { optional: false, schema: schema314 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    nativeValuesError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    series: { optional: false, schema: schema917 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema314 },
  },
};
const schema919: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema918 },
    family: { optional: false, schema: schema895 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema899 },
  },
};
const schema920: JsonSchema = { kind: 'array', element: schema919 };
const schema921: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-v1' };
const schema922: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema920 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    schema: { optional: false, schema: schema921 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
    sourceOverlay: { optional: false, schema: schema345 },
  },
};
const schema923: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema154, schema155, schema153],
};
const schema924: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: true, schema: schema143 },
    unipotentError: { optional: true, schema: schema3 },
  },
};
const schema925: JsonSchema = { kind: 'array', element: schema924 };
const schema926: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema923 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema925 },
    springerSeries: { optional: false, schema: schema166 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema927: JsonSchema = { kind: 'array', element: schema926 };
const schema928: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema929: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema3 },
    reason: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema930: JsonSchema = { kind: 'tuple', elements: [schema928, schema929] };
const schema931: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-values-v1' };
const schema932: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema927 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema930 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema931 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
    symbolCases: { optional: false, schema: schema173 },
  },
};
const schema933: JsonSchema = {
  kind: 'record',
  fields: {
    componentClass: { optional: false, schema: schema0 },
    componentLabel: { optional: false, schema: schema3 },
    geometricClass: { optional: false, schema: schema0 },
    label: { optional: false, schema: schema3 },
  },
};
const schema934: JsonSchema = { kind: 'array', element: schema933 };
const schema935: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema153 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema934 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema588 },
  },
};
const schema936: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema937: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema22 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema938: JsonSchema = { kind: 'tuple', elements: [schema936, schema937] };
const schema939: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema153 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema934 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema938 },
  },
};
const schema940: JsonSchema = { kind: 'tuple', elements: [schema935, schema939] };
const schema941: JsonSchema = { kind: 'literal', value: 'chevie-twisted-spin-class-contrast-v1' };
const schema942: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema940 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema941 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema943: JsonSchema = { kind: 'union', alternatives: [schema67, schema66] };
const schema944: JsonSchema = {
  kind: 'record',
  fields: {
    characterPartitions: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema943 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    torusPartitions: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema48 },
  },
};
const schema945: JsonSchema = { kind: 'array', element: schema944 };
const schema946: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema945 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema947: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema338, schema339, schema432],
};
const schema948: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema384 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema947 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema949: JsonSchema = { kind: 'array', element: schema948 };
const schema950: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-a-v1' };
const schema951: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema949 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema950 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema952: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema10, schema11, schema12],
};
const schema953: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    characters: { optional: false, schema: schema411 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema952 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema954: JsonSchema = { kind: 'array', element: schema953 };
const schema955: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-bc-v1' };
const schema956: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema954 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema955 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema957: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema368 },
  },
};
const schema958: JsonSchema = { kind: 'array', element: schema957 };
const schema959: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema453,
    schema28,
    schema71,
    schema454,
  ],
};
const schema960: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    characters: { optional: false, schema: schema958 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema959 },
    harishChandraSeries: { optional: false, schema: schema271 },
    orientation: { optional: false, schema: schema318 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema961: JsonSchema = { kind: 'array', element: schema960 };
const schema962: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-d-v1' };
const schema963: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema961 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema962 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema964: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema965: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema966: JsonSchema = { kind: 'tuple', elements: [schema964, schema965] };
const schema967: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema968: JsonSchema = { kind: 'array', element: schema967 };
const schema969: JsonSchema = { kind: 'tuple', elements: [schema270, schema965, schema965] };
const schema970: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema966 },
    characters: { optional: false, schema: schema393 },
    degreeSpecializations: { optional: false, schema: schema968 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema391 },
    harishChandraSeries: { optional: false, schema: schema969 },
    orientation: { optional: false, schema: schema318 },
    parameters: { optional: false, schema: schema105 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacterParameters: { optional: false, schema: schema611 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema971: JsonSchema = { kind: 'array', element: schema970 };
const schema972: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-triality-v1' };
const schema973: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema971 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema972 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema974: JsonSchema = { kind: 'tuple', elements: [schema964, schema253] };
const schema975: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema153,
    schema154,
    schema155,
    schema413,
    schema414,
    schema504,
    schema415,
  ],
};
const schema976: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema974 },
    characters: { optional: false, schema: schema418 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema975 },
    harishChandraSeries: { optional: false, schema: schema271 },
    orientation: { optional: false, schema: schema318 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceAlmostSymbols: { optional: false, schema: schema54 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema423 },
  },
};
const schema977: JsonSchema = { kind: 'array', element: schema976 };
const schema978: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-twisted-d-v1',
};
const schema979: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema977 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema978 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema980: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema981: JsonSchema = { kind: 'array', element: schema980 };
const schema982: JsonSchema = {
  kind: 'union',
  alternatives: [schema514, schema515, schema516, schema517],
};
const schema983: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema981 },
    characters: { optional: false, schema: schema384 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema982 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema984: JsonSchema = { kind: 'array', element: schema983 };
const schema985: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-unitary-v1' };
const schema986: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema984 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema985 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema987: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema66, schema65, schema338, schema10, schema11, schema12],
};
const schema988: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema436 },
    family: { optional: false, schema: schema987 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
  },
};
const schema989: JsonSchema = { kind: 'array', element: schema988 };
const schema990: JsonSchema = { kind: 'literal', value: 'chevie-geometric-classes-v1' };
const schema991: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema989 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema990 },
    source: { optional: false, schema: schema59 },
  },
};
const schema992: JsonSchema = {
  kind: 'record',
  fields: {
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
  },
};
const schema993: JsonSchema = { kind: 'array', element: schema992 };
const schema994: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema993 },
    springerSeries: { optional: false, schema: schema597 },
  },
};
const schema995: JsonSchema = { kind: 'array', element: schema994 };
const schema996: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema993 },
    springerSeries: { optional: false, schema: schema597 },
  },
};
const schema997: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema731 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema524 },
    fields: { optional: false, schema: schema995 },
    formal: { optional: false, schema: schema996 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema998: JsonSchema = { kind: 'array', element: schema997 };
const schema999: JsonSchema = { kind: 'literal', value: 'chevie-unitary-class-metadata-v1' };
const schema1000: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema998 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema999 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1001: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema1002: JsonSchema = { kind: 'array', element: schema1001 };
const schema1003: JsonSchema = { kind: 'array', element: schema1002 };
const schema1004: JsonSchema = { kind: 'literal', value: 'hc' };
const schema1005: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1003 },
    factors: { optional: false, schema: schema536 },
    family: { optional: false, schema: schema982 },
    groupCharacters: { optional: false, schema: schema1002 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema1004 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
  },
};
const schema1006: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1003 },
    factors: { optional: false, schema: schema536 },
    family: { optional: false, schema: schema982 },
    groupCharacters: { optional: false, schema: schema1002 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema616 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema341 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema22 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema1007: JsonSchema = { kind: 'union', alternatives: [schema1005, schema1006] };
const schema1008: JsonSchema = { kind: 'array', element: schema1007 };
const schema1009: JsonSchema = { kind: 'literal', value: 'chevie-unitary-levi-v1' };
const schema1010: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1008 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1009 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema346 },
  },
};
const schema1011: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema311 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema982 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema801 },
    green: { optional: false, schema: schema314 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema314 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema314 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema803 },
    unipotent: { optional: false, schema: schema314 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema1012: JsonSchema = { kind: 'array', element: schema1011 };
const schema1013: JsonSchema = { kind: 'literal', value: 'chevie-unitary-values-v1' };
const schema1014: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1012 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema330 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1013 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
export const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap, JsonSchema>> = {
  'classical-bc-extensions.json': schema43,
  'classical-bc-higher.json': schema60,
  'classical-bc.json': schema64,
  'classical-characteristic-two.json': schema90,
  'classical-class-metadata.json': schema99,
  'classical-d-eight-p2.json': schema115,
  'classical-d.json': schema121,
  'classical-field-metadata.json': schema137,
  'classical-sp.json': schema151,
  'even-twisted-d-higher.json': schema174,
  'even-twisted-d-rank-eight.json': schema186,
  'even-twisted-d-values.json': schema192,
  'f4-bad-class-metadata.json': schema212,
  'f4-bad-green-icc.json': schema226,
  'f4-bad-unipotent-values.json': schema232,
  'f4-class-metadata.json': schema243,
  'f4-green-icc.json': schema252,
  'f4-unipotent.json': schema279,
  'g2-characteristic2.json': schema288,
  'g2-characteristic3.json': schema295,
  'g2-good.json': schema298,
  'gspin-values.json': schema307,
  'half-spin-values.json': schema334,
  'harish-chandra-a.json': schema347,
  'harish-chandra-bc.json': schema364,
  'harish-chandra-d.json': schema381,
  'harish-chandra-triality.json': schema409,
  'harish-chandra-twisted-d.json': schema427,
  'icc-a.json': schema440,
  'icc-bc.json': schema452,
  'icc-d.json': schema467,
  'icc-half-spin-twisted.json': schema481,
  'icc-split-a-center.json': schema494,
  'icc-triality.json': schema503,
  'icc-twisted-d.json': schema513,
  'icc-unitary-a.json': schema530,
  'lusztig-a.json': schema534,
  'lusztig-bc.json': schema543,
  'lusztig-d.json': schema554,
  'lusztig-triality-a2.json': schema564,
  'lusztig-triality.json': schema576,
  'lusztig-twisted-d.json': schema583,
  'odd-isogeny-inventory.json': schema592,
  'odd-orthogonal-classes.json': schema600,
  'product-levi.json': schema621,
  'products.json': schema660,
  'rank-one-values.json': schema667,
  'ree-f4-characters.json': schema676,
  'ree-f4-class-metadata.json': schema688,
  'ree-f4-green.json': schema697,
  'ree-f4-icc.json': schema707,
  'ree-f4-values.json': schema713,
  'so-four-levi.json': schema729,
  'spin-b-class-metadata.json': schema745,
  'spin-b-values.json': schema756,
  'spin-class-records.json': schema763,
  'spin-d-class-metadata.json': schema775,
  'spin-descent.json': schema782,
  'spin-field-contrast.json': schema788,
  'spin-values.json': schema798,
  'split-a-center-values.json': schema807,
  'split-a-class-metadata.json': schema815,
  'split-so-four.json': schema833,
  'split-so-values.json': schema841,
  'torus-tables.json': schema852,
  'triality-values.json': schema867,
  'twisted-d-elliptic.json': schema886,
  'twisted-d-reduction.json': schema893,
  'twisted-d-two-levi.json': schema909,
  'twisted-d-two.json': schema922,
  'twisted-d-values.json': schema932,
  'twisted-spin-classes.json': schema942,
  'type-a-higher.json': schema946,
  'type-a.json': schema946,
  'unipotent-characters-a.json': schema951,
  'unipotent-characters-bc.json': schema956,
  'unipotent-characters-d.json': schema963,
  'unipotent-characters-triality.json': schema973,
  'unipotent-characters-twisted-d.json': schema979,
  'unipotent-characters-unitary.json': schema986,
  'unipotent-classes.json': schema991,
  'unitary-class-metadata.json': schema1000,
  'unitary-levi.json': schema1010,
  'unitary-values.json': schema1014,
};
