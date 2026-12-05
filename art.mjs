import { pixelAlphabet, pixelArt } from './pixelbolt-art.mjs'
import { CHARACTER_PALETTE, getDefaultCharacterGrid } from './character-sprites.mjs'
import { allHouses, homeRoom, houses, island, villageBounds } from './learning.mjs'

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
  'house-korean', 'house-english', 'house-math', 'house-home',
  'tree-green', 'tree-peach', 'bush-flowers', 'signpost',
  'room-home-bg', 'room-wardrobe', 'room-desk', 'room-bed', 'room-plant'
]
const GLASSES_COLORS = {
  round: '#7c4d3e',
  pink: '#ff7fa0',
  gold: '#f4c244',
  mint: '#62cfb4',
  star: '#4f62a8'
}
const WALK_BODY_OUTFITS = ['explorer']
const HAIR_4DIR_IDS = [
  'braids', 'bob', 'ponytail', 'pixie', 'tucked',
  'lowtwins', 'bun', 'waves', 'doubles', 'straight',
  'headband', 'sidebraid', 'bubble'
]
const outfitImages = new Map()
const bodyImages = new Map()
const hairFrontImages = new Map()
const hairBackImages = new Map()
const hairOverImages = new Map()
const hairUpImages = new Map()
const hairSideImages = new Map()
const walkBodyImages = new Map()
const glassesImages = new Map()
const glassesSideImages = new Map()
const villageImages = new Map()
const artListeners = new Set()
let walkExplorerImg = null

if (typeof Image !== 'undefined') {
  const notifyReady = () => {
    for (const listener of artListeners) listener()
  }
  const loadImage = path => {
    const img = new Image()
    img.addEventListener('load', notifyReady)
    img.src = path
    return img
  }
  const loadAsset = (map, id, path) => {
    map.set(id, loadImage(path))
  }
  walkExplorerImg = loadImage('/assets/walk-explorer-braids.png')
  for (const id of OUTFIT_IDS) {
    loadAsset(outfitImages, id, '/assets/outfit-' + id + '.png')
    loadAsset(bodyImages, id, '/assets/body-' + id + '.png')
  }
  for (const id of WALK_BODY_OUTFITS) {
    loadAsset(walkBodyImages, id, '/assets/walk-body-' + id + '.png')
  }
  loadAsset(hairFrontImages, 'braids', '/assets/hair-braids-front.png')
  loadAsset(hairOverImages, 'braids', '/assets/hair-braids-over.png')
  for (const id of HAIR_IDS) {
    loadAsset(hairFrontImages, id, '/assets/hair-' + id + '-front.png')
    loadAsset(hairBackImages, id, '/assets/hair-' + id + '-back.png')
    loadAsset(hairOverImages, id, '/assets/hair-' + id + '-over.png')
  }
  for (const id of HAIR_4DIR_IDS) {
    loadAsset(hairUpImages, id, '/assets/hair-' + id + '-up.png')
    loadAsset(hairSideImages, id, '/assets/hair-' + id + '-side.png')
  }
  for (const id of GLASSES_IDS) {
    loadAsset(glassesImages, id, '/assets/glasses-' + id + '.png')
    loadAsset(glassesSideImages, id, '/assets/glasses-' + id + '-side.png')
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
  const overImg = readyGlasses ? hairOverImages.get(hair) : null
  const readyOver = isLoaded(overImg) ? overImg : null

  if (hair === 'braids') {
    const outfitImg = outfitImages.get(outfit)
    if (!isLoaded(outfitImg)) return null
    if (!readyGlasses) return [outfitImg]
    return readyOver ? [outfitImg, readyGlasses, readyOver] : [outfitImg, readyGlasses]
  }

  const backImg = hairBackImages.get(hair)
  const bodyImg = bodyImages.get(outfit)
  const frontImg = hairFrontImages.get(hair)
  if (!isLoaded(backImg) || !isLoaded(bodyImg) || !isLoaded(frontImg)) return null
  if (!readyGlasses) return [backImg, bodyImg, frontImg]
  return readyOver ? [backImg, bodyImg, frontImg, readyGlasses, readyOver] : [backImg, bodyImg, frontImg, readyGlasses]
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

function sampleCubicBezier(p0, p1, p2, p3, steps) {
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    const u2 = u * u
    const t2 = t * t
    pts.push([
      u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0],
      u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1]
    ])
  }
  return pts
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(px - ax, py - ay)
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

function hash2d(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0
  h = ((h ^ (h >>> 13)) * 1274126177) | 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function hexRgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const STONE_STAMPS = [
  [
    '.#####.',
    '#HHHFF#',
    '#FFFFS#',
    '.SSSSS.'
  ],
  [
    '.###.',
    '#HHF#',
    '#FFS#',
    '.SSS.'
  ],
  [
    '.####.',
    '#HHFS#',
    '.SSSS.'
  ],
  [
    '.##.',
    '#HS#',
    '.SS.'
  ]
]

const STONE_PALETTES = [
  { '#': '#b68d64', H: '#fffcf2', F: '#f6ebd2', S: '#d9bc8c' },
  { '#': '#ae845b', H: '#fff8e8', F: '#efe0be', S: '#cfa97a' },
  { '#': '#ba936a', H: '#ffffff', F: '#f3e5c7', S: '#d6b788' }
]

function drawPixelStone(context, cx, cy, kind = 0, tone = 0) {
  const rows = STONE_STAMPS[kind % STONE_STAMPS.length]
  const palette = STONE_PALETTES[tone % STONE_PALETTES.length]
  const ox = Math.round(cx - rows[0].length / 2)
  const oy = Math.round(cy - rows.length / 2)
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]
    for (let x = 0; x < row.length; x++) {
      const col = palette[row[x]]
      if (col) rect(context, col, ox + x, oy + y, 1, 1)
    }
  }
}

