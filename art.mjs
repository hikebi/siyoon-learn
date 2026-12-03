import { pixelAlphabet, pixelArt } from './pixelbolt-art.mjs'
import { CHARACTER_PALETTE, getDefaultCharacterGrid } from './character-sprites.mjs'
import { houses, island, villageBounds } from './learning.mjs'

const OUTFIT_IDS = [
  'explorer', 'raincoat', 'sporty', 'school',
  'denim', 'dress', 'winter', 'baker',
  'gardener', 'cape', 'artist', 'space'
]
const HAIR_IDS = [
  'bob', 'ponytail', 'pixie', 'tucked',
  'lowtwins', 'bun', 'waves', 'doubles',
  'straight', 'headband', 'sidebraid', 'bubble',
  'crown', 'halfup', 'curls'
]
const GLASSES_IDS = ['round', 'pink', 'gold', 'mint', 'star']
const VILLAGE_ASSET_IDS = [
  'house-korean', 'house-english', 'house-math',
  'tree-green', 'tree-peach', 'bush-flowers', 'signpost'
]
const GLASSES_COLORS = {
  round: '#7c4d3e',
  pink: '#ff7fa0',
  gold: '#f4c244',
  mint: '#62cfb4',
  star: '#4f62a8'
}
const outfitImages = new Map()
const bodyImages = new Map()
const hairFrontImages = new Map()
const hairBackImages = new Map()
const glassesImages = new Map()
const villageImages = new Map()
const artListeners = new Set()

if (typeof Image !== 'undefined') {
  const notifyReady = () => {
    for (const listener of artListeners) listener()
  }
  const loadAsset = (map, id, path) => {
    const img = new Image()
    img.addEventListener('load', notifyReady)
    img.src = path
    map.set(id, img)
  }
  for (const id of OUTFIT_IDS) {
    loadAsset(outfitImages, id, '/assets/outfit-' + id + '.png')
    loadAsset(bodyImages, id, '/assets/body-' + id + '.png')
  }
  for (const id of HAIR_IDS) {
    loadAsset(hairFrontImages, id, '/assets/hair-' + id + '-front.png')
    loadAsset(hairBackImages, id, '/assets/hair-' + id + '-back.png')
  }
  for (const id of GLASSES_IDS) {
    loadAsset(glassesImages, id, '/assets/glasses-' + id + '.png')
  }
  for (const id of VILLAGE_ASSET_IDS) {
    loadAsset(villageImages, id, '/assets/' + id + '.png')
  }
}

export function onArtReady(listener) {
  artListeners.add(listener)
}

const isLoaded = img => Boolean(img && img.complete && img.naturalWidth > 0)

function getHiResLayers(appearance) {
  const hair = appearance?.hair ?? 'braids'
  const outfit = appearance?.outfit ?? 'explorer'
  const glassesId = appearance?.glasses && appearance.glasses !== 'none' ? appearance.glasses : null
  const glassesImg = glassesId ? glassesImages.get(glassesId) : null
  const readyGlasses = isLoaded(glassesImg) ? glassesImg : null

  if (hair === 'braids') {
    const outfitImg = outfitImages.get(outfit)
    if (!isLoaded(outfitImg)) return null
    return readyGlasses ? [outfitImg, readyGlasses] : [outfitImg]
  }

  const backImg = hairBackImages.get(hair)
  const bodyImg = bodyImages.get(outfit)
  const frontImg = hairFrontImages.get(hair)
  if (!isLoaded(backImg) || !isLoaded(bodyImg) || !isLoaded(frontImg)) return null
  return readyGlasses ? [backImg, bodyImg, frontImg, readyGlasses] : [backImg, bodyImg, frontImg]
}

