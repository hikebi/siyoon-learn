// Build with: node tools/draw-pixelbolt.mjs /path/to/Pixelbolt
// Pixelbolt source revision: aecea42130b678f9d796f49632a09adac3aeaaa8
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { houses, island, villageBounds } from '../learning.mjs'
import { hairstyles, outfits } from './wardrobe-recipes.mjs'

if (!process.argv[2]) throw new Error('Pass the path to a Pixelbolt checkout')
const { renderProject } = await import(pathToFileURL(resolve(process.argv[2], 'src/index.js')))

const ink = '#34334c'
const cream = '#fff0cc'
const skin = '#f6bd89'
const shade = '#c87e67'
const hair = '#4c374c'
const gloss = '#86505b'
const teal = '#397d82'
const mint = '#68c5a8'
const gold = '#ffc75c'
const wood = '#835755'

const rect = (color, x, y, w, h) => ({ op: 'rect', color, x, y, w, h })
const ellipse = (color, x, y, w, h) => ({ op: 'ellipse', color, x, y, w, h })
const poly = (color, points) => ({ op: 'polygon', color, points })
const line = (color, x, y, x2, y2) => ({ op: 'line', color, x, y, x2, y2 })

const recipe = (name, width, height, frames) => ({ version: 1, name, width, height, palette: {}, frames })
const frame = (name, ops, duration = 100) => ({ name, ops, duration })

function mirror(ops) {
  return ops.map(op => op.points
    ? { ...op, points: op.points.map(([x, y]) => [31 - x, y]).reverse() }
    : { ...op, x: 32 - op.x - op.w })
}

function raise(ops, amount) {
  return ops.map(op => op.points
    ? { ...op, points: op.points.map(([x, y]) => [x, y - amount]) }
    : { ...op, y: op.y - amount })
}

function child(direction, phase) {
  const back = direction === 'up'
  const side = direction === 'right' || direction === 'left'
  const stepping = phase === 'step-a' || phase === 'step-b'
  const bob = Number(stepping || phase === 'breathe')
  const blink = phase === 'blink'
  const feet = phase === 'step-a' ? [-2, 1] : phase === 'step-b' ? [1, -2] : [0, 0]
  const ribbon = '#ed899e'
  const braid = (x, y, swing) => [
    ellipse(ink, x, y - bob, 7, 9),
    ellipse(hair, x + 1, y + 1 - bob, 5, 8),
    ellipse(ink, x + swing, y + 6 - bob, 6, 8),
    ellipse(gloss, x + swing + 1, y + 7 - bob, 4, 5),
    rect(ribbon, x + swing + 1, y + 10 - bob, 4, 2),
    rect(cream, x + swing + 1, y + 10 - bob, 1, 1)
  ]
  const swing = Math.sign(feet[0])
  const layers = [
    { name: 'braids', ops: [
      ...braid(side ? 4 : 3, 11, swing),
      ...(side ? [] : braid(23, 11, -swing))
    ] },
    { name: 'boots', ops: feet.flatMap((lift, index) => {
      const x = 9 + index * 7 + (side ? lift : 0)
      const y = 25 + Math.min(0, lift)
      return [rect(ink, x, y, 7, 5), rect('#a16653', x + 1, y + 2, 5, 2), rect(gold, x + 1, y + 3, 4, 1)]
    }) },
    { name: 'outfit', ops: [
      ellipse(ink, 7, 15 - bob, 18, 13), rect(teal, 9, 18 - bob, 14, 8),
      rect(mint, 11, 19 - bob, 4, 5), rect('#26606c', 10, 25 - bob, 12, 2),
      rect(ink, 7, 20 - bob + Math.max(0, feet[0]), 4, 5),
      rect(skin, 8, 22 - bob + Math.max(0, feet[0]), 2, 2),
      rect(ink, 21, 19 - bob + Math.max(0, feet[1]), 4, 5),
      rect(skin, 22, 21 - bob + Math.max(0, feet[1]), 2, 2),
      rect(ribbon, 11, 18 - bob, 10, 2),
      ...(back || side ? [
        rect(ink, 8, 18 - bob, 8, 9), rect('#ad656f', 9, 19 - bob, 6, 7),
        rect(ribbon, 9, 19 - bob, 6, 3), rect(gold, 11, 21 - bob, 2, 2)
      ] : [
        rect('#3b656e', 14, 20 - bob, 7, 5), rect(gloss, 15, 20 - bob, 5, 4),
        rect(ribbon, 15, 20 - bob, 5, 2), rect(gold, 17, 22 - bob, 1, 1)
      ])
    ] },
    { name: 'face', ops: [
      ellipse(ink, 6, 3 - bob, 21, 17),
      ellipse(shade, 7, 5 - bob, 19, 14),
      ellipse(skin, 9, 6 - bob, 16, 12),
      ...(back ? [] : [
        ...(side ? [20] : [12, 19]).flatMap(x => [
          rect(ink, x, 12 - bob, 2, blink ? 1 : 3),
          ...(blink ? [] : [rect(cream, x, 12 - bob, 1, 1)])
        ]),
        ...(side ? [rect(skin, 24, 13 - bob, 2, 2)] : [rect('#e69280', 10, 15 - bob, 3, 1)]),
        rect('#e69280', 22, 15 - bob, 2, 1),
        rect('#a95d62', side ? 22 : 15, 16 - bob, 2, 1)
      ])
    ] },
    { name: 'hair', ops: [
      ellipse(ink, 5, 2 - bob, 22, back ? 18 : 10),
      ellipse(hair, 6, 3 - bob, 20, back ? 16 : 8),
      poly(hair, [[7, 7-bob], [side ? 17 : 12, 7-bob], [11, 15-bob], [7, 14-bob]]),
      poly(gloss, [[8, 8-bob], [12, 4-bob], [20, 4-bob], [16, 6-bob], [12, 6-bob], [10, 9-bob]]),
      ...(back ? [rect(gloss, 11, 11-bob, 2, 5), rect('#362d43', 18, 11-bob, 4, 7)] :
        [poly(hair, [[12, 10-bob], [15, 6-bob], [22, 7-bob], [25, 9-bob], [24, 11-bob], [19, 9-bob], [16, 11-bob]])]),
      ...(back ? [] : [
        rect('#a54c67', 7, 7 - bob, 6, 3), rect(ribbon, 8, 7 - bob, 4, 2),
        rect(cream, 10, 6 - bob, 1, 3)
      ])
    ] }
  ]
  if (direction === 'left') {
    for (const layer of layers) layer.ops = mirror(layer.ops)
  }
  return { name: direction + '-' + phase, duration: phase === 'blink' ? 100 : 95, layers }
}

