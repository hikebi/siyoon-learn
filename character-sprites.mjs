// Cozy Animal Crossing / Stardew Valley inspired 32x32 SD pixel sprites.
// Pure ES module with zero runtime dependencies.

export const CHARACTER_PALETTE = {
  o: '#4c3140ff', // warm cocoa-plum outline
  H: '#8b5343ff', // chestnut hair base
  h: '#c27e5cff', // warm hair mid highlight
  g: '#f5ca9fff', // sunlit crown gloss
  d: '#5f3638ff', // hair deep shadow
  R: '#ff85a0ff', // pastel strawberry-coral ribbon
  r: '#ffc4d2ff', // ribbon highlight
  p: '#d45574ff', // ribbon shadow
  S: '#ffe2c6ff', // creamy peach skin
  s: '#f0be9aff', // warm skin shade
  B: '#ff9ba8ff', // rosy cheek blush
  a: '#cc6d7aff', // cute warm smile
  E: '#382132ff', // deep glossy eye
  e: '#7a4661ff', // soft iris tint
  W: '#ffffffff', // crisp eye catchlight & socks
  M: '#72d6b8ff', // pastel mint explorer tunic
  m: '#aaf0daff', // mint highlight
  t: '#429e87ff', // mint shadow
  C: '#fff9ebff', // cream collar & hem trim
  c: '#e6d3b6ff', // cream shade
  Y: '#ffd45eff', // sunny gold star clasp
  y: '#d99a34ff', // gold shade
  K: '#a86b4cff', // caramel leather boots & satchel
  k: '#d4956eff', // leather highlight
  n: '#704334ff', // boot sole & dark leather
}

const EMPTY_ROW = '................................'

function validateGrid(grid, label) {
  if (!Array.isArray(grid) || grid.length !== 32) {
    throw new Error(`Invalid grid height for ${label}: expected 32, got ${grid?.length}`)
  }
  for (let y = 0; y < 32; y++) {
    if (typeof grid[y] !== 'string' || grid[y].length !== 32) {
      throw new Error(`Invalid row width for ${label}[${y}]: expected 32, got ${grid[y]?.length}`)
    }
  }
  return grid
}

function shiftGrid(grid, dx = 0, dy = 0) {
  if (dx === 0 && dy === 0) return grid
  const out = []
  for (let y = 0; y < 32; y++) {
    const sy = y - dy
    if (sy < 0 || sy >= 32) {
      out.push(EMPTY_ROW)
      continue
    }
    const src = grid[sy]
    let row = ''
    for (let x = 0; x < 32; x++) {
      const sx = x - dx
      row += sx >= 0 && sx < 32 ? src[sx] : '.'
    }
    out.push(row)
  }
  return out
}

function mirrorGrid(grid) {
  return grid.map(row => row.split('').reverse().join(''))
}

function compositeGrids(...grids) {
  const out = Array.from({ length: 32 }, () => Array(32).fill('.'))
  for (const grid of grids) {
    if (!grid) continue
    for (let y = 0; y < 32; y++) {
      const row = grid[y]
      for (let x = 0; x < 32; x++) {
        const ch = row[x]
        if (ch !== '.') out[y][x] = ch
      }
    }
  }
  return out.map(row => row.join(''))
}

// ============================================================================
// DOWN (Front-facing cozy explorer girl with twin braids & mint tunic)
// ============================================================================

const DOWN_BACK_HAIR = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '....oooo................oooo....', // 12
  '...oHHddo..............oddHHo...', // 13
  '...oHHddo..............oddHHo...', // 14
  '...oHddHo..............oHddHo...', // 15
  '...oHHddo..............oddHHo...', // 16
  '...oHddHo..............oHddHo...', // 17
  '...oHRRpo..............opRRHo...', // 18
  '..orRRppo..............oppRRro..', // 19
  '...oHHpoo..............oopHHo...', // 20
  '...oHHdo................odHHo...', // 21
  '....ddo..................odd....', // 22
  '....oo....................oo....', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'DOWN_BACK_HAIR')

const DOWN_HEAD = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '.........oooooooooooooo.........', // 7
  '........oSSSSSSSSSSSSSSo........', // 8
  '........oSSSSSSSSSSSSSSo........', // 9
  '........oSSSSSSSSSSSSSSo........', // 10
  '........oSSSSSSSSSSSSSSo........', // 11
  '........oSSWEESSSSWEESSo........', // 12 (3x3 eyes at 11..13 & 18..20)
  '.......oSSSEEEssssEEESSSo.......', // 13 (ears at 7 & 24)
  '.......osSBeEeSSSSSeEeBSso......', // 14 (glossy lower iris + rosy blush)
  '........oSBSSSSaaSSSSBSo........', // 15 (blush + cute smile)
  '.........ooSSSSSSSSSSoo.........', // 16 (soft chin curve)
  '...........oooooooooo...........', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'DOWN_HEAD')

