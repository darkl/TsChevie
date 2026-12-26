import ts from 'typescript';
import { sourceIssues, type QualityIssue } from './source-quality.ts';

/** Only the installed-package contracts test deliberate type errors. */
function packageContract(path: string): boolean {
  const file = path.replaceAll('\\', '/');
  return /(?:^|\/)test\/package-(?:smoke|declarations(?:\/[a-zA-Z]+\.contract)?)\.ts$/.test(file);
}

/** Reject catch-all annotations and suppression comments in checked tooling and tests. */
export function toolingTypeIssues(file: string, text: string): QualityIssue[] {
  const issues = sourceIssues(file, text, false).filter((issue) =>
    ['precise types', 'explicit parameter type'].includes(issue.rule),
  );
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    text,
  );
  for (let token = scanner.scan(); token !== ts.SyntaxKind.EndOfFileToken; token = scanner.scan()) {
    if (
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia
    ) {
      const comment = scanner.getTokenText();
      const negativePackageTest = packageContract(file) && /@ts-expect-error\s+\S/.test(comment);
      if (/@ts-(ignore|nocheck|expect-error)\b/.test(comment) && !negativePackageTest) {
        issues.push({
          file,
          line: source.getLineAndCharacterOfPosition(scanner.getTokenPos()).line + 1,
          rule: 'checked TypeScript without suppressions',
        });
      }
    }
  }
  return issues;
}

function containsAny(
  type: ts.Type,
  checker: ts.TypeChecker,
  seen: Set<ts.Type> = new Set(),
): boolean {
  if (seen.has(type)) {
    return false;
  }
  seen.add(type);
  if ((type.flags & ts.TypeFlags.Any) !== 0) {
    return true;
  }
  if (type.isUnionOrIntersection()) {
    return type.types.some((part) => containsAny(part, checker, seen));
  }
  if (
    (type.flags & ts.TypeFlags.Object) !== 0 &&
    'objectFlags' in type &&
    ((type.objectFlags as ts.ObjectFlags) & ts.ObjectFlags.Reference) !== 0
  ) {
    return checker
      .getTypeArguments(type as ts.TypeReference)
      .some((part) => containsAny(part, checker, seen));
  }
  return false;
}

function expectedPackageError(source: ts.SourceFile, node: ts.Node): boolean {
  if (!packageContract(source.fileName)) {
    return false;
  }
  let statement = node;
  while (!ts.isStatement(statement) && statement.parent !== undefined) {
    statement = statement.parent;
  }
  return (ts.getLeadingCommentRanges(source.text, statement.getFullStart()) ?? []).some((range) =>
    /@ts-expect-error\s+\S/.test(source.text.slice(range.pos, range.end)),
  );
}

/** Find untyped call results, allowing an explicitly captured and subsequently narrowed boundary. */
export function inferredToolingIssues(
  program: ts.Program,
  files: readonly string[],
): QualityIssue[] {
  const checker = program.getTypeChecker(),
    issues: QualityIssue[] = [];
  for (const file of files) {
    const source = program.getSourceFile(file);
    if (source === undefined) {
      continue;
    }
    const visit = (node: ts.Node): void => {
      if (
        (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
        containsAny(checker.getTypeAtLocation(node), checker) &&
        !expectedPackageError(source, node)
      ) {
        let parent = node.parent;
        if (ts.isAwaitExpression(parent)) {
          parent = parent.parent;
        }
        const contextual = checker.getContextualType(node);
        let captured =
          ts.isNewExpression(node) && contextual !== undefined && !containsAny(contextual, checker);
        if (ts.isVariableDeclaration(parent) && parent.type !== undefined) {
          const type = checker.getTypeFromTypeNode(parent.type);
          captured =
            captured ||
            type.flags === ts.TypeFlags.Unknown ||
            ((checker.isArrayType(type) || checker.isTupleType(type)) &&
              checker
                .getTypeArguments(type as ts.TypeReference)
                .every((item) => item.flags === ts.TypeFlags.Unknown));
        }
        if (!captured) {
          issues.push({
            file,
            line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
            rule: 'precise inferred tooling result',
          });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return issues;
}

/** Run the same strict no-emit diagnostics as tsc on the program used by the type audit. */
export function checkToolingDiagnostics(program: ts.Program): void {
  const diagnostics = ts.getPreEmitDiagnostics(program);

  if (diagnostics.length !== 0) {
    const host: ts.FormatDiagnosticsHost = {
      getCanonicalFileName: (file: string): string => file,
      getCurrentDirectory: (): string => program.getCurrentDirectory(),
      getNewLine: (): string => ts.sys.newLine,
    };
    throw new Error(ts.formatDiagnostics(diagnostics, host));
  }
}
