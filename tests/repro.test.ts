import { strict as assert } from 'node:assert'
import test from 'node:test'
import { D, S, devices, unit } from '../src/catalog'
import { referenceText, bibliography } from '../src/cite'
import { peakId, resolvePeak, snapshot, revision } from '../src/repro'
test('峰值链接按口径识别，数据顺序变化不影响快照，旧版数字链接可解析', () => {
  for (const d of devices) {
    const ps = d.peaks.filter((p) => unit(p) === 'TFLOP/s')
    for (const [i, p] of ps.entries()) {
      assert.equal(resolvePeak([...ps].reverse(), peakId(p)), p)
      assert.equal(resolvePeak(ps, String(i)), p)
    }
  }
  const p = D.b200.peaks[4]
  assert.equal(p.format, 'fp16')
  assert.equal(resolvePeak(D.b200.peaks, 'invalid'), undefined)
  const params = new URL(
    snapshot('https://example.com/tools/roofline?peak=4', D.b200, [
      ['peak', peakId(p)],
      ['p', '2250'],
      ['bw', '8000'],
      ['ai', '100'],
    ]),
  ).searchParams
  assert.equal(params.get('dataRev'), revision)
  assert.equal(params.get('peak'), peakId(p))
  assert.equal(params.get('p'), '2250')
})
test('引用导出保留核验日、URL、章节，按出处去重，避免伪造出版日期', () => {
  const s = Object.values(S)[0]
  assert(referenceText(s).includes(s.checked))
  assert.equal((bibliography([s, s], 'bib').match(/@misc/g) || []).length, 1)
  const a = bibliography([s], 'ris')
  assert(a.includes(s.url) && a.includes('Y2  - ') && !a.includes('PY  - '))
})