const phases = ['idle', 'breathe', 'blink', 'step-a', 'step-b']
const directions = ['down', 'left', 'right', 'up']
const player = recipe('siyoon-explorer', 32, 32, directions.flatMap(direction => phases.map(phase => child(direction, phase))))
player.sheet = { columns: phases.length, padding: 1 }
player.animations = Object.fromEntries(directions.flatMap(direction => [
  [direction + '-stand', { frames: ['idle', 'breathe', 'idle', 'blink'].map(phase => direction + '-' + phase) }],
  [direction + '-walk', { frames: ['idle', 'step-a', 'idle', 'step-b'].map(phase => direction + '-' + phase) }]
]))

function wardrobeRecipes() {
  const wardrobe = {}
  const poses = directions.flatMap(direction => phases.map(phase => ({
    direction,
    phase,
    name: direction + '-' + phase,
    bob: Number(['breathe', 'step-a', 'step-b'].includes(phase)),
    layers: Object.fromEntries(child(direction, phase).layers.map(layer => [layer.name, layer.ops]))
  })))

  wardrobe.boots = recipe('wardrobe-boots', 32, 32, poses.map(pose => frame(pose.name, pose.layers.boots)))

  for (const [id, style] of Object.entries(hairstyles)) {
    const frames = poses.flatMap(({ direction, name, bob, layers }) => {
      if (id === 'braids') return [frame(name + '-back', layers.braids), frame(name + '-head', [...layers.face, ...layers.hair])]
      const orient = ops => direction === 'left' ? mirror(raise(ops, bob)) : raise(ops, bob)
      const baseColor = style.front.find(op => op.color !== ink).color
      const backCover = direction === 'up' ? [
        ellipse(ink, 6, 7 - bob, 21, 13),
        ellipse(baseColor, 7, 8 - bob, 19, 11),
        rect('#362d4355', 18, 11 - bob, 3, 6)
      ] : []
      return [
        frame(name + '-back', orient(style.back)),
        frame(name + '-head', [...layers.face, ...orient(style.front), ...backCover])
      ]
    })
    wardrobe['hair-' + id] = recipe('wardrobe-hair-' + id, 32, 32, frames)
  }

  for (const [id, ops] of Object.entries(outfits)) {
    const frames = poses.map(({ direction, name, bob, layers }) => {
      if (id === 'explorer') return frame(name, layers.outfit)
      const lifted = raise(ops, bob)
      return frame(name, direction === 'left' ? mirror(lifted) : lifted)
    })
    wardrobe['outfit-' + id] = recipe('wardrobe-outfit-' + id, 32, 32, frames)
  }
  return wardrobe
}

