import { fallbackQuestions } from './question-fallbacks.mjs'

const question = (prompt, options, answer, hint) => ({ prompt, options, answer, hint })

const legacyFallbackQuestions = {
  korean: [
    question('“크다”의 반대말은 무엇일까요?', ['높다', '작다', '길다'], '작다', '손바닥에 쏙 들어가는 물건은 어떤가요?'),
    question('빈칸에 들어갈 말은? “비가 와서 ___을 썼어요.”', ['우산', '안경', '장갑'], '우산', '비를 막아 주는 물건을 떠올려 보세요.'),
    question('물어보는 문장 끝에 어울리는 기호는?', ['!', '.', '?'], '?', '“지금 몇 시야” 같은 문장을 소리 내어 읽어 보세요.'),
    question('“사과”와 같은 종류의 낱말은 무엇일까요?', ['바나나', '연필', '구름'], '바나나', '둘 다 먹을 수 있는 과일이에요.'),
    question('맞게 쓴 문장을 골라 보세요.', ['나는학교에가요.', '나는 학교에 가요.', '나 는학 교에가 요.'], '나는 학교에 가요.', '“나는”, “학교에”, “가요” 사이를 띄워 써요.')
  ],
  english: [
    question('친구를 만났을 때 “안녕!”은 영어로?', ['Thank you', 'Hello', 'Good night'], 'Hello', 'H로 시작하는 인사말이에요.'),
    question('“cat”은 어떤 동물일까요?', ['강아지', '토끼', '고양이'], '고양이', '“야옹” 하고 우는 동물이에요.'),
    question('“사과”를 영어로 어떻게 쓸까요?', ['apple', 'ball', 'bird'], 'apple', 'A로 시작하는 과일 이름이에요.'),
    question('“blue”는 어떤 색일까요?', ['노란색', '파란색', '초록색'], '파란색', '맑은 날의 하늘 색을 떠올려 보세요.'),
    question('숫자 3은 영어로 무엇일까요?', ['two', 'five', 'three'], 'three', 'one, two 다음에 오는 수예요.')
  ],
  math: [
    question('24 + 13 = ?', ['36', '37', '47'], '37', '십의 자리끼리, 일의 자리끼리 더해 보세요.'),
    question('42 − 8 = ?', ['34', '36', '40'], '34', '42에서 2를 빼고, 한 번 더 6을 빼 보세요.'),
    question('68, 86, 76 중에서 가장 큰 수는?', ['68', '76', '86'], '86', '십의 자리 숫자부터 비교해 보세요.'),
    question('사탕 16개에 9개를 더하면 모두 몇 개일까요?', ['25개', '24개', '26개'], '25개', '16에 4를 더하면 20이에요. 이제 5를 더해 보세요.'),
    question('십이 5개, 일이 3개인 수는 무엇일까요?', ['35', '50', '53'], '53', '50에 3을 더해 보세요.')
  ]
}

export const houses = [
  {
    id: 'korean', label: '국어', name: '국어의 집', summary: '낱말과 문장',
    x: 115, y: 128, roof: '#e27181', shade: '#ae4f63', light: '#ffa3a1',
    questions: fallbackQuestions.korean
  },
  {
    id: 'english', label: '영어', name: '영어의 집', summary: '인사와 기초 단어',
    x: 246, y: 106, roof: '#608dc6', shade: '#3f619c', light: '#90c7ee',
    questions: fallbackQuestions.english
  },
  {
    id: 'math', label: '수학', name: '수학의 집', summary: '덧셈과 뺄셈',
    x: 375, y: 134, roof: '#e49b49', shade: '#ae643d', light: '#fac777',
    questions: fallbackQuestions.math
  }
]

export const homeHouse = {
  id: 'home',
  kind: 'home',
  label: '우리집',
  name: '시윤이의 집',
  summary: '복습과 옷 꾸미기',
  x: 162,
  y: 290,
  roof: '#6fd3b6',
  shade: '#398974',
  light: '#a8edd8'
}

export const allHouses = [...houses, homeHouse]

export const villageBounds = { x: -94, y: -20, width: 704, height: 440 }

