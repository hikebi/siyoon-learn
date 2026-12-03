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
