import test from 'node:test'
import assert from 'node:assert/strict'
import { portfolio } from '../src/data/portfolio.ts'
import { visualMode } from '../src/state.ts'

test('Menova apunta directamente a su página pública', () => {
  const menova = portfolio.freelance.find((project) => project.title === 'Menova')
  assert.equal(menova.url, 'https://menova-frontend.vercel.app/')
  assert.equal(menova.code, 'https://github.com/relativitydev3/Menova')
})
test('La preferencia de movimiento y WebGL2 tienen prioridad sobre el tamaño', () => {
  for (const reduced of [true, false])
    for (const webgl of [true, false])
      for (const wide of [true, false]) {
        const expected = reduced || !webgl ? 'static' : wide ? 'tour' : 'compact'
        assert.equal(visualMode(reduced, webgl, wide, true), expected)
        assert.equal(visualMode(reduced, webgl, wide, false), expected === 'tour' ? 'flow' : expected)
      }
})
test('Una ventana ancha conserva el encuadre de escritorio incluso sin espacio para fijar el stack', () => {
  assert.equal(visualMode(false, true, true, true), 'tour')
  assert.equal(visualMode(false, true, true, false), 'flow')
  assert.equal(visualMode(false, true, false, false), 'compact')
})
