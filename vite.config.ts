/// <reference types="vitest" />
// Vite config. AI-assisted (Claude); see ATTRIBUTION.md.
// `npm run build` makes a normal multi-file build for GitHub Pages.
// `npm run build:single` inlines everything into one index.html (used for the shareable demo link).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  test: { environment: 'node', exclude: ['e2e/**', 'node_modules/**', 'dist/**'] },
}))