export const island = [
  [50, 47], [67, 47], [67, 37], [99, 37], [99, 25], [149, 25], [149, 19], [194, 19],
  [194, 13], [269, 13], [269, 21], [323, 21], [323, 29], [386, 29], [386, 42], [426, 42],
  [426, 53], [447, 53], [447, 66], [488, 66], [488, 81], [521, 81], [521, 104], [550, 104],
  [550, 131], [577, 131], [577, 184], [558, 184], [558, 214], [527, 214], [527, 227], [491, 227],
  [491, 242], [431, 242], [431, 250], [404, 250], [404, 275], [382, 275], [382, 321], [355, 321],
  [355, 351], [325, 351], [325, 372], [284, 372], [284, 390], [196, 390], [196, 377], [153, 377],
  [153, 361], [113, 361], [113, 337], [85, 337], [85, 301], [32, 301], [32, 283], [-4, 283],
  [-4, 264], [-38, 264], [-38, 227], [-61, 227], [-61, 177], [-52, 177], [-52, 137], [-27, 137],
  [-27, 105], [6, 105], [6, 77], [28, 77], [28, 55], [50, 55],
]

export const spawn = { x: 246, y: 190 }

export function cameraFor(player, width, height) {
  const zoom = 1.55
  const visibleWidth = width / zoom
  const visibleHeight = height / zoom
  const { x, y, width: mapWidth, height: mapHeight } = villageBounds
  return {
    x: Math.max(x, Math.min(player.x - visibleWidth / 2, x + mapWidth - visibleWidth)),
    y: Math.max(y, Math.min(player.y - visibleHeight * 0.58, y + mapHeight - visibleHeight)),
    zoom
  }
}

export function worldToView(point, camera) {
  return { x: (point.x - camera.x) * camera.zoom, y: (point.y - camera.y) * camera.zoom }
}

export function viewToWorld(point, camera) {
  return { x: camera.x + point.x / camera.zoom, y: camera.y + point.y / camera.zoom }
}

export function nearbyHouse(player) {
  return allHouses.find(house => Math.abs(player.x - house.x) <= 25 && player.y >= house.y - 1 && player.y <= house.y + 31)
}

function isLand(x, y) {
  let inside = false
  for (let index = 0; index < island.length; index++) {
    const [ax, ay] = island[index]
    const [bx, by] = island[(index + 1) % island.length]
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside
  }
  return inside
}

export function movePlayer(player, dx, dy) {
  const walkable = (x, y) => isLand(x - 3, y + 2) && isLand(x + 3, y + 2) &&
    !allHouses.some(house => Math.abs(x - house.x) <= 32 && y > house.y - 58 && y < house.y)

  const x = walkable(player.x + dx, player.y) ? player.x + dx : player.x
  const y = walkable(x, player.y + dy) ? player.y + dy : player.y
  return { x, y }
}

export const homeRoom = {
  width: 280,
  height: 196,
  floor: { minX: 28, maxX: 252, minY: 66, maxY: 168 },
  doorThreshold: { minX: 120, maxX: 160, minY: 166, maxY: 178 },
  spawn: { x: 140, y: 146 },
  entryStart: { x: 140, y: 170 },
  obstacles: [
    { id: 'wardrobe', minX: 30, maxX: 92, minY: 42, maxY: 82 },
    { id: 'desk', minX: 182, maxX: 248, minY: 44, maxY: 88 },
    { id: 'bed', minX: 28, maxX: 78, minY: 114, maxY: 164 },
    { id: 'plant', minX: 222, maxX: 250, minY: 126, maxY: 160 }
  ],
  zones: [
    {
      id: 'wardrobe',
      name: '옷장',
      actionLabel: '옷 갈아입기',
      guide: '옷장에서 머리·복장·안경을 꾸밀 수 있어요!',
      x: 61,
      y: 84,
      labelX: 61,
      labelY: 36,
      hit: { minX: 26, maxX: 104, minY: 74, maxY: 112 },
      tap: { minX: 24, maxX: 98, minY: 26, maxY: 94 }
    },
    {
      id: 'review',
      name: '복습 책상',
      actionLabel: '문제 복습하기',
      guide: '책상에서 풀었던 문제를 다시 복습할 수 있어요!',
      x: 215,
      y: 90,
      labelX: 215,
      labelY: 38,
      hit: { minX: 172, maxX: 252, minY: 76, maxY: 114 },
      tap: { minX: 176, maxX: 254, minY: 28, maxY: 98 }
    },
    {
      id: 'exit',
      name: '현관문',
      actionLabel: '마을로 나가기',
      guide: '현관문으로 나가면 공부마을로 돌아가요!',
      x: 140,
      y: 168,
      labelX: 140,
      labelY: 184,
      hit: { minX: 114, maxX: 166, minY: 152, maxY: 182 },
      tap: { minX: 112, maxX: 168, minY: 152, maxY: 194 }
    }
  ]
}

