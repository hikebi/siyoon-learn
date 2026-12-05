import {
  advanceQuiz,
  allHouses,
  cameraFor,
  chooseAnswer,
  collectReviewQuestions,
  drawQuizQuestions,
  drawReviewQuizQuestions,
  homeCameraFor,
  homeHouse,
  homeRoom,
  houses,
  moveHomePlayer,
  movePlayer,
  nearbyHomeZone,
  nearbyHouse,
  questionKey,
  quizUnitGroups,
  quizUnitPool,
  spawn,
  startQuiz,
  viewToWorld,
  worldToView
} from './learning.mjs'
import {
  buildHomeRoom,
  buildVillage,
  drawHomeScene,
  drawInterior,
  drawIrisTransition,
  drawPortrait,
  drawUiGraphics,
  drawVillageScene,
  onArtReady
} from './art.mjs'

const byId = id => document.getElementById(id)
const world = byId('world')
const context = world.getContext('2d')
context.imageSmoothingEnabled = false
const village = buildVillage()
const homeRoomCanvas = buildHomeRoom()
const entrance = byId('enter')
const enterLabel = byId('enter-label')
const leaveHomeButton = byId('leave-home')
const room = byId('room')
const wardrobe = byId('wardrobe')
const reviewDialog = byId('review')
const wardrobeButton = byId('open-wardrobe')
const modalOpen = () => room.open || wardrobe.open || reviewDialog.open
const inputLocked = () => modalOpen() || Boolean(transition)
const wardrobeKey = 'siyoon-learn-wardrobe'
const catalog = {
  hair: [
    ['braids', '양갈래', 0],
    ['bob', '옆 앞머리 단발', 1], ['ponytail', '높은 포니테일', 1], ['pixie', '짧은 픽시컷', 1],
    ['tucked', '귀 뒤로 넘긴 단발', 1], ['lowtwins', '낮은 양갈래', 1],
    ['bun', '한쪽 올림머리', 2], ['waves', '긴 물결머리', 2], ['doubles', '양쪽 올림머리', 2],
    ['straight', '가르마 긴 생머리', 2], ['headband', '머리띠 단발', 2],
    ['sidebraid', '옆으로 땋은 머리', 3], ['bubble', '버블 포니테일', 3], ['crown', '왕관 땋기', 3],
    ['halfup', '반묶음 올림머리', 3], ['curls', '짧은 곱슬머리', 3]
  ],
  outfit: [
    ['explorer', '민트 탐험복', 0],
    ['raincoat', '노란 비옷', 1], ['sporty', '줄무늬 운동복', 1], ['school', '학교 교복', 1], ['denim', '청 멜빵바지', 1],
    ['dress', '보라 원피스', 2], ['winter', '겨울 패딩', 2], ['baker', '제빵사 앞치마', 2], ['gardener', '정원사 작업복', 2],
    ['cape', '별빛 망토', 3], ['artist', '화가 작업복', 3], ['space', '우주 탐험복', 3]
  ],
  glasses: [
    ['none', '안경 없음', 0],
    ['round', '동글이 뿔테', 0],
    ['pink', '분홍 안경', 0],
    ['gold', '금테 동글이', 1],
    ['mint', '민트 뿔테', 2],
    ['star', '별빛 안경', 3]
  ]
}
const quizPanel = byId('quiz')
const guide = byId('guide')
const scoreStars = [...document.querySelectorAll('.score-stars .pixel-star')]
const directionButtons = [...document.querySelectorAll('[data-direction]')]
const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const arrowKey = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', W: 'up', s: 'down', S: 'down', a: 'left', A: 'left', d: 'right', D: 'right'
}
const icons = { korean: '가', english: 'A', math: '+' }
const quizStageLabels = {
  'grade-2-sem2-review': '2학년 2학기 복습',
  'grade-3-sem1-preview': '3학년 1학기 예습'
}
const colors = { korean: ['#f7dce0', '#823d52'], english: ['#dceafa', '#315980'], math: ['#f9e7c9', '#7c491f'] }
const starKey = id => 'siyoon-learn-star:' + id
const usedQuestionsKey = id => 'siyoon-learn-used-questions:' + id
const solvedQuestionsKey = id => 'siyoon-learn-solved-questions:' + id
const activePointers = new Map()
const activeKeys = new Set()

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const PIXEL_SCALE = 2
let viewSize = { width: 500, height: 290 }
let scene = 'village'
let player = { ...spawn }
let indoorPlayer = { ...homeRoom.spawn }
let camera = cameraFor(player, viewSize.width, viewSize.height)
let homeCamera = homeCameraFor(viewSize.width, viewSize.height)
let facing = 'down'
let door
let homeZone
let quiz
let unitMenuHouse
let transition = null
let lastEnteredSubject = null
let lastFrame = 0
let focusedOnMap
let wardrobeReturnTarget
const completed = loadStars()
const usedQuestions = loadAllUsedQuestions()
const solvedQuestions = loadAllSolvedQuestions()
const questionBanks = new Map(houses.map(house => [house.id, house.questions]))
const legacyQuestionBanks = new Map()
let appearance = loadAppearance()
let wardrobeKind = 'hair'
let reviewSubject = 'all'
let reviewQuiz = null
const revealedReviewKeys = new Set()

const clamp01 = value => Math.max(0, Math.min(1, value))
const lerp = (start, end, t) => start + (end - start) * clamp01(t)

function loadUsedQuestions(houseId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(usedQuestionsKey(houseId)))
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set()
  }
}

function loadAllUsedQuestions() {
  return new Map(houses.map(house => [house.id, loadUsedQuestions(house.id)]))
}

function saveUsedQuestions(houseId) {
  try {
    localStorage.setItem(usedQuestionsKey(houseId), JSON.stringify([...(usedQuestions.get(houseId) ?? [])]))
  } catch {
    // Keep the used-question history in memory when storage is unavailable.
  }
}

function markQuestionUsed(houseId, item) {
  const key = questionKey(item)
  if (!key) return
  let seen = usedQuestions.get(houseId)
  if (!seen) {
    seen = new Set()
    usedQuestions.set(houseId, seen)
  }
  if (!seen.has(key)) {
    seen.add(key)
    saveUsedQuestions(houseId)
  }
}

