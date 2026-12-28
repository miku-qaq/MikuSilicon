import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { S, sources } from '../src/catalog'
import { auditLabels, type AuditRow, type AuditState } from '../src/sourceHealth'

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
export function classify(code: number, curl: number, target: string, challenge = false): AuditState {
  if (curl === 28) return 'timeout'
  if (curl !== 0 && curl !== 63) return 'network'
  if (code === 429) return 'rate'
  if (code === 401 || /\/(login|log-in|signin|sign-in|passport|sso)(\/|$)/i.test(target)) return 'login'
  if (challenge || [403, 451].includes(code)) return 'blocked'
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
        const challenge =
          /<title[^>]*>\s*(just a moment|access denied|verify (that )?you|security check|captcha|attention required|robot check|人机验证|安全验证)|\/cdn-cgi\/challenge-platform/i.test(
            body.toString('utf8'),
          )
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
  const diff = rows
    .map((r) => ({ old: base.get(r.url), current: r, changes: changes(base.get(r.url), r) }))
    .filter((item) => item.changes.length || item.current.state !== 'ok')
  const removed = previous.filter((r) => r.ids.length && !rows.some((n) => n.url === r.url))
  const stats = Object.entries(auditLabels)
    .map(([state, label]) => (label || '其他响应') + ' ' + rows.filter((r) => r.state === state).length)
    .join(' · ')
  const md = [
    '# 资料监测报告',
    '',
    rows.length + ' 个地址，' + diff.length + ' 个待复核，移除 ' + removed.length + ' 个。',
    stats,
    '',
    '样本、缓存标识或响应状态改变时，需回到原始资料复核。自动检查不更新词条。',
    '',
    '| 资料 | 日期 | 最终响应 | 变化与人工复核项 |',
    '| --- | --- | --- | --- |',
  ]
  for (const { current: r, changes: items } of diff) {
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
        ' |',
    )
  }
  if (removed.length) md.push('', '已从目录移除的地址对应 ' + removed.flatMap((r) => r.ids).join(', '))
  writeFileSync(resolve(folder, 'review.md'), md.join('\n') + '\n')
  writeFileSync(resolve(folder, 'changes.json'), JSON.stringify({ diff, removed }, null, 2) + '\n')
  console.log(stats)
  console.log('待复核 ' + diff.length + ' 个，详见 .cache/source-audit/review.md')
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
      observed.set(prior.url, { ...prior, ids })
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
