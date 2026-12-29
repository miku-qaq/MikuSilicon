import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { S, sources } from '../src/catalog'
import { auditLabels, sourceReview, type AuditRow, type AuditState } from '../src/sourceHealth'

const folder = resolve('.cache/source-audit')
const file = resolve('src/sourceHealth.snapshot.json')
const candidate = resolve(folder, 'candidate.json')
const sha = (v: string | Buffer) => createHash('sha256').update(v).digest('hex')
const readRows = (f: string): AuditRow[] => JSON.parse(readFileSync(f, 'utf8'))
export function publicUrl(value: string) {
  const url = new URL(value)
  if (
    url.protocol !== 'https:' ||
    url.port ||
    url.username ||
    url.password ||
    isIP(url.hostname) ||
    !url.hostname.includes('.') ||
    /\.(local|localhost|internal|test|invalid)\.?$/i.test(url.hostname)
  )
    throw Error('仅接受公开 HTTPS 资料地址')
  url.hash = ''
  return url.href
}
// A regional interstitial can return HTTP 200 in place of both PDF and HTML.
const geoGate = 'https://lenovopress.lenovo.com/lenovousers/authcheck/geolock'
export function classify(code: number, curl: number, target: string, challenge = false): AuditState {
  if (curl === 28) return 'timeout'
  if (curl !== 0 && curl !== 63) return 'network'
  if (code === 429) return 'rate'
  if (code === 401 || /\/(login|log-in|signin|sign-in|passport|sso)(\/|$)/i.test(target)) return 'login'
  if (challenge || target === geoGate || [403, 451].includes(code)) return 'blocked'
  if (code === 404 || code === 410) return 'missing'
  if (code >= 500) return 'server'
  if (code >= 200 && code < 300) return 'ok'
  return 'unknown'
}
export function confirm(first: AuditRow, next: AuditRow): AuditRow {
  if (first.state !== 'missing') return first
  if (next.state === 'missing') return { ...first, state: 'gone', repeatCode: next.code }
  if (next.state === 'ok') return next
  return { ...first, repeatCode: next.code }
}
export function sampleDigest(data: Buffer, mime: string) {
  if (!data.length) return {}
  if (/html|text\/plain/i.test(mime)) {
    const cleaned = data
      .toString('utf8')
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    return cleaned.length < 64 ? {} : { sample: 'text-prefix', digest: sha(cleaned) }
  }
  return { sample: 'binary-prefix', digest: sha(data) }
}
export function isChallenge(text: string) {
  return /<title[^>]*>\s*(just a moment|access denied|verify (that )?you|verifying your browser|security check|captcha|attention required|robot check|人机验证|安全验证|请稍候…|我们需要确认您是人类)|\/cdn-cgi\/challenge-platform/i.test(
    text,
  )
}
const marker = '\n__MikuSilicon_audit__'
const metadata = [
  marker + '%{http_code}',
  '%{url_effective}',
  '%{content_type}',
  '%header{last-modified}',
  '%header{etag}',
].join('\t')
function inspect(url: string, ids: string[]) {
  return new Promise<AuditRow>((done) => {
    execFile(
      'curl',
      [
        '--disable',
        '--silent',
        '--proto',
        '=https',
        '--proto-redir',
        '=https',
        '--max-redirs',
        '4',
        '--location',
        '--connect-timeout',
        '4',
        '--max-time',
        '10',
        '--range',
        '0-65535',
        '--max-filesize',
        '262144',
        '--write-out',
        metadata,
        '--',
        url,
      ],
      { encoding: 'buffer', timeout: 11500, maxBuffer: 350000 },
      (error, raw) => {
        const split = raw.lastIndexOf(marker)
        const body = split === -1 ? Buffer.alloc(0) : raw.subarray(0, split).subarray(0, 65536)
        const [status, end, mime = '', modified = '', tag = ''] =
          split === -1
            ? []
            : raw
                .subarray(split + marker.length)
                .toString('utf8')
                .split('\t')
        const code = Number(status) || 0
        const target = end && URL.canParse(end) ? new URL(end) : undefined
        const destination = target ? target.origin + target.pathname : ''
        const type = mime.split(';')[0].trim().toLowerCase()
        const challenge = isChallenge(body.toString('utf8'))
        const state = classify(code, error ? Number(error.code) || -1 : 0, destination, challenge)
        const row: AuditRow = {
          url,
          ids,
          checked: new Date().toISOString().slice(0, 10),
          state,
          code: code || undefined,
        }
        if (state === 'ok') {
          Object.assign(row, {
            type: /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(type) ? type : undefined,
            modified: Number.isFinite(Date.parse(modified)) ? new Date(modified).toISOString() : undefined,
            etagHash: tag ? sha(tag) : undefined,
            destinationHash: destination ? sha(destination) : undefined,
            ...sampleDigest(body, type),
          })
        }
        done(row)
      },
    )
  })
}
function seed() {
  const existing = resolve('.cache/links.json')
  if (!existsSync(existing)) return []
  const input: {
    url: string
    checked: string
    attempts: { code: number; curl: number; destination: string }[]
  }[] = JSON.parse(readFileSync(existing, 'utf8'))
  return input.flatMap((x) => {
    const a = x.attempts.at(-1)
    if (!a) return []
    const row: AuditRow = {
      url: x.url,
      ids: [],
      state: classify(a.code, a.curl, a.destination),
      checked: x.checked.slice(0, 10),
      code: a.code || undefined,
    }
    return [row]
  })
}