function loadSolvedQuestions(houseId) {
  try {
    const key = solvedQuestionsKey(houseId)
    const raw = localStorage.getItem(key)
    if (raw === null) {
      const legacySolved = new Set(usedQuestions.get(houseId) ?? [])
      localStorage.setItem(key, JSON.stringify([...legacySolved]))
      return legacySolved
    }
    const parsed = JSON.parse(raw)
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set(usedQuestions.get(houseId) ?? [])
  }
}

function loadAllSolvedQuestions() {
  return new Map(houses.map(house => [house.id, loadSolvedQuestions(house.id)]))
}

function saveSolvedQuestions(houseId) {
  try {
    localStorage.setItem(solvedQuestionsKey(houseId), JSON.stringify([...(solvedQuestions.get(houseId) ?? [])]))
  } catch {
    // Keep solved-question history in memory when storage is unavailable.
  }
}

function markQuestionSolved(houseId, item) {
  const key = questionKey(item)
  if (!key) return
  let solved = solvedQuestions.get(houseId)
  if (!solved) {
    solved = new Set()
    solvedQuestions.set(houseId, solved)
  }
  if (!solved.has(key)) {
    solved.add(key)
    saveSolvedQuestions(houseId)
  }
}

async function fetchQuestionBank(bankId, target, houseId) {
  try {
    const response = await fetch('/questions/' + bankId + '.json', { cache: 'no-cache' })
    if (!response.ok) return
    const data = await response.json()
    if (Array.isArray(data) && data.length > 0) target.set(houseId, data)
  } catch {
    // Built-in questions remain available if a bank cannot be loaded.
  }
}

async function loadQuestionBanks() {
  const bundled = window.__QUESTION_BANKS__
  const pending = houses.flatMap(house => {
    const active = bundled?.[house.id]
    if (Array.isArray(active) && active.length > 0) questionBanks.set(house.id, active)
    const legacy = fetchQuestionBank(house.id + '-legacy', legacyQuestionBanks, house.id)
    return Array.isArray(active) && active.length > 0
      ? [legacy]
      : [legacy, fetchQuestionBank(house.id, questionBanks, house.id)]
  })
  await Promise.all(pending)
  if (reviewDialog.open) renderReview()
  if (room.open && unitMenuHouse) showQuizUnits(unitMenuHouse)
}

function reviewQuestions(subject = 'all') {
  return collectReviewQuestions(questionBanks, solvedQuestions, subject, legacyQuestionBanks)
}

function loadAppearance() {
  try {
    return availableAppearance(JSON.parse(localStorage.getItem(wardrobeKey)))
  } catch {
    return availableAppearance()
  }
}

function availableAppearance(selection) {
  return Object.fromEntries(Object.entries(catalog).map(([kind, items]) => [
    kind, items.find(([id, , threshold]) => id === selection?.[kind] && threshold <= completed.size)?.[0] ?? items[0][0]
  ]))
}

