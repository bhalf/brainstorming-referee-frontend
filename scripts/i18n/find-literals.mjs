import ts from 'typescript';

/**
 * JSX attributes whose string values are rendered to users and therefore must
 * be translated. Anything not in this list (className, value, name, type, id,
 * href, role, key, ...) is treated as a non-UI literal and ignored — that is
 * the "whitelisted non-UI literals" carve-out required by SWI-605.
 */
export const TEXT_ATTRIBUTES = new Set([
  'label',
  'title',
  'placeholder',
  'searchPlaceholder',
  'emptyText',
  'emptyMessage',
  'helper',
  'helperText',
  'error',
  'description',
  'subtitle',
  'heading',
  'caption',
  'tooltip',
  'message',
  'confirmLabel',
  'cancelLabel',
  'submitLabel',
  'alt',
  'aria-label',
  'ariaLabel',
]);

const IGNORE_LINE = 'i18n-ignore';
const IGNORE_NEXT_LINE = 'i18n-ignore-next-line';

/** A literal is user-facing only if it contains at least one letter. */
function looksLikeProse(value) {
  return /\p{L}/u.test(value);
}

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function collectStrings(node, out) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    out.push(node.text);
    return;
  }
  if (ts.isTemplateExpression(node)) {
    out.push(node.head.text);
    for (const span of node.templateSpans) out.push(span.literal.text);
    return;
  }
  node.forEachChild((child) => collectStrings(child, out));
}

/**
 * Parse a .tsx source string and return user-facing hardcoded literals.
 * @returns {Array<{ text: string, line: number, kind: 'jsx-text' | 'attribute', attribute?: string }>}
 */
export function findHardcodedLiterals(source, filename = 'file.tsx') {
  const sourceFile = ts.createSourceFile(
    filename,
    source,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    ts.ScriptKind.TSX,
  );

  const lines = source.split('\n');
  const results = [];

  const isIgnored = (line) => {
    const current = lines[line - 1] ?? '';
    const previous = lines[line - 2] ?? '';
    return current.includes(IGNORE_LINE) || previous.includes(IGNORE_NEXT_LINE);
  };

  const lineOf = (node) =>
    sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;

  const record = (text, line, kind, attribute) => {
    const normalized = normalize(text);
    if (!normalized || !looksLikeProse(normalized)) return;
    if (isIgnored(line)) return;
    results.push({ text: normalized, line, kind, ...(attribute ? { attribute } : {}) });
  };

  const visit = (node) => {
    if (ts.isJsxText(node)) {
      record(node.text, lineOf(node), 'jsx-text');
    } else if (
      ts.isJsxExpression(node) &&
      node.expression &&
      node.parent &&
      (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent)) &&
      (ts.isStringLiteral(node.expression) ||
        ts.isNoSubstitutionTemplateLiteral(node.expression) ||
        ts.isTemplateExpression(node.expression))
    ) {
      // String/template literals used *directly* as JSX children, e.g.
      // <span>{'Hello'}</span>. Deliberately not recursing into calls,
      // conditionals or .map() callbacks to avoid flagging non-UI literals
      // (comparison values, keys, enum tags).
      const strings = [];
      collectStrings(node.expression, strings);
      for (const value of strings) record(value, lineOf(node), 'jsx-text');
    } else if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(sourceFile);
      if (TEXT_ATTRIBUTES.has(name)) {
        const strings = [];
        collectStrings(node.initializer, strings);
        for (const value of strings) record(value, lineOf(node), 'attribute', name);
      }
    }
    node.forEachChild(visit);
  };

  visit(sourceFile);
  return results;
}