const DOWN_HEAD_BLINK_EXACT = validateGrid([
  ...DOWN_HEAD.slice(0, 12),
  '........oSSSSSSSSSSSSSSo........', // 12
  '.......oSSSoooSSSSoooSSSo.......', // 13 (happy curved closed eyes)
  '.......osSBSSSSSSSSSSBSso.......', // 14
  ...DOWN_HEAD.slice(15),
], 'DOWN_HEAD_BLINK')

const DOWN_FRONT_HAIR = validateGrid([
  '................................', // 0
  '................................', // 1
  '...........oooooooooo...........', // 2
  '........ooohhhhhhhhhhooo........', // 3
  '.......oohggHHHHHHHHgghoo.......', // 4
  '......oHHggHHHHHHHHHHggHHo......', // 5
  '.....oHHrRpoHHHHHHHHHHHHHHo.....', // 6 (coral hair clip bow on left)
  '.....oHHRrRHHHHHHHHHHhHHHHo.....', // 7
  '.....oHHpRpHHHHHHHHHHhHHHHo.....', // 8
  '.....oHHHHHHHHHHHHHHHHHHHHo.....', // 9
  '.....oHHHHhhoooHHooohHHHHHo.....', // 10 (parted bangs + tiny center wisp)
  '.....oHHo......oo......oHHo.....', // 11 (eyes completely unobstructed!)
  '.....oHdo..............odHo.....', // 12 (soft side locks framing face)
  '.....oHoo..............ooHo.....', // 13
  '......oo................oo......', // 14
  '................................', // 15
  '................................', // 16
  '................................', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'DOWN_FRONT_HAIR')

const DOWN_OUTFIT = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '................................', // 12
  '................................', // 13
  '................................', // 14
  '................................', // 15
  '...........oooooooooo...........', // 16
  '.........ooCCCCYYCCCCoo.........', // 17 (cream collar + gold star clasp)
  '........oMMCCrRYYRrCCMMo........', // 18 (mint shoulders + coral bow)
  '.......omMMmmKMMMMMmmMMmo.......', // 19 (satchel strap starts)
  '......omMMoMMMKMMMMMoMMmo.......', // 20
  '......oSSoMMMMMKMMMMMoSSo.......', // 21 (cute hands at sides)
  '......oooomMMMMKkkMMmoooo.......', // 22 (crossbody satchel buckle)
  '........otMMMMMKYYKMMto.........', // 23 (gold clasp on satchel)
  '........otMMMMMKkkKMMto.........', // 24
  '........oCCCCCCCCCCCCCo.........', // 25 (cream skirt hem trim)
  '..............oooo..............', // 26 (skirt underside between legs)
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'DOWN_OUTFIT')

const DOWN_BOOTS_IDLE = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '................................', // 12
  '................................', // 13
  '................................', // 14
  '................................', // 15
  '................................', // 16
  '................................', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '..........oWWo....oWWo..........', // 26 (white socks)
  '.........okKKo....oKKko.........', // 27 (caramel boots)
  '.........oKKKo....oKKKo.........', // 28
  '.........onnno....onnno.........', // 29 (soles)
  '..........ooo......ooo..........', // 30
  '................................', // 31
], 'DOWN_BOOTS_IDLE')

const DOWN_BOOTS_STEP_A = validateGrid([
  ...DOWN_BOOTS_IDLE.slice(0, 25),
  '..........oWWo..................', // 25 (left foot lifted 1px)
  '.........okKKo....oWWo..........', // 26
  '.........oKKKo....oKKko.........', // 27
  '.........onnno....oKKKo.........', // 28
  '..........ooo.....onnno.........', // 29
  '...................ooo..........', // 30
  '................................', // 31
], 'DOWN_BOOTS_STEP_A')

const DOWN_BOOTS_STEP_B = mirrorGrid(DOWN_BOOTS_STEP_A)

// ============================================================================
// UP (Back view with lush chestnut hair, twin braids & cute explorer backpack)
// ============================================================================

