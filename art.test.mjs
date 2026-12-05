import assert from 'node:assert/strict'
import test from 'node:test'

test('wardrobe waits for current art and reports failures without drawing legacy sprites', async () => {
  const images = new Map()
  const previousImage = globalThis.Image
  globalThis.Image = class {
    complete = false
    naturalWidth = 0
    events = new Map()
    addEventListener(name, listener) { this.events.set(name, listener) }
    set src(path) { images.set(path, this) }
  }
  try {
    const { drawPortrait, onArtReady } = await import('./art.mjs?wardrobe-test')
    const calls = []
    const context = {
      clearRect() {}, save() {}, restore() {},
      drawImage(image) { calls.push(image) },
      fillText(text) { calls.push(text) }
    }
    const canvas = { width: 128, height: 128, getContext: () => context, setAttribute(name, value) { this[name] = value } }
    const selection = { hair: 'tucked', outfit: 'explorer', glasses: 'none' }
    const draw = () => { calls.length = 0; drawPortrait(canvas, selection, { legacyFallback: false }) }
    let notifications = 0
    onArtReady(() => notifications++)

    draw()
    assert.deepEqual(calls, ['불러오는 중…'])
    assert.equal(canvas['data-art-status'], 'loading')
    const front = images.get('/assets/hair-tucked-front.png')
    front.events.get('error')()
    draw()
    assert.deepEqual(calls, ['이미지 로드 실패'])
    assert.equal(canvas['data-art-status'], 'error')
    assert.equal(notifications, 1)

    for (const path of ['/assets/hair-tucked-back.png', '/assets/body-explorer.png', '/assets/hair-tucked-front.png']) {
      const image = images.get(path)
      image.complete = true
      image.naturalWidth = 128
      image.events.get('load')()
    }
    draw()
    assert.equal(calls.length, 3)
    assert.ok(calls.every(image => image.naturalWidth === 128))
    assert.equal(canvas['data-art-status'], 'ready')
  } finally {
    if (previousImage === undefined) delete globalThis.Image
    else globalThis.Image = previousImage
  }
})