function loadStars() {
  try {
    return new Set(houses.map(house => house.id).filter(id => localStorage.getItem(starKey(id)) === '1'))
  } catch {
    return new Set()
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function star() {
  const node = element('span', 'pixel-star')
  node.setAttribute('aria-hidden', 'true')
  return node
}

const mapLabels = new Map()
const homeLabels = new Map()
const missionRows = new Map()

for (const house of allHouses) {
  const label = element('span', house.id === 'home' ? 'map-label home-label' : 'map-label')
  if (house.id === 'home') label.textContent = house.name
  byId('map-labels').append(label)
  mapLabels.set(house.id, label)

  if (house.id === 'home') continue

  const row = element('li')
  const symbol = element('span', 'subject-icon', icons[house.id])
  symbol.setAttribute('aria-hidden', 'true')
  symbol.style.setProperty('--subject-bg', colors[house.id][0])
  symbol.style.setProperty('--subject-ink', colors[house.id][1])
  const description = element('div', 'subject-label')
  const status = element('small', 'visually-hidden')
  description.append(element('strong', '', house.name), status)
  row.append(symbol, description, star())
  byId('mission-list').append(row)
  missionRows.set(house.id, { row, status })
}

for (const zone of homeRoom.zones) {
  const label = element('span', 'map-label indoor-label', zone.name)
  label.hidden = true
  byId('map-labels').append(label)
  homeLabels.set(zone.id, label)
}

function drawWardrobePortrait(canvas, selection) {
  drawPortrait(canvas, selection, { legacyFallback: false })
}

function resizeWorld() {
  const stage = world.parentElement
  if (!stage) return
  const rect = stage.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const targetHeight = Math.max(240, Math.min(360, Math.round(rect.height * 0.42)))
  const targetWidth = Math.max(220, Math.min(640, Math.round(targetHeight * rect.width / rect.height)))
  const pixelWidth = targetWidth * PIXEL_SCALE
  const pixelHeight = targetHeight * PIXEL_SCALE
  if (world.width !== pixelWidth || world.height !== pixelHeight || viewSize.width !== targetWidth || viewSize.height !== targetHeight) {
    viewSize = { width: targetWidth, height: targetHeight }
    world.width = pixelWidth
    world.height = pixelHeight
    context.imageSmoothingEnabled = false
    camera = cameraFor(player, viewSize.width, viewSize.height)
    homeCamera = homeCameraFor(viewSize.width, viewSize.height)
  }
}

function updateGuideAvatar() {
  drawPortrait(byId('guide-avatar'), appearance)
}

function renderWardrobe() {
  const stars = completed.size
  byId('wardrobe-progress').textContent = '모은 별 ' + stars + ' / ' + houses.length +
    (stars === houses.length ? ' · 모든 아이템이 열렸어요!' : ' · 별이 쌓이면 아이템이 열려요.')
  drawWardrobePortrait(byId('wardrobe-avatar'), appearance)
  byId('wardrobe-wearing').textContent = Object.entries(appearance)
    .filter(([kind, id]) => !(kind === 'glasses' && id === 'none'))
    .map(([kind, id]) => catalog[kind].find(([item]) => item === id)[1])
    .join(' · ')

  const list = byId('wardrobe-items')
  const focused = list.contains(document.activeElement) ? document.activeElement.dataset.item : undefined
  const rows = catalog[wardrobeKind].map(([id, label, threshold]) => {
    const locked = stars < threshold
    const selected = appearance[wardrobeKind] === id
    const row = element('li')
    const button = element('button', 'wardrobe-item')
    button.type = 'button'
    button.dataset.item = id
    button.disabled = locked
    button.setAttribute('aria-pressed', selected)
    const portrait = element('canvas')
    portrait.width = portrait.height = 128
    portrait.setAttribute('aria-hidden', 'true')
    drawWardrobePortrait(portrait, { ...appearance, [wardrobeKind]: id })
    const status = locked ? '별 ' + (threshold - stars) + '개 더' : selected ? '착용 중' : '착용하기'
    button.append(portrait, element('span', '', label), element('small', '', status))
    button.addEventListener('click', () => {
      appearance = availableAppearance({ ...appearance, [wardrobeKind]: id })
      try {
        localStorage.setItem(wardrobeKey, JSON.stringify(appearance))
      } catch {
        // Keep the selection for the current visit when storage is unavailable.
      }
      updateGuideAvatar()
      renderWardrobe()
    })
    row.append(button)
    return row
  })
  list.replaceChildren(...rows)
  if (focused) list.querySelector('[data-item="' + focused + '"]:enabled')?.focus({ preventScroll: true })
}

function openWardrobe(returnTarget = wardrobeButton) {
  if (inputLocked()) return
  wardrobeReturnTarget = returnTarget
  clearInput()
  byId('close-wardrobe').textContent = scene === 'home' ? '방으로' : '마을로'
  renderWardrobe()
  wardrobe.showModal()
}

function updateProgress() {
  appearance = availableAppearance(appearance)
  updateGuideAvatar()
  if (wardrobe.open) renderWardrobe()
  if (reviewDialog.open) renderReview()
  byId('score').textContent = completed.size
  byId('mission-guide').hidden = completed.size !== houses.length
  scoreStars.forEach((icon, index) => icon.classList.toggle('earned', index < completed.size))
  for (const house of houses) {
    const done = completed.has(house.id)
    const mapLabel = mapLabels.get(house.id)
    mapLabel.classList.toggle('complete', done)
    mapLabel.replaceChildren(...(done ? [star(), house.name] : [house.name]))

    const { row, status } = missionRows.get(house.id)
    row.classList.toggle('complete', done)
    status.textContent = done ? '별 획득' : '별 아직 획득 전'
  }
}

function syncDoor() {
  const nextDoor = nearbyHouse(player)
  if (door) {
    missionRows.get(door.id)?.row.removeAttribute('aria-current')
    mapLabels.get(door.id)?.classList.remove('nearby')
  }
  door = nextDoor
  if (scene !== 'village') return
  entrance.disabled = !door
  enterLabel.textContent = door?.id === 'home' ? '집에 들어가기' : '들어가기'
  if (door) {
    missionRows.get(door.id)?.row.setAttribute('aria-current', 'location')
    mapLabels.get(door.id)?.classList.add('nearby')
    guide.textContent = door.id === 'home'
      ? '시윤이의 집이에요! 안에서 옷을 꾸미고 복습할 수 있어요.'
      : door.name + '에 들어갈 수 있어요!'
  } else {
    guide.textContent = '방향키로 집 앞까지 걸어가 볼까요?'
  }
}

function syncHomeZone() {
  const nextZone = nearbyHomeZone(indoorPlayer)
  if (homeZone) homeLabels.get(homeZone.id)?.classList.remove('nearby')
  homeZone = nextZone
  if (scene !== 'home') return
  entrance.disabled = !homeZone
  enterLabel.textContent = homeZone ? homeZone.actionLabel : '선택하기'
  if (homeZone) {
    homeLabels.get(homeZone.id)?.classList.add('nearby')
    guide.textContent = homeZone.guide
  } else {
    guide.textContent = '방향키로 옷장이나 복습 책상으로 걸어가 보세요!'
  }
}

function syncSceneUi() {
  const inHome = scene === 'home'
  leaveHomeButton.hidden = !inHome
  for (const label of mapLabels.values()) label.hidden = inHome
  for (const label of homeLabels.values()) label.hidden = !inHome
  if (inHome) {
    if (door) {
      missionRows.get(door.id)?.row.removeAttribute('aria-current')
      mapLabels.get(door.id)?.classList.remove('nearby')
      door = undefined
    }
    syncHomeZone()
  } else {
    if (homeZone) {
      homeLabels.get(homeZone.id)?.classList.remove('nearby')
      homeZone = undefined
    }
    syncDoor()
  }
}

function steer(direction, distance) {
  const [x, y] = directions[direction]
  facing = direction
  if (scene === 'home') {
    indoorPlayer = moveHomePlayer(indoorPlayer, x * distance, y * distance)
    syncHomeZone()
    if (direction === 'down' && indoorPlayer.y >= 173 && Math.abs(indoorPlayer.x - homeRoom.spawn.x) <= 20) {
      startExitHome()
    }
  } else {
    player = movePlayer(player, x * distance, y * distance)
    syncDoor()
  }
}

function clearInput() {
  activePointers.clear()
  activeKeys.clear()
  refreshButtons()
}

function refreshButtons() {
  const held = new Set([...activePointers.values(), ...activeKeys])
  for (const button of directionButtons) {
    button.setAttribute('aria-pressed', held.has(button.dataset.direction))
  }
}

function startEnterHouse(targetHouse) {
  if (!targetHouse || inputLocked()) return
  focusedOnMap = document.activeElement
  clearInput()

  if (reducedMotion.matches) {
    if (targetHouse.id === 'home') {
      scene = 'home'
      indoorPlayer = { ...homeRoom.spawn }
      facing = 'up'
      syncSceneUi()
    } else {
      lastEnteredSubject = targetHouse
      openSubjectRoom(targetHouse)
    }
    return
  }

  transition = {
    kind: targetHouse.id === 'home' ? 'enter-home' : 'enter-subject',
    house: targetHouse,
    elapsed: 0,
    startPos: { ...player },
    switched: false
  }
}

function startExitHome() {
  if (scene !== 'home' || inputLocked()) return
  clearInput()

  if (reducedMotion.matches) {
    scene = 'village'
    player = { x: homeHouse.x, y: homeHouse.y + 15 }
    camera = cameraFor(player, viewSize.width, viewSize.height)
    facing = 'down'
    syncSceneUi()
    return
  }

  transition = {
    kind: 'exit-home',
    house: homeHouse,
    elapsed: 0,
    startPos: { ...indoorPlayer },
    switched: false
  }
}

function startExitSubject(targetHouse) {
  if (!targetHouse || reducedMotion.matches) {
    if (targetHouse) {
      player = { x: targetHouse.x, y: targetHouse.y + 15 }
      facing = 'down'
      syncDoor()
    }
    return
  }
  clearInput()
  player = { x: targetHouse.x, y: targetHouse.y - 2 }
  facing = 'down'
  transition = {
    kind: 'exit-subject',
    house: targetHouse,
    elapsed: 0,
    startPos: { ...player },
    switched: true
  }
}

function triggerPrimaryAction() {
  if (inputLocked()) return
  if (scene === 'home') {
    if (!homeZone) return
    if (homeZone.id === 'wardrobe') openWardrobe(entrance)
    else if (homeZone.id === 'review') openReview(entrance)
    else if (homeZone.id === 'exit') startExitHome()
  } else if (door) {
    startEnterHouse(door)
  }
}

function frame(time) {
  const elapsed = Math.min(lastFrame ? time - lastFrame : 0, 30)
  lastFrame = time

  let renderWalking = false
  let renderVillagePlayer = player
  let playerAlpha = 1
  let playerScale = 1
  let openDoorHouse = null
  let irisProgress = 0
  let irisFocus = { x: world.width / 2, y: world.height / 2 }

  if (transition) {
    transition.elapsed += elapsed
    const t = transition.elapsed
    const house = transition.house

    if (transition.kind === 'enter-home') {
      if (t < 380) {
        const walkT = clamp01(t / 320)
        renderVillagePlayer = {
          x: lerp(transition.startPos.x, house.x, walkT),
          y: lerp(transition.startPos.y, house.y - 6, walkT)
        }
        player = { ...renderVillagePlayer }
        facing = 'up'
        renderWalking = true
        playerScale = lerp(1, 0.85, walkT)
        playerAlpha = t < 200 ? 1 : clamp01(1 - (t - 200) / 140)
        openDoorHouse = house
        irisProgress = t < 180 ? 0 : clamp01((t - 180) / 200)
        const doorView = worldToView({ x: house.x, y: house.y - 14 }, camera)
        irisFocus = { x: doorView.x * PIXEL_SCALE, y: doorView.y * PIXEL_SCALE }
      } else {
        if (!transition.switched) {
          transition.switched = true
          scene = 'home'
          indoorPlayer = { ...homeRoom.entryStart }
          facing = 'up'
          syncSceneUi()
        }
        const inT = clamp01((t - 380) / 280)
        indoorPlayer = {
          x: homeRoom.entryStart.x,
          y: lerp(homeRoom.entryStart.y, homeRoom.spawn.y, inT)
        }
        facing = 'up'
        renderWalking = inT < 1
        playerAlpha = clamp01(0.2 + (t - 380) / 90 * 0.8)
        irisProgress = clamp01(1 - (t - 380) / 200)
        const spawnView = worldToView({ x: homeRoom.entryStart.x, y: homeRoom.entryStart.y - 12 }, homeCamera)
        irisFocus = { x: spawnView.x * PIXEL_SCALE, y: spawnView.y * PIXEL_SCALE }
        if (t >= 660) {
          transition = null
          indoorPlayer = { ...homeRoom.spawn }
          syncHomeZone()
        }
      }
    } else if (transition.kind === 'enter-subject') {
      const walkT = clamp01(t / 320)
      renderVillagePlayer = {
        x: lerp(transition.startPos.x, house.x, walkT),
        y: lerp(transition.startPos.y, house.y - 6, walkT)
      }
      player = { ...renderVillagePlayer }
      facing = 'up'
      renderWalking = true
      playerScale = lerp(1, 0.86, walkT)
      playerAlpha = t < 180 ? 1 : clamp01(1 - (t - 180) / 140)
      openDoorHouse = house
      irisProgress = t < 160 ? 0 : clamp01((t - 160) / 200)
      const doorView = worldToView({ x: house.x, y: house.y - 14 }, camera)
      irisFocus = { x: doorView.x * PIXEL_SCALE, y: doorView.y * PIXEL_SCALE }
      if (t >= 380) {
        lastEnteredSubject = house
        transition = null
        player = { x: house.x, y: house.y + 15 }
        openSubjectRoom(house)
      }
    } else if (transition.kind === 'exit-home') {
      if (t < 300) {
        const walkT = clamp01(t / 240)
        indoorPlayer = {
          x: lerp(transition.startPos.x, homeRoom.entryStart.x, walkT),
          y: lerp(transition.startPos.y, homeRoom.entryStart.y, walkT)
        }
        facing = 'down'
        renderWalking = true
        playerAlpha = t < 180 ? 1 : clamp01(1 - (t - 180) / 110)
        irisProgress = t < 120 ? 0 : clamp01((t - 120) / 180)
        const doorView = worldToView({ x: homeRoom.entryStart.x, y: homeRoom.entryStart.y - 10 }, homeCamera)
        irisFocus = { x: doorView.x * PIXEL_SCALE, y: doorView.y * PIXEL_SCALE }
      } else {
        if (!transition.switched) {
          transition.switched = true
          scene = 'village'
          player = { x: homeHouse.x, y: homeHouse.y - 2 }
          camera = cameraFor(player, viewSize.width, viewSize.height)
          facing = 'down'
          syncSceneUi()
        }
        const outT = clamp01((t - 300) / 300)
        renderVillagePlayer = {
          x: homeHouse.x,
          y: lerp(homeHouse.y - 2, homeHouse.y + 15, outT)
        }
        player = { ...renderVillagePlayer }
        facing = 'down'
        renderWalking = outT < 1
        playerScale = lerp(0.88, 1, outT)
        playerAlpha = clamp01(0.3 + outT * 2.2)
        openDoorHouse = homeHouse
        irisProgress = clamp01(1 - (t - 300) / 200)
        const doorView = worldToView({ x: homeHouse.x, y: homeHouse.y - 14 }, camera)
        irisFocus = { x: doorView.x * PIXEL_SCALE, y: doorView.y * PIXEL_SCALE }
        if (t >= 600) {
          transition = null
          player = { x: homeHouse.x, y: homeHouse.y + 15 }
          syncDoor()
        }
      }
    } else if (transition.kind === 'exit-subject') {
      const outT = clamp01(t / 260)
      renderVillagePlayer = {
        x: house.x,
        y: lerp(house.y - 2, house.y + 15, outT)
      }
      player = { ...renderVillagePlayer }
      facing = 'down'
      renderWalking = outT < 1
      playerScale = lerp(0.88, 1, outT)
      playerAlpha = clamp01(0.35 + outT * 2.2)
      openDoorHouse = house
      if (t >= 260) {
        transition = null
        player = { x: house.x, y: house.y + 15 }
        syncDoor()
      }
    }
  } else {
    const held = [...activeKeys, ...activePointers.values()]
    const moving = held.at(-1)
    if (scene === 'home') {
      const previous = indoorPlayer
      if (moving && !inputLocked()) steer(moving, elapsed * .086)
      renderWalking = previous.x !== indoorPlayer.x || previous.y !== indoorPlayer.y
    } else {
      const previous = player
      if (moving && !inputLocked()) steer(moving, elapsed * .086)
      renderWalking = previous.x !== player.x || previous.y !== player.y
      renderVillagePlayer = player
    }
  }

  if (scene === 'home') {
    homeCamera = homeCameraFor(viewSize.width, viewSize.height)
    const scale = homeCamera.zoom * PIXEL_SCALE
    context.setTransform(scale, 0, 0, scale, -homeCamera.x * scale, -homeCamera.y * scale)
    drawHomeScene(
      context,
      homeRoomCanvas,
      indoorPlayer,
      renderWalking && !reducedMotion.matches,
      facing,
      reducedMotion.matches ? 0 : time,
      appearance,
      homeZone,
      completed.size,
      { playerAlpha, playerScale }
    )
    for (const zone of homeRoom.zones) {
      const label = homeLabels.get(zone.id)
      const position = worldToView({ x: zone.labelX, y: zone.labelY }, homeCamera)
      label.style.left = (position.x * 100 / viewSize.width) + '%'
      label.style.top = (position.y * 100 / viewSize.height) + '%'
    }
  } else {
    const target = cameraFor(player, viewSize.width, viewSize.height)
    if (reducedMotion.matches || transition?.switched) {
      camera = target
    } else {
      const blend = 1 - Math.exp(-elapsed / 75)
      camera.x = Math.abs(target.x - camera.x) < .1 ? target.x : camera.x + (target.x - camera.x) * blend
      camera.y = Math.abs(target.y - camera.y) < .1 ? target.y : camera.y + (target.y - camera.y) * blend
    }
    const { zoom } = camera
    const scale = zoom * PIXEL_SCALE
    context.setTransform(scale, 0, 0, scale, -camera.x * scale, -camera.y * scale)
    drawVillageScene(
      context,
      village,
      renderVillagePlayer,
      renderWalking && !reducedMotion.matches,
      facing,
      reducedMotion.matches ? 0 : time,
      appearance,
      door,
      { openDoorHouse, playerAlpha, playerScale }
    )
    for (const house of allHouses) {
      const label = mapLabels.get(house.id)
      const position = worldToView({ x: house.x + 8, y: house.y - 62 }, camera)
      label.style.left = (position.x * 100 / viewSize.width) + '%'
      label.style.top = (position.y * 100 / viewSize.height) + '%'
    }
  }

  if (irisProgress > 0) {
    drawIrisTransition(context, world.width, world.height, irisProgress, irisFocus.x, irisFocus.y)
  }

  requestAnimationFrame(frame)
}

for (const button of directionButtons) {
  const direction = button.dataset.direction
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || inputLocked()) return
    event.preventDefault()
    button.focus({ preventScroll: true })
    button.setPointerCapture(event.pointerId)
    activePointers.set(event.pointerId, direction)
    steer(direction, 5)
    refreshButtons()
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      activePointers.delete(event.pointerId)
      refreshButtons()
    })
  }
  button.addEventListener('click', event => {
    if (event.detail === 0 && !inputLocked()) steer(direction, 14)
  })
}

