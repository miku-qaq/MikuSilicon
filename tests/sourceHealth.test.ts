import test from 'node:test'
import assert from 'node:assert/strict'
import { auditLabel, sourceHealth, type AuditRow } from '../src/sourceHealth'
import { changes, classify, confirm, publicUrl, sampleDigest } from '../scripts/audit-sources'

const observation: AuditRow = {
  ids: ['example'],
  url: 'https://docs.example.org/doc',
  checked: '2026-12-28',
  state: 'ok',
  code: 206,
}
test('来源监测区分站点限制、传输失败、登录页与失效', () => {
  assert.equal(classify(200, 0, ''), 'ok')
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
