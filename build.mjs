import { build } from 'esbuild'
import { readFileSync as read, writeFileSync } from 'node:fs'
const data = (file, type) => 'data:' + type + ';base64,' + read(file).toString('base64')
const audio = Object.fromEntries(
  ['hop', 'win'].map((k) => [k, data('assets/' + k + '.mp3', 'audio/mpeg')]),
)
const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  define: { SOUNDS: JSON.stringify(audio) },
})
const css = read('src/style.css', 'utf8')
  .replace('SKY', () => data('assets/sky.png', 'image/png'))
  .replace(/FONT\((\w+),(\d+)\)/g, (_, name, w) =>
    data(
      'node_modules/@fontsource/' + name + '/files/' + name + '-latin-' + w + '-normal.woff2',
      'font/woff2',
    ),
  )
const notices = ['three', 'fredoka', 'nunito']
  .map((k) => read('licenses/' + k + '.txt', 'utf8'))
  .join('\n')
writeFileSync(
  'index.html',
  read('src/page.html', 'utf8')
    .replace('/*CSS*/', () => css)
    .replace('/*JS*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'))
    .replace('NOTICES', () => notices.replaceAll('--', '—')),
)
