import { pixelAlphabet, pixelArt } from './pixelbolt-art.mjs'
import { CHARACTER_PALETTE, getDefaultCharacterGrid } from './character-sprites.mjs'

function rect(context, color, x, y, width, height) {
  context.fillStyle = color
  context.fillRect(Math.round(x), Math.round(y), width, height)
}

function pixelSurface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.imageSmoothingEnabled = false
  return { canvas, context }
}

const starMask = [
  '................',
  '.......##.......',
  '.......##.......',
  '......####......',
  '......####......',
  '..############..',
  '.##############.',
  '..############..',
  '...##########...',
  '....########....',
  '...##########...',
  '...####..####...',
  '...###....###...',
  '..###......###..',
  '..##........##..',
  '................'
]

const arrowMask = [
  '................',
  '................',
  '................',
  '.......##.......',
  '......####......',
  '......####......',
  '.....######.....',
  '....########....',
  '....########....',
  '...##########...',
  '..############..',
  '.##############.',
  '................',
  '................',
  '................',
  '................'
]

const doorMask = [
  '................',
  '.....######.....',
  '....##....##....',
  '...##......##...',
  '...#........#...',
  '...#.####...#...',
  '...#.#####..#...',
  '...#.#####..#...',
  '...#.#####..#...',
  '...#.###.#..#...',
  '...#.#####..#...',
  '...#.#####..#...',
  '...#.#####..#...',
  '.##############.',
  '.##############.',
  '................'
]

function maskImage(rows, withOutline = false) {
  const size = 16
  const { canvas, context } = pixelSurface(withOutline ? size * 2 : size, size)
  for (const [y, row] of rows.entries()) {
    for (const [x, pixel] of [...row].entries()) {
      if (pixel !== '#') continue
      if (withOutline) {
        const isEdge = [rows[y - 1]?.[x], rows[y + 1]?.[x], row[x - 1], row[x + 1]].some(neighbor => neighbor !== '#')
        if (isEdge) rect(context, '#fff', x, y, 1, 1)
      }
      rect(context, '#fff', x + (withOutline ? size : 0), y, 1, 1)
    }
  }
  return 'url("' + canvas.toDataURL() + '")'
}

export function drawUiGraphics(styles, book) {
  styles.setProperty('--star-mask', maskImage(starMask, true))
  styles.setProperty('--arrow-mask', maskImage(arrowMask))
  styles.setProperty('--door-mask', maskImage(doorMask))
  const context = book.getContext('2d')
  context.imageSmoothingEnabled = false
  context.drawImage(sprite('book', 'book'), 0, 0)
}

const surfaces = new Map()

function sprite(asset, name) {
  const key = asset + ':' + name
  if (surfaces.has(key)) return surfaces.get(key)

  const { palette, frames } = pixelArt[asset]
  const rows = frames[name].map(row => row.replace(/~(\d+)~(.)/g, (_, count, pixel) => pixel.repeat(Number(count))))
  const width = rows[0].length
  const { canvas, context } = pixelSurface(width, rows.length)
  const pixels = context.createImageData(width, rows.length)
  const colors = palette.map(color => Number.parseInt(color.slice(1), 16))
  for (const [y, row] of rows.entries()) {
    for (let x = 0; x < width; x++) {
      const index = pixelAlphabet.indexOf(row[x])
      if (index < 0) continue
      const color = colors[index]
      const offset = (y * width + x) * 4
      pixels.data[offset] = color >>> 24
      pixels.data[offset + 1] = (color >>> 16) & 255
      pixels.data[offset + 2] = (color >>> 8) & 255
      pixels.data[offset + 3] = color & 255
    }
  }
  context.putImageData(pixels, 0, 0)
  surfaces.set(key, canvas)
  return canvas
}

export function buildTileSet() {
  return {
    water: ['sea', 'ripples'].map(name => sprite('tiles', name)),
    grass: ['grass', 'sprigs', 'clover', 'pebbles'].map(name => sprite('tiles', name))
  }
}

export function buildVillage() {
  return sprite('village', 'island')
}

function renderCozyPlayer(pose) {
  const key = 'cozy:' + pose
  if (surfaces.has(key)) return surfaces.get(key)
  const rows = getDefaultCharacterGrid(pose)
  const { canvas, context } = pixelSurface(32, 32)
  const pixels = context.createImageData(32, 32)
  for (let y = 0; y < 32; y++) {
    const row = rows[y]
    for (let x = 0; x < 32; x++) {
      const hex = CHARACTER_PALETTE[row[x]]
      if (!hex) continue
      const color = Number.parseInt(hex.slice(1), 16)
      const offset = (y * 32 + x) * 4
      pixels.data[offset] = color >>> 24
      pixels.data[offset + 1] = (color >>> 16) & 255
      pixels.data[offset + 2] = (color >>> 8) & 255
      pixels.data[offset + 3] = color & 255
    }
  }
  context.putImageData(pixels, 0, 0)
  surfaces.set(key, canvas)
  return canvas
}

export function playerFrame(walking, facing, time, appearance) {
  const idle = time % 3700 > 3590 ? 'blink' : ['idle', 'breathe'][Math.floor(time / 880) % 2]
  const phase = walking ? ['idle', 'step-a', 'idle', 'step-b'][Math.floor(time / 95) % 4] : idle
  const pose = facing + '-' + phase
  if (!appearance || (appearance.hair === 'braids' && appearance.outfit === 'explorer')) {
    return renderCozyPlayer(pose)
  }
  const { hair, outfit } = appearance
  const key = 'avatar:' + hair + ':' + outfit + ':' + pose
  if (surfaces.has(key)) return surfaces.get(key)
  const { canvas, context } = pixelSurface(32, 32)
  context.drawImage(sprite('hair-' + hair, pose + '-back'), 0, 0)
  context.drawImage(sprite('boots', pose), 0, 0)
  context.drawImage(sprite('outfit-' + outfit, pose), 0, 0)
  context.drawImage(sprite('hair-' + hair, pose + '-head'), 0, 0)
  surfaces.set(key, canvas)
  return canvas
}

export function drawPlayer(context, player, walking, facing, time, appearance) {
  const x = Math.round(player.x)
  const y = Math.round(player.y)
  context.imageSmoothingEnabled = false
  rect(context, 'rgba(58, 86, 78, 0.30)', x - 8, y - 2, 16, 4)
  rect(context, 'rgba(58, 86, 78, 0.22)', x - 6, y + 2, 12, 1)
  context.drawImage(playerFrame(walking, facing, time, appearance), x - 16, y - 29, 32, 32)
}

export function drawInterior(context, house, appearance) {
  context.imageSmoothingEnabled = false
  context.drawImage(sprite('rooms', house.id), 0, 0)
  drawPlayer(context, { x: 76, y: 149 }, false, 'down', 0, appearance)
}
