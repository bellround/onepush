import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bondLines, interpolatePositions, MOVE_MS } from './boardAnimation.ts'

const start = [{ id: 'a', row: 1, col: 1 }, { id: 'b', row: 1, col: 2 }]
const end = start.map((p) => ({ ...p, row: p.row + 1 }))

test('movement lasts 120ms and preserves CSS ease at intermediate frames', () => {
  assert.equal(MOVE_MS, 120)
  assert.deepEqual(interpolatePositions(start, end, 0), start)
  const halfway = interpolatePositions(start, end, 60)
  assert.ok(Math.abs(halfway[0].row - 1.802403) < 0.00001)
  for (let elapsed = 0; elapsed <= 120; elapsed += 10) {
    const [a, b] = interpolatePositions(start, end, elapsed)
    assert.equal(a.row, b.row)
    assert.equal(b.col - a.col, 1)
  }
  assert.deepEqual(interpolatePositions(start, end, 120), end)
  assert.deepEqual(interpolatePositions(start, end, 1000), end)
})

test('rapid movement, undo, and reset start from the displayed intermediate position', () => {
  const displayed = interpolatePositions(start, end, 35)
  for (const target of [start, end.map((p) => ({ ...p, col: p.col + 1 }))]) {
    assert.deepEqual(interpolatePositions(displayed, target, 0), displayed)
    assert.deepEqual(interpolatePositions(displayed, target, 120), target)
  }
})

test('identity rather than array order matches atoms, and new/removed atoms are safe', () => {
  assert.deepEqual(interpolatePositions(start, [...end].reverse(), 0), [...start].reverse())
  const added = { id: 'c', row: 3, col: 3 }
  assert.deepEqual(interpolatePositions(start, [added], 60), [added])
  assert.deepEqual(interpolatePositions(start, [], 60), [])
})

test('unchanged coordinates (including bond-order-only changes) do not drift', () => {
  assert.deepEqual(interpolatePositions(start, start, 60), start)
})

// 판에 있던 인라인 결합선 식 그대로 — bondLines로 옮겨도 판 좌표가 바뀌면 안 된다.
function inlineBondLines(p1: { x: number; y: number }, p2: { x: number; y: number }, order: number, gap: number) {
  const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1
  const ox = (-(p2.y - p1.y) / len) * gap
  const oy = ((p2.x - p1.x) / len) * gap
  return Array.from({ length: order }, (_, i) => {
    const shift = i - (order - 1) / 2
    return { x1: p1.x + ox * shift, y1: p1.y + oy * shift, x2: p2.x + ox * shift, y2: p2.y + oy * shift }
  })
}

test('bondLines keeps board bond coordinates unchanged', () => {
  const pairs = [
    [{ x: 50.5, y: 50.5 }, { x: 146.5, y: 50.5 }],
    [{ x: 50.5, y: 50.5 }, { x: 50.5, y: 146.5 }],
    [{ x: 50.5, y: 50.5 }, { x: 146.5, y: 146.5 }],
  ]
  for (const [p1, p2] of pairs) {
    for (const order of [1, 2, 3]) assert.deepEqual(bondLines(p1, p2, order, 8), inlineBondLines(p1, p2, order, 8))
  }
  assert.deepEqual(bondLines({ x: 0, y: 0 }, { x: 10, y: 0 }, 3, 8).map((l) => l.y1), [-8, 0, 8])
})
