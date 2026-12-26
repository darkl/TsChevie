import { relative, resolve } from 'node:path';
import ts from 'typescript';
import { readPackageManifest } from './PackageManifest.ts';
type AuditNode = ts.Node & {
  name?: ts.DeclarationName;
  body?: ts.ConciseBody;
  jsDoc?: readonly ts.JSDoc[];
  members?: readonly ts.Node[];
};

const isPrivate = (node: AuditNode) =>
  (node.name && ts.isPrivateIdentifier(node.name)) ||
  (ts.canHaveModifiers(node) &&
    ts
      .getModifiers(node)
      ?.some(
        (m: { kind: ts.SyntaxKind }) =>
          m.kind === ts.SyntaxKind.PrivateKeyword || m.kind === ts.SyntaxKind.ProtectedKeyword,
      ));
const commentText = (node: AuditNode) =>
  node.jsDoc
    ?.map((doc) => {
      if (typeof doc.comment === 'string') {
        return doc.comment;
      } else {
        return doc.comment?.map((part) => part.text ?? part.getText()).join('');
      }
    })
    .join(' ')
    .trim();
const isCallableMember = (node: ts.Node, checker: ts.TypeChecker) =>
  ts.isMethodDeclaration(node) ||
  ts.isMethodSignature(node) ||
  ts.isConstructorDeclaration(node) ||
  ts.isGetAccessorDeclaration(node) ||
  ts.isSetAccessorDeclaration(node) ||
  ts.isCallSignatureDeclaration(node) ||
  ts.isConstructSignatureDeclaration(node) ||
  ((ts.isPropertySignature(node) || ts.isPropertyDeclaration(node)) &&
    checker.getTypeAtLocation(node).getCallSignatures().length > 0);

/** Follow every package entry point, including aliases and inherited callable members. */
export function auditDocumentation(root: string, source: boolean = false) {
  const config = readPackageManifest(root);
  const entries = Object.entries(config.exports).map(([entry, target]) => {
    let path = target.types;
    if (source) {
      path = path.replace('./dist/', './src/').replace(/\.d\.ts$/, '.ts');
    }
    return [entry, resolve(root, path)] as const;
  });
  const program = ts.createProgram(
    entries.map(([, file]) => file),
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      strict: true,
      skipLibCheck: true,
    },
  );
  const checker = program.getTypeChecker();
  const issues: string[] = [],
    checked = new Set(),
    callables = new Set(),
    exports: Record<string, string[]> = {},
    rootValues: string[] = [],
    documentation: {
      label: string;
      summary: string | undefined;
      hover: string;
      examples: (string | undefined)[];
    }[] = [];
  const check = (node: AuditNode, label: string, callable = false) => {
    const key = node.getSourceFile().fileName + ':' + node.pos;
    if (checked.has(key)) {
      return;
    }
    checked.add(key);
    if (callable) {
      callables.add(key);
    }
    let target;
    if (ts.isVariableDeclaration(node)) {
      target = node.parent.parent;
    } else {
      target = node;
    }
    const own = commentText(target);
    let signature;
    if (ts.isFunctionLike(node)) {
      signature = checker.getSignatureFromDeclaration(node);
    } else {
      signature = undefined;
    }
    let symbol;
    if (node.name) {
      symbol = checker.getSymbolAtLocation(node.name);
    } else {
      symbol = undefined;
    }
    const hover =
      signature?.getDocumentationComment(checker) ?? symbol?.getDocumentationComment(checker) ?? [];
    documentation.push({
      label,
      summary: own,
      hover: ts.displayPartsToString(hover),
      examples: ts
        .getJSDocTags(target)
        .filter((t) => t.tagName.text === 'example')
        .map((t) =>
          typeof t.comment === 'string'
            ? t.comment
            : t.comment?.map((p) => p.text ?? p.getText()).join(''),
        ),
    });
    if (!own || !ts.displayPartsToString(hover).trim()) {
      issues.push(
        relative(root, node.getSourceFile().fileName) +
          ':' +
          (node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1) +
          ' ' +
          label,
      );
    }
  };
  const checkMember = (member: AuditNode, label: string, siblings: readonly AuditNode[]) => {
    if (isPrivate(member) || !isCallableMember(member, checker)) {
      return;
    }
    let name;
    if (ts.isConstructorDeclaration(member)) {
      name = 'constructor';
    } else {
      name = member.name?.getText() ?? '(call)';
    }
    // Implementation signatures disappear from .d.ts; every exposed overload needs its own comment.
    if (
      member.body &&
      siblings.some(
        (m: AuditNode) =>
          m !== member &&
          m.kind === member.kind &&
          !m.body &&
          (ts.isConstructorDeclaration(m) || m.name?.getText() === name),
      )
    ) {
      return;
    }
    check(member, label + '.' + name, true);
  };
  for (const [entry, file] of entries) {
    const sf = program.getSourceFile(file);
    if (!sf) {
      throw new Error('Missing entry point ' + file);
    }
    const module = checker.getSymbolAtLocation(sf);
    if (!module) {
      throw new Error('Missing module ' + file);
    }
    const publicSymbols = checker.getExportsOfModule(module);
    exports[entry] = publicSymbols.map((symbol) => symbol.name).sort();
    for (const exported of publicSymbols) {
      let symbol;
      if (exported.flags & ts.SymbolFlags.Alias) {
        symbol = checker.getAliasedSymbol(exported);
      } else {
        symbol = exported;
      }
      // A class may be re-exported with "type". Only runtime bindings
      // can be imported by the executable JSDoc examples.
      if (
        entry === '.' &&
        (symbol.flags & ts.SymbolFlags.Value) !== 0 &&
        !exported.declarations?.some(ts.isTypeOnlyExportDeclaration)
      ) {
        rootValues.push(exported.name);
      }
      for (const node of symbol.declarations ?? []) {
        if (ts.isFunctionDeclaration(node)) {
          if (
            node.body &&
            (symbol.declarations ?? []).some((d) => ts.isFunctionDeclaration(d) && !d.body)
          ) {
            continue;
          }
          check(node, exported.name, true);
        } else {
          check(
            node,
            exported.name,
            ts.isVariableDeclaration(node) &&
              checker.getTypeAtLocation(node).getCallSignatures().length > 0,
          );
        }
        if (ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) {
          for (const member of node.members) {
            checkMember(member, exported.name, node.members);
          }
          // Include inherited methods and callable properties, also through mapped utility types.
          for (const member of checker.getDeclaredTypeOfSymbol(symbol).getProperties()) {
            for (const declaration of member.declarations ?? []) {
              let siblings: readonly AuditNode[] = [];
              if ('members' in declaration.parent) {
                siblings = declaration.parent.members as readonly AuditNode[];
              }
              checkMember(declaration, exported.name, siblings);
            }
          }
        }
      }
    }
  }
  if (issues.length) {
    throw new Error('Missing declaration-visible documentation:\n' + issues.join('\n'));
  }
  return {
    exports,
    rootValues: rootValues.sort(),
    declarations: checked.size,
    callables: callables.size,
    documentation,
  };
}
