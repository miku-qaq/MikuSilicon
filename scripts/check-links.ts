// Optional link audit. No page bodies, cookies, credentials or browser state are saved.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { devNull } from 'node:os'
import { isIP } from 'node:net'
import { resolve } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { sources } from '../src/catalog'

interface Probe {
  method: 'HEAD' | 'GET'
  code: number
  curl: number
  destination: string
  bytes: number
}
interface Result {
  url: string
  ids: string[]
  checked: string
  state: string
  attempts: Probe[]
}
const dest = resolve('.cache/links.json')
const all = new Map<string, string[]>()
for (const s of sources) {
  const u = new URL(s.url)
  u.hash = ''
  if (
    u.protocol !== 'https:' ||
    u.username ||
    u.password ||
    u.port ||
    isIP(u.hostname) ||
    !u.hostname.includes('.') ||
    /\.(local|localhost|internal|test|invalid)$/i.test(u.hostname)
  )
    throw new Error('仅允许公开 HTTPS 资料链接 ' + s.id)
  all.set(u.href, [...(all.get(u.href) ?? []), s.id])
}
const today = new Date().toISOString().slice(0, 10)
const cache = new Map<string, Result>()
if (process.argv.includes('--resume') && existsSync(dest)) {
  const previous: Result[] = JSON.parse(readFileSync(dest, 'utf8'))
  for (const row of previous) {
    if (!row.checked.startsWith(today)) continue
    const state = stateOf(row.attempts.at(-1)!)
    if (process.argv.includes('--retry-transient') && ['超时', '服务器错误'].includes(state)) continue
    cache.set(row.url, { ...row, state })
  }
}
const records: Result[] = []
const queue = new Map<string, string[]>()
for (const [url, ids] of all) {
  const prior = cache.get(url)
  if (prior) {
    records.push({ ...prior, ids })
    continue
  }
  const domain = new URL(url).hostname
  queue.set(domain, [...(queue.get(domain) ?? []), url])
}
function probe(url: string, method: Probe['method']) {
  const flags = method === 'HEAD' ? ['--head'] : ['--range', '0-2047', '--max-filesize', '4096']
  return new Promise<Probe>((done) => {
    execFile(
      'curl',
      [
        '--disable',
        '--silent',
        '--proto',
        '=https',
        '--proto-redir',
        '=https',
        '--location',
        '--max-redirs',
        '4',
        '--connect-timeout',
        '4',
        '--max-time',
        '9',
        ...flags,
        '--output',
        devNull,
        '--write-out',
        '%{http_code}\t%{url_effective}\t%{size_download}',
        url,
      ],
      { timeout: 10500, maxBuffer: 65536 },
      (error, msg) => {
        const [code, final, bytes] = msg.trim().split('\t')
        const target = URL.canParse(final) ? new URL(final) : null
        done({
          method,
          code: Number(code) || 0,
          curl: error ? Number(error.code) || -1 : 0,
          destination: target ? target.origin + target.pathname : '',
          bytes: Number(bytes) || 0,
        })
      },
    )
  })
}
function stateOf(r: Probe) {
  if (r.curl === 92) return 'HTTP/2 流错误'
  if (r.curl === 28) return '超时'
  if (r.curl === 60 || r.curl === 35) return 'TLS 失败'
  if (r.curl !== 0 && r.curl !== 63) return '网络错误'
  if (r.code === 401 || /\/(login|log-in|signin|sign-in|passport|sso)(\/|$)/i.test(r.destination))
    return '需登录'
  if (r.code === 403 || r.code === 451) return '拒绝访问'
  if (r.code === 429) return '访问限流'
  if (r.method === 'GET' && [404, 410].includes(r.code)) return '未找到'
  if (r.code >= 500) return '服务器错误'
  if (r.code >= 200 && r.code <= 299) return 'HTTP 可达'
  return '其他响应'
}
mkdirSync(resolve('.cache'), { recursive: true })
function save() {
  writeFileSync(dest, JSON.stringify(records, null, 2) + '\n')
}
const running = new Set<string>()
const due = new Map<string, number>()
async function worker() {
  while (queue.size) {
    const task = Array.from(queue.entries())
      .filter(([host]) => !running.has(host) && (due.get(host) ?? 0) <= Date.now())
      .sort((a, b) => b[1].length - a[1].length)[0]
    if (!task) {
      await pause(140)
      continue
    }
    const [host, list] = task
    running.add(host)
    const url = list.shift()!
    if (!list.length) queue.delete(host)
    const attempts = [await probe(url, 'HEAD')]
    if ([400, 404, 405, 410, 501].includes(attempts[0].code)) {
      await pause(450)
      attempts.push(await probe(url, 'GET'))
    }
    const last = attempts.at(-1)!
    const state = stateOf(last)
    const ids = all.get(url)!
    records.push({ url, ids, checked: new Date().toISOString(), state, attempts })
    if (state !== 'HTTP 可达') console.log(state, ids.join(','), last.code, last.curl)
    if (records.length % 25 === 0) {
      save()
      console.log(records.length + '/' + all.size)
    }
    due.set(host, Date.now() + (last.code === 429 ? 8000 : 400))
    running.delete(host)
  }
}
await Promise.all(Array.from({ length: 4 }, worker))
save()
console.log(
  '各状态计数',
  Object.fromEntries(
    Array.from(new Set(records.map((r) => r.state))).map((state) => [
      state,
      records.filter((r) => r.state === state).length,
    ]),
  ),
)
