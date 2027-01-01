// Iz besedil v tej mapi sestavi src/catalog.json. Zagon: node catalog/build.mjs [pot do wger /video odgovora]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
const dir = new URL('.', import.meta.url), vfile = new URL('videos.json', dir)
const lines = readdirSync(dir).filter(f => f.endsWith('.txt')).sort().flatMap(f => readFileSync(new URL(f, dir), 'utf8').split(/\r?\n/)).filter(Boolean)
const videos = existsSync(vfile) ? JSON.parse(readFileSync(vfile, 'utf8')) : {}
if (process.argv[2]) for (const v of JSON.parse(readFileSync(process.argv[2], 'utf8')).results)
  if (v.license === 2 && v.duration > 1) videos[v.id] = { path: v.video.replace('https://wger.de/media/exercise-video/', ''), author: v.license_author, exercise: v.exercise }
const yt = JSON.parse(readFileSync(new URL('youtube.json', dir), 'utf8'))
const EQ = ['BB', 'DB', 'K', 'M', 'SM', 'KB', 'BW', 'E', 'X'], out = [], bad = [], used = {}
let group = ''
for (const l of lines) {
  if (l.startsWith('# ')) { group = l.slice(2); continue }
  const [name, en, eq, second, video, dose, how, ...rest] = l.split('|'), m = /^(\d+)x(.+)\/(\d+)$/.exec(dose ?? '')
  if (rest.length || !how || !m || !EQ.includes(eq) || out.some(x => x.name === name) || (video && !videos[video])) { bad.push(l.slice(0, 90)); continue }
  const sec = /^(\d+)s$/.exec(m[2])
  if (video) used[video] = videos[video]
  out.push({ name, en, group, eq, second, sets: +m[1], reps: sec ? '' : m[2], ...(sec && { sec: +sec[1] }), rest: +m[3], how, ...(video && { video: videos[video].path, author: videos[video].author, wger: videos[video].exercise }), ...(!video && yt[name] && { yt: yt[name].id, author: yt[name].author }) })
}
for (const n of Object.keys(yt)) if (!out.some(x => x.name === n && x.yt)) bad.push('youtube.json: ' + n)
if (bad.length) { console.error('Napačne vrstice:\n' + bad.join('\n')); process.exit(1) }
writeFileSync(vfile, JSON.stringify(used, null, 1) + '\n')
writeFileSync(new URL('../src/catalog.json', dir), JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{') + '\n')
console.log(out.length, 'vaj,', out.filter(x => x.video || x.yt).length, 'z videom'); console.log(Object.entries(Object.groupBy(out, x => x.group)).map(([g, l]) => `${g}: ${l.length}`).join(', '))
