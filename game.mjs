import { advanceQuiz, cameraFor, chooseAnswer, drawQuizQuestions, houses, movePlayer, nearbyHouse, questionKey, spawn, startQuiz, viewToWorld, villageBounds, worldToView } from './learning.mjs'
import { buildVillage, drawInterior, drawPlayer, drawPortrait, drawUiGraphics, drawVillageScene, onArtReady } from './art.mjs'

const byId = id => document.getElementById(id)
const world = byId('world')
const context = world.getContext('2d')
context.imageSmoothingEnabled = false
const village = buildVillage()
const entrance = byId('enter')
const room = byId('room')
const wardrobe = byId('wardrobe')
const wardrobeButton = byId('open-wardrobe')
const modalOpen = () => room.open || wardrobe.open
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
const directions = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] }
const arrowKey = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', W: 'up', s: 'down', S: 'down', a: 'left', A: 'left', d: 'right', D: 'right'
}
const icons = { korean: '가', english: 'A', math: '+' }
const colors = { korean: ['#f7dce0', '#823d52'], english: ['#dceafa', '#315980'], math: ['#f9e7c9', '#7c491f'] }
const starKey = id => 'siyoon-learn-star:' + id
const usedQuestionsKey = id => 'siyoon-learn-used-questions:' + id
const activePointers = new Map()
const activeKeys = new Set()

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const PIXEL_SCALE = 2
let viewSize = { width: 500, height: 290 }
let player = { ...spawn }
let camera = cameraFor(player, viewSize.width, viewSize.height)
let facing = 'down'
let door
let quiz
let lastFrame = 0
let focusedOnMap
const completed = loadStars()
const usedQuestions = loadAllUsedQuestions()
const questionBanks = new Map(houses.map(house => [house.id, house.questions]))
let appearance = loadAppearance()
let wardrobeKind = 'hair'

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