const land = '#83b477'
const water = '#4d9ba9'
const tiles = recipe('island-tiles', 16, 16, [
  frame('sea', [rect(water, 0, 0, 16, 16)]),
  frame('ripples', [rect(water, 0, 0, 16, 16), rect('#71b3b9', 3, 5, 7, 1), rect('#8bc9c2', 7, 4, 3, 1), rect('#448899', 8, 12, 6, 1)]),
  frame('grass', [rect(land, 0, 0, 16, 16)]),
  frame('sprigs', [rect(land, 0, 0, 16, 16), line('#608c66', 4, 11, 6, 13), line('#c3d794', 8, 9, 6, 13), rect('#95bf80', 10, 3, 4, 1)]),
  frame('clover', [rect(land, 0, 0, 16, 16), rect('#699962', 8, 8, 4, 2), rect('#a2c480', 9, 7, 2, 2), rect('#f7dba0', 11, 7, 1, 1)]),
  frame('pebbles', [rect(land, 0, 0, 16, 16), ellipse('#709377', 3, 4, 5, 3), rect('#add1a0', 4, 4, 2, 1)])
])

function tree(x, y, amber) {
  const [deep, mid, light] = amber ? ['#9d515d', '#d18363', '#f4bb7e'] : ['#376660', '#4b8b75', '#79b486']
  return [
    ellipse('#64986d', x - 15, y - 4, 32, 7),
    rect('#634b4d', x - 3, y - 19, 7, 20), rect('#a97860', x - 2, y - 16, 2, 15),
    ellipse(deep, x - 16, y - 30, 33, 23), ellipse(deep, x - 11, y - 39, 25, 25),
    ellipse(mid, x - 14, y - 29, 27, 16), ellipse(mid, x - 10, y - 37, 22, 21),
    ellipse(light, x - 8, y - 34, 13, 10), ellipse(mid, x + 2, y - 25, 13, 12),
    rect(light, x - 10, y - 23, 4, 2), rect(light, x + 5, y - 23, 4, 2),
    rect(amber ? cream : '#b0c985', x - 4, y - 31, 3, 1)
  ]
}

function subjectMark(id, x, y) {
  if (id === 'math') return [
    rect(ink, x, y, 21, 13), rect('#efba75', x + 2, y + 2, 17, 9),
    ...[3, 6, 9].flatMap((row, index) => [
      rect(wood, x + 3, y + row, 15, 1), rect('#ac515a', x + 5 + index * 3, y + row - 1, 5, 3)
    ])
  ]
  if (id === 'english') return [
    rect(ink, x, y, 21, 13), rect(cream, x + 1, y + 1, 19, 11),
    { op: 'grid', x: x + 3, y: y + 4, rows: ['.a..aa..aaa', 'a.a.a.a.a..', 'aaa.aa..a..', 'a.a.a.a.a..', 'a.a.aa..aaa'] }
  ]
  return [
    poly(ink, [[x,y],[x+8,y],[x+10,y+2],[x+13,y],[x+20,y],[x+20,y+10],[x+12,y+10],[x+10,y+12],[x+7,y+10],[x,y+10]]),
    rect(cream, x + 2, y + 2, 7, 6), rect('#ffdb9d', x + 11, y + 2, 8, 6),
    rect('#b17d75', x + 4, y + 4, 4, 1), rect('#b17d75', x + 13, y + 5, 4, 1)
  ]
}

