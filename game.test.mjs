import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'

test('each house has five questions and finishes only after correct answers', async () => {
  assert.ok(existsSync(new URL('./learning.mjs', import.meta.url)), 'the learning game exists')
  const { houses, startQuiz, chooseAnswer, advanceQuiz } = await import('./learning.mjs')
  assert.deepEqual(houses.map(house => house.label), ['국어', '영어', '수학'])
  for (const house of houses) {
    assert.equal(house.questions.length, 5)
    let quiz = startQuiz(house)
    assert.equal(advanceQuiz(quiz), quiz)
    for (const question of house.questions) {
      assert.equal(new Set(question.options).size, 3)
      assert.ok(question.options.includes(question.answer))
      quiz = chooseAnswer(quiz, question.options.find(option => option !== question.answer))
      assert.equal(quiz.correct, false)
      assert.equal(advanceQuiz(quiz), quiz)
      quiz = chooseAnswer(quiz, question.answer)
      assert.equal(quiz.correct, true)
      quiz = advanceQuiz(quiz)
    }
    assert.equal(quiz.finished, true)
  }
})

test('a door opens at its threshold and house walls block movement', async () => {
  assert.ok(existsSync(new URL('./learning.mjs', import.meta.url)), 'the village exists')
  const { houses, nearbyHouse, movePlayer } = await import('./learning.mjs')
  for (const house of houses) {
    assert.equal(nearbyHouse({ x: house.x, y: house.y + 14 }), house)
    assert.notEqual(nearbyHouse({ x: house.x, y: house.y + 42 }), house)
    assert.deepEqual(movePlayer({ x: house.x, y: house.y + 16 }, 0, -40), { x: house.x, y: house.y + 16 })
  }
})

test('the shore blocks travel from grass into water', async () => {
  const { movePlayer } = await import('./learning.mjs')
  assert.deepEqual(movePlayer({ x: 421, y: 247 }, 0, 5), { x: 421, y: 247 })
})

test('the zoomed camera follows the player, stays inside the map, and maps taps back to the world', async () => {
  const { cameraFor, villageBounds, viewToWorld, worldToView } = await import('./learning.mjs')
  assert.equal(typeof cameraFor, 'function')
  const first = cameraFor({ x: 180, y: 160 }, 500, 290)
  const second = cameraFor({ x: 340, y: 245 }, 500, 290)
  assert.ok(first.zoom >= 1.5)
  assert.ok(second.x > first.x && second.y > first.y)
  const left = cameraFor({ x: -1000, y: -1000 }, 500, 290)
  const right = cameraFor({ x: 1000, y: 1000 }, 500, 290)
  assert.deepEqual([left.x, left.y], [villageBounds.x, villageBounds.y])
  assert.equal(right.x + 500 / right.zoom, villageBounds.x + villageBounds.width)
  assert.equal(right.y + 290 / right.zoom, villageBounds.y + villageBounds.height)
  const door = { x: 375, y: 120 }
  const hit = viewToWorld(worldToView(door, second), second)
  assert.ok(Math.abs(hit.x - door.x) < 1e-8 && Math.abs(hit.y - door.y) < 1e-8)
})

test('the trails extend west and south past the old island boundary', async () => {
  const { movePlayer } = await import('./learning.mjs')
  assert.deepEqual(movePlayer({ x: 14, y: 170 }, -14, 0), { x: 0, y: 170 })
  assert.deepEqual(movePlayer({ x: 246, y: 282 }, 0, 14), { x: 246, y: 296 })
})

