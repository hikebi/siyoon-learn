import { cp, mkdir, rm } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const output = new URL('dist/', root)
const files = [
  'index.html',
  'style.css',
  'game.mjs',
  'learning.mjs',
  'question-fallbacks.mjs',
  'art.mjs',
  'character-sprites.mjs',
  'pixelbolt-art.mjs',
  'assets',
  'questions',
]

await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })
for (const file of files) {
  await cp(new URL(file, root), new URL(file, output), { recursive: true })
}
console.log('Static site built in dist/')
