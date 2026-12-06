import ts from 'typescript';

export interface NativeSyntaxIssue {
  readonly line: number;
  readonly syntax: string;
}

function runtimeNamespace(node: ts.ModuleDeclaration): boolean {
  if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword)) {
    return false;
  }
  if (!node.body) {
    return false;
  }
  if (ts.isModuleDeclaration(node.body)) {
    return runtimeNamespace(node.body);
  }
  if (!ts.isModuleBlock(node.body)) {
    return false;
  }
  return node.body.statements.some((statement) => {
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
      return false;
    }
    if (ts.isModuleDeclaration(statement)) {
      return runtimeNamespace(statement);
    }
    if (ts.isImportDeclaration(statement)) {
      return statement.importClause?.isTypeOnly !== true;
    }
    return !ts.isExportDeclaration(statement) || !statement.isTypeOnly;
  });
}

/** Find syntax that needs code generation rather than Node's native type stripping. */
export function nativeSyntaxIssues(file: string, text: string): NativeSyntaxIssue[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const issues: NativeSyntaxIssue[] = [];
  const report = (node: ts.Node, syntax: string): void => {
    issues.push({
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
      syntax,
    });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isEnumDeclaration(node)) {
      report(node, 'enum');
    }
    if (ts.isModuleDeclaration(node) && runtimeNamespace(node)) {
      report(node, 'runtime namespace');
    }
    if (
      ts.isImportEqualsDeclaration(node) ||
      (ts.isExportAssignment(node) && node.isExportEquals)
    ) {
      report(node, 'CommonJS TypeScript assignment');
    }
    if (ts.isTypeAssertionExpression(node)) {
      report(node, 'angle-bracket assertion');
    }
    if (
      ts.isParameter(node) &&
      ts.isConstructorDeclaration(node.parent) &&
      node.modifiers?.some((modifier) =>
        [
          ts.SyntaxKind.ReadonlyKeyword,
          ts.SyntaxKind.PrivateKeyword,
          ts.SyntaxKind.ProtectedKeyword,
          ts.SyntaxKind.PublicKeyword,
        ].includes(modifier.kind),
      )
    ) {
      report(node, 'constructor parameter property');
    }
    if (ts.canHaveDecorators(node) && (ts.getDecorators(node)?.length ?? 0) > 0) {
      report(node, 'decorator');
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return issues;
}
