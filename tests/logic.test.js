import test from 'node:test'
import assert from 'node:assert/strict'
import { levels } from '../src/levels.js'
import { board, move, solved, solve } from '../src/puzzle.js'

test('all 15 shortest paths match their targets and finish on both pads', () => {
  const lengths = [3, 5, 7, 9, 11, 4, 7, 9, 12, 6, 9, 11, 13, 15, 18]
  for (let [i, l] of levels.entries()) {
    assert.equal(l.map.length, l.w * l.h)
    for (let tile of 'AaBb') assert.equal([...l.map].filter((v) => v === tile).length, 1)
    const path = solve(l)
    assert.equal(path.length, lengths[i])
    const result = path.reduce((state, dir) => move(l, state, dir), l.start)
    assert.ok(solved(l, result))
  }
})
test('one robot can follow the other into a vacated space', () => {
  const level = board('test', ['AB..ab'])
  assert.deepEqual(move(level, level.start, 1), { a: 1, b: 2, mirror: false })
})
test('walls, shared cells, swaps and board edges block correctly', () => {
  for (const [row, mirror, d] of [
    ['AB#ab', false, 1],
    ['A.Bab', true, 1],
    ['ABab', true, 1],
    ['ABab', false, 0],
  ]) {
    const level = board('test', [row], mirror)
    assert.equal(move(level, level.start, d), level.start)
  }
  const level = board('test', ['A#B.ab'])
  assert.equal(move(level, level.start, 1).b, 3)
})
test('switch triggers on entry and remains unchanged while blocked', () => {
  const level = board('test', ['A*#.B.ab'])
  const state = move(level, level.start, 1)
  assert.equal(state.mirror, true)
  const next = move(level, state, 1)
  assert.ok(next.mirror && next.a === state.a && next.b === state.b - 1)
})
test('every reachable position has a way to finish, checked by reverse search', () => {
  let count = 0
  for (const level of levels) {
    const key = (s) => [s.a, s.b, +s.mirror].join()
    const seen = new Map([[key(level.start), new Set()]]),
      queue = [level.start],
      winners = new Set()
    for (const s of queue) {
      if (solved(level, s)) winners.add(key(s))
      for (let i = 0; i < 4; i++) {
        const t = move(level, s, i)
        if (!seen.has(key(t))) {
          seen.set(key(t), new Set())
          queue.push(t)
        }
        seen.get(key(t)).add(key(s))
      }
    }
    for (const result of winners) for (const parent of seen.get(result)) winners.add(parent)
    assert.equal(winners.size, seen.size, level.title)
    count += seen.size
  }
  console.log(count + ' distinct reachable board states checked')
})
