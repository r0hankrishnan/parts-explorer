import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import plugin from '../eslint-rules/style-tokens.js';
RuleTester.describe = describe; RuleTester.it = it;
const t = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });
t.run('no-raw-visual-values', plugin.rules['no-raw-visual-values'], {
  valid: [
    { code: '<path fill="var(--color-fit)" stroke="currentColor" />', filename: 'src/a.tsx' },
    { code: '<rect fill="url(#hatch)" />', filename: 'src/a.tsx' },
    { code: '<div style={{ padding: "var(--space-3)", width: 240, color: "var(--color-text)" }} />', filename: 'src/a.tsx' },
    { code: 'location.hash = "#compare"', filename: 'src/a.ts' },
    { code: 'new THREE.Color(token("color-fit"))', filename: 'src/a.ts' },
  ],
  invalid: [
    { code: '<path fill="#0B7A6B" />', filename: 'src/a.tsx', errors: 1 },
    { code: '<path stroke="red" />', filename: 'src/a.tsx', errors: 1 },
    { code: '<div style={{ fontSize: 14 }} />', filename: 'src/a.tsx', errors: 1 },
    { code: '<div style={{ padding: "12px" }} />', filename: 'src/a.tsx', errors: 1 },
    { code: '<div style={{ color: "rgb(1,2,3)" }} />', filename: 'src/a.tsx', errors: 2 },
    { code: 'const c = new THREE.Color(0x0b7a6b)', filename: 'src/a.ts', errors: 1 },
    { code: 'const c = new THREE.Color("teal")', filename: 'src/a.ts', errors: 1 },
    { code: 'ctx.fillStyle = `#fff`', filename: 'src/a.ts', errors: 1 },
  ],
});
t.run('icons-only-from-allowlist', plugin.rules['icons-only-from-allowlist'], {
  valid: [
    { code: 'import { Launch } from "@carbon/icons-react"', filename: 'src/ui/icons.ts' },
    { code: 'import { Launch } from "../ui/icons"', filename: 'src/components/Card.tsx' },
  ],
  invalid: [
    { code: 'import { X } from "lucide-react"', filename: 'src/a.tsx', errors: 1 },
    { code: 'import { Launch } from "@carbon/icons-react"', filename: 'src/components/Card.tsx', errors: 1 },
    { code: 'import { Airplane } from "@carbon/icons-react"', filename: 'src/ui/icons.ts', errors: 1 },
  ],
});