export function changes(old: AuditRow | undefined, now: AuditRow) {
  if (!old) return ['新增资料地址']
  const result: string[] = []
  if (old.state !== now.state)
    result.push((auditLabels[old.state] || '未知') + ' → ' + (auditLabels[now.state] || '未知'))
  if (old.ids.length && old.ids.join(',') !== now.ids.join(',')) result.push('关联资料 ID 变更')
  if (old.state !== 'ok' || now.state !== 'ok') return result
  if (old.sample === now.sample && old.digest && now.digest && old.digest !== now.digest)
    result.push('内容样本变化')
  for (const [k, title] of [
    ['modified', '最后修改日期'],
    ['etagHash', 'ETag'],
    ['destinationHash', '重定向目标'],
    ['type', '文档类型'],
  ] as const) {
    if (old[k] !== now[k]) result.push(title + (!old[k] ? '新增' : !now[k] ? '缺失' : '变化'))
  }
  if (!old.digest && now.digest) result.push('新增内容样本')
  if (old.digest && !now.digest) result.push('本次缺少样本')
  return result
}
function report(previous: AuditRow[], rows: AuditRow[]) {
  const base = new Map(previous.map((r) => [r.url, r]))
  const results = rows.map((r) => ({
    old: base.get(r.url),
    current: r,
    changes: changes(base.get(r.url), r),
  }))
  const needsCheck = (item: (typeof results)[number]) =>
    item.changes.length > 0 || item.current.state !== 'ok'
  const diff = results.filter(needsCheck)
  const removed = previous.filter((r) => r.ids.length && !rows.some((n) => n.url === r.url))
  const stats = Object.entries(auditLabels)
    .map(([state, label]) => (label || '其他响应') + ' ' + rows.filter((r) => r.state === state).length)
    .join(' · ')
  // The weekly report stays incremental. A published review also keeps notes on
  // unchanged documents, even when the HTTP probe worked on its first attempt.
  const entries = process.argv.includes('--all-reviews')
    ? results.filter((r) => needsCheck(r) || r.current.ids.some((id) => sourceReview(id)))
    : diff
  const checked = entries.flatMap(({ current }) => current.ids.map((id) => sourceReview(id))).filter(Boolean)
  const md = [
    '# 资料监测报告',
    '',
    rows.length +
      ' 个地址，' +
      diff.length +
      ' 个新增、变化或访问异常的地址，移除 ' +
      removed.length +
      ' 个。',
    stats,
    '',
    '自动检查只反映请求结果。复核栏记录最近一次查到的内容和日期，可能早于本次检查。摘录仅覆盖列出的段落。详见[核对方法](source-monitor.md)。',
    '',
    '本表中有 ' + checked.length + ' 条资料附复核记录。',
    '',
    '| 资料 | 自动检查日期 | HTTP | 变化或状态 | 复核方式与日期 | 核对范围 |',
    '| --- | --- | --- | --- | --- | --- |',
  ]
  for (const { current: r, changes: items } of entries) {
    const reviews = r.ids.flatMap((id) => {
      const item = sourceReview(id)
      return item ? [item] : []
    })
    const src = S[r.ids[0]]
    const link = '[' + r.ids.join(', ') + '](' + src.url.replaceAll(')', '%29') + ')'
    md.push(
      '| ' +
        link +
        ' | ' +
        r.checked +
        ' | ' +
        (r.code || '—') +
        (r.repeatCode ? ' / ' + r.repeatCode : '') +
        ' | ' +
        (items.join('，') || auditLabels[r.state] || '其他响应') +
        ' | ' +
        (reviews.map((x) => (r.ids.length > 1 ? x.id + ' ' : '') + x.label + ' · ' + x.checked).join(' / ') ||
          '—') +
        ' | ' +
        (reviews.map((x) => x.note.replaceAll('|', '&#124;')).join(' / ') || '—') +
        ' |',
    )
  }
  if (removed.length) md.push('', '已从目录移除的地址对应 ' + removed.flatMap((r) => r.ids).join(', '))
  writeFileSync(resolve(folder, 'review.md'), md.join('\n') + '\n')
  writeFileSync(resolve(folder, 'changes.json'), JSON.stringify({ diff, removed }, null, 2) + '\n')
  console.log(stats)
  console.log('新增、变化或访问异常的地址 ' + diff.length + ' 个，详见 .cache/source-audit/review.md')
}
function serialize(rows: AuditRow[]) {
  return '[\n' + rows.map((r) => '  ' + JSON.stringify(r)).join(',\n') + '\n]\n'
}
async function main() {
  const grouped = new Map<string, string[]>()
  for (const s of sources) {
    const url = publicUrl(s.url)
    grouped.set(url, [...(grouped.get(url) ?? []), s.id])
  }
  mkdirSync(folder, { recursive: true })
  if (process.argv.includes('--freeze')) {
    const observed = readRows(candidate)
    if (
      observed.length !== grouped.size ||
      new Set(observed.map((r) => r.url)).size !== grouped.size ||
      observed.some(
        (r) =>
          grouped.get(r.url)?.join(',') !== r.ids.join(',') ||
          !Object.hasOwn(auditLabels, r.state) ||
          !/^\d{4}-\d\d-\d\d$/.test(r.checked),
      )
    )
      throw Error('候选快照与当前资料集不符，请重新检查')
    writeFileSync(file, serialize(observed))
    console.log('已按维护者选择冻结 ' + observed.length + ' 个地址的检查结果，正文未更改。')
    return
  }
  const frozen = readRows(file)
  const previous = frozen.length ? frozen : seed()
  const observed = new Map<string, AuditRow>()
  const today = new Date().toISOString().slice(0, 10)
  if (process.argv.includes('--resume') && existsSync(candidate)) {
    for (const prior of readRows(candidate)) {
      const ids = grouped.get(prior.url)
      if (
        !ids ||
        prior.checked !== today ||
        (process.argv.includes('--retry-transient') &&
          !['ok', 'login', 'rate', 'blocked', 'gone'].includes(prior.state))
      )
        continue
      const state = prior.state === 'ok' && prior.destinationHash === sha(geoGate) ? 'blocked' : prior.state
      observed.set(prior.url, { ...prior, ids, state })
    }
  }
  const byHost = new Map<string, string[]>()
  for (const url of grouped.keys()) {
    if (observed.has(url)) continue
    const host = new URL(url).hostname
    byHost.set(host, [...(byHost.get(host) ?? []), url])
  }
  const queues = Array.from(byHost.values()).sort((a, b) => b.length - a.length)
  async function worker() {
    while (queues.length) {
      const urls = queues.shift()!
      for (const url of urls) {
        const ids = grouped.get(url)!
        let row = await inspect(url, ids)
        if (row.state === 'missing') {
          await delay(1700)
          row = confirm(row, await inspect(url, ids))
        }
        observed.set(url, row)
        if (observed.size % 25 === 0) console.log(observed.size + '/' + grouped.size)
        await delay(row.state === 'rate' ? 8000 : 450)
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker))
  const rows = Array.from(grouped.keys(), (url) => observed.get(url)!)
  writeFileSync(candidate, serialize(rows))
  report(previous, rows)
  if (process.argv.includes('--strict') && rows.some((r) => r.state === 'gone')) process.exitCode = 1
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