window.addEventListener('keydown', event => {
  if (inputLocked() || event.altKey || event.ctrlKey || event.metaKey) return
  const direction = arrowKey[event.key]
  if (direction) {
    event.preventDefault()
    if (!activeKeys.has(direction)) {
      activeKeys.add(direction)
      steer(direction, 5)
      refreshButtons()
    }
  } else if (event.key === 'Enter' && event.target === document.body) {
    if ((scene === 'village' && door) || (scene === 'home' && homeZone)) {
      event.preventDefault()
      triggerPrimaryAction()
    }
  }
})

window.addEventListener('keyup', event => {
  activeKeys.delete(arrowKey[event.key])
  refreshButtons()
})
window.addEventListener('blur', clearInput)
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage) return
  if (event.key === wardrobeKey) {
    appearance = loadAppearance()
  } else if (event.key === null) {
    completed.clear()
    for (const house of houses) {
      usedQuestions.set(house.id, new Set())
      solvedQuestions.set(house.id, new Set())
    }
    appearance = loadAppearance()
  } else {
    const usedHouse = houses.find(house => usedQuestionsKey(house.id) === event.key)
    if (usedHouse) {
      usedQuestions.set(usedHouse.id, loadUsedQuestions(usedHouse.id))
      return
    }
    const solvedHouse = houses.find(house => solvedQuestionsKey(house.id) === event.key)
    if (solvedHouse) {
      solvedQuestions.set(solvedHouse.id, loadSolvedQuestions(solvedHouse.id))
      if (reviewDialog.open) renderReview()
      return
    }
    const house = houses.find(house => starKey(house.id) === event.key)
    if (!house) return
    if (event.newValue === '1') completed.add(house.id)
    else completed.delete(house.id)
  }
  updateProgress()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInput()
})