function cottage(house, x, y) {
  const at = (color, points) => poly(color, points.map(([dx, dy]) => [x + dx, y + dy]))
  const { roof, shade, light, id } = house
  const ops = [
    ellipse('#69936c', x - 46, y - 8, 102, 17),
    at(ink, [[-37,-38],[39,-48],[52,-47],[52,-14],[33,1],[-37,1]]),
    at('#ba916d', [[31,-35],[50,-46],[50,-15],[31,-2]]),
    rect('#e9bd8e', x - 35, y - 38, 66, 37),
    rect('#ffe2af', x - 33, y - 38, 61, 30),
    rect(wood, x - 35, y - 5, 66, 4),
    at(ink, [[-46,-38],[-16,-72],[30,-80],[58,-53],[36,-34]]),
    at(shade, [[-15,-70],[30,-78],[55,-53],[34,-39],[11,-46]]),
    at(roof, [[-43,-40],[-15,-70],[13,-66],[36,-38]]),
    at(light, [[-43,-40],[-15,-70],[12,-66],[15,-62],[-14,-65],[-36,-41]]),
    rect(ink, x + 38, y - 78, 10, 24), rect('#b97463', x + 39, y - 76, 7, 20),
    rect('#efae83', x + 38, y - 80, 11, 4)
  ]
  for (let row = 0; row < 4; row++) {
    const left = x - 17 - row * 6
    const top = y - 62 + row * 6
    ops.push(line(shade, left, top, x + 15 + row * 5, top + 3))
    for (let joint = left + 7 + (row % 2) * 3; joint < x + 11 + row * 4; joint += 9) {
      ops.push(rect(shade, joint, top + 1, 1, 3))
    }
  }
  ops.push(
    ellipse(ink, x - 12, y - 29, 24, 20), rect(ink, x - 12, y - 20, 24, 20),
    ellipse('#a86f62', x - 9, y - 26, 18, 16), rect('#a86f62', x - 9, y - 18, 18, 17),
    rect('#794f52', x - 1, y - 24, 2, 23), rect(gold, x + 4, y - 12, 3, 2),
    rect('#d9a678', x - 15, y, 30, 3), rect(cream, x - 17, y + 3, 34, 2),
    rect(ink, x - 31, y - 28, 15, 18), rect('#74aeb7', x - 29, y - 26, 11, 13),
    rect('#c9e3cf', x - 28, y - 25, 4, 4), rect(cream, x - 25, y - 26, 2, 13),
    rect(cream, x - 29, y - 20, 11, 1),
    ...subjectMark(id, x + 14, y - 28)
  )
  return ops
}

const paths = [
  [[246,110],[246,322],[227,378]],
  [[115,129],[127,153],[167,171],[246,172],[311,171],[355,153],[375,135]],
  [[115,145],[78,153],[-9,180],[-13,220],[37,259],[116,303],[179,322],[246,322]],
  [[372,146],[416,169],[472,178],[535,163]],
  [[246,322],[297,319],[333,292],[346,264],[413,220],[472,178]]
]

function paving(points, width, color) {
  const half = width / 2
  const result = points.map(([x, y]) => ellipse(color, Math.round(x - half), Math.round(y - half), width, width))
  for (let index = 1; index < points.length; index++) {
    const [ax, ay] = points[index - 1]
    const [bx, by] = points[index]
    const factor = half / Math.hypot(bx - ax, by - ay)
    const dx = Math.round((ay - by) * factor)
    const dy = Math.round((bx - ax) * factor)
    result.push(poly(color, [[ax+dx,ay+dy], [bx+dx,by+dy], [bx-dx,by-dy], [ax-dx,ay-dy]]))
  }
  return result
}

const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-/:;<=>?@[]^_{|}'

function indexFrames(project) {
  const { width, height } = project
  const palette = []
  const indexes = new Map()
  const frames = {}
  for (const { name, data } of project.frames) {
    frames[name] = Array.from({ length: height }, (_, y) => {
      let row = ''
      for (let x = 0; x < width; x++) {
        const offset = (y * width + x) * 4
        if (!data[offset + 3]) {
          row += '.'
          continue
        }
        const color = '#' + Buffer.from(data.subarray(offset, offset + 4)).toString('hex')
        if (!indexes.has(color)) {
          if (palette.length === alphabet.length) throw new Error('Sprite palette exceeds the pixel encoding')
          indexes.set(color, alphabet[palette.length])
          palette.push(color)
        }
        row += indexes.get(color)
      }
      return row
    })
  }
  return { palette, frames }
}