function drawLegacyGlasses(context, glassesId, facing, ox, oy, scale = 1) {
  const color = GLASSES_COLORS[glassesId]
  if (!color || facing === 'up') return
  context.save()
  context.translate(ox, oy)
  context.scale(scale, scale)
  context.fillStyle = color
  const drawFrame = (lx, ly) => {
    context.fillRect(lx, ly, 4, 1)
    context.fillRect(lx, ly + 3, 4, 1)
    context.fillRect(lx, ly + 1, 1, 2)
    context.fillRect(lx + 3, ly + 1, 1, 2)
  }
  if (facing === 'down') {
    drawFrame(11, 11)
    drawFrame(18, 11)
    context.fillRect(15, 12, 3, 1)
  } else if (facing === 'right') {
    drawFrame(19, 11)
    context.fillRect(16, 12, 3, 1)
  } else if (facing === 'left') {
    drawFrame(9, 11)
    context.fillRect(13, 12, 3, 1)
  }
  context.restore()
}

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
  const S = 2
  const w = villageBounds.width * S
  const h = villageBounds.height * S
  const { canvas, context } = pixelSurface(w, h)
  const ox = -villageBounds.x
  const oy = -villageBounds.y
  const px = x => Math.round((x + ox) * S)
  const py = y => Math.round((y + oy) * S)

  // Seeded PRNG for deterministic pastel pixel grass tufts & flowers
  let seed = 20261203
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  // 1. Sunlit Animal Crossing turquoise ocean
  rect(context, '#5bc0cb', 0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    const rx = Math.floor(rand() * (w / 2)) * 2
    const ry = Math.floor(rand() * (h / 2)) * 2
    const len = (3 + Math.floor(rand() * 5)) * 2
    rect(context, rand() > 0.38 ? '#8ce4e8' : '#4aa8b7', rx, ry, len, 2)
  }

  const traceIsland = (dy = 0) => {
    context.beginPath()
    island.forEach(([ix, iy], index) => {
      if (index === 0) context.moveTo(px(ix), py(iy + dy))
      else context.lineTo(px(ix), py(iy + dy))
    })
    context.closePath()
  }

  // 2. Layered shallows, seafoam rim, warm cliff shadow, sandy shoreline
  context.lineJoin = 'round'
  context.lineCap = 'round'
  traceIsland(2)
  context.strokeStyle = '#75d3da'
  context.lineWidth = 28 * S
  context.stroke()

  traceIsland(2)
  context.strokeStyle = '#ecfff7'
  context.lineWidth = 12 * S
  context.stroke()

  traceIsland(5)
  context.fillStyle = '#a87654'
  context.fill()

  traceIsland(0)
  context.strokeStyle = '#efd8a8'
  context.lineWidth = 10 * S
  context.stroke()
  context.fillStyle = '#88cf7a'
  context.fill()

  // 3. Clip to island meadow for organic grass patches, dirt trails & flowers
  context.save()
  traceIsland(0)
  context.clip()

  const meadowPatches = [
    [70, 95, 58, 36, '#96db88'], [246, 145, 76, 44, '#96db88'], [415, 118, 62, 40, '#96db88'],
    [130, 268, 72, 44, '#96db88'], [345, 260, 68, 42, '#96db88'], [240, 315, 62, 34, '#96db88'],
    [15, 175, 48, 34, '#75be6d'], [185, 200, 44, 28, '#75be6d'], [320, 198, 46, 28, '#75be6d'],
    [475, 165, 52, 36, '#75be6d'], [95, 315, 54, 30, '#75be6d'], [380, 320, 48, 28, '#75be6d']
  ]
  for (const [mx, my, rx, ry, col] of meadowPatches) {
    context.fillStyle = col
    context.beginPath()
    context.ellipse(px(mx), py(my), rx * S, ry * S, 0, 0, Math.PI * 2)
    context.fill()
  }

  // Warm cream-sandstone dirt trails connecting all 3 house doorways and crossroads
  const drawTrails = (color, width) => {
    context.strokeStyle = color
    context.lineWidth = width * S
    context.lineJoin = 'round'
    context.lineCap = 'round'
    const paths = [
      [[246, 108], [246, 356]],
      [[-28, 174], [55, 174], [115, 166], [190, 188], [246, 190], [312, 188], [375, 168], [448, 198], [496, 208]],
      [[115, 130], [115, 166]],
      [[375, 136], [375, 168]]
    ]
    for (const pts of paths) {
      context.beginPath()
      pts.forEach(([tx, ty], i) => {
        if (i === 0) context.moveTo(px(tx), py(ty))
        else context.lineTo(px(tx), py(ty))
      })
      context.stroke()
    }
    context.fillStyle = color
    context.beginPath()
    context.arc(px(246), py(190), (width * 0.68) * S, 0, Math.PI * 2)
    context.fill()
  }

  drawTrails('#cfa775', 34)
  drawTrails('#f5e3bc', 28)

  // Subtle cream stepping pebbles along trails
  const pebbles = [
    [246, 126], [242, 148], [250, 170], [246, 214], [242, 242], [250, 272], [245, 304], [248, 336],
    [115, 148], [148, 178], [186, 188], [218, 190], [276, 190], [316, 188], [352, 176], [375, 152],
    [82, 170], [42, 174], [6, 174], [412, 184], [448, 198], [478, 204]
  ]
  for (const [sx, sy] of pebbles) {
    rect(context, '#e6c894', px(sx) - 4, py(sy) - 2, 10, 6)
    rect(context, '#fff6df', px(sx) - 4, py(sy) - 2, 8, 4)
  }

  // Pixel grass tufts & tiny pastel daisies on the meadow (keep trails clear)
  const flowerColors = ['#fff9eb', '#ff9db4', '#ffe478']
  for (let i = 0; i < 240; i++) {
    const gx = -55 + rand() * 620
    const gy = 25 + rand() * 360
    const nearVTrail = Math.abs(gx - 246) < 22 && gy > 100 && gy < 365
    const nearHTrail = Math.abs(gy - 182) < 24 && gx > -35 && gx < 505
    const nearHouse = houses.some(house => Math.abs(gx - house.x) < 42 && gy > house.y - 72 && gy < house.y + 18)
    if (nearVTrail || nearHTrail || nearHouse) continue
    const x = Math.floor(px(gx) / 2) * 2
    const y = Math.floor(py(gy) / 2) * 2
    if (rand() < 0.65) {
      rect(context, '#60a65a', x, y, 2, 4)
      rect(context, '#60a65a', x + 4, y + 2, 2, 2)
      rect(context, '#aee89c', x + 2, y - 2, 2, 2)
    } else {
      const petal = flowerColors[i % flowerColors.length]
      rect(context, '#5c9f56', x + 2, y + 2, 2, 4)
      rect(context, petal, x, y, 2, 2)
      rect(context, petal, x + 4, y, 2, 2)
      rect(context, petal, x + 2, y - 2, 2, 2)
      rect(context, '#ffd659', x + 2, y, 2, 2)
    }
  }

  context.restore()
  return canvas
}

