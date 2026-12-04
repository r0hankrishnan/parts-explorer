// Local ESLint rules that enforce the Bearing Fit Explorer style guide (claude/style-guide.md).
// Every visual value must come from src/styles/tokens.css (CSS) or a token() lookup (canvas/three.js).
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
const FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab|color)\s*\(/i;
const PX = /\b\d+(?:\.\d+)?(?:px|rem|em|pt)\b/;
const NAMED = /^(?:red|blue|green|black|white|gray|grey|orange|yellow|purple|pink|teal|navy|silver|maroon|olive|lime|aqua|fuchsia|brown|gold|cyan|magenta)$/i;
const OK_PAINT = /^(?:none|currentColor|transparent|inherit|url\(#[\w-]+\)|var\(--[\w-]+\))$/;
const OK_TOKEN = /^var\(--[\w-]+\)$/;
const PAINT_ATTRS = new Set(['fill', 'stroke', 'color', 'stopColor', 'floodColor', 'lightingColor']);
const STYLE_KEYS = /^(?:color|background(?:Color)?|border(?:Top|Right|Bottom|Left)?(?:Color)?|outline(?:Color)?|fill|stroke|font(?:Size|Family|Weight)?|lineHeight|letterSpacing|margin\w*|padding\w*|gap|rowGap|columnGap|borderRadius|boxShadow|zIndex|transition(?:Duration)?|animationDuration|width|height|top|left|right|bottom|inset)$/;
const LAYOUT_KEYS = /^(?:width|height|top|left|right|bottom|inset)$/; // numbers allowed (computed geometry), but not px strings
// Icons allowed by the style guide §7. Only src/ui/icons.ts may import from @carbon/icons-react.
const ICONS = ['WarningAlt','Checkmark','Help','Copy','DocumentImport','Information','Reset','Ruler','Close','Launch','Draggable','ChartStepper','Compare','Add','Subtract','ChevronDown','Settings','Export'];

const str = (n) => (n.type === 'Literal' && typeof n.value === 'string') ? n.value
  : (n.type === 'TemplateLiteral' ? n.quasis.map(q => q.value.cooked).join('${}') : null);

const noRawVisualValues = {
  meta: { type: 'problem', messages: {
    raw: 'Raw {{what}} "{{value}}". Use a token from src/styles/tokens.css (var(--…)) or token("…"). See style-guide.md.',
    paint: 'SVG/JSX paint "{{value}}" must be none, currentColor, transparent, url(#id) or var(--token).',
    styleVal: 'Inline style {{key}}: "{{value}}" must be var(--token) (or a computed number for geometry).' }, schema: [] },
  create(ctx) {
    const file = ctx.filename || ctx.getFilename();
    if (/tokens\.(css|manifest\.ts)$|\.test\.|\/tests?\//.test(file)) return {};
    const report = (node, what, value) => ctx.report({ node, messageId: 'raw', data: { what, value } });
    const checkString = (node) => {
      const s = str(node); if (s == null) return;
      if (/^#[\w-]+$/.test(s) && !HEX.test(s.slice(0, 9))) return; // hash routes like #compare
      if (HEX.test(s)) return report(node, 'color', s.match(HEX)[0]);
      if (FN.test(s)) return report(node, 'color function', s);
    };
    return {
      Literal(node) {
        if (node.parent && node.parent.type === 'JSXAttribute') return; // handled in JSXAttribute
        if (typeof node.value === 'string') checkString(node);
        if (typeof node.value === 'number' && /^0x[0-9a-f]{6}$/i.test(node.raw)) report(node, 'hex number color', node.raw);
      },
      TemplateLiteral: checkString,
      JSXAttribute(node) {
        const name = node.name && node.name.name; const v = node.value;
        if (!v) return;
        const s = v.type === 'Literal' ? v.value : (v.type === 'JSXExpressionContainer' ? str(v.expression) : null);
        if (s == null) return;
        if (PAINT_ATTRS.has(name)) { if (!OK_PAINT.test(s)) ctx.report({ node: v, messageId: 'paint', data: { value: s } }); }
        else if (v.type === 'Literal' && (HEX.test(s) && !/^#[\w-]+$/.test(s) || HEX.test(s) && /^#[0-9a-f]{3,8}$/i.test(s) || FN.test(s))) report(v, 'color', s);
        if ((name === 'fontSize' || name === 'fontFamily' || name === 'fontWeight') && !OK_TOKEN.test(s)) report(v, name, s);
        if (name === 'strokeWidth' && PX.test(s)) report(v, 'strokeWidth', s);
      },
      'JSXAttribute[name.name="style"] Property'(node) {
        const key = node.key && (node.key.name || node.key.value); if (!key || !STYLE_KEYS.test(key)) return;
        const v = node.value;
        if (v.type === 'Literal' && typeof v.value === 'number') {
          if (LAYOUT_KEYS.test(key) || v.value === 0) return;
          return ctx.report({ node: v, messageId: 'styleVal', data: { key, value: String(v.value) } });
        }
        const s = str(v); if (s == null) return;
        if (LAYOUT_KEYS.test(key) && !PX.test(s)) return;
        if (!OK_TOKEN.test(s) && !(s === '0') && !/^(?:inherit|none|auto|transparent|currentColor)$/.test(s))
          ctx.report({ node: v, messageId: 'styleVal', data: { key, value: s } });
      },
      NewExpression(node) { /* named colors passed to three.js, e.g. new THREE.Color('red') */
        const c = node.callee; const name = c.type === 'Identifier' ? c.name : (c.property && c.property.name);
        if (name === 'Color' && node.arguments[0]) { const s = str(node.arguments[0]); if (s && NAMED.test(s)) report(node.arguments[0], 'named color', s); }
      },
    };
  },
};

const iconsOnlyFromAllowlist = {
  meta: { type: 'problem', messages: {
    lucide: 'lucide-react is not in the style guide. Use Carbon icons via src/ui/icons.ts.',
    direct: 'Import icons from src/ui/icons.ts, not directly from @carbon/icons-react.',
    notAllowed: 'Icon "{{name}}" is not in the style guide allowlist (style-guide.md §7).' }, schema: [] },
  create(ctx) {
    const file = ctx.filename || ctx.getFilename();
    const isRegistry = /src\/ui\/icons\.tsx?$/.test(file);
    return { ImportDeclaration(node) {
      const src = node.source.value;
      if (/^lucide/.test(src) || /react-icons|heroicons|fontawesome|material-icons|@mui\/icons/.test(src)) return ctx.report({ node, messageId: 'lucide' });
      if (/^@carbon\/icons/.test(src)) {
        if (!isRegistry) return ctx.report({ node, messageId: 'direct' });
        for (const s of node.specifiers) { const n = s.imported ? s.imported.name : s.local.name;
          if (!ICONS.includes(n)) ctx.report({ node: s, messageId: 'notAllowed', data: { name: n } }); }
      }
    } };
  },
};

export default { rules: { 'no-raw-visual-values': noRawVisualValues, 'icons-only-from-allowlist': iconsOnlyFromAllowlist }, ICONS };