const UP_BACK_HAIR = validateGrid([
  '................................', // 0
  '................................', // 1
  '...........oooooooooo...........', // 2
  '........ooohhhhhhhhhhooo........', // 3
  '.......oohggHHHHHHHHgghoo.......', // 4
  '......oHHggHHHHHHHHHHggHHo......', // 5
  '.....oHHHHHHHHHHHHHHHHHHHHo.....', // 6
  '.....oHHHHHHhHHHHHHhHHHHHHo.....', // 7
  '.....oHHHHHHHHHHHHHHHHHHHHo.....', // 8
  '.....oHHHHHHHHHHHHHHHHHHHHo.....', // 9
  '.....oHHHHHHhHHHHHHhHHHHHHo.....', // 10
  '.....oHHHHHHhHHHHHHhHHHHHHo.....', // 11
  '....oHHHHHHHHHHHHHHHHHHHHHHo....', // 12
  '...oHHddHHHHHHddddHHHHHHddHHo...', // 13
  '...oHHddoHHHHddddddHHHHoddHHo...', // 14
  '...oHddHo.oooooooooooo.oHddHo...', // 15
  '...oHHddo..............oddHHo...', // 16
  '...oHddHo..............oHddHo...', // 17
  '...oHRRpo..............opRRHo...', // 18
  '..orRRppo..............oppRRro..', // 19
  '...oHHpoo..............oopHHo...', // 20
  '...oHHdo................odHHo...', // 21
  '....ddo..................odd....', // 22
  '....oo....................oo....', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'UP_BACK_HAIR')

const UP_OUTFIT = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '................................', // 12
  '................................', // 13
  '................................', // 14
  '...........oooooooooo...........', // 15
  '.........ooCCCCCCCCCCoo.........', // 16
  '........oMMoRRRRRRRRoMMo........', // 17 (cute coral/caramel explorer backpack)
  '.......omMMorRRRRRRroMMmo.......', // 18
  '.......oMMMoRKKYYKKRoMMMo.......', // 19 (gold star clasp on backpack)
  '......omMMooKKKKKKKKooMMmo......', // 20
  '......oSSo.oKKKKKKKKo.oSSo......', // 21
  '......ooo..okKKKKKKko..ooo......', // 22
  '........otMoKKKKKKKKoMto........', // 23
  '........otMMooooooooMMto........', // 24
  '........oCCCCCCCCCCCCCo.........', // 25
  '..............oooo..............', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'UP_OUTFIT')

// ============================================================================
// RIGHT (3/4 Side view facing right — mirrored cleanly for LEFT)
// ============================================================================

const RIGHT_BACK_HAIR = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '.....oooo.......................', // 12 (twin braid hanging at back-left)
  '....oHHddo......................', // 13
  '....oHHddo......................', // 14
  '....oHddHo......................', // 15
  '....oHHddo......................', // 16
  '....oHddHo......................', // 17
  '....oHRRpo......................', // 18
  '...orRRppo......................', // 19
  '....oHHpoo......................', // 20
  '....oHHdo.......................', // 21
  '.....ddo........................', // 22
  '.....oo.........................', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'RIGHT_BACK_HAIR')

// Clean explicit side-view head
const RIGHT_HEAD_EXACT = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '..........oooooooooooo..........', // 7
  '.........oSSSSSSSSSSSSo.........', // 8
  '.........oSSSSSSSSSSSSSo........', // 9
  '.........oSSSSSSSSSSSSSo........', // 10
  '.........oSSSSSSSSSSSSSo........', // 11
  '.........oSSSSSSSSSWEESo........', // 12 (one big sparkling 3x3 eye at 19..21)
  '.........oSSSSSSSSSEEEso........', // 13 (tiny cute nose curve at col 23)
  '.........oSSSSSSSBBeEeSo........', // 14 (rosy cheek blush + iris)
  '..........oSSSSSSSaSSSo.........', // 15 (subtle cute smile)
  '...........ooooooooooo..........', // 16
  '................................', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'RIGHT_HEAD_EXACT')

const RIGHT_HEAD_BLINK = validateGrid([
  ...RIGHT_HEAD_EXACT.slice(0, 12),
  '.........oSSSSSSSSSSSSSo........', // 12
  '.........oSSSSSSSSoooSso........', // 13
  '.........oSSSSSSSBSSSSSo........', // 14
  ...RIGHT_HEAD_EXACT.slice(15),
], 'RIGHT_HEAD_BLINK')

