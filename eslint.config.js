// ESLint: TypeScript + React hooks + the style-guide rules (eslint-rules/style-tokens.js).
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import styleTokens from './eslint-rules/style-tokens.js'

export default tseslint.config(
  { ignores: ['dist', 'dist-single', 'docs', 'src/data/catalog.json'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2020, globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { style: styleTokens },
    rules: {
      'style/no-raw-visual-values': 'error',
      'style/icons-only-from-allowlist': 'error',
    },
  },
)
