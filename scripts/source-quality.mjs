import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export function typescriptFiles(directory) {
  const files = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...typescriptFiles(path));
    } else if (entry.name.endsWith('.ts')) {
      files.push(path);
    }
  }

  return files;
}

function isPrivate(node) {
  return (
    (node.name && ts.isPrivateIdentifier(node.name)) ||
    node.modifiers?.some(
      (modifier) =>
        modifier.kind === ts.SyntaxKind.PrivateKeyword ||
        modifier.kind === ts.SyntaxKind.ProtectedKeyword,
    )
  );
}

function simpleLambda(conditional) {
  let parent = conditional.parent;

  while (parent && !ts.isFunctionLike(parent)) {
    parent = parent.parent;
  }

  if (!parent || !ts.isArrowFunction(parent) || ts.isBlock(parent.body)) {
    return false;
  }

  if (parent.body.getText().replace(/\s+/g, ' ').length > 100) {
    return false;
  }

  let count = 0;
  const visit = (node) => {
    if (ts.isConditionalExpression(node)) {
      count++;
    }

    ts.forEachChild(node, visit);
  };
  visit(parent.body);

  return count === 1;
}

/** Parse types rather than matching words in comments, property names or runtime Object calls. */
export function sourceIssues(file, text, checkStyle = true) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const issues = [];
  const report = (node, rule) => {
    const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    issues.push({ file, line, rule });
  };
  const requireBlock = (node) => {
    if (!ts.isBlock(node)) {
      report(node, 'control-flow braces');
    }
  };
  const visit = (node) => {
    if (
      node.kind === ts.SyntaxKind.AnyKeyword ||
      node.kind === ts.SyntaxKind.ObjectKeyword ||
      (ts.isTypeLiteralNode(node) && node.members.length === 0) ||
      (ts.isTypeReferenceNode(node) &&
        ['Object', 'Function', 'String', 'Number', 'Boolean', 'Symbol', 'BigInt'].includes(
          node.typeName.getText(),
        )) ||
      (ts.isInterfaceDeclaration(node) && node.members.length === 0 && !node.heritageClauses)
    ) {
      report(node, 'precise types');
    }

    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node)
    ) {
      for (const parameter of node.parameters) {
        if (!parameter.type) {
          report(parameter, 'explicit parameter type');
        }
      }
    }

    // Untyped inputs and explicitly captured foreign results must be narrowed before use.
    if (node.kind === ts.SyntaxKind.UnknownKeyword) {
      let boundary = node.parent;

      while (boundary && ts.isTypeNode(boundary)) {
        boundary = boundary.parent;
      }

      const capturedResult =
        boundary &&
        ts.isVariableDeclaration(boundary) &&
        boundary.type === node &&
        boundary.initializer &&
        (ts.isCallExpression(boundary.initializer) || ts.isAwaitExpression(boundary.initializer));

      if (!boundary || (!ts.isParameter(boundary) && !capturedResult)) {
        report(node, 'unknown input boundary');
      }
    }

    if (
      (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
      node.expression.getText() === 'Array' &&
      (node.typeArguments?.length ?? 0) === 0
    ) {
      report(node, 'typed array construction');
    }

    if (checkStyle) {
      if (ts.isIfStatement(node)) {
        requireBlock(node.thenStatement);

        // An else-if chain keeps a braced body on each condition.
        if (node.elseStatement && !ts.isIfStatement(node.elseStatement)) {
          requireBlock(node.elseStatement);
        }
      }

      if (
        ts.isForStatement(node) ||
        ts.isForOfStatement(node) ||
        ts.isForInStatement(node) ||
        ts.isWhileStatement(node) ||
        ts.isDoStatement(node)
      ) {
        requireBlock(node.statement);
      }

      if (ts.isConditionalExpression(node) && !simpleLambda(node)) {
        report(node, 'if/else outside simple lambdas');
      }
    }

    ts.forEachChild(node, visit);
  };
  visit(source);

  return issues;
}

