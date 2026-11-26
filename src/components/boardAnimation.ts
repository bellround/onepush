export type Position = { id: string; row: number; col: number }
export const MOVE_MS = 120

// CSS ease is cubic-bezier(0.25, 0.1, 0.25, 1); solve its x for time.
function ease(progress: number) {
  let low = 0
  let high = 1
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2
    const x = 0.75 * (1 - t) * t + t ** 3
    if (x < progress) low = t
    else high = t
  }
  const t = (low + high) / 2
  return 0.3 * (1 - t) ** 2 * t + 3 * (1 - t) * t ** 2 + t ** 3
}

export function interpolatePositions(from: Position[], to: Position[], elapsed: number): Position[] {
  const progress = Math.max(0, Math.min(1, elapsed / MOVE_MS))
  const amount = progress === 0 || progress === 1 ? progress : ease(progress)
  return to.map((target) => {
    const start = from.find((position) => position.id === target.id) ?? target
    return {
      id: target.id,
      row: start.row + (target.row - start.row) * amount,
      col: start.col + (target.col - start.col) * amount,
    }
  })
}

// 결합선 한 묶음 — 이중·삼중 결합은 결합선에 수직인 방향으로 gap씩 평행이동한 order줄.
// (+ 표시를 통한 대각선 결합도 있으므로 가로·세로만 가정하지 않는다.)
export function bondLines(p1: { x: number; y: number }, p2: { x: number; y: number }, order: number, gap: number) {
  const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1
  const ox = (-(p2.y - p1.y) / len) * gap
  const oy = ((p2.x - p1.x) / len) * gap
  return Array.from({ length: order }, (_, i) => {
    const shift = i - (order - 1) / 2
    return { x1: p1.x + ox * shift, y1: p1.y + oy * shift, x2: p2.x + ox * shift, y2: p2.y + oy * shift }
  })
}
