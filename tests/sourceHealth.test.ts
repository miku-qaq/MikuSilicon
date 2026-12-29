import test from 'node:test'
import assert from 'node:assert/strict'
import { S } from '../src/catalog'
import reviews from '../src/sourceReviews.json'
import { auditLabel, sourceHealth, sourceReview, type AuditRow } from '../src/sourceHealth'
import { changes, isChallenge, classify, confirm, publicUrl, sampleDigest } from '../scripts/audit-sources'

const observation: AuditRow = {
  ids: ['example'],
  url: 'https://docs.example.org/doc',
  checked: '2026-12-28',
  state: 'ok',
  code: 206,
}
test('来源监测区分站点限制、传输失败、登录页与失效', () => {
  assert.equal(classify(200, 0, ''), 'ok')
  assert.equal(classify(200, 0, 'https://lenovopress.lenovo.com/lenovousers/authcheck/geolock'), 'blocked')
  assert.equal(classify(206, 63, ''), 'ok')
  assert.equal(classify(200, 0, '', true), 'blocked')
  assert.equal(classify(401, 0, ''), 'login')
  assert.equal(classify(200, 0, 'https://docs.example.org/login/'), 'login')
  assert.equal(classify(403, 0, ''), 'blocked')
  assert.equal(classify(429, 0, ''), 'rate')
  assert.equal(classify(503, 0, ''), 'server')
  assert.equal(classify(0, 28, ''), 'timeout')
  assert.equal(classify(0, 92, ''), 'network')
  for (const code of [404, 410]) {
    const failure = { ...observation, state: classify(code, 0, ''), code }
    assert.equal(failure.state, 'missing')
    assert.equal(confirm(failure, failure).state, 'gone')
    assert.equal(confirm(failure, observation).state, 'ok')
    assert.equal(confirm(failure, { ...observation, state: 'timeout', code: undefined }).state, 'missing')
  }
})
test('前缀样本只保存摘要，忽略网页脚本与空白变化，标记可审核的差异', () => {
  const sample = (text: string) =>
    sampleDigest(
      Buffer.from('<script>' + Math.random() + '</script><h1>' + text + '</h1>资料正文'.repeat(30)),
      'text/html',
    )
  const first = sample('A B'),
    next = sample('A   B'),
    different = sample('修订')
  assert.equal(first.digest?.length, 64)
  assert.equal(first.digest, next.digest)
  assert.notEqual(first.digest, different.digest)
  assert.deepEqual(changes({ ...observation, ...first }, { ...observation, ...different }), ['内容样本变化'])
  assert.deepEqual(changes({ ...observation, etagHash: 'a' }, { ...observation, etagHash: 'b' }), [
    'ETag变化',
  ])
  assert.ok(
    changes(observation, { ...observation, state: 'timeout' })
      .join('')
      .includes('超时'),
  )
  assert.deepEqual(changes(observation, { ...observation, checked: '2026-12-29' }), [])
})
test('公开 HTTPS 入口去重并拒绝本地与认证地址，未知状态不显示', () => {
  assert.equal(publicUrl(observation.url + '#s1'), observation.url)
  for (const u of [
    'http://docs.example.org',
    'https://localhost',
    'https://127.0.0.1',
    'https://user@docs.example.org',
    'https://host.internal',
    'https://docs.example.org:8080',
  ])
    assert.throws(() => publicUrl(u))
  assert.equal(sourceHealth('not-a-known-source'), undefined)
  assert.equal(auditLabel({ ...observation, state: 'unknown' }), undefined)
  assert.match(auditLabel(observation)!, /2026-12-28.*可达/)
})

test('作者资料的复核范围与自动请求结果独立，只有同一地址和版本才展示', () => {
  assert.equal(new Set(reviews.map((item) => item.id)).size, reviews.length)
  for (const item of reviews) {
    const source = S[item.id]
    assert(source)
    assert.match(item.checked, /^\d{4}-\d{2}-\d{2}$/)
    assert.equal(sourceReview(item.id)?.note, item.note)
    assert(item.note.trim())
    assert.equal(sourceReview(item.id, { ...source, url: source.url + '#page=900' }), undefined)
    assert.equal(sourceReview(item.id, { ...source, version: '新版本' }), undefined)
  }
  assert.equal(sourceReview('missing-id'), undefined)
  assert.equal(sourceReview('nv-b3w')?.method, 'browser')
  assert.match(sourceReview('nv-b3w')!.note, /270 GB.*288 GB/)
  assert.equal(sourceReview('v-b4')?.method, 'excerpt')
  assert.equal(sourceReview('v-b4-paper')?.method, 'document')
  assert.equal(sourceReview('fmt-bf')?.method, 'browser')
})

test('HTTP 成功但正文仍在验证浏览器，不能作为可达证据', () => {
  for (const title of ['Verifying your browser | OpenReview', '请稍候…', '我们需要确认您是人类']) {
    assert.equal(classify(200, 0, '', isChallenge('<title>' + title + '</title>')), 'blocked')
  }
  assert.equal(isChallenge('<title>FP8</title><p>security check</p>'), false)
})
