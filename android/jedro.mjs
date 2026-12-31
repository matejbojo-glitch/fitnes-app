// Oznaka Android dela aplikacije. Ko se spremeni, samodejna zamenjava vsebine ni dovolj in je potrebna nova namestitev.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
const files = execFileSync('git', ['ls-tree', '-r', 'HEAD', 'android', 'capacitor.config.json'], { encoding: 'utf8' }).split('\n').filter(l => l && !/src\/(androidTest|debug)\//.test(l))
const libs = Object.entries(JSON.parse(readFileSync('package-lock.json', 'utf8')).packages).filter(([k]) => /^node_modules\/@(capacitor|capgo)\//.test(k)).map(([k, v]) => k + ' ' + v.version).sort()
if (!files.length || !libs.length) throw Error('Ni datotek za oznako')
console.log('j' + createHash('sha256').update([...files, ...libs].join('\n')).digest('hex').slice(0, 12))
