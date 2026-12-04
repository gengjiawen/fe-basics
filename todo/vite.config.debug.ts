import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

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
// example on its own. `pnpm build` uses this config; `pnpm build:prod` uses the
// regular production config.
export default defineConfig({
  root: fileURLToPath(new URL('./debug', import.meta.url)),
  base: './',
  publicDir: false,
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@preact\/signals-core$/, replacement: signalsCoreSource },
      { find: /^@preact\/signals-react\/runtime$/, replacement: signalsReactRuntimeSource },
      { find: /^@preact\/signals-react$/, replacement: signalsReactSource },
    ],
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: false,
    sourcemap: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./debug/index.html', import.meta.url)),
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
      },
    },
  },
})