function villageRecipe() {
  const { x: left, y: top, width, height } = villageBounds
  const point = ([x, y]) => [x - left, y - top]
  const shore = island.map(point)
  const { palette, frames: symbols } = indexFrames(renderProject(tiles))
  const spec = recipe('siyoon-island', width, height, [])
  spec.palette = Object.fromEntries(palette.map((color, index) => [alphabet[index], color]))
  spec.palette.a = '#394663'
  spec.symbols = symbols

  function inside(x, y) {
    let result = false
    for (let index = 0; index < shore.length; index++) {
      const [ax, ay] = shore[index]
      const [bx, by] = shore[(index + 1) % shore.length]
      if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) result = !result
    }
    return result
  }

  const sea = [rect(water, 0, 0, width, height)]
  const meadow = []
  let seed = 61
  for (let y = 0; y < height; y += 16) {
    for (let x = 0; x < width; x += 16) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const variation = seed >>> 24
      if (variation % 5 === 0 && y + 16 <= height) sea.push({ op: 'stamp', symbol: 'ripples', x, y })
      if ([[x,y], [x+15,y], [x,y+15], [x+15,y+15]].every(([tx, ty]) => inside(tx, ty))) {
        meadow.push({ op: 'stamp', symbol: ['grass','grass','sprigs','clover','pebbles'][variation % 5], x, y })
      }
    }
  }
  const shifted = dy => shore.map(([x, y]) => [x, y + dy])
  const terrain = [
    poly('#397e91', shifted(10)), poly('#81bdb2', shifted(7)),
    poly('#a08668', shifted(5)), poly('#e0c495', shifted(3)), poly(land, shore)
  ]
  const walks = [[25, '#9d8a70'], [21, '#c0a17a'], [17, '#eed3a0']].flatMap(([width, color]) =>
    paths.flatMap(path => paving(path.map(point), width, color)))
  for (const [x, y] of [[-8,204],[76,151],[145,162],[204,172],[246,150],[246,208],[246,256],[246,279],[246,308],[222,322],[309,309],[370,250],[325,168],[441,172],[512,169]]) {
    walks.push(rect('#d3b589', x - left, y - top, 6, 2), rect('#f9e4b5', x - left + 1, y - top - 1, 4, 1))
  }

  const grove = [
    [61,95],[76,73],[67,127],[176,66],[155,62],[201,58],[289,62],[310,57],[343,65],[414,86],
    [439,120],[446,143],[43,151],[63,197],[430,212],[449,182],[390,244],[109,244],[80,236],
    [174,235],[312,262],[-34,175],[-26,210],[-18,254],[14,247],[18,121],[43,270],[85,282],[102,319],
    [139,349],[173,358],[204,369],[282,363],[308,343],[344,325],[367,293],[462,111],[492,118],
    [515,137],[548,148],[548,183],[517,205],[483,218],[450,223]
  ]
  const garden = [[81,173],[95,167],[146,195],[161,192],[179,211],[212,142],[284,198],[293,207],
    [401,171],[399,187],[318,221],[231,264],[272,284],[220,340],[175,342],[129,285],[24,207],[503,146]]
  const flowers = garden.flatMap(([x, y], index) => {
    const [tx, ty] = point([x, y])
    const petal = ['#f5a3a5', '#ffe7a4', '#eee9c4'][index % 3]
    return [[0,0], [4,5], [10,2]].flatMap(([dx, dy]) => [
      rect('#4f8966', tx+dx, ty+dy, 1, 4), rect(petal, tx+dx-1, ty+dy-1, 3, 2)
    ])
  })
  const objects = [
    ...grove.map(([x,y], index) => ({ y, ops: tree(...point([x, y]), index % 4 === 0) })),
    ...houses.map(house => ({ y: house.y, ops: cottage(house, ...point([house.x, house.y])) }))
  ].sort((a,b) => a.y - b.y).flatMap(object => object.ops)
  spec.frames.push({ name: 'island', layers: [
    { name: 'sea', ops: sea }, { name: 'shore', ops: terrain }, { name: 'grass', ops: meadow },
    { name: 'paths', ops: walks }, { name: 'flowers', ops: flowers }, { name: 'buildings-and-trees', ops: objects }
  ] })
  return spec
}