const VILLAGE_PROPS = [
  { kind: 'tree-green', x: 46, y: 96, w: 56, h: 64 },
  { kind: 'tree-peach', x: 180, y: 78, w: 54, h: 62 },
  { kind: 'tree-green', x: 312, y: 78, w: 54, h: 62 },
  { kind: 'tree-peach', x: 446, y: 98, w: 56, h: 64 },
  { kind: 'tree-green', x: 516, y: 146, w: 54, h: 62 },
  { kind: 'tree-peach', x: 14, y: 146, w: 54, h: 62 },
  { kind: 'tree-green', x: 54, y: 256, w: 56, h: 64 },
  { kind: 'tree-peach', x: 156, y: 294, w: 56, h: 64 },
  { kind: 'tree-peach', x: 342, y: 288, w: 56, h: 64 },
  { kind: 'tree-green', x: 454, y: 248, w: 54, h: 62 },
  { kind: 'tree-green', x: 182, y: 346, w: 52, h: 60 },
  { kind: 'tree-peach', x: 312, y: 340, w: 52, h: 60 },
  { kind: 'bush-flowers', x: 168, y: 128, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 322, y: 132, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 64, y: 212, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 202, y: 238, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 294, y: 240, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 428, y: 170, w: 30, h: 25 },
  { kind: 'signpost', x: 216, y: 168, w: 26, h: 30 }
]

function drawEllipseShadow(context, cx, cy, rx, ry) {
  context.fillStyle = 'rgba(52, 82, 68, 0.24)'
  context.beginPath()
  context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  context.fill()
}

