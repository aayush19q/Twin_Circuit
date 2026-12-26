import { createView } from './scene.js'
import { levels } from './levels.js'
import { names, move, solve, solved } from './puzzle.js'
const el = (id) => document.getElementById(id)
const dialog = el('dialog'),
  arrows = Array.from(el('pad').children)
const icon = '<svg><use href="#star"/></svg>'
let settings = { level: 0, bests: [], sound: true }
try {
  Object.assign(settings, JSON.parse(localStorage.getItem('twin-circuit-v1')))
} catch {}
function save() {
  try {
    localStorage.setItem('twin-circuit-v1', JSON.stringify(settings))
  } catch {}
}
const clips = { hop: new Audio(SOUNDS.hop), win: new Audio(SOUNDS.win) }
function play(s) {
  if (settings.sound) {
    const a = clips[s]
    a.currentTime = 0
    a.volume = 0.48
    a.play().catch(() => {})
  }
}
function soundIcon() {
  const b = el('audio')
  b.querySelector('use').setAttribute('href', settings.sound ? '#speaker' : '#mute')
  b.title = settings.sound ? 'Mute sound' : 'Enable sound'
  b.setAttribute('aria-label', b.title)
}
el('audio').onclick = () => {
  settings.sound = !settings.sound
  soundIcon()
  save()
  if (settings.sound) play('hop')
  else Object.values(clips).forEach((a) => a.pause())
}
let view,
  level,
  s,
  stack = [],
  won = false,
  delay,
  noteTimer
