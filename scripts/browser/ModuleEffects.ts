import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import ts from 'typescript';

/** Only simple data and function definitions qualify. Keep calls, property
 * reads, spreads, computed names, assignments and unfamiliar syntax visible. */
function inert(expression: ts.Expression): boolean {
  if (
    ts.isIdentifier(expression) ||
    ts.isLiteralExpression(expression) ||
    ts.isArrowFunction(expression) ||
    ts.isFunctionExpression(expression) ||
    expression.kind === ts.SyntaxKind.TrueKeyword ||
    expression.kind === ts.SyntaxKind.FalseKeyword ||
    expression.kind === ts.SyntaxKind.NullKeyword
  ) {
    return true;
  }
  if (ts.isPrefixUnaryExpression(expression) && expression.operator === ts.SyntaxKind.MinusToken) {
    return ts.isNumericLiteral(expression.operand) || ts.isBigIntLiteral(expression.operand);
  }
  if (ts.isArrayLiteralExpression(expression)) {
    return expression.elements.every(inert);
  }
  if (ts.isObjectLiteralExpression(expression)) {
    return expression.properties.every(
      (p) =>
        ts.isShorthandPropertyAssignment(p) ||
        (ts.isPropertyAssignment(p) && !ts.isComputedPropertyName(p.name) && inert(p.initializer)),
    );
  }
  return false;
}

function declarationOnly(statement: ts.Statement): boolean {
  if (ts.isImportDeclaration(statement)) {
    if (
      !statement.importClause ||
      (!statement.importClause.name &&
        statement.importClause.namedBindings &&
        ts.isNamedImports(statement.importClause.namedBindings) &&
        statement.importClause.namedBindings.elements.length === 0)
    ) {
      throw new Error('Bare imports need an explicit initialization dependency audit');
    }
    return true;
  }
  if (ts.isExportDeclaration(statement) || ts.isFunctionDeclaration(statement)) {
    return true;
  }
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.every(
      (d) => ts.isIdentifier(d.name) && (!d.initializer || inert(d.initializer)),
    );
  }
  if (ts.isClassDeclaration(statement)) {
    return (
      !statement.heritageClauses &&
      statement.members.every(
        (m) =>
          !ts.isClassStaticBlockDeclaration(m) &&
          (!m.name || !ts.isComputedPropertyName(m.name)) &&
          !(
            ts.isPropertyDeclaration(m) &&
            m.modifiers?.some((mod) => mod.kind === ts.SyntaxKind.StaticKeyword)
          ),
      )
    );
  }
  return false;
}

/** Check the emitted ESM, including any statements introduced by the compiler. */
export function mayInitialize(file: string, text: string): boolean {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  try {
    return !source.statements.map(declarationOnly).every(Boolean);
  } catch (error) {
    throw new Error('Module audit failed for ' + file, { cause: error });
  }
}

/**
 * Scope tree-shaking metadata to the compiled library. Each build derives a
 * positive list of files with possible initialization, including future modules.
 * There is no registration protocol across files. Providers are explicit
 * value imports, and a bare import is a build failure pending a new audit.
 */
export function writeModuleEffects(directory: string): void {
  const files = readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.js'))
    .sort();
  const sideEffects = files
    .filter((file) => mayInitialize(file, readFileSync(join(directory, file), 'utf8')))
    .map((file) => './' + file.split(sep).join('/'));
  writeFileSync(
    join(directory, 'package.json'),
    JSON.stringify({ type: 'module', sideEffects }, null, 2) + '\n',
  );
  console.log(
    'ESM initialization audit:',
    sideEffects.length,
    'retained of',
    files.length,
    'modules',
  );
}
