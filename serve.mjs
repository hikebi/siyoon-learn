import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/game.mjs', ['game.mjs', 'text/javascript']],
  ['/learning.mjs', ['learning.mjs', 'text/javascript']],
  ['/question-fallbacks.mjs', ['question-fallbacks.mjs', 'text/javascript']],
  ['/art.mjs', ['art.mjs', 'text/javascript']],
  ['/character-sprites.mjs', ['character-sprites.mjs', 'text/javascript']],
  ['/pixelbolt-art.mjs', ['pixelbolt-art.mjs', 'text/javascript']],
])

const port = Number(process.env.PORT || 3000)
createServer(async (request, response) => {
  const path = request.url.split('?')[0]
  const assetMatch = path.match(/^\/assets\/([a-z0-9-]+)\.png$/)
  if (assetMatch) {
    try {
      const asset = await readFile(new URL('assets/' + assetMatch[1] + '.png', import.meta.url))
      response.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-cache' })
      response.end(asset)
    } catch {
      response.writeHead(404).end()
    }
    return
  }
  const questionMatch = path.match(/^\/questions\/([a-z0-9-]+)\.json$/)
  if (questionMatch) {
    try {
      const asset = await readFile(new URL('questions/' + questionMatch[1] + '.json', import.meta.url))
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' })
      response.end(asset)
    } catch {
      response.writeHead(404).end()
    }
    return
  }
  const file = files.get(path)
  if (!file) {
    response.writeHead(path === '/favicon.ico' ? 204 : 404).end()
    return
  }
  try {
    const asset = await readFile(new URL(file[0], import.meta.url))
    response.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8', 'Cache-Control': 'no-cache' })
    response.end(asset)
  } catch {
    response.writeHead(500).end()
  }
}).listen(port, '0.0.0.0', () => process.stdout.write('Game listening on port ' + port + '\n'))