/** Audit public signatures, inferred types and typed control flow throughout the source tree. */
export function publicTypeIssues(root) {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const entries = Object.values(manifest.exports).map((target) =>
    resolve(root, target.types.replace('./dist/', './src/').replace(/\.d\.ts$/, '.ts')),
  );
  const program = ts.createProgram(typescriptFiles(join(root, 'src')), {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    strict: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const seen = new Set();
  const issues = [];
  const report = (node, rule) => {
    const source = node.getSourceFile();
    const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    issues.push({ file: relative(root, source.fileName), line, rule });
  };
  const signature = (node) => {
    if (!node?.parameters || seen.has(node) || isPrivate(node)) {
      return;
    }

    seen.add(node);

    for (const parameter of node.parameters) {
      if (!parameter.type) {
        report(parameter, 'explicit public parameter type');
      }
    }

    if (!ts.isConstructorDeclaration(node) && !ts.isSetAccessorDeclaration(node) && !node.type) {
      report(node, 'explicit public return type');
    }
  };
  const member = (node) => {
    if (isPrivate(node)) {
      return;
    }

    signature(node);

    if (ts.isPropertyDeclaration(node) || ts.isPropertySignature(node)) {
      for (const call of checker.getTypeAtLocation(node).getCallSignatures()) {
        signature(call.declaration);
      }
    }
  };

  for (const file of entries) {
    const source = program.getSourceFile(file);
    const module = checker.getSymbolAtLocation(source);

    for (const exported of checker.getExportsOfModule(module)) {
      let symbol = exported;

      if ((symbol.flags & ts.SymbolFlags.Alias) !== 0) {
        symbol = checker.getAliasedSymbol(symbol);
      }

      for (const node of symbol.declarations ?? []) {
        signature(node);

        if (ts.isVariableDeclaration(node)) {
          for (const call of checker.getTypeAtLocation(node).getCallSignatures()) {
            signature(call.declaration);
          }
        }

        if (ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) {
          for (const child of node.members) {
            member(child);
          }

          for (const property of checker.getDeclaredTypeOfSymbol(symbol).getProperties()) {
            for (const declaration of property.declarations ?? []) {
              member(declaration);
            }
          }
        }
      }
    }
  }

  // Strict mode catches implicit parameters, but a library call can still leak any.
  // Follow generic arguments so arrays, tuples and containers are checked as well.
  const containsAny = (type, seenTypes = new Set()) => {
    if (seenTypes.has(type)) {
      return false;
    }

    seenTypes.add(type);

    if ((type.flags & ts.TypeFlags.Any) !== 0) {
      return true;
    }

    if (type.isUnionOrIntersection()) {
      return type.types.some((part) => containsAny(part, seenTypes));
    }

    if (
      (type.flags & ts.TypeFlags.Object) !== 0 &&
      (type.objectFlags & ts.ObjectFlags.Reference) !== 0
    ) {
      return checker.getTypeArguments(type).some((part) => containsAny(part, seenTypes));
    }

    return false;
  };
  // Boolean contexts must state which numeric value they test. Resolve the type
  // so predicates, optional objects and string presence checks stay distinct.
  const numericCondition = (node) => {
    const type = checker.getTypeAtLocation(node);

    if ((type.flags & (ts.TypeFlags.NumberLike | ts.TypeFlags.BigIntLike)) !== 0) {
      report(node, 'explicit numeric comparison');
    }

    if (ts.isParenthesizedExpression(node)) {
      numericCondition(node.expression);
    }

    if (
      ts.isBinaryExpression(node) &&
      [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(
        node.operatorToken.kind,
      )
    ) {
      numericCondition(node.left);
      numericCondition(node.right);
    }
  };
  const inferredResults = (node) => {
    if (ts.isIfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node)) {
      numericCondition(node.expression);
    }

    if ((ts.isForStatement(node) || ts.isConditionalExpression(node)) && node.condition) {
      numericCondition(node.condition);
    }

    if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) {
      numericCondition(node.operand);
    }

    if (
      (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
      containsAny(checker.getTypeAtLocation(node))
    ) {
      let boundary = node.parent;

      if (ts.isAwaitExpression(boundary)) {
        boundary = boundary.parent;
      }

      // JSON.parse and other untyped boundaries may be captured as unknown.
      if (
        !ts.isVariableDeclaration(boundary) ||
        boundary.type?.kind !== ts.SyntaxKind.UnknownKeyword
      ) {
        report(node, 'precise inferred call result');
      }
    }

    ts.forEachChild(node, inferredResults);
  };

  for (const file of typescriptFiles(join(root, 'src'))) {
    inferredResults(program.getSourceFile(file));
  }

  return issues;
}

export function auditSourceQuality(root) {
  const issues = [];
  const sources = typescriptFiles(join(root, 'src'));
  const declarations = typescriptFiles(join(root, 'dist')).filter((file) => file.endsWith('.d.ts'));

  for (const file of sources) {
    issues.push(...sourceIssues(relative(root, file), readFileSync(file, 'utf8')));
  }

  for (const file of declarations) {
    issues.push(...sourceIssues(relative(root, file), readFileSync(file, 'utf8'), false));
  }

  issues.push(...publicTypeIssues(root));

  if (issues.length !== 0) {
    throw new Error(issues.map(({ file, line, rule }) => `${file}:${line}: ${rule}`).join('\n'));
  }

  return { sources: sources.length, declarations: declarations.length };
}