function interior(house) {
  const ops = [
    rect('#f3d3a7', 0, 0, 154, 174), rect('#d49b77', 0, 92, 154, 7),
    rect('#c78b72', 0, 99, 154, 75), rect('#966365', 0, 97, 154, 3),
    rect(ink, 53, 20, 49, 43), rect('#e9aa78', 55, 22, 45, 40),
    rect('#7dbcc3', 58, 24, 39, 34),
    poly('#a7d4c8', [[58,49],[70,38],[78,44],[88,34],[97,45],[97,57],[58,57]]),
    rect(cream, 76, 24, 3, 34), rect(cream, 58, 39, 39, 3), rect(wood, 51, 60, 53, 4),
    rect(ink, 14, 44, 31, 51), rect('#ab7667', 16, 47, 27, 45),
    rect(wood, 18, 51, 23, 36), rect('#f5ca92', 14, 68, 31, 3),
    rect('#f5ca92', 14, 86, 31, 3)
  ]
  for (let row = 0; row < 2; row++) {
    for (let book = 0; book < 4; book++) {
      const height = 9 + (row + book) % 4
      ops.push(rect([house.roof, teal, gold, '#f28785'][book], 19 + book * 5, 68 + row * 18 - height, 4, height))
    }
  }
  for (let y = 103; y < 174; y += 10) {
    ops.push(rect('#ac7168', 0, y, 154, 1))
    for (let x = 8 + y % 3 * 13; x < 154; x += 36) ops.push(rect('#b47b6b', x, y, 1, Math.min(9, 174 - y)))
  }
  ops.push(
    ellipse('#a77367', 18, 116, 118, 48), ellipse(house.shade, 21, 116, 112, 45),
    ellipse(house.roof, 26, 120, 102, 37), ellipse(house.light, 33, 124, 88, 29),
    ellipse(house.roof, 35, 126, 84, 25), rect(wood, 47, 103, 6, 19), rect(wood, 102, 103, 6, 19),
    poly(ink, [[40,104],[49,89],[105,89],[115,104],[115,110],[40,110]]),
    poly('#dfaa7e', [[43,104],[50,91],[104,91],[112,104]]), rect('#9d675e', 43, 104, 69, 4),
    ...subjectMark(house.id, 66, 90),
    rect(wood, 118, 82, 17, 13), rect('#c07869', 120, 83, 13, 10),
    line('#46705a', 126, 84, 126, 68), ellipse('#659975', 119, 70, 7, 6), ellipse('#85ae77', 126, 66, 9, 7)
  )
  return frame(house.id, ops)
}

const rooms = recipe('learning-rooms', 154, 174, houses.map(interior))
rooms.palette = { a: '#394663' }

function compact(asset) {
  // Run-length encode long stretches without removing the indexed pixel rows.
  const compress = row => row.replace(/(.)\1{3,}/g, run => '~' + run.length + '~' + run[0])
  return { palette: asset.palette, frames: Object.fromEntries(Object.entries(asset.frames)
    .map(([name, rows]) => [name, rows.map(compress)])) }
}

const output = new URL('../pixelbolt-art.mjs', import.meta.url)
const book = recipe('village-book', 32, 32, [frame('book', [
  poly(ink, [[1,8],[12,5],[16,7],[21,5],[30,8],[30,25],[19,26],[16,28],[12,26],[1,25]]),
  poly('#bd7062', [[3,9],[12,7],[16,9],[21,7],[28,9],[28,23],[19,24],[16,26],[12,24],[3,23]]),
  poly(cream, [[4,8],[12,7],[15,9],[15,23],[12,22],[4,22]]),
  poly('#ffdb9d', [[17,9],[21,7],[27,8],[27,22],[21,22],[17,23]]),
  rect('#d48ea0', 7, 8, 2, 7),
  ...[13, 16, 19].flatMap(y => [rect('#d6a387', 10, y, 3, 1), rect('#c89077', 19, y, 6, 1)])
])])
const projects = { player, tiles, village: villageRecipe(), rooms, book, ...wardrobeRecipes() }
const generated = Object.fromEntries(Object.entries(projects).map(([key, spec]) => [key, compact(indexFrames(renderProject(spec)))]))
await writeFile(output, '// Generated by tools/draw-pixelbolt.mjs\nexport const pixelAlphabet = ' + JSON.stringify(alphabet) +
  '\nexport const pixelArt = ' + JSON.stringify(generated) + '\n')

if (process.argv[3]) {
  await mkdir(process.argv[3], { recursive: true })
  for (const [name, spec] of Object.entries(projects)) {
    await writeFile(resolve(process.argv[3], name + '.pixel.json'), JSON.stringify(spec, null, 2) + '\n')
  }
}
