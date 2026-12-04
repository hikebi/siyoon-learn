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
  const loadAsset = (map, id, path) => {
    const img = new Image()
    img.addEventListener('load', notifyReady)
    img.src = path
    map.set(id, img)
  }
  walkExplorerImg = new Image()
  walkExplorerImg.addEventListener('load', notifyReady)
  walkExplorerImg.src = '/assets/walk-explorer-braids.png'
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

  // Smooth curved footpaths connecting all 3 house doorways, central plaza & trails
  const trailCurves = [
    { pts: sampleCubicBezier([246, 105], [246, 134], [246, 162], [246, 190], 10), hw: 12.5 },
    { pts: sampleCubicBezier([246, 190], [243, 245], [249, 305], [246, 360], 18), hw: 12.5 },
    { pts: sampleCubicBezier([115, 127], [115, 144], [115, 156], [120, 167], 8), hw: 11.5 },
    { pts: sampleCubicBezier([120, 167], [156, 179], [198, 189], [246, 190], 14), hw: 12.5 },
    { pts: sampleCubicBezier([120, 167], [84, 174], [32, 174], [-34, 174], 14), hw: 12.5 },
    { pts: sampleCubicBezier([375, 133], [375, 148], [374, 160], [371, 170], 8), hw: 11.5 },
    { pts: sampleCubicBezier([371, 170], [336, 181], [294, 189], [246, 190], 14), hw: 12.5 },
    { pts: sampleCubicBezier([371, 170], [412, 184], [458, 200], [506, 210], 14), hw: 12.5 }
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
    [375, 136, 13]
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
  for (const [dx, dy] of [[115, 134], [115, 141], [246, 113], [246, 121], [375, 141], [375, 149]]) {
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
        const nearDoor = houses.some(house => Math.hypot(bx - house.x, by - house.y) < 17)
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
    houses.some(house => Math.abs(gx - house.x) < 42 && gy > house.y - 72 && gy < house.y + 18)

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
  { kind: 'bush-flowers', x: 428, y: 160, w: 30, h: 25 },
  { kind: 'signpost', x: 215, y: 164, w: 26, h: 30 }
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
    draw: () => {
      updateAndDrawFootPuffs(context, player, walking, facing, time)
      drawPlayer(context, player, walking, facing, time, appearance)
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

export function drawPlayer(context, player, walking, facing, time, appearance) {
  const x = Math.round(player.x)
  const y = Math.round(player.y)
  context.imageSmoothingEnabled = false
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
}

export function drawInterior(context, house, appearance) {
  context.imageSmoothingEnabled = false
  context.drawImage(sprite('rooms', house.id), 0, 0)
  drawPlayer(context, { x: 76, y: 151 }, false, 'down', 0, appearance)
}