test('random question draws never repeat previously used questions and cover all 180 bank items', async () => {
  const { readFileSync } = await import('node:fs')
  const { houses, drawQuizQuestions, questionKey, startQuiz, chooseAnswer, advanceQuiz } = await import('./learning.mjs')

  let seed = 42
  const deterministicRandom = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }

  for (const house of houses) {
    const bank = JSON.parse(readFileSync(new URL('./questions/' + house.id + '.json', import.meta.url), 'utf8'))
    assert.equal(bank.length, 60)
    const used = new Set()
    for (let round = 0; round < 12; round++) {
      const { selected, remainingCount } = drawQuizQuestions(bank, used, 5, deterministicRandom)
      assert.equal(selected.length, 5)
      assert.equal(remainingCount, 60 - (round + 1) * 5)
      for (const item of selected) {
        const key = questionKey(item)
        assert.ok(key)
        assert.equal(used.has(key), false, 'question should never repeat: ' + key)
        assert.ok(item.options.includes(item.answer))
        used.add(key)
      }
      if (round === 0) {
        let quiz = startQuiz(house, selected)
        for (const item of selected) {
          quiz = chooseAnswer(quiz, item.answer)
          assert.equal(quiz.correct, true)
          quiz = advanceQuiz(quiz)
        }
        assert.equal(quiz.finished, true)
      }
    }
    assert.equal(used.size, 60)
    const exhausted = drawQuizQuestions(bank, used, 5, deterministicRandom)
    assert.equal(exhausted.selected.length, 0)
    assert.equal(exhausted.remainingCount, 0)
  }
})

test('personal home house opens at its threshold and blocks walking through its walls', async () => {
  const { houses, allHouses, homeHouse, nearbyHouse, movePlayer } = await import('./learning.mjs')
  assert.deepEqual(houses.map(h => h.id), ['korean', 'english', 'math'])
  assert.equal(allHouses.length, 4)
  assert.equal(nearbyHouse({ x: homeHouse.x, y: homeHouse.y + 14 }), homeHouse)
  assert.notEqual(nearbyHouse({ x: homeHouse.x, y: homeHouse.y + 42 }), homeHouse)
  assert.deepEqual(movePlayer({ x: homeHouse.x, y: homeHouse.y + 16 }, 0, -40), { x: homeHouse.x, y: homeHouse.y + 16 })
})

test('home interior supports walking, furniture collision, door threshold, zones, and centered camera', async () => {
  const { homeRoom, homeCameraFor, moveHomePlayer, nearbyHomeZone } = await import('./learning.mjs')
  // Spawn is clear and has no active zone
  assert.equal(nearbyHomeZone(homeRoom.spawn), undefined)

  // Walking up from spawn reaches center open floor
  const stepped = moveHomePlayer(homeRoom.spawn, 0, -30)
  assert.deepEqual(stepped, { x: homeRoom.spawn.x, y: homeRoom.spawn.y - 30 })

  // Furniture obstacles block entry (wardrobe, desk, bed)
  assert.deepEqual(moveHomePlayer({ x: 60, y: 88 }, 0, -20), { x: 60, y: 88 })
  assert.deepEqual(moveHomePlayer({ x: 215, y: 92 }, 0, -20), { x: 215, y: 92 })
  assert.deepEqual(moveHomePlayer({ x: 86, y: 136 }, -20, 0), { x: 86, y: 136 })

  // Door threshold is walkable downward while side walls stop walking
  assert.deepEqual(moveHomePlayer({ x: 140, y: 166 }, 0, 8), { x: 140, y: 174 })
  assert.deepEqual(moveHomePlayer({ x: 100, y: 166 }, 0, 10), { x: 100, y: 166 })

  // Zones detect wardrobe, review desk, and exit door
  assert.equal(nearbyHomeZone({ x: 61, y: 96 })?.id, 'wardrobe')
  assert.equal(nearbyHomeZone({ x: 215, y: 98 })?.id, 'review')
  assert.equal(nearbyHomeZone({ x: 140, y: 165 })?.id, 'exit')

  // Camera centers room inside viewport
  const cam = homeCameraFor(500, 290)
  assert.ok(cam.zoom >= 0.95 && cam.zoom <= 2.2)
  assert.ok(cam.x < 0 && cam.y < 0)
})

