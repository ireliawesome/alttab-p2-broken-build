import { execSync } from 'child_process'
import { rmSync } from 'fs'

// Geçici test veritabanına şemayı uygular, testler bitince dosyayı siler.
export default function setup() {
  execSync('npx prisma db push --skip-generate --force-reset', { stdio: 'ignore', env: process.env })
  return () => {
    const file = process.env.DATABASE_URL!.replace(/^file:/, '')
    rmSync(file, { force: true })
    rmSync(file + '-journal', { force: true })
  }
}