function houseQuestionPool(house, selection) {
  return quizUnitPool(questionBanks.get(house.id) ?? house.questions, selection)
}

function focusQuizHeading() {
  room.scrollTop = 0
  quizPanel.querySelector('h3')?.focus({ preventScroll: true })
}

function showQuizUnits(house) {
  unitMenuHouse = house
  quiz = null
  const menu = element('div', 'quiz-units')
  const title = element('h3', '', '풀고 싶은 단원을 골라요')
  title.tabIndex = -1

  const makeChoice = (label, selection) => {
    const button = element('button', 'quiz-unit', label)
    button.type = 'button'
    button.addEventListener('click', () => startHouseQuiz(house, selection))
    return button
  }
  menu.append(title, makeChoice('단원 섞어서 풀기'))
  for (const [stage, units] of quizUnitGroups(houseQuestionPool(house))) {
    const section = element('section', 'quiz-stage')
    const label = house.id === 'english' ? '3학년 영어 첫걸음' : quizStageLabels[stage]
    const choices = element('div', 'quiz-unit-choices')
    for (const unit of units) choices.append(makeChoice(unit, { stage, unit }))
    section.append(element('h4', '', label), choices)
    menu.append(section)
  }
  quizPanel.replaceChildren(menu)
  if (room.open) focusQuizHeading()
}