const par = levels.map((l) => solve(l).length)
function note(text = '') {
  clearTimeout(noteTimer)
  el('note').textContent = text
  arrows.forEach((b) => b.classList.remove('suggested'))
  if (text) noteTimer = setTimeout(() => note(), 3400)
}
function load(n) {
  clearTimeout(delay)
  dialog.close()
  note()
  settings.level = n
  save()
  level = levels[n]
  stack = []
  s = level.start
  won = false
  el('number').textContent = 'Level ' + String(n + 1).padStart(2, '0') + ' / ' + levels.length
  el('name').textContent = level.title
  el('par').textContent = par[n]
  el('prev').disabled = n === 0
  el('next').disabled = n === levels.length - 1
  view.show(level)
  update()
}
function update(prev = s) {
  el('moves').textContent = stack.length
  el('undo').disabled = !stack.length
  el('task').textContent = won
    ? 'Both robots are charging!'
    : level.map.includes('*')
      ? (s.mirror ? 'Mirrored' : 'Linked') + ' • Purple reverses orange’s steering.'
      : s.mirror
        ? 'Orange moves the opposite way left and right.'
        : settings.level === 0
          ? 'Use arrow keys or swipe to reach both matching pads.'
          : 'Use the walls to stop one robot at a time.'
  view.draw(s, prev, won)
}
function press(d) {
  if (won || dialog.open) return
  const old = s
  note()
  arrows[d].classList.add('pressed')
  setTimeout(() => arrows[d].classList.remove('pressed'), 128)
  s = move(level, s, d)
  if (old === s) {
    note('Blocked! Try a different direction.')
    return
  }
  stack.push(old)
  won = solved(level, s)
  update(old)
  play(won ? 'win' : 'hop')
  if (won) {
    const n = settings.level
    settings.bests[n] = Math.min(settings.bests[n] || Infinity, stack.length)
    save()
    delay = setTimeout(() => {
      if (!dialog.open) result()
    }, 490)
  }
}
function undo() {
  if (!stack.length || dialog.open) return
  clearTimeout(delay)
  won = false
  note()
  const old = s
  s = stack.pop()
  update(old)
  play('hop')
}
function hint() {
  if (won) {
    result()
    return
  }
  const path = solve(level, s)
  if (!path) {
    note('No path from here. Undo a move or restart.')
    return
  }
  note(
    'Try ' +
      names[path[0]] +
      ' • ' +
      path.length +
      (path.length === 1 ? ' move' : ' moves') +
      ' to finish',
  )
  arrows[path[0]].classList.add('suggested')
}
function modal(html, buttons) {
  el('content').innerHTML = html
  buttons.forEach(([text, action], i) => {
    const b = document.createElement('button')
    b.textContent = text
    if (!i) b.className = 'gold'
    b.onclick = () => {
      dialog.close()
      action?.()
    }
    el('content').append(b)
  })
  if (!dialog.open) dialog.showModal()
}
function result() {
  const n = settings.level,
    last = n === levels.length - 1,
    perfect = stack.length === par[n]
  modal(
    (perfect ? icon.replace('<svg', '<svg class="reward"') : '') +
      '<h3>' +
      (perfect ? 'Perfect circuit!' : 'Connected!') +
      '</h3><p>' +
      level.title +
      ' in ' +
      stack.length +
      ' moves<br>Shortest solution &nbsp; ' +
      par[n] +
      ' &nbsp; • &nbsp; Your best &nbsp; ' +
      settings.bests[n] +
      '</p>',
    [
      [last ? 'Choose a level' : 'Next level', last ? library : () => load(n + 1)],
      ['Play again', () => load(n)],
    ],
  )
}
function library() {
  const complete = settings.bests.filter(Boolean).length
  modal(
    '<h3>Choose a level</h3><p>' +
      complete +
      ' of ' +
      levels.length +
      ' solved. Earn a star for the shortest solution.</p><div id="list"></div>',
    [['Back']],
  )
  levels.forEach((l, i) => {
    const b = document.createElement('button')
    b.innerHTML = i + 1 + (settings.bests[i] === par[i] ? icon : '')
    b.title = l.title + (settings.bests[i] ? ' • Best ' + settings.bests[i] : '')
    b.setAttribute('aria-label', 'Level ' + (i + 1) + ' ' + b.title)
    if (settings.bests[i]) b.classList.add('done')
    if (i === settings.level) b.classList.add('current')
    b.onclick = () => load(i)
    el('list').append(b)
  })
}
dialog.addEventListener('cancel', (e) => {
  if (won) {
    e.preventDefault()
    result()
  }
})
el('levels').onclick = library
el('help').onclick = () =>
  modal(
    '<h3>How to play</h3><p>Guide blue to the circle and orange to the diamond. Both must finish on their pads at the same time.</p><p>Move one tile with the arrows, WASD or a swipe. If a wall stops one robot, the other can keep moving. They cannot overlap or swap places.</p><p>From level 6, orange mirrors left and right. From level 10, landing on purple toggles mirroring.</p><p>Z &nbsp; Undo &nbsp; • &nbsp; R &nbsp; Restart &nbsp; • &nbsp; H &nbsp; Hint</p>',
    [['Play']],
  )
dialog.addEventListener('close', () => {
  if (won && !dialog.open) result()
})
el('prev').onclick = () => load(settings.level - 1)
el('next').onclick = () => load(settings.level + 1)
el('undo').onclick = undo
el('restart').onclick = () => load(settings.level)
el('hint').onclick = hint
arrows.forEach((a, i) => (a.onclick = () => press(i)))
window.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
  const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'KeyW', 'KeyD', 'KeyS', 'KeyA'].indexOf(
    e.code,
  )
  if (d >= 0) {
    e.preventDefault()
    press(d % 4)
  }
  if (e.code === 'KeyZ') undo()
  if (e.code === 'KeyH') hint()
  if (e.code === 'KeyR') load(settings.level)
})
let touch
el('game').onpointerdown = (e) => {
  touch = [e.clientX, e.clientY]
  e.target.setPointerCapture(e.pointerId)
}
el('game').onpointerup = (e) => {
  if (!touch) return
  const x = e.clientX - touch[0],
    y = e.clientY - touch[1]
  touch = null
  if (Math.max(Math.abs(x), Math.abs(y)) > 19)
    press(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0)
}
soundIcon()
try {
  view = createView(el('game'))
  load(settings.level)
} catch (err) {
  console.error(err)
  el('task').textContent = 'Please open in a browser with WebGL 2 and hardware acceleration enabled.'
}