export function drawVillageScene(context, villageCanvas, player, walking, facing, time, appearance, door) {
  context.imageSmoothingEnabled = false
  context.drawImage(villageCanvas, villageBounds.x, villageBounds.y, villageBounds.width, villageBounds.height)

  if (door) {
    const pulse = 0.42 + 0.22 * Math.sin(time / 180)
    context.fillStyle = `rgba(255, 232, 128, ${pulse.toFixed(2)})`
    context.beginPath()
    context.ellipse(door.x, door.y + 8, 15, 6, 0, 0, Math.PI * 2)
    context.fill()
    const bob = Math.round(Math.sin(time / 220) * 1.5)
    rect(context, '#9e5a1d', door.x - 8, door.y + 8 + bob, 16, 6)
    rect(context, '#ffe580', door.x - 7, door.y + 9 + bob, 14, 4)
  }

  const renderables = []

  for (const house of houses) {
    const img = villageImages.get('house-' + house.id)
    renderables.push({
      sortY: house.y + 1,
      draw: () => {
        if (!isLoaded(img)) return
        drawEllipseShadow(context, house.x + 12, house.y + 1, 44, 9)
        context.drawImage(img, Math.round(house.x - 36), Math.round(house.y - 83), 96, 88)
      }
    })
  }

  for (const prop of VILLAGE_PROPS) {
    const img = villageImages.get(prop.kind)
    renderables.push({
      sortY: prop.y,
      draw: () => {
        if (!isLoaded(img)) return
        const isTree = prop.kind.startsWith('tree')
        drawEllipseShadow(context, prop.x, prop.y - 1, isTree ? 18 : 11, isTree ? 6 : 4)
        context.drawImage(img, Math.round(prop.x - prop.w / 2), Math.round(prop.y - prop.h + 3), prop.w, prop.h)
      }
    })
  }

  renderables.push({
    sortY: player.y,
    draw: () => drawPlayer(context, player, walking, facing, time, appearance)
  })

  renderables.sort((a, b) => a.sortY - b.sortY)
  for (const item of renderables) item.draw()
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

export function drawPortrait(canvas, appearance) {
  const preview = canvas.getContext('2d')
  preview.imageSmoothingEnabled = false
  preview.clearRect(0, 0, canvas.width, canvas.height)
  const layers = getHiResLayers(appearance)
  if (layers) {
    for (const layer of layers) preview.drawImage(layer, 0, 0, canvas.width, canvas.height)
    return
  }
  preview.drawImage(playerFrame(false, 'down', 0, appearance), 0, 0, canvas.width, canvas.height)
  if (appearance?.glasses && appearance.glasses !== 'none') {
    drawLegacyGlasses(preview, appearance.glasses, 'down', 0, 0, canvas.width / 32)
  }
}

export function drawPlayer(context, player, walking, facing, time, appearance) {
  const x = Math.round(player.x)
  const y = Math.round(player.y)
  context.imageSmoothingEnabled = false
  rect(context, 'rgba(58, 86, 78, 0.30)', x - 8, y - 2, 16, 4)
  rect(context, 'rgba(58, 86, 78, 0.22)', x - 6, y + 2, 12, 1)
  const layers = getHiResLayers(appearance)
  if (layers) {
    const hop = time > 0 ? (walking ? Math.abs(Math.sin(time / 110)) * 2.4 : Math.sin(time / 420) * 0.45) : 0
    const tilt = time > 0 && walking ? Math.sin(time / 110) * 0.055 : 0
    const flipX = facing === 'left' ? -1 : 1
    context.save()
    context.translate(x, y - hop)
    if (tilt) context.rotate(tilt)
    if (flipX < 0) context.scale(-1, 1)
    for (const layer of layers) context.drawImage(layer, -20, -37, 40, 40)
    context.restore()
    return
  }
  context.drawImage(playerFrame(walking, facing, time, appearance), x - 16, y - 29, 32, 32)
  if (appearance?.glasses && appearance.glasses !== 'none') {
    drawLegacyGlasses(context, appearance.glasses, facing, x - 16, y - 29, 1)
  }
}

export function drawInterior(context, house, appearance) {
  context.imageSmoothingEnabled = false
  context.drawImage(sprite('rooms', house.id), 0, 0)
  drawPlayer(context, { x: 76, y: 151 }, false, 'down', 0, appearance)
}