function unitMenuButton(house) {
  const button = element('button', 'exit', '단원 다시 고르기')
  button.type = 'button'
  button.addEventListener('click', () => showQuizUnits(house))
  return button
}

function startHouseQuiz(targetHouse, selection) {
  unitMenuHouse = null
  const pool = houseQuestionPool(targetHouse, selection)
  const seen = usedQuestions.get(targetHouse.id) ?? new Set()
  const { selected } = drawQuizQuestions(pool, seen, 5)
  quiz = { ...startQuiz(targetHouse, selected), selection }
  if (selected.length === 0) {
    showAllSolved(targetHouse, pool.length, selection)
  } else {
    renderQuiz()
  }
  focusQuizHeading()
}

function openSubjectRoom(targetHouse) {
  if (!targetHouse || modalOpen()) return
  clearInput()
  byId('room-title').textContent = targetHouse.name
  room.style.setProperty('--subject-bg', colors[targetHouse.id][0])
  room.style.setProperty('--subject-ink', colors[targetHouse.id][1])
  drawInterior(byId('interior').getContext('2d'), targetHouse, appearance)
  showQuizUnits(targetHouse)
  room.showModal()
  focusQuizHeading()
}

function showAllSolved(house, totalCount, selection) {
  const reward = element('div', 'reward')
  const title = element('h3', '', '남은 새 문제가 없어요')
  title.tabIndex = -1
  const message = element('p', '', selection
    ? selection.unit + ' 단원의 문제를 모두 만나 봤어요.'
    : house.name + '의 ' + totalCount + '문제를 모두 만나 봤어요.')
  const back = element('button', 'return', '마을로 돌아가기')
  back.type = 'button'
  back.addEventListener('click', () => room.close())
  reward.append(star(), title, message, back, unitMenuButton(house))

  if (!selection) {
    const reset = element('button', 'exit', '문제 기록 초기화하고 다시 풀기')
    reset.type = 'button'
    reset.addEventListener('click', () => {
      usedQuestions.set(house.id, new Set())
      saveUsedQuestions(house.id)
      startHouseQuiz(house)
    })
    reward.append(reset)
  }
  quizPanel.replaceChildren(reward)
}

function renderQuiz() {
  const list = quiz.questions ?? quiz.house.questions
  const question = list[quiz.index]
  markQuestionUsed(quiz.house.id, question)
  const current = quiz.index + 1
  const total = list.length
  const count = element('p', 'counter', current + ' / ' + total + ' 문제')
  const bar = element('progress', 'quiz-progress')
  bar.setAttribute('aria-label', '문제 진행')
  bar.max = total
  bar.value = current
  const progress = element('div', 'progress-row')
  progress.append(count, bar)
  const title = element('h3', 'question', question.prompt)
  title.tabIndex = -1
  const answers = element('div', 'answers')
  const feedback = element('p', 'feedback')
  feedback.setAttribute('role', 'status')
  const next = element('button', 'next', quiz.index === list.length - 1 ? '결과 보기' : '다음 문제')
  next.type = 'button'
  next.hidden = true

  for (const option of question.options) {
    const answer = element('button', 'answer', option)
    answer.type = 'button'
    answer.addEventListener('click', () => {
      quiz = chooseAnswer(quiz, option)
      answers.querySelector('.incorrect')?.classList.remove('incorrect')
      answer.classList.add(quiz.correct ? 'correct' : 'incorrect')
      feedback.textContent = quiz.correct
        ? (question.explanation ? '정답이에요! ' + question.explanation : '정답이에요!')
        : '힌트 · ' + question.hint
      feedback.classList.toggle('is-correct', quiz.correct)
      if (quiz.correct) {
        markQuestionSolved(quiz.house.id, question)
        for (const button of answers.children) button.disabled = true
        next.hidden = false
        next.focus()
      }
    })
    answers.append(answer)
  }

  next.addEventListener('click', () => {
    quiz = advanceQuiz(quiz)
    if (quiz.finished) {
      showReward()
    } else {
      renderQuiz()
      quizPanel.querySelector('.question').focus()
    }
  })
  quizPanel.replaceChildren(progress, title, answers, feedback, next)
}

