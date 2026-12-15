import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      // Las reglas viven en src/lib; la interfaz se cubre con Playwright.
      include: ['src/lib/**/*.ts'],
      exclude: ['src/lib/projects.ts'],
      thresholds: { lines: 80, branches: 70, functions: 90 },
    },
  },
})
