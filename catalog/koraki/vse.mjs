// node catalog/koraki/vse.mjs: nariše korake vseh vaj in jih skupaj z opisi fotografij vpiše v src/koraki.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { all, slug } from './risar.mjs'
for (const f of ['prsi-hrbet', 'ramena-roke', 'trebuh-hrbtenica', 'noge-kardio']) await import(`./${f}.mjs`)
const root = new URL('../../src/', import.meta.url), json = new URL('koraki.json', root), koraki = JSON.parse(readFileSync(json, 'utf8'))
for (const { name, file, steps, pics } of all) { pics.forEach((p, i) => writeFileSync(new URL(`koraki/${file}-${i + 1}.svg`, root), p)); koraki[name] = { file, steps } }
for (const l of readFileSync(new URL('slike.txt', import.meta.url), 'utf8').split(/\r?\n/)) if (l && l[0] !== '#') { const [name, ...steps] = l.split('|'); koraki[name] = { file: slug(name), steps } }
for (const [n, k] of Object.entries(koraki)) k.steps.forEach((_, i) => { if (!['svg', 'webp'].some(e => existsSync(new URL(`koraki/${k.file}-${i + 1}.${e}`, root)))) throw Error(`Manjka slika: ${n} ${i + 1}`) })
writeFileSync(json, '{\n' + Object.entries(koraki).map(([n, k]) => `  ${JSON.stringify(n)}: ${JSON.stringify(k)}`).join(',\n') + '\n}\n')
console.log(Object.keys(koraki).length, 'vaj s koraki')