function showReward() {
  const alreadyDone = completed.has(quiz.house.id)
  completed.add(quiz.house.id)
  try {
    localStorage.setItem(starKey(quiz.house.id), '1')
  } catch {
    // The current play session still works if browser storage is unavailable.
  }
  updateProgress()
  const pool = houseQuestionPool(quiz.house, quiz.selection)
  const seen = usedQuestions.get(quiz.house.id) ?? new Set()
  const remaining = pool.filter(item => !seen.has(questionKey(item))).length
  const reward = element('div', 'reward')
  const title = element('h3', '', alreadyDone ? '다시 풀었어요!' : '별을 얻었어요!')
  title.tabIndex = -1
  const message = completed.size === houses.length
    ? '세 집의 별을 모두 모았어요. 모험 완료!'
    : quiz.house.name + '의 문제를 모두 풀었어요.'
  const scope = quiz.selection?.unit ?? quiz.house.name
  const remainingText = remaining > 0
    ? scope + '에서 남은 새 문제 ' + remaining + '개'
    : scope + '의 ' + pool.length + '문제를 모두 만나 봤어요!'
  const back = element('button', 'return', '마을로 돌아가기')
  back.type = 'button'
  back.addEventListener('click', () => room.close())
  reward.append(star(), title, element('p', '', message), element('p', '', remainingText))
  if (!alreadyDone) reward.append(element('p', '', '옷장에 새 머리와 복장이 열렸어요!'))
  reward.append(back, unitMenuButton(quiz.house))
  quizPanel.replaceChildren(reward)
  title.focus()
}

function openReview(returnTarget = entrance) {
  if (inputLocked()) return
  focusedOnMap = returnTarget
  clearInput()
  reviewQuiz = null
  revealedReviewKeys.clear()
  renderReview()
  reviewDialog.showModal()
}

function startReviewQuiz() {
  const items = reviewQuestions(reviewSubject)
  if (items.length === 0) return
  const selected = drawReviewQuizQuestions(items, 5)
  reviewQuiz = {
    items: selected,
    index: 0,
    choice: null,
    correct: false,
    finished: false
  }
  renderReview()
}

function renderReview() {
  const totalSolved = reviewQuestions().length
  byId('review-summary').textContent = '지금까지 푼 문제 ' + totalSolved + '개 · 배운 내용을 다시 살펴봐요!'

  const subjectButtons = [...reviewDialog.querySelectorAll('[data-review-subject]')]
  for (const button of subjectButtons) {
    const subject = button.dataset.reviewSubject
    const count = reviewQuestions(subject).length
    const baseLabel = subject === 'all' ? '전체' : houses.find(h => h.id === subject)?.label ?? subject
    button.textContent = baseLabel + ' (' + count + ')'
    button.setAttribute('aria-pressed', reviewSubject === subject)
  }

  const items = reviewQuestions(reviewSubject)
  const startQuizBtn = byId('start-review-quiz')
  startQuizBtn.hidden = Boolean(reviewQuiz)
  startQuizBtn.disabled = items.length === 0

  const container = byId('review-content')
  if (reviewQuiz) {
    renderReviewQuiz(container)
    return
  }

  if (items.length === 0) {
    const empty = element('div', 'review-empty')
    const emptyTitle = element('strong', '', '아직 복습할 문제가 없어요')
    const emptyHint = element('p', '', '국어·영어·수학의 집에 가서 문제를 풀면 시윤이의 집 책상에서 언제든 다시 복습할 수 있어요!')
    empty.append(emptyTitle, emptyHint)
    container.replaceChildren(empty)
    return
  }

  const list = element('ul', 'review-list')
  for (const entry of items) {
    const uid = entry.houseId + ':' + questionKey(entry.question)
    const expanded = revealedReviewKeys.has(uid)

    const card = element('li', 'review-card')
    const meta = element('div', 'review-meta')
    const tag = element('span', 'review-subject-tag', entry.label)
    tag.style.setProperty('--subject-bg', colors[entry.houseId][0])
    tag.style.setProperty('--subject-ink', colors[entry.houseId][1])
    meta.append(tag)
    if (entry.question.topic) {
      meta.append(element('span', 'review-topic', entry.question.topic))
    }

    const prompt = element('p', 'review-prompt', entry.question.prompt)
    const actions = element('div', 'review-card-actions')
    const toggle = element('button', 'review-toggle', expanded ? '가리기' : '정답·풀이 보기')
    toggle.type = 'button'
    toggle.setAttribute('aria-expanded', expanded)
    actions.append(toggle)

    const answerBox = element('div', 'review-answer-box')
    answerBox.hidden = !expanded
    answerBox.append(element('div', 'review-answer-badge', '정답 · ' + entry.question.answer))
    const detail = entry.question.explanation || entry.question.hint
    if (detail) answerBox.append(element('p', '', detail))

    toggle.addEventListener('click', () => {
      if (revealedReviewKeys.has(uid)) revealedReviewKeys.delete(uid)
      else revealedReviewKeys.add(uid)
      const open = revealedReviewKeys.has(uid)
      toggle.setAttribute('aria-expanded', open)
      toggle.textContent = open ? '가리기' : '정답·풀이 보기'
      answerBox.hidden = !open
    })

    card.append(meta, prompt, actions, answerBox)
    list.append(card)
  }
  container.replaceChildren(list)
}

