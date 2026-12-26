export const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
export const names = ['Up', 'Right', 'Down', 'Left']
export function board(title, rows, mirror = false) {
  const map = rows.join(''),
    start = { a: map.indexOf('A'), b: map.indexOf('B'), mirror }
  return { title, map, w: rows[0].length, h: rows.length, start }
}
export const solved = (level, s) => level.map[s.a] === 'a' && level.map[s.b] === 'b'
export function move(level, s, dir) {
  const { map, w, h } = level
  const [dx, dy] = directions[dir]
  function slide(i, flip) {
    const x = (i % w) + (flip ? -dx : dx),
      y = Math.floor(i / w) + dy
    if (x < 0 || y < 0 || x >= w || y >= h || map[y * w + x] === '#') return i
    return y * w + x
  }
  const a = slide(s.a, false),
    b = slide(s.b, s.mirror)
  // A swap or shared destination is blocked. Following into a vacated cell is allowed.
  if (a === b || (a === s.b && b === s.a) || (a === s.a && b === s.b)) return s
  const invert = (a !== s.a && map[a] === '*') !== (b !== s.b && map[b] === '*')
  return { a, b, mirror: s.mirror !== invert }
}
// Every legal command costs one move, so the first solution in breadth-first
// order is optimal. Robot identity and polarity are part of the search key.
export function solve(level, state = level.start) {
  const size = level.map.length
  const key = (p) => (p.a * size + p.b) * 2 + Number(p.mirror)
  const seen = new Set([key(state)])
  const queue = [{ state, prev: -1 }]
  for (let cursor = 0; cursor < queue.length; cursor++) {
    if (solved(level, queue[cursor].state)) {
      const sequence = []
      for (let n = cursor; n > 0; n = queue[n].prev) sequence.push(queue[n].dir)
      return sequence.reverse()
    }
    for (let dir = 0; dir < 4; dir++) {
      const next = move(level, queue[cursor].state, dir)
      if (seen.has(key(next))) continue
      seen.add(key(next))
      queue.push({ state: next, prev: cursor, dir })
    }
  }
  return null
}
