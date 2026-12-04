import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const html = (name: string) => fileURLToPath(new URL(`./debug-${name}.html`, import.meta.url))

const require = createRequire(import.meta.url)
const signalsReact = require.resolve('@preact/signals-react')
const signalsReactRequire = createRequire(signalsReact)

// The published Signals packages ship minified bundles. Point the debug build
// at their TypeScript sources so each entry stays readable.
const sourceNextToDist = (resolved: string) => resolve(dirname(resolved), '../src/index.ts')
const signalsCoreSource = sourceNextToDist(signalsReactRequire.resolve('@preact/signals-core'))
const signalsReactSource = sourceNextToDist(signalsReact)
const signalsReactRuntimeSource = sourceNextToDist(
  signalsReactRequire.resolve('@preact/signals-react/runtime'),
)

const overviewHtml = readFileSync(
  fileURLToPath(new URL('./debug-index.html', import.meta.url)),
  'utf8',
)

// Emit a small landing page without making it a Rollup entry, so the three
// example entries keep their own state management code instead of sharing it.
const debugOverview = (): Plugin => ({
  name: 'debug-overview',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'index.html', source: overviewHtml })
  },
})

// Debug build for reading the generated JavaScript of each state management
// example on its own. `pnpm build` uses this config; `pnpm build:prod` uses the
// regular production config.
export default defineConfig({
  base: './',
  plugins: [react(), debugOverview()],
  resolve: {
    alias: [
      { find: /^@preact\/signals-core$/, replacement: signalsCoreSource },
      { find: /^@preact\/signals-react\/runtime$/, replacement: signalsReactRuntimeSource },
      { find: /^@preact\/signals-react$/, replacement: signalsReactSource },
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: false,
    sourcemap: true,
    rollupOptions: {
      input: {
        jotai: html('jotai'),
        zustand: html('zustand'),
        signals: html('signals'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
      },
    },
  },
})
