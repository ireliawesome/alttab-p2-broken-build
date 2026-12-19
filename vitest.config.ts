import { defineConfig } from 'vitest/config'
import os from 'os'
import path from 'path'

// Testler gerçek veritabanına dokunmaz; her çalıştırma geçici bir SQLite dosyası kullanır.
process.env.DATABASE_URL = 'file:' + path.join(os.tmpdir(), `dukkan-test-${process.pid}.db`)

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: './tests/global-setup.ts',
    fileParallelism: false,
    typecheck: {
      enabled: true,
      include: ['tests/**/*.test.ts'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
