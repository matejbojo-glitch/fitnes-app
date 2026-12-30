// Vsak preizkus prevede in zažene posebej, vse hkrati.
import { execFile } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { build } from 'vite'
const run = async f => { const out = 'node_modules/.test/' + f.split('.')[0]; await build({ logLevel: 'error', publicDir: false, build: { ssr: 'test/' + f, outDir: out } }); return new Promise(r => execFile(process.execPath, [`${out}/${f.replace('.ts', '.js')}`], (e, o, x) => { console.log((o + x).trim()); r(!e) })) }
const ok = await Promise.all(readdirSync('test').filter(f => f.endsWith('.test.ts')).map(run))
process.exit(ok.every(Boolean) ? 0 : 1)
