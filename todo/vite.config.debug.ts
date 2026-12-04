import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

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

// Debug build for reading the generated JavaScript of each state management
// example on its own. It does not affect the regular `vite build` output.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@preact\/signals-core$/, replacement: signalsCoreSource },
      { find: /^@preact\/signals-react\/runtime$/, replacement: signalsReactRuntimeSource },
      { find: /^@preact\/signals-react$/, replacement: signalsReactSource },
    ],
  },
  build: {
    outDir: 'dist-debug',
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