export function buildVillage() {
  const S = 2
  const logicalW = villageBounds.width
  const logicalH = villageBounds.height
  const w = logicalW * S
  const h = logicalH * S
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

  // 3. Build 1x logical pixel terrain surface (704x440 -> blitted crisp 2x inside island clip)
  const { canvas: terrain, context: tctx } = pixelSurface(logicalW, logicalH)
  const terrainData = tctx.createImageData(logicalW, logicalH)
  const pixels = terrainData.data

  const meadowPatches = [
    [70, 95, 58, 36, 1], [246, 145, 76, 44, 1], [415, 118, 62, 40, 1],
    [130, 268, 72, 44, 1], [345, 260, 68, 42, 1], [240, 315, 62, 34, 1],
    [15, 175, 48, 34, -1], [185, 200, 44, 28, -1], [320, 198, 46, 28, -1],
    [475, 165, 52, 36, -1], [95, 315, 54, 30, -1], [380, 320, 48, 28, -1]
  ]

  // Smooth curved footpaths connecting all 3 subject houses, Siyoon's home, central plaza & trails
  const trailCurves = [
    { pts: sampleCubicBezier([246, 105], [246, 134], [246, 162], [246, 190], 10), hw: 12.5 },
    { pts: sampleCubicBezier([246, 190], [243, 245], [249, 305], [246, 360], 18), hw: 12.5 },
    { pts: sampleCubicBezier([115, 127], [115, 144], [115, 156], [120, 167], 8), hw: 11.5 },
    { pts: sampleCubicBezier([120, 167], [156, 179], [198, 189], [246, 190], 14), hw: 12.5 },
    { pts: sampleCubicBezier([120, 167], [84, 174], [32, 174], [-34, 174], 14), hw: 12.5 },
    { pts: sampleCubicBezier([375, 133], [375, 148], [374, 160], [371, 170], 8), hw: 11.5 },
    { pts: sampleCubicBezier([371, 170], [336, 181], [294, 189], [246, 190], 14), hw: 12.5 },
    { pts: sampleCubicBezier([371, 170], [412, 184], [458, 200], [506, 210], 14), hw: 12.5 },
    { pts: sampleCubicBezier([162, 291], [164, 306], [202, 314], [246, 306], 12), hw: 11.5 }
  ].map(curve => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const [cx, cy] of curve.pts) {
      if (cx < minX) minX = cx
      if (cx > maxX) maxX = cx
      if (cy < minY) minY = cy
      if (cy > maxY) maxY = cy
    }
    const pad = curve.hw + 22
    return { ...curve, minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad }
  })

  const aprons = [
    [115, 130, 13],
    [246, 108, 14],
    [375, 136, 13],
    [162, 293, 13]
  ]

  const roadSdfRaw = (wx, wy) => {
    let d = Math.hypot(wx - 246, wy - 190) - 23
    for (const [ax, ay, ar] of aprons) {
      d = smin(d, Math.hypot(wx - ax, wy - ay) - ar, 6)
    }
    for (const curve of trailCurves) {
      if (wx < curve.minX || wx > curve.maxX || wy < curve.minY || wy > curve.maxY) continue
      let best = Infinity
      const pts = curve.pts
      for (let i = 0; i < pts.length - 1; i++) {
        const seg = distToSegment(wx, wy, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
        if (seg < best) best = seg
      }
      d = smin(d, best - curve.hw, 9)
    }
    return d
  }

  const grassBase = hexRgb('#88cf7a')
  const grassLight = hexRgb('#96db88')
  const grassDark = hexRgb('#75be6d')
  const grassRim = hexRgb('#63ae5f')
  const grassRimLight = hexRgb('#9fe392')
  const borderNorth = hexRgb('#926745')
  const borderSouth = hexRgb('#b6895f')
  const bevelNorth = hexRgb('#cda36f')
  const bevelSouth = hexRgb('#e4c190')
  const roadMain = hexRgb('#f4e1b8')
  const roadCenter = hexRgb('#faeed2')
  const roadGrainDark = hexRgb('#e8cc98')
  const roadGrainLight = hexRgb('#fdf5e2')

  const roadDistGrid = new Float32Array(logicalW * logicalH)
  const bayer2x2 = [0, 2, 3, 1]

  for (let iy = 0; iy < logicalH; iy++) {
    const wy = iy + villageBounds.y
    const inRoadBandY = wy >= 80 && wy <= 385
    for (let ix = 0; ix < logicalW; ix++) {
      const wx = ix + villageBounds.x
      const idx = iy * logicalW + ix
      const dither = bayer2x2[(iy & 1) * 2 + (ix & 1)] / 4

      // Pixel-crisp organic grass patches (zero vector anti-aliasing)
      let rgb = grassBase
      for (let p = 0; p < meadowPatches.length; p++) {
        const [mx, my, rx, ry, tone] = meadowPatches[p]
        const norm = Math.hypot((wx - mx) / rx, (wy - my) / ry)
        if (norm < 0.94 || (norm < 1.04 && (1.04 - norm) * 10 > dither)) {
          rgb = tone > 0 ? grassLight : grassDark
          break
        }
      }

      let d = 99
      if (inRoadBandY && wx >= -58 && wx <= 532) {
        const raw = roadSdfRaw(wx, wy)
        if (raw < 16) {
          const wobble = 0.85 * Math.sin(wx * 0.17 + wy * 0.11) + 0.5 * Math.cos(wx * 0.09 - wy * 0.19)
          d = raw + wobble
        }
      }
      roadDistGrid[idx] = d

      if (d <= 2.4) {
        const n = hash2d(ix, iy)
        const nUp = roadSdfRaw(wx, wy - 1)
        const nDown = roadSdfRaw(wx, wy + 1)
        const isNorthRim = nUp > nDown + 0.22
        const tuftPoke = d > -0.6 && d <= 0.9 && hash2d(ix * 3 + 11, iy >> 1) > 0.72

        if (d > 0 || tuftPoke) {
          if (d <= 1.2 || tuftPoke) {
            rgb = grassRim
          } else {
            rgb = isNorthRim && n > 0.78 ? grassRimLight : grassRim
          }
        } else if (d >= -1.15) {
          rgb = isNorthRim ? borderNorth : borderSouth
        } else if (d >= -3.3) {
          rgb = isNorthRim ? bevelNorth : bevelSouth
        } else {
          const centerBlend = d < -6.2 && (-6.2 - d) * 0.35 > dither
          rgb = centerBlend ? roadCenter : roadMain
          if (n < 0.065) rgb = roadGrainDark
          else if (n > 0.96) rgb = roadGrainLight
        }
      }

      const off = idx * 4
      pixels[off] = rgb[0]
      pixels[off + 1] = rgb[1]
      pixels[off + 2] = rgb[2]
      pixels[off + 3] = 255
    }
  }
  tctx.putImageData(terrainData, 0, 0)

  // 4. Central cobblestone plaza medallion & ring + doorstep stones + curved trail stepping stones
  const toTerrain = (wx, wy) => [wx + ox, wy + oy]
  const [pcx, pcy] = toTerrain(246, 190)
  drawPixelStone(tctx, pcx, pcy, 0, 0)
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5
    drawPixelStone(tctx, pcx + Math.cos(a) * 6.5, pcy + Math.sin(a) * 5.8, 3, 2)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + Math.PI / 12
    drawPixelStone(tctx, pcx + Math.cos(a) * 16.5, pcy + Math.sin(a) * 15, i % 2 === 0 ? 0 : 1, i % 3)
  }

  // Doorstep welcome stones
  for (const [dx, dy] of [[115, 134], [115, 141], [246, 113], [246, 121], [375, 141], [375, 149], [162, 297], [162, 305]]) {
    const [sx, sy] = toTerrain(dx, dy)
    drawPixelStone(tctx, sx, sy, 2, 0)
  }

  // Curved stepping stones sampled smoothly along every branch
  let stoneIndex = 0
  for (const curve of trailCurves) {
    const pts = curve.pts
    let accum = 9
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]
      const [bx, by] = pts[i]
      const segLen = Math.hypot(bx - ax, by - ay)
      if (segLen === 0) continue
      accum += segLen
      if (accum >= 18) {
        accum = 0
        const nearPlaza = Math.hypot(bx - 246, by - 190) < 27
        const nearDoor = allHouses.some(house => Math.hypot(bx - house.x, by - house.y) < 17)
        if (!nearPlaza && !nearDoor) {
          const nx = -(by - ay) / segLen
          const ny = (bx - ax) / segLen
          const side = (stoneIndex % 2 === 0 ? 1 : -1) * 3.2
          const [sx, sy] = toTerrain(bx + nx * side, by + ny * side)
          drawPixelStone(tctx, sx, sy, stoneIndex % 3, stoneIndex % 3)
          if (stoneIndex % 3 === 1) {
            drawPixelStone(tctx, sx - nx * 5.2, sy - ny * 4.5, 3, (stoneIndex + 1) % 3)
          }
          stoneIndex++
        }
      }
    }
  }

  // 5. Pixel grass tufts, tiny pastel daisies & roadside accents (using exact roadDistGrid)
  const flowerColors = ['#fff9eb', '#ff9db4', '#ffe478']
  const roadAt = (wx, wy) => {
    const ix = Math.round(wx + ox)
    const iy = Math.round(wy + oy)
    if (ix < 0 || ix >= logicalW || iy < 0 || iy >= logicalH) return 99
    return roadDistGrid[iy * logicalW + ix]
  }
  const nearHouseCheck = (gx, gy) =>
    allHouses.some(house => Math.abs(gx - house.x) < 42 && gy > house.y - 72 && gy < house.y + 18)

  for (let i = 0; i < 250; i++) {
    const gx = -55 + rand() * 620
    const gy = 25 + rand() * 360
    if (roadAt(gx, gy) <= 3.2 || nearHouseCheck(gx, gy)) continue
    const [tx, ty] = toTerrain(Math.round(gx), Math.round(gy))
    if (rand() < 0.65) {
      rect(tctx, '#60a65a', tx, ty, 1, 2)
      rect(tctx, '#60a65a', tx + 2, ty + 1, 1, 1)
      rect(tctx, '#aee89c', tx + 1, ty - 1, 1, 1)
    } else {
      const petal = flowerColors[i % flowerColors.length]
      rect(tctx, '#5c9f56', tx + 1, ty + 1, 1, 2)
      rect(tctx, petal, tx, ty, 1, 1)
      rect(tctx, petal, tx + 2, ty, 1, 1)
      rect(tctx, petal, tx + 1, ty - 1, 1, 1)
      rect(tctx, '#ffd659', tx + 1, ty, 1, 1)
    }
  }

  // Dedicated delicate clover & buttercup tufts hugging the roadside band (d in 3.6..8.5)
  for (let i = 0; i < 420; i++) {
    const gx = -45 + rand() * 560
    const gy = 88 + rand() * 290
    const d = roadAt(gx, gy)
    if (d < 3.6 || d > 8.5 || nearHouseCheck(gx, gy)) continue
    const [tx, ty] = toTerrain(Math.round(gx), Math.round(gy))
    if (i % 4 === 0) {
      const petal = flowerColors[(i >> 2) % flowerColors.length]
      rect(tctx, '#5c9f56', tx + 1, ty + 1, 1, 1)
      rect(tctx, petal, tx, ty, 1, 1)
      rect(tctx, petal, tx + 2, ty, 1, 1)
      rect(tctx, '#ffd659', tx + 1, ty, 1, 1)
    } else {
      rect(tctx, '#5da357', tx, ty, 1, 2)
      rect(tctx, '#a6e494', tx + 1, ty, 1, 1)
    }
  }

  context.save()
  traceIsland(0)
  context.clip()
  context.imageSmoothingEnabled = false
  context.drawImage(terrain, 0, 0, w, h)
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
  { kind: 'tree-peach', x: 90, y: 292, w: 56, h: 64 },
  { kind: 'tree-peach', x: 342, y: 288, w: 56, h: 64 },
  { kind: 'tree-green', x: 454, y: 248, w: 54, h: 62 },
  { kind: 'tree-green', x: 112, y: 346, w: 52, h: 60 },
  { kind: 'tree-peach', x: 312, y: 340, w: 52, h: 60 },
  { kind: 'bush-flowers', x: 168, y: 128, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 322, y: 132, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 64, y: 212, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 226, y: 292, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 294, y: 240, w: 30, h: 25 },
  { kind: 'bush-flowers', x: 428, y: 160, w: 30, h: 25 },
  { kind: 'signpost', x: 215, y: 164, w: 26, h: 30 }
]

