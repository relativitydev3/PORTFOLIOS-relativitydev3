import test from 'node:test'
import assert from 'node:assert/strict'
import { changeOrder as next, initialOrder as empty, visualMode } from '../src/state.ts'
test('Cocina recibe exactamente la selección de Mesa 04', () => {
  const basket = next(next(empty, 'add'), 'add')
  const sent = next(basket, 'send')
  assert.deepEqual(sent, { quantity: 2, status: 'sent' })
  assert.equal(next(sent, 'remove'), sent)
  assert.equal(next(sent, 'send'), sent)
  const cooking = next(sent, 'prepare')
  assert.deepEqual(cooking, { quantity: 2, status: 'cooking' })
  assert.equal(next(cooking, 'add'), cooking)
  assert.deepEqual(next(cooking, 'reset'), empty)
})
test('Rechaza envíos vacíos, preparación anticipada y cantidades fuera del menú', () => {
  assert.equal(next(empty, 'send'), empty)
  assert.equal(next(empty, 'prepare'), empty)
  assert.deepEqual(next(empty, 'remove'), empty)
  assert.deepEqual(next(next(empty, 'add'), 'remove'), empty)
  assert.equal(Array(11).fill('add').reduce(next, empty).quantity, 9)
})
test('La preferencia de movimiento y WebGL2 tienen prioridad sobre el tamaño', () => {
  for (const reduced of [true, false])
    for (const webgl of [true, false])
      for (const wide of [true, false]) {
        const expected = reduced || !webgl ? 'static' : wide ? 'tour' : 'compact'
        assert.equal(visualMode(reduced, webgl, wide), expected)
      }
})