test('review collection orders newest solved questions first, filters by subject, and draws without mutating', async () => {
  const { readFileSync } = await import('node:fs')
  const { houses, collectReviewQuestions, drawReviewQuizQuestions } = await import('./learning.mjs')
  const banks = new Map(houses.map(h => [
    h.id,
    JSON.parse(readFileSync(new URL('./questions/' + h.id + '.json', import.meta.url), 'utf8'))
  ]))
  const legacyBanks = new Map(houses.map(h => [
    h.id,
    JSON.parse(readFileSync(new URL('./questions/' + h.id + '-legacy.json', import.meta.url), 'utf8'))
  ]))
  const current = banks.get('korean')[0]
  const oldOfflinePrompt = '“크다”의 반대말은 무엇일까요?'
  const solved = new Map([
    ['korean', new Set(['kor-001', oldOfflinePrompt, 'kor-003', current.id])],
    ['english', new Set(['eng-002'])],
    ['math', new Set(['mat-004', 'mat-005', 'mat-006'])]
  ])

  const allReview = collectReviewQuestions(banks, solved, 'all', legacyBanks)
  assert.equal(allReview.length, 8)
  assert.deepEqual(allReview.slice(0, 4).map(item => item.question), [
    current,
    legacyBanks.get('korean')[2],
    { prompt: oldOfflinePrompt, options: ['높다', '작다', '길다'], answer: '작다', hint: '손바닥에 쏙 들어가는 물건은 어떤가요?' },
    legacyBanks.get('korean')[0]
  ])

  const mathOnly = collectReviewQuestions(banks, solved, 'math', legacyBanks)
  assert.deepEqual(mathOnly.map(r => r.question.id), ['mat-006', 'mat-005', 'mat-004'])

  const snapshot = allReview.map(r => r.question.id)
  const drawn = drawReviewQuizQuestions(allReview, 5, () => 0.25)
  assert.equal(drawn.length, 5)
  assert.deepEqual(allReview.map(r => r.question.id), snapshot)
})


test('active banks use fresh IDs and built-in questions match the active bank', async () => {
  const { readFileSync } = await import('node:fs')
  const { houses, questionKey, drawQuizQuestions, quizUnitGroups } = await import('./learning.mjs')
  const load = name => JSON.parse(readFileSync(new URL('./questions/' + name + '.json', import.meta.url), 'utf8'))

  for (const house of houses) {
    const active = load(house.id)
    const legacy = load(house.id + '-legacy')
    const legacyIds = new Set(legacy.map(questionKey))
    const activeIds = new Set(active.map(item => item.id))
    assert.equal(active.length, 60)
    assert.equal(activeIds.size, 60)
    assert.ok(active.every(item => item.id && !legacyIds.has(item.id) && item.unit?.trim()))
    const expectedStages = house.id === 'english'
      ? [['grade-3-sem1-preview', 60]]
      : [['grade-2-sem2-review', 30], ['grade-3-sem1-preview', 30]]
    assert.deepEqual(quizUnitGroups(active).map(([stage]) => [
      stage, active.filter(item => item.stage === stage).length
    ]), expectedStages)
    assert.equal(drawQuizQuestions(active, legacyIds).remainingCount, 55)

    const activeById = new Map(active.map(item => [item.id, item]))
    for (const fallback of house.questions) {
      assert.deepEqual(fallback, activeById.get(fallback.id))
    }
  }
})

test('unit draws share mixed-mode history and stop when the unit is exhausted', async () => {
  const { drawQuizQuestions, quizUnitGroups, quizUnitPool } = await import('./learning.mjs')
  const review = 'grade-2-sem2-review'
  const preview = 'grade-3-sem1-preview'
  const unit = '길이'
  const pool = [
    { id: 'first', stage: review, unit },
    { id: 'second', stage: review, unit },
    { id: 'another-unit', stage: review, unit: '시각' },
    { id: 'another-stage', stage: preview, unit }
  ]

  assert.deepEqual(quizUnitGroups(pool), [[review, new Set([unit, '시각'])], [preview, new Set([unit])]])
  assert.equal(quizUnitPool(pool), pool)
  const selectedUnit = quizUnitPool(pool, { stage: review, unit })
  const used = new Set(['first'])
  assert.deepEqual(drawQuizQuestions(selectedUnit, used), { selected: [pool[1]], remainingCount: 0 })
  used.add('second')
  assert.deepEqual(drawQuizQuestions(selectedUnit, used), { selected: [], remainingCount: 0 })
  assert.deepEqual(new Set(drawQuizQuestions(pool, used).selected), new Set(pool.slice(2)))
  assert.deepEqual([...used], ['first', 'second'])
})
