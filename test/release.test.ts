import assert from 'node:assert/strict'
import { pick } from '../src/release'
const s = { current: 11, core: 'ja', next: 0, bad: 0 }, h = 'a'.repeat(64)
const r = (v: string, name = 'splet-ja.zip', digest: string | null = 'sha256:' + h) => ({ tag_name: v, assets: [{ name: 'moj-trening.apk', browser_download_url: 'x' }, { name, browser_download_url: 'u', digest }] })
assert.deepEqual(pick(r('v12'), s), { t: 'web', version: 12, url: 'u', sha256: h })
assert.equal(pick(r('v11'), s).t, 'none'); assert.equal(pick(r('v9'), s).t, 'none')
assert.equal(pick(r('v12', 'splet-jb.zip'), s).t, 'apk')
assert.equal(pick(r('v12'), { ...s, bad: 12 }).t, 'bad'); assert.equal(pick(r('v13'), { ...s, bad: 12 }).t, 'web')
assert.equal(pick(r('v12', 'splet-ja.zip', null), s).t, 'none'); assert.equal(pick({}, s).t, 'none')
console.log('Izbira posodobitve: v redu')