function drawEllipseShadow(context, cx, cy, rx, ry) {
  context.fillStyle = 'rgba(52, 82, 68, 0.24)'
  context.beginPath()
  context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  context.fill()
}

function drawOpenDoorway(context, house) {
  const dx = Math.round(house.x - 7)
  const dy = Math.round(house.y - 26)
  const dw = 16
  const dh = 22
  context.save()
  context.fillStyle = '#5b372c'
  context.beginPath()
  context.arc(dx + dw / 2, dy + 8, dw / 2 + 1, Math.PI, 0)
  context.lineTo(dx + dw + 1, dy + dh)
  context.lineTo(dx - 1, dy + dh)
  context.closePath()
  context.fill()

  const glow = context.createLinearGradient(0, dy, 0, dy + dh)
  glow.addColorStop(0, '#fff4c4')
  glow.addColorStop(1, '#f4ba5d')
  context.fillStyle = glow
  context.beginPath()
  context.arc(dx + dw / 2, dy + 8, dw / 2 - 1, Math.PI, 0)
  context.lineTo(dx + dw - 1, dy + dh)
  context.lineTo(dx + 1, dy + dh)
  context.closePath()
  context.fill()

  // Swung open wooden door edge inside the left side of the frame
  rect(context, '#9c6244', dx + 1, dy + 5, 3, dh - 5)
  rect(context, '#c9885b', dx + 2, dy + 6, 1, dh - 7)
  context.restore()
}