const RIGHT_FRONT_HAIR = validateGrid([
  '................................', // 0
  '................................', // 1
  '...........oooooooooo...........', // 2
  '.........oohhhhhhhhhhoo.........', // 3
  '.......oohggHHHHHHHHgghoo.......', // 4
  '......oHHggHHHHHHHHHHggHHo......', // 5
  '.....oHHHHHHHHHHrRpHHHHHHHo.....', // 6 (coral hair clip visible on side)
  '.....oHHHHHhHHHHRrRHHHHHHHo.....', // 7
  '.....oHHHHHHHHHHpRpHHHHHHHo.....', // 8
  '.....oHHHHHHHHHHHHHHHHHHHHo.....', // 9
  '.....oHHHHHHHHHHhhoooooooo......', // 10 (smooth side bangs sweep across forehead)
  '.....oHHHHHHHddo................', // 11
  '.....oHHHHHddo..................', // 12 (tucked gently behind ear!)
  '.....oHHHHoo....................', // 13
  '......oooo......................', // 14
  '................................', // 15
  '................................', // 16
  '................................', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'RIGHT_FRONT_HAIR')

const RIGHT_OUTFIT_IDLE = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '................................', // 12
  '................................', // 13
  '................................', // 14
  '................................', // 15
  '...........oooooooooo...........', // 16
  '........oooCCCCCCrRYCo..........', // 17 (backpack peeking left, collar & bow right)
  '.......oRRRoMMMMmRRCCMo.........', // 18
  '......orRRRroMMmmKMMMMo.........', // 19 (coral backpack + mint sleeve)
  '......oRKKKYoMMmKKMMMMo.........', // 20
  '......oKKKKKoMMoSSoMMMo.........', // 21 (hand at side)
  '......oKKKKKotMoooKkkMo.........', // 22 (satchel pocket on hip)
  '.......ooooootMMMMKYYMo.........', // 23
  '..........otMMMMMMKkkMo.........', // 24
  '..........oCCCCCCCCCCo..........', // 25
  '................................', // 26
  '................................', // 27
  '................................', // 28
  '................................', // 29
  '................................', // 30
  '................................', // 31
], 'RIGHT_OUTFIT_IDLE')

const RIGHT_OUTFIT_SWING_FWD = validateGrid([
  ...RIGHT_OUTFIT_IDLE.slice(0, 19),
  '......orRRRroMMMmmMMMMo.........', // 19
  '......oRKKKYoMMMMmMMSSo.........', // 20 (arm swings forward)
  '......oKKKKKoMMMMMmmSSo.........', // 21
  '......oKKKKKotMMMMoooMo.........', // 22
  '.......ooooootMMMMKYYMo.........', // 23
  '..........otMMMMMMKkkMo.........', // 24
  '..........oCCCCCCCCCCo..........', // 25
  ...RIGHT_OUTFIT_IDLE.slice(26),
], 'RIGHT_OUTFIT_SWING_FWD')

const RIGHT_OUTFIT_SWING_BACK = validateGrid([
  ...RIGHT_OUTFIT_IDLE.slice(0, 19),
  '......orRRRroMMmMMMMMMo.........', // 19
  '......oRKKKYoSSoMMMMMMo.........', // 20 (arm swings back)
  '......oKKKKKoSSomMMMMMo.........', // 21
  '......oKKKKKoooMMMKkkMo.........', // 22
  '.......ooooootMMMMKYYMo.........', // 23
  '..........otMMMMMMKkkMo.........', // 24
  '..........oCCCCCCCCCCo..........', // 25
  ...RIGHT_OUTFIT_IDLE.slice(26),
], 'RIGHT_OUTFIT_SWING_BACK')

const RIGHT_BOOTS_IDLE = validateGrid([
  '................................', // 0
  '................................', // 1
  '................................', // 2
  '................................', // 3
  '................................', // 4
  '................................', // 5
  '................................', // 6
  '................................', // 7
  '................................', // 8
  '................................', // 9
  '................................', // 10
  '................................', // 11
  '................................', // 12
  '................................', // 13
  '................................', // 14
  '................................', // 15
  '................................', // 16
  '................................', // 17
  '................................', // 18
  '................................', // 19
  '................................', // 20
  '................................', // 21
  '................................', // 22
  '................................', // 23
  '................................', // 24
  '................................', // 25
  '...........oWWooWWo.............', // 26
  '...........okKooKKko............', // 27
  '...........oKKooKKKo............', // 28
  '...........onnoonnno............', // 29
  '............oo..ooo.............', // 30
  '................................', // 31
], 'RIGHT_BOOTS_IDLE')

