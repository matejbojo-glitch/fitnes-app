/** Stanje vsebine na telefonu: različica v uporabi, oznaka Android dela, pripravljena in zavrnjena različica. */
export type State = { current: number; core: string; next: number; bad: number }
type Release = { tag_name?: string; assets?: { name: string; browser_download_url: string; digest?: string | null }[] }
export type Found = { t: 'none' | 'bad' | 'apk' } | { t: 'web'; version: number; url: string; sha256: string }

/** Vsebina se zamenja sama le, če ustreza nameščenemu Android delu; sicer je potrebna nova namestitev. */
export function pick(r: Release, s: State): Found {
  const version = Number(String(r.tag_name).replace(/^v/, ''))
  if (!(version > s.current)) return { t: 'none' }
  const a = r.assets?.find(x => x.name === `splet-${s.core}.zip`), sha256 = /^sha256:([0-9a-f]{64})$/.exec(a?.digest ?? '')?.[1]
  if (!a) return { t: 'apk' }
  if (version === s.bad) return { t: 'bad' }
  return sha256 ? { t: 'web', version, url: a.browser_download_url, sha256 } : { t: 'none' }
}