export function drawVillageScene(context, villageCanvas, player, walking, facing, time, appearance, door, options = {}) {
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

  for (const house of allHouses) {
    const img = villageImages.get('house-' + house.id)
    renderables.push({
      sortY: house.y + 1,
      draw: () => {
        if (!isLoaded(img)) return
        drawEllipseShadow(context, house.x + 12, house.y + 1, 44, 9)
        context.drawImage(img, Math.round(house.x - 36), Math.round(house.y - 83), 96, 88)
        if (options.openDoorHouse && options.openDoorHouse.id === house.id) {
          drawOpenDoorway(context, house)
        }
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
    sortY: options.openDoorHouse ? Math.max(player.y, options.openDoorHouse.y + 2) : player.y,
    draw: () => {
      if (!options.openDoorHouse) updateAndDrawFootPuffs(context, player, walking, facing, time)
      drawPlayer(context, player, walking, facing, time, appearance, {
        alpha: options.playerAlpha,
        scale: options.playerScale
      })
    }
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

const WALK_CYCLE_COLS = [0, 1, 2, 1]
const WALK_DOWN_GLASSES_OFFSET = [[1, 2], [0, -1], [1, 2]]
const WALK_RIGHT_EYE_X = [75, 74, 75]

const footPuffs = []
let lastStepSign = 0

function updateAndDrawFootPuffs(context, player, walking, facing, time) {
  if (time <= 0) return
  if (walking) {
    const stride = Math.sin(time / 115)
    const sign = stride >= 0 ? 1 : -1
    if (lastStepSign !== 0 && sign !== lastStepSign) {
      const backX = facing === 'left' ? 5 : facing === 'right' ? -5 : sign * 3.5
      const backY = facing === 'up' ? 2.5 : facing === 'down' ? -1.5 : 0.5
      footPuffs.push(
        { x: player.x + backX, y: player.y - 1 + backY, vx: backX * 0.008, vy: -0.018, born: time, life: 380, size: 2.2 },
        { x: player.x + backX * 0.55, y: player.y + backY, vx: backX * 0.004, vy: -0.012, born: time, life: 300, size: 1.5 }
      )
      while (footPuffs.length > 14) footPuffs.shift()
    }
    lastStepSign = sign
  } else {
    lastStepSign = 0
  }

  for (let i = footPuffs.length - 1; i >= 0; i--) {
    const puff = footPuffs[i]
    const age = time - puff.born
    if (age < 0 || age >= puff.life) {
      footPuffs.splice(i, 1)
      continue
    }
    const t = age / puff.life
    const px = puff.x + puff.vx * age
    const py = puff.y + puff.vy * age
    const r = puff.size * (1 - t * 0.35)
    context.fillStyle = `rgba(255, 246, 224, ${(0.68 * (1 - t)).toFixed(2)})`
    context.beginPath()
    context.arc(px, py, r, 0, Math.PI * 2)
    context.fill()
  }
}

function drawEyeBlink(context, hair) {
  context.fillStyle = '#fedcc6'
  context.fillRect(72, 36, 7, 7)
  context.fillRect(73, 43, 5, 1)
  if (hair !== 'bob') {
    context.fillRect(55, 36, 8, 7)
    context.fillRect(57, 43, 5, 1)
  }
  context.fillStyle = '#4b2b23'
  context.fillRect(72, 39, 1, 1)
  context.fillRect(73, 40, 5, 1)
  context.fillRect(78, 39, 1, 1)
  if (hair !== 'bob') {
    context.fillRect(55, 39, 1, 1)
    context.fillRect(56, 40, 6, 1)
    context.fillRect(62, 39, 1, 1)
  }
}

function drawSideWalkGlasses(context, glassesId, col) {
  const frameColor = GLASSES_COLORS[glassesId]
  if (!frameColor) return
  const ex = WALK_RIGHT_EYE_X[col] ?? 75
  const lx = ex - 5
  const ly = 35
  // Dark outer frame & translucent tinted lens + temple arm
  context.fillStyle = '#3c2420'
  context.fillRect(lx - 7, ly + 3, 7, 3)
  context.fillRect(lx, ly, 10, 10)
  context.fillStyle = frameColor
  context.fillRect(lx - 6, ly + 4, 6, 1)
  context.fillRect(lx + 1, ly + 1, 8, 8)
  context.fillStyle = 'rgba(240, 250, 255, 0.35)'
  context.fillRect(lx + 2, ly + 2, 6, 6)
}

export function drawPlayer(context, player, walking, facing, time, appearance, options = {}) {
  const x = Math.round(player.x)
  const y = Math.round(player.y)
  const alpha = options.alpha ?? 1
  const scale = options.scale ?? 1
  if (alpha <= 0) return

  context.save()
  try {
    context.imageSmoothingEnabled = false
    context.globalAlpha *= alpha
    if (scale !== 1) {
      context.translate(x, y)
      context.scale(scale, scale)
      context.translate(-x, -y)
    }

    const hair = appearance?.hair ?? 'braids'
    const outfit = appearance?.outfit ?? 'explorer'
    const glassesId = appearance?.glasses && appearance.glasses !== 'none' ? appearance.glasses : null
    const glassesImg = glassesId && isLoaded(glassesImages.get(glassesId)) ? glassesImages.get(glassesId) : null
    const glassesSideImg = glassesId && isLoaded(glassesSideImages.get(glassesId)) ? glassesSideImages.get(glassesId) : null
    const overImg = glassesImg && isLoaded(hairOverImages.get(hair)) ? hairOverImages.get(hair) : null

    if (hair === 'braids' && outfit === 'explorer' && isLoaded(walkExplorerImg)) {
      const row = facing === 'up' ? 1 : (facing === 'right' || facing === 'left') ? 2 : 0
      const flipX = facing === 'left' ? -1 : 1
      const col = walking && time > 0 ? WALK_CYCLE_COLS[Math.floor(time / 145) % 4] : 1
      const stepBounce = time > 0
        ? (walking ? (col !== 1 ? 0.65 : 0) : Math.sin(time / 480) * 0.25)
        : 0
      const sw = col !== 1 ? 15 : 16
      rect(context, 'rgba(58, 86, 78, 0.30)', x - Math.round(sw / 2), y - 2, sw, 4)
      rect(context, 'rgba(58, 86, 78, 0.22)', x - Math.round((sw - 4) / 2), y + 2, sw - 4, 1)

      context.save()
      context.translate(x, y - stepBounce)
      if (flipX < 0) context.scale(-1, 1)
      context.translate(-20, -37)
      context.scale(40 / 128, 40 / 128)
      context.drawImage(walkExplorerImg, col * 128, row * 128, 128, 128, 0, 0, 128, 128)
      if (glassesId) {
        if (row === 0 && glassesImg) {
          const [dx, dy] = WALK_DOWN_GLASSES_OFFSET[col] ?? [0, -1]
          context.drawImage(glassesImg, dx, dy)
          if (col === 1 && overImg) context.drawImage(overImg, dx, dy)
        } else if (row === 2) {
          if (glassesSideImg) context.drawImage(glassesSideImg, 0, 0)
          else drawSideWalkGlasses(context, glassesId, col)
        }
      }
      context.restore()
      return
    }

    // Full 4-direction paper-doll layering for every outfit & hair whose 4-dir assets are ready
    const walkBodyImg = walkBodyImages.get(outfit)
    const hairUpImg = hairUpImages.get(hair)
    const hairSideImg = hairSideImages.get(hair)
    const hairFrontImg = hairFrontImages.get(hair)
    const hairBackImg = hair === 'braids' ? null : hairBackImages.get(hair)
    if (isLoaded(walkBodyImg) && isLoaded(hairUpImg) && isLoaded(hairSideImg) && isLoaded(hairFrontImg) && (hair === 'braids' || isLoaded(hairBackImg))) {
      const row = facing === 'up' ? 1 : (facing === 'right' || facing === 'left') ? 2 : 0
      const flipX = facing === 'left' ? -1 : 1
      const col = walking && time > 0 ? WALK_CYCLE_COLS[Math.floor(time / 145) % 4] : 1
      const stepBounce = time > 0
        ? (walking ? (col !== 1 ? 0.65 : 0) : Math.sin(time / 480) * 0.25)
        : 0
      const blinking = time > 0 && !walking && (time % 3600 > 3470)
      const sw = col !== 1 ? 15 : 16
      rect(context, 'rgba(58, 86, 78, 0.30)', x - Math.round(sw / 2), y - 2, sw, 4)
      rect(context, 'rgba(58, 86, 78, 0.22)', x - Math.round((sw - 4) / 2), y + 2, sw - 4, 1)

      context.save()
      context.translate(x, y - stepBounce)
      if (flipX < 0) context.scale(-1, 1)
      context.translate(-20, -37)
      context.scale(40 / 128, 40 / 128)

      if (row === 0) {
        const headDy = col === 1 ? -1 : 0
        if (hairBackImg) context.drawImage(hairBackImg, 0, headDy)
        context.drawImage(walkBodyImg, col * 128, 0, 128, 128, 0, 0, 128, 128)
        context.drawImage(hairFrontImg, 0, headDy)
        if (blinking) {
          context.save()
          context.translate(0, headDy)
          drawEyeBlink(context, hair)
          context.restore()
        }
        if (glassesImg) context.drawImage(glassesImg, 0, headDy)
        if (overImg) context.drawImage(overImg, 0, headDy)
      } else if (row === 1) {
        context.drawImage(walkBodyImg, col * 128, 128, 128, 128, 0, 0, 128, 128)
        context.drawImage(hairUpImg, 0, 0)
      } else {
        context.drawImage(walkBodyImg, col * 128, 256, 128, 128, 0, 0, 128, 128)
        context.drawImage(hairSideImg, 0, 0)
        if (glassesSideImg) context.drawImage(glassesSideImg, 0, 0)
        else if (glassesId) drawSideWalkGlasses(context, glassesId, col)
      }

      context.restore()
      return
    }

    const layers = getHiResLayers(appearance)
    if (layers) {
      const hop = time > 0 ? (walking ? Math.abs(Math.sin(time / 110)) * 2.2 : Math.sin(time / 440) * 0.4) : 0
      const tilt = time > 0 && walking ? Math.sin(time / 110) * 0.05 : 0
      const flipX = facing === 'left' ? -1 : 1
      const blinking = time > 0 && !walking && (time % 3600 > 3470)

      rect(context, 'rgba(58, 86, 78, 0.30)', x - 8, y - 2, 16, 4)
      rect(context, 'rgba(58, 86, 78, 0.22)', x - 6, y + 2, 12, 1)

      context.save()
      context.translate(x, y - hop)
      if (tilt) context.rotate(tilt)
      if (flipX < 0) context.scale(-1, 1)
      context.translate(-20, -37)
      context.scale(40 / 128, 40 / 128)
      if (hair === 'braids') {
        context.drawImage(layers[0], 0, 0)
      } else {
        context.drawImage(layers[0], 0, 0)
        context.drawImage(layers[1], 0, 0)
        context.drawImage(layers[2], 0, 0)
      }
      if (blinking) drawEyeBlink(context, hair)
      if (glassesImg) context.drawImage(glassesImg, 0, 0)
      if (overImg) context.drawImage(overImg, 0, 0)
      context.restore()
      return
    }

    rect(context, 'rgba(58, 86, 78, 0.30)', x - 8, y - 2, 16, 4)
    rect(context, 'rgba(58, 86, 78, 0.22)', x - 6, y + 2, 12, 1)
    context.drawImage(playerFrame(walking, facing, time, appearance), x - 16, y - 29, 32, 32)
    if (glassesId) {
      drawLegacyGlasses(context, glassesId, facing, x - 16, y - 29, 1)
    }
  } finally {
    context.restore()
  }
}

export function drawInterior(context, house, appearance) {
  context.imageSmoothingEnabled = false
  context.drawImage(sprite('rooms', house.id), 0, 0)
  drawPlayer(context, { x: 76, y: 151 }, false, 'down', 0, appearance)
}

export function buildHomeRoom() {
  const S = 2
  const w = homeRoom.width * S
  const h = homeRoom.height * S
  const { canvas, context } = pixelSurface(w, h)
  context.save()
  context.scale(S, S)

  // Outer timber shell around the room
  rect(context, '#4f3342', 18, 8, 244, 178)
  rect(context, '#8a5945', 20, 10, 240, 174)
  rect(context, '#b9835e', 22, 12, 236, 170)

  // Warm cream pastel wallpaper + subtle stripes
  rect(context, '#fff5e0', 24, 14, 232, 52)
  for (let x = 28; x < 252; x += 8) {
    rect(context, '#f7e6c8', x, 14, 3, 42)
  }
  // Wainscoting + wood baseboard
  rect(context, '#f0d8b6', 24, 54, 232, 10)
  for (let x = 28; x < 252; x += 12) {
    rect(context, '#e2c29b', x, 56, 1, 8)
  }
  rect(context, '#9c6a4c', 24, 53, 232, 2)
  rect(context, '#7c4e3d', 24, 64, 232, 2)

  // Cozy central window with sky, cloud & mint gingham curtains
  rect(context, '#7c4e3d', 112, 16, 56, 34)
  rect(context, '#cdeeff', 115, 19, 50, 26)
  rect(context, '#eefaff', 118, 22, 14, 6)
  rect(context, '#fffdf5', 142, 24, 12, 5)
  rect(context, '#9c6a4c', 139, 19, 2, 26)
  rect(context, '#9c6a4c', 115, 31, 50, 2)
  // Mint curtains
  rect(context, '#54aa92', 113, 18, 9, 28)
  rect(context, '#7bd9be', 114, 19, 6, 26)
  rect(context, '#54aa92', 158, 18, 9, 28)
  rect(context, '#7bd9be', 160, 19, 6, 26)
  rect(context, '#c9885b', 110, 46, 60, 4)

  // Framed village picture on left-center wall
  rect(context, '#8a5945', 94, 22, 14, 16)
  rect(context, '#bfe7f0', 96, 24, 10, 8)
  rect(context, '#83c478', 96, 31, 10, 5)
  rect(context, '#ff85a0', 99, 28, 4, 3)

  // Honey oak wooden plank floor
  rect(context, '#e9c394', 24, 66, 232, 106)
  for (let y = 76; y < 172; y += 10) {
    rect(context, '#d5a875', 24, y, 232, 1)
    const offset = ((y / 10) % 2) * 18
    for (let x = 40 + offset; x < 252; x += 36) {
      rect(context, '#d5a875', x, y - 10, 1, 10)
    }
  }
  // Soft top wall floor shadow
  rect(context, 'rgba(92, 56, 44, 0.14)', 24, 66, 232, 4)

  // Large pastel mint & cream oval woven rug
  context.fillStyle = '#c5ebd9'
  context.beginPath()
  context.ellipse(140, 124, 48, 26, 0, 0, Math.PI * 2)
  context.fill()
  context.strokeStyle = '#6ec2a6'
  context.lineWidth = 2
  context.stroke()
  context.fillStyle = '#fff9ec'
  context.beginPath()
  context.ellipse(140, 124, 36, 18, 0, 0, Math.PI * 2)
  context.fill()

  // Front doorway recess at bottom center + sunlight beam + welcome mat
  rect(context, '#7c4e3d', 118, 170, 44, 14)
  rect(context, '#f5d292', 120, 170, 40, 12)
  context.fillStyle = 'rgba(255, 242, 178, 0.32)'
  context.beginPath()
  context.moveTo(120, 170)
  context.lineTo(160, 170)
  context.lineTo(170, 150)
  context.lineTo(110, 150)
  context.closePath()
  context.fill()

  // Coral pastel welcome mat
  rect(context, '#b54c68', 123, 156, 34, 12)
  rect(context, '#ff8aa6', 124, 157, 32, 10)
  rect(context, '#ffd6df', 127, 159, 26, 6)

  context.restore()
  return canvas
}

function drawRoomWardrobeProp(context) {
  // Wooden double-door wardrobe (x: 32..70, y: 42..82)
  rect(context, '#4f3342', 32, 34, 38, 48)
  rect(context, '#c48358', 34, 36, 34, 44)
  rect(context, '#dea072', 36, 38, 14, 34)
  rect(context, '#dea072', 52, 38, 14, 34)
  rect(context, '#8a553d', 50, 38, 2, 34)
  rect(context, '#ffd45e', 47, 54, 2, 4)
  rect(context, '#ffd45e', 53, 54, 2, 4)
  rect(context, '#ff85a0', 38, 74, 26, 3)

  // Standing full-length mirror next to wardrobe (x: 74..92, y: 44..82)
  rect(context, '#4f3342', 74, 40, 18, 40)
  rect(context, '#b97b55', 76, 42, 14, 36)
  rect(context, '#dcf6ff', 78, 44, 10, 30)
  rect(context, '#ffffff', 80, 47, 2, 10)
  rect(context, '#ffffff', 83, 46, 1, 6)
}

function drawRoomDeskProp(context) {
  // Study stool tucked under desk (sort behind desk top)
  rect(context, '#4f3342', 206, 80, 18, 10)
  rect(context, '#f09db0', 208, 81, 14, 5)
  rect(context, '#9c6a4c', 209, 86, 3, 4)
  rect(context, '#9c6a4c', 218, 86, 3, 4)

  // Warm wooden desk (x: 182..248, y: 44..84)
  rect(context, '#4f3342', 182, 46, 66, 38)
  rect(context, '#d59364', 184, 48, 62, 16)
  rect(context, '#eec08e', 186, 49, 58, 12)
  rect(context, '#b5744c', 184, 64, 62, 18)
  rect(context, '#9a5f3e', 194, 66, 42, 16)

  // Open review notebook on desk
  rect(context, '#7c4e3d', 202, 50, 24, 10)
  rect(context, '#fffdf6', 203, 51, 10, 8)
  rect(context, '#fffdf6', 215, 51, 10, 8)
  rect(context, '#e09d78', 205, 53, 6, 1)
  rect(context, '#e09d78', 205, 55, 5, 1)
  rect(context, '#68b99c', 217, 53, 6, 1)

  // Cozy desk lamp on left side
  rect(context, '#4f3342', 187, 36, 12, 14)
  rect(context, '#ffd45e', 188, 37, 10, 7)
  rect(context, '#fff5bf', 190, 38, 4, 4)
  rect(context, '#9c6a4c', 192, 44, 2, 5)

  // Pastel pencil holder on right side
  rect(context, '#4f3342', 233, 41, 9, 10)
  rect(context, '#83d1b7', 234, 44, 7, 6)
  rect(context, '#ff85a0', 235, 40, 2, 4)
  rect(context, '#ffd45e', 238, 39, 2, 5)
}

function drawRoomBedProp(context) {
  // Cozy coral quilt bed (x: 28..76, y: 112..162)
  rect(context, '#4f3342', 28, 110, 48, 52)
  rect(context, '#b5744c', 30, 112, 44, 8)
  rect(context, '#fffaf0', 31, 120, 42, 14)
  rect(context, '#ffefc7', 37, 122, 30, 8)
  rect(context, '#ff8fa8', 30, 132, 44, 26)
  rect(context, '#ffb5c6', 32, 134, 40, 14)
  rect(context, '#9c6a4c', 30, 156, 44, 4)
}

function drawRoomPlantProp(context) {
  // Round yellow cushion + leafy potted plant (x: 222..250, y: 126..160)
  rect(context, '#4f3342', 204, 144, 16, 12)
  rect(context, '#ffe07d', 205, 145, 14, 10)
  rect(context, '#fff4bf', 207, 147, 10, 5)

  rect(context, '#4f3342', 228, 142, 18, 16)
  rect(context, '#cf7d5c', 229, 143, 16, 14)
  rect(context, '#e69874', 228, 141, 18, 4)
  // Green leaves
  rect(context, '#3b7352', 224, 126, 26, 17)
  rect(context, '#6cc482', 226, 128, 10, 12)
  rect(context, '#85dc93', 238, 127, 10, 12)
  rect(context, '#98ec9e', 231, 123, 12, 11)
}

function drawRoomPropImage(context, id, x, y, w, h, shadow, fallback) {
  const img = villageImages.get(id)
  if (!isLoaded(img)) {
    fallback()
    return
  }
  if (shadow) {
    context.fillStyle = 'rgba(72, 44, 34, 0.24)'
    context.beginPath()
    context.ellipse(shadow.cx, shadow.cy, shadow.rx, shadow.ry, 0, 0, Math.PI * 2)
    context.fill()
  }
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  const dx = x + (w - dw) / 2
  const dy = y + (h - dh)
  context.imageSmoothingEnabled = false
  context.drawImage(img, dx, dy, dw, dh)
}

function drawStarShelf(context, earnedStars) {
  // Compact wooden trophy shelf on upper right wall above the desk (x: 196..244, y: 15..27)
  rect(context, '#4f3342', 196, 23, 48, 4)
  rect(context, '#b9835e', 197, 24, 46, 2)
  rect(context, '#7c4e3d', 201, 26, 3, 2)
  rect(context, '#7c4e3d', 236, 26, 3, 2)
  for (let i = 0; i < 3; i++) {
    const sx = 203 + i * 13
    const earned = i < earnedStars
    rect(context, '#4f3342', sx, 16, 8, 8)
    rect(context, earned ? '#ffd45e' : '#e8d6be', sx + 1, 17, 6, 6)
    if (earned) {
      rect(context, '#fff8cf', sx + 2, 18, 2, 2)
      rect(context, '#f0a629', sx + 4, 21, 3, 2)
    }
  }
}

export function drawHomeScene(context, roomCanvas, player, walking, facing, time, appearance, activeZone, earnedStars = 0, options = {}) {
  const bgImg = villageImages.get('room-home-bg')
  context.save()
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.fillStyle = isLoaded(bgImg) ? '#2c1215' : '#3b2735'
  context.fillRect(0, 0, context.canvas.width, context.canvas.height)
  context.restore()

  context.imageSmoothingEnabled = false
  if (isLoaded(bgImg)) {
    context.drawImage(bgImg, 0, 0, homeRoom.width, homeRoom.height)
  } else {
    context.drawImage(roomCanvas, 0, 0, homeRoom.width, homeRoom.height)
  }
  drawStarShelf(context, earnedStars)

  if (activeZone) {
    const pulse = 0.38 + 0.22 * Math.sin(time / 180)
    context.fillStyle = `rgba(255, 229, 128, ${pulse.toFixed(2)})`
    context.beginPath()
    context.ellipse(activeZone.x, activeZone.y + 4, 15, 6, 0, 0, Math.PI * 2)
    context.fill()
    const bob = Math.round(Math.sin(time / 220) * 1.5)
    rect(context, '#9e5a1d', activeZone.x - 7, activeZone.y + 4 + bob, 14, 5)
    rect(context, '#ffe580', activeZone.x - 6, activeZone.y + 5 + bob, 12, 3)
  }

  const renderables = [
    {
      sortY: 82,
      draw: () => drawRoomPropImage(
        context, 'room-wardrobe', 27, 23, 70, 63,
        { cx: 62, cy: 85, rx: 32, ry: 4 },
        () => drawRoomWardrobeProp(context)
      )
    },
    {
      sortY: 88,
      draw: () => drawRoomPropImage(
        context, 'room-desk', 178, 28, 76, 63,
        { cx: 216, cy: 89, rx: 33, ry: 4 },
        () => drawRoomDeskProp(context)
      )
    },
    {
      sortY: 160,
      draw: () => drawRoomPropImage(
        context, 'room-plant', 206, 116, 46, 51,
        { cx: 229, cy: 164, rx: 21, ry: 5 },
        () => drawRoomPlantProp(context)
      )
    },
    {
      sortY: 164,
      draw: () => drawRoomPropImage(
        context, 'room-bed', 24, 103, 54, 67,
        { cx: 51, cy: 168, rx: 25, ry: 5 },
        () => drawRoomBedProp(context)
      )
    },
    {
      sortY: player.y,
      draw: () => drawPlayer(context, player, walking, facing, time, appearance, {
        alpha: options.playerAlpha,
        scale: options.playerScale
      })
    }
  ]
  renderables.sort((a, b) => a.sortY - b.sortY)
  for (const item of renderables) item.draw()
}

export function drawIrisTransition(context, canvasWidth, canvasHeight, progress, focusX, focusY) {
  if (progress <= 0) return
  const clamped = Math.max(0, Math.min(1, progress))
  const maxRadius = Math.hypot(canvasWidth, canvasHeight)
  const radius = Math.max(0, maxRadius * (1 - clamped))

  context.save()
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.fillStyle = '#382436'
  context.beginPath()
  context.rect(0, 0, canvasWidth, canvasHeight)
  if (radius > 0.5) {
    context.arc(focusX, focusY, radius, 0, Math.PI * 2, true)
  }
  context.fill('evenodd')
  context.restore()
}