function renderReviewQuiz(container) {
  if (reviewQuiz.finished) {
    const box = element('div', 'reward review-quiz-box')
    const title = element('h3', '', '복습 완료! 정말 잘했어요!')
    title.tabIndex = -1
    const msg = element('p', '', '방금 푼 ' + reviewQuiz.items.length + '문제를 모두 멋지게 복습했어요.')
    const backList = element('button', 'return', '복습 노트로 돌아가기')
    backList.type = 'button'
    backList.addEventListener('click', () => {
      reviewQuiz = null
      renderReview()
    })
    const retry = element('button', 'exit', '한 번 더 복습 퀴즈 풀기')
    retry.type = 'button'
    retry.addEventListener('click', startReviewQuiz)
    box.append(star(), title, msg, backList, retry)
    container.replaceChildren(box)
    title.focus()
    return
  }

  const entry = reviewQuiz.items[reviewQuiz.index]
  const question = entry.question
  const current = reviewQuiz.index + 1
  const total = reviewQuiz.items.length

  const box = element('div', 'review-quiz-box')
  const count = element('p', 'counter', current + ' / ' + total + ' 복습')
  const bar = element('progress', 'quiz-progress')
  bar.setAttribute('aria-label', '복습 진행')
  bar.max = total
  bar.value = current
  const tag = element('span', 'review-subject-tag', entry.label)
  tag.style.setProperty('--subject-bg', colors[entry.houseId][0])
  tag.style.setProperty('--subject-ink', colors[entry.houseId][1])
  const progress = element('div', 'progress-row')
  progress.append(tag, count, bar)

  const title = element('h3', 'question', question.prompt)
  title.tabIndex = -1
  const answers = element('div', 'answers')
  const feedback = element('p', 'feedback')
  feedback.setAttribute('role', 'status')
  const next = element('button', 'next', reviewQuiz.index === total - 1 ? '복습 결과 보기' : '다음 문제')
  next.type = 'button'
  next.hidden = true

  for (const option of question.options) {
    const answer = element('button', 'answer', option)
    answer.type = 'button'
    answer.addEventListener('click', () => {
      if (reviewQuiz.correct) return
      const ok = option === question.answer
      reviewQuiz.choice = option
      reviewQuiz.correct = ok
      answers.querySelector('.incorrect')?.classList.remove('incorrect')
      answer.classList.add(ok ? 'correct' : 'incorrect')
      feedback.textContent = ok
        ? (question.explanation ? '정답이에요! ' + question.explanation : '정답이에요!')
        : '힌트 · ' + question.hint
      feedback.classList.toggle('is-correct', ok)
      if (ok) {
        for (const btn of answers.children) btn.disabled = true
        next.hidden = false
        next.focus()
      }
    })
    answers.append(answer)
  }

  next.addEventListener('click', () => {
    if (!reviewQuiz.correct) return
    if (reviewQuiz.index === total - 1) {
      reviewQuiz.finished = true
    } else {
      reviewQuiz.index += 1
      reviewQuiz.choice = null
      reviewQuiz.correct = false
    }
    renderReview()
    container.querySelector('.question')?.focus()
  })

  box.append(progress, title, answers, feedback, next)
  container.replaceChildren(box)
}

function handleWorldTap(event) {
  if (inputLocked()) return
  const bounds = world.getBoundingClientRect()
  if (scene === 'home') {
    const { x, y } = viewToWorld({
      x: (event.clientX - bounds.left) * viewSize.width / bounds.width,
      y: (event.clientY - bounds.top) * viewSize.height / bounds.height
    }, homeCamera)
    const tapped = homeRoom.zones.find(zone =>
      x >= zone.tap.minX && x <= zone.tap.maxX && y >= zone.tap.minY && y <= zone.tap.maxY
    )
    if (!tapped) return
    if (tapped.id === 'wardrobe') openWardrobe(entrance)
    else if (tapped.id === 'review') openReview(entrance)
    else if (tapped.id === 'exit') startExitHome()
    return
  }
  if (!door) return
  const { x, y } = viewToWorld({
    x: (event.clientX - bounds.left) * viewSize.width / bounds.width,
    y: (event.clientY - bounds.top) * viewSize.height / bounds.height
  }, camera)
  if (Math.abs(x - door.x) <= 16 && y >= door.y - 29 && y <= door.y + 12) startEnterHouse(door)
}

entrance.addEventListener('click', triggerPrimaryAction)
leaveHomeButton.addEventListener('click', startExitHome)
world.addEventListener('click', handleWorldTap)
byId('exit').addEventListener('click', () => room.close())
room.addEventListener('close', () => {
  unitMenuHouse = null
  clearInput()
  if (lastEnteredSubject) {
    const subjectHouse = lastEnteredSubject
    lastEnteredSubject = null
    startExitSubject(subjectHouse)
  }
  if (focusedOnMap instanceof HTMLElement && focusedOnMap !== document.body) {
    focusedOnMap.focus({ preventScroll: true })
  } else {
    entrance.focus({ preventScroll: true })
  }
})

drawUiGraphics(document.documentElement.style, byId('brand-book'))
wardrobeButton.addEventListener('click', () => openWardrobe(wardrobeButton))
byId('close-wardrobe').addEventListener('click', () => wardrobe.close())
wardrobe.addEventListener('close', () => {
  clearInput()
  const target = wardrobeReturnTarget instanceof HTMLElement ? wardrobeReturnTarget : wardrobeButton
  target.focus({ preventScroll: true })
})
const filters = [...wardrobe.querySelectorAll('[data-wardrobe-kind]')]
for (const button of filters) {
  button.addEventListener('click', () => {
    wardrobeKind = button.dataset.wardrobeKind
    for (const filter of filters) filter.setAttribute('aria-pressed', filter === button)
    renderWardrobe()
  })
}

byId('close-review').addEventListener('click', () => reviewDialog.close())
byId('start-review-quiz').addEventListener('click', startReviewQuiz)
reviewDialog.addEventListener('close', () => {
  clearInput()
  reviewQuiz = null
  if (focusedOnMap instanceof HTMLElement && focusedOnMap !== document.body) {
    focusedOnMap.focus({ preventScroll: true })
  } else {
    entrance.focus({ preventScroll: true })
  }
})
const reviewFilters = [...reviewDialog.querySelectorAll('[data-review-subject]')]
for (const button of reviewFilters) {
  button.addEventListener('click', () => {
    reviewSubject = button.dataset.reviewSubject
    reviewQuiz = null
    renderReview()
  })
}

onArtReady(() => {
  updateGuideAvatar()
  if (wardrobe.open) renderWardrobe()
  const currentHouse = unitMenuHouse ?? quiz?.house
  if (room.open && currentHouse) drawInterior(byId('interior').getContext('2d'), currentHouse, appearance)
})
resizeWorld()
if (typeof ResizeObserver === 'function' && world.parentElement) {
  new ResizeObserver(resizeWorld).observe(world.parentElement)
}
window.addEventListener('resize', resizeWorld)
updateProgress()
syncSceneUi()
refreshButtons()
loadQuestionBanks()
requestAnimationFrame(frame)