export function homeCameraFor(width, height) {
  const padX = 28
  const padY = 58
  const zoom = Math.max(0.95, Math.min(2.2, Math.min(width / (homeRoom.width + padX), height / (homeRoom.height + padY))))
  return {
    x: (homeRoom.width - width / zoom) / 2,
    y: (homeRoom.height - height / zoom) / 2 - 4,
    zoom
  }
}

export function moveHomePlayer(player, dx, dy) {
  const inBox = (x, y, box, insetX = 0) =>
    x >= box.minX + insetX && x <= box.maxX - insetX && y >= box.minY && y <= box.maxY

  const walkable = (x, y) => {
    const insideRoom = inBox(x, y, homeRoom.floor, 4) || inBox(x, y, homeRoom.doorThreshold, 4)
    if (!insideRoom) return false
    return !homeRoom.obstacles.some(box =>
      x >= box.minX - 4 && x <= box.maxX + 4 && y >= box.minY - 2 && y <= box.maxY + 2
    )
  }

  const x = walkable(player.x + dx, player.y) ? player.x + dx : player.x
  const y = walkable(x, player.y + dy) ? player.y + dy : player.y
  return { x, y }
}

export function nearbyHomeZone(player) {
  return homeRoom.zones.find(zone =>
    player.x >= zone.hit.minX && player.x <= zone.hit.maxX &&
    player.y >= zone.hit.minY && player.y <= zone.hit.maxY
  )
}

export function questionKey(item) {
  return item?.id ?? item?.prompt ?? ''
}

export function quizUnitGroups(pool) {
  const stages = new Map([
    ['grade-2-sem2-review', new Set()],
    ['grade-3-sem1-preview', new Set()]
  ])
  for (const { stage, unit } of pool) {
    if (unit) stages.get(stage)?.add(unit)
  }
  return [...stages].filter(([, units]) => units.size > 0)
}

export function quizUnitPool(pool, selection) {
  if (!selection) return pool
  return pool.filter(item => item.stage === selection.stage && item.unit === selection.unit)
}

export function drawQuizQuestions(pool, usedIds = new Set(), count = 5, random = Math.random) {
  const seen = usedIds instanceof Set ? usedIds : new Set(usedIds)
  const unseen = pool.filter(item => !seen.has(questionKey(item)))
  for (let index = unseen.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[unseen[index], unseen[swap]] = [unseen[swap], unseen[index]]
  }
  const selected = unseen.slice(0, count)
  return {
    selected,
    remainingCount: unseen.length - selected.length
  }
}

export function collectReviewQuestions(questionBanks, solvedMap, subject = 'all', legacyBanks) {
  const getBank = (banks, id) => banks instanceof Map ? banks.get(id) : banks?.[id]
  const getSolved = house => (solvedMap instanceof Map ? solvedMap.get(house.id) : solvedMap?.[house.id]) ?? []
  const targetHouses = subject === 'all' ? houses : houses.filter(house => house.id === subject)
  const items = []
  const deduped = new Set()

  for (const house of targetHouses) {
    const byKey = new Map()
    const bank = getBank(questionBanks, house.id) ?? house.questions
    const legacy = getBank(legacyBanks, house.id) ?? []
    for (const item of [...bank, ...legacy, ...legacyFallbackQuestions[house.id]]) {
      byKey.set(questionKey(item), item)
    }
    const solvedList = [...getSolved(house)]
    for (let i = solvedList.length - 1; i >= 0; i--) {
      const key = solvedList[i]
      const q = byKey.get(key)
      if (!q) continue
      const uid = house.id + ':' + key
      if (deduped.has(uid)) continue
      deduped.add(uid)
      items.push({ houseId: house.id, houseName: house.name, label: house.label, question: q })
    }
  }
  return items
}

export function drawReviewQuizQuestions(reviewItems, count = 5, random = Math.random) {
  const pool = [...reviewItems]
  for (let index = pool.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    ;[pool[index], pool[swap]] = [pool[swap], pool[index]]
  }
  return pool.slice(0, count)
}

export function startQuiz(house, questions = house.questions) {
  return { house, questions, index: 0, choice: null, correct: false, finished: questions.length === 0 }
}

export function chooseAnswer(quiz, choice) {
  if (quiz.correct || quiz.finished) return quiz
  const list = quiz.questions ?? quiz.house.questions
  const question = list[quiz.index]
  if (!question || !question.options.includes(choice)) return quiz
  return { ...quiz, choice, correct: choice === question.answer }
}

export function advanceQuiz(quiz) {
  if (!quiz.correct || quiz.finished) return quiz
  const list = quiz.questions ?? quiz.house.questions
  if (quiz.index === list.length - 1) return { ...quiz, finished: true }
  return { ...quiz, index: quiz.index + 1, choice: null, correct: false }
}