async function loadQuestionBanks() {
  const bundled = typeof window !== 'undefined' ? window.__QUESTION_BANKS__ : null
  await Promise.all(houses.map(async house => {
    if (bundled && Array.isArray(bundled[house.id]) && bundled[house.id].length > 0) {
      questionBanks.set(house.id, bundled[house.id])
      return
    }
    try {
      const response = await fetch('/questions/' + house.id + '.json', { cache: 'no-cache' })
      if (!response.ok) return
      const data = await response.json()
      if (Array.isArray(data) && data.length > 0) questionBanks.set(house.id, data)
    } catch {
      // Keep the built-in 5 fallback questions if JSON fetch fails.
    }
  }))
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
const missionRows = new Map()

for (const house of houses) {
  const label = element('span', 'map-label')
  byId('map-labels').append(label)
  mapLabels.set(house.id, label)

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

function drawWardrobePortrait(canvas, selection) {
  drawPortrait(canvas, selection)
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

function updateProgress() {
  appearance = availableAppearance(appearance)
  updateGuideAvatar()
  if (wardrobe.open) renderWardrobe()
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
  if (door === nextDoor) return
  if (door) {
    missionRows.get(door.id).row.removeAttribute('aria-current')
    mapLabels.get(door.id).classList.remove('nearby')
  }
  door = nextDoor
  entrance.disabled = !door
  if (door) {
    missionRows.get(door.id).row.setAttribute('aria-current', 'location')
    mapLabels.get(door.id).classList.add('nearby')
    guide.textContent = door.name + '에 들어갈 수 있어요!'
  } else {
    guide.textContent = '방향키로 집 앞까지 걸어가 볼까요?'
  }
}

function steer(direction, distance) {
  const [x, y] = directions[direction]
  facing = direction
  player = movePlayer(player, x * distance, y * distance)
  syncDoor()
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

function frame(time) {
  const elapsed = Math.min(lastFrame ? time - lastFrame : 0, 30)
  lastFrame = time
  const held = [...activeKeys, ...activePointers.values()]
  const moving = held.at(-1)
  const previous = player
  if (moving && !modalOpen()) steer(moving, elapsed * .086)
  const walking = previous.x !== player.x || previous.y !== player.y
  const target = cameraFor(player, viewSize.width, viewSize.height)
  if (reducedMotion.matches) {
    camera = target
  } else {
    const blend = 1 - Math.exp(-elapsed / 75)
    camera.x = Math.abs(target.x - camera.x) < .1 ? target.x : camera.x + (target.x - camera.x) * blend
    camera.y = Math.abs(target.y - camera.y) < .1 ? target.y : camera.y + (target.y - camera.y) * blend
  }
  const { zoom } = camera
  const scale = zoom * PIXEL_SCALE
  context.setTransform(scale, 0, 0, scale, -camera.x * scale, -camera.y * scale)
  drawVillageScene(context, village, player, walking && !reducedMotion.matches, facing, reducedMotion.matches ? 0 : time, appearance, door)
  for (const house of houses) {
    const label = mapLabels.get(house.id)
    const position = worldToView({ x: house.x + 8, y: house.y - 62 }, camera)
    label.style.left = (position.x * 100 / viewSize.width) + '%'
    label.style.top = (position.y * 100 / viewSize.height) + '%'
  }
  requestAnimationFrame(frame)
}

for (const button of directionButtons) {
  const direction = button.dataset.direction
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || modalOpen()) return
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
    if (event.detail === 0 && !modalOpen()) steer(direction, 14)
  })
}

window.addEventListener('keydown', event => {
  if (modalOpen() || event.altKey || event.ctrlKey || event.metaKey) return
  const direction = arrowKey[event.key]
  if (direction) {
    event.preventDefault()
    if (!activeKeys.has(direction)) {
      activeKeys.add(direction)
      steer(direction, 5)
      refreshButtons()
    }
  } else if (event.key === 'Enter' && event.target === document.body && door) {
    event.preventDefault()
    enterHouse()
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
    for (const house of houses) usedQuestions.set(house.id, new Set())
    appearance = loadAppearance()
  } else {
    const usedHouse = houses.find(house => usedQuestionsKey(house.id) === event.key)
    if (usedHouse) {
      usedQuestions.set(usedHouse.id, loadUsedQuestions(usedHouse.id))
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

function startHouseQuiz(targetHouse) {
  const pool = questionBanks.get(targetHouse.id) ?? targetHouse.questions
  const seen = usedQuestions.get(targetHouse.id) ?? new Set()
  const { selected } = drawQuizQuestions(pool, seen, 5)
  quiz = startQuiz(targetHouse, selected)
  if (selected.length === 0) {
    showAllSolved(targetHouse, pool.length)
  } else {
    renderQuiz()
  }
}

function enterHouse() {
  if (!door || modalOpen()) return
  focusedOnMap = document.activeElement
  clearInput()
  byId('room-title').textContent = door.name
  room.style.setProperty('--subject-bg', colors[door.id][0])
  room.style.setProperty('--subject-ink', colors[door.id][1])
  drawInterior(byId('interior').getContext('2d'), door, appearance)
  startHouseQuiz(door)
  room.showModal()
  ;(quizPanel.querySelector('.question') ?? quizPanel.querySelector('h3'))?.focus()
}

function showAllSolved(house, totalCount) {
  const reward = element('div', 'reward')
  const title = element('h3', '', '모든 문제를 다 풀었어요!')
  title.tabIndex = -1
  const message = element('p', '', house.name + '의 ' + totalCount + '문제를 모두 완료했어요. 한 번 출제된 문제는 다시 나오지 않아요.')
  const back = element('button', 'return', '마을로 돌아가기')
  back.type = 'button'
  back.addEventListener('click', () => room.close())
  const reset = element('button', 'exit', '문제 기록 초기화하고 다시 풀기')
  reset.type = 'button'
  reset.addEventListener('click', () => {
    usedQuestions.set(house.id, new Set())
    saveUsedQuestions(house.id)
    startHouseQuiz(house)
    quizPanel.querySelector('.question')?.focus()
  })
  reward.append(star(), title, message, back, reset)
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
  const pool = questionBanks.get(quiz.house.id) ?? quiz.house.questions
  const seen = usedQuestions.get(quiz.house.id) ?? new Set()
  const remaining = pool.filter(item => !seen.has(questionKey(item))).length
  const reward = element('div', 'reward')
  const title = element('h3', '', alreadyDone ? '다시 풀었어요!' : '별을 얻었어요!')
  title.tabIndex = -1
  const message = completed.size === houses.length
    ? '세 집의 별을 모두 모았어요. 모험 완료!'
    : quiz.house.name + '의 문제를 모두 풀었어요.'
  const remainingText = remaining > 0
    ? '남은 새 문제 ' + remaining + '개'
    : quiz.house.name + '의 ' + pool.length + '문제를 모두 완료했어요!'
  const back = element('button', 'return', '마을로 돌아가기')
  back.type = 'button'
  back.addEventListener('click', () => room.close())
  reward.append(star(), title, element('p', '', message), element('p', '', remainingText))
  if (!alreadyDone) reward.append(element('p', '', '옷장에 새 머리와 복장이 열렸어요!'))
  reward.append(back)
  quizPanel.replaceChildren(reward)
  title.focus()
}

function enterOnDoorTap(event) {
  if (!door) return
  const bounds = world.getBoundingClientRect()
  const { x, y } = viewToWorld({
    x: (event.clientX - bounds.left) * viewSize.width / bounds.width,
    y: (event.clientY - bounds.top) * viewSize.height / bounds.height
  }, camera)
  if (Math.abs(x - door.x) <= 16 && y >= door.y - 29 && y <= door.y + 12) enterHouse()
}

entrance.addEventListener('click', enterHouse)
world.addEventListener('click', enterOnDoorTap)
byId('exit').addEventListener('click', () => room.close())
room.addEventListener('close', () => {
  clearInput()
  if (focusedOnMap instanceof HTMLElement && focusedOnMap !== document.body) {
    focusedOnMap.focus({ preventScroll: true })
  } else {
    entrance.focus({ preventScroll: true })
  }
})

drawUiGraphics(document.documentElement.style, byId('brand-book'))
wardrobeButton.addEventListener('click', () => {
  if (modalOpen()) return
  clearInput()
  renderWardrobe()
  wardrobe.showModal()
})
byId('close-wardrobe').addEventListener('click', () => wardrobe.close())
wardrobe.addEventListener('close', () => {
  clearInput()
  wardrobeButton.focus({ preventScroll: true })
})
const filters = [...wardrobe.querySelectorAll('[data-wardrobe-kind]')]
for (const button of filters) {
  button.addEventListener('click', () => {
    wardrobeKind = button.dataset.wardrobeKind
    for (const filter of filters) filter.setAttribute('aria-pressed', filter === button)
    renderWardrobe()
  })
}
onArtReady(() => {
  updateGuideAvatar()
  if (wardrobe.open) renderWardrobe()
  if (room.open && quiz?.house) drawInterior(byId('interior').getContext('2d'), quiz.house, appearance)
})
resizeWorld()
if (typeof ResizeObserver === 'function' && world.parentElement) {
  new ResizeObserver(resizeWorld).observe(world.parentElement)
}
window.addEventListener('resize', resizeWorld)
updateProgress()
syncDoor()
refreshButtons()
loadQuestionBanks()
requestAnimationFrame(frame)