const RIGHT_BOOTS_STEP_A = validateGrid([
  ...RIGHT_BOOTS_IDLE.slice(0, 26),
  '.........oWWo....oWWo...........', // 26 (striding wide)
  '........okKKo....oKKko..........', // 27
  '........oKKKo....oKKKo..........', // 28
  '........onnno.....onno..........', // 29
  '.........ooo.......oo...........', // 30
  '................................', // 31
], 'RIGHT_BOOTS_STEP_A')

const RIGHT_BOOTS_STEP_B = validateGrid([
  ...RIGHT_BOOTS_IDLE.slice(0, 26),
  '..........oWWo...oWWo...........', // 26 (opposite stride)
  '..........okKo...oKKko..........', // 27
  '..........oKKo...oKKKo..........', // 28
  '..........onno...onnno..........', // 29
  '...........oo.....ooo...........', // 30
  '................................', // 31
], 'RIGHT_BOOTS_STEP_B')

// ============================================================================
// Pose Assembly (All 4 directions x 5 phases)
// ============================================================================

function buildPose(direction, phase) {
  const bob = phase === 'breathe' || phase === 'step-a' || phase === 'step-b' ? 1 : 0
  const blink = phase === 'blink'

  if (direction === 'down') {
    const braidShift = phase === 'step-a' ? -1 : phase === 'step-b' ? 1 : 0
    const boots = phase === 'step-a'
      ? DOWN_BOOTS_STEP_A
      : phase === 'step-b'
        ? DOWN_BOOTS_STEP_B
        : DOWN_BOOTS_IDLE
    const head = blink ? DOWN_HEAD_BLINK_EXACT : DOWN_HEAD
    return compositeGrids(
      shiftGrid(DOWN_BACK_HAIR, braidShift, bob),
      boots,
      shiftGrid(DOWN_OUTFIT, 0, bob),
      shiftGrid(head, 0, bob),
      shiftGrid(DOWN_FRONT_HAIR, 0, bob)
    )
  }

  if (direction === 'up') {
    const braidShift = phase === 'step-a' ? -1 : phase === 'step-b' ? 1 : 0
    const boots = phase === 'step-a'
      ? DOWN_BOOTS_STEP_A
      : phase === 'step-b'
        ? DOWN_BOOTS_STEP_B
        : DOWN_BOOTS_IDLE
    return compositeGrids(
      boots,
      shiftGrid(UP_OUTFIT, 0, bob),
      shiftGrid(UP_BACK_HAIR, braidShift, bob)
    )
  }

  if (direction === 'right') {
    const braidShift = phase === 'step-a' ? -1 : phase === 'step-b' ? 0 : 0
    const boots = phase === 'step-a'
      ? RIGHT_BOOTS_STEP_A
      : phase === 'step-b'
        ? RIGHT_BOOTS_STEP_B
        : RIGHT_BOOTS_IDLE
    const outfit = phase === 'step-a'
      ? RIGHT_OUTFIT_SWING_FWD
      : phase === 'step-b'
        ? RIGHT_OUTFIT_SWING_BACK
        : RIGHT_OUTFIT_IDLE
    const head = blink ? RIGHT_HEAD_BLINK : RIGHT_HEAD_EXACT
    return compositeGrids(
      shiftGrid(RIGHT_BACK_HAIR, braidShift, bob),
      boots,
      shiftGrid(outfit, 0, bob),
      shiftGrid(head, 0, bob),
      shiftGrid(RIGHT_FRONT_HAIR, 0, bob)
    )
  }

  if (direction === 'left') {
    // Mirror right-facing character cleanly, keeping top-left eye catchlight crisp!
    const mirrored = mirrorGrid(buildPose('right', phase))
    if (!blink && mirrored[12][10] === 'E' && mirrored[12][12] === 'W') {
      const row12 = mirrored[12].split('')
      row12[10] = 'W'
      row12[12] = 'E'
      mirrored[12] = row12.join('')
    }
    return mirrored
  }

  throw new Error('Unknown direction: ' + direction)
}

const POSE_CACHE = new Map()
for (const dir of ['down', 'up', 'right', 'left']) {
  for (const phase of ['idle', 'breathe', 'blink', 'step-a', 'step-b']) {
    const pose = `${dir}-${phase}`
    POSE_CACHE.set(pose, validateGrid(buildPose(dir, phase), pose))
  }
}

export function getDefaultCharacterGrid(pose) {
  const grid = POSE_CACHE.get(pose)
  if (!grid) throw new Error('Unknown pose: ' + pose)
  return grid
}
