// Production smoke tests. Every case uses actual UI controls and browser downloads.
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium, firefox, webkit, type Page, type Browser, type BrowserType } from 'playwright'
import { unzipSync, strFromU8 } from 'fflate'

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4173')
const artifacts = '.cache/cross'
await mkdir(artifacts, { recursive: true })
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const field = (p: Page, name: string) => p.getByLabel(name, { exact: true })
const query = (p: Page, k: string) => new URL(p.url()).searchParams.get(k)
const engine = (p: Page) => p.context().browser()!.browserType().name()
async function layout(p: Page) {
  const info = await p.evaluate(async () => {
    await document.fonts.ready
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      text: document.querySelector('main')?.innerText || '',
    }
  })
  assert(info.overflow <= 1, p.url() + ' 页面横向溢出 ' + info.overflow + ' px')
  // The FNUZ encoding paragraph identifies 0x80 as NaN. Continue checking all computed output.
  assert.doesNotMatch(
    info.text.replaceAll('0x80 表示 NaN。', ''),
    /内容未能载入|此词条不存在|\bNaN\b|\bundefined\b/,
  )
}
async function visit(p: Page, path: string) {
  const url = new URL(path, base)
  assert.equal(url.origin, base.origin)
  const response = await p.goto(url.href, { waitUntil: 'domcontentloaded' })
  // Firefox may report 304 for an already cached SPA shell.
  assert(response && [200, 304].includes(response.status()), path + ' HTTP ' + response?.status())
  await p.locator('main h1').first().waitFor()
}
async function download(p: Page, name: string, extension: string) {
  const [file] = await Promise.all([p.waitForEvent('download'), button(p, name).click()])
  assert.equal(await file.failure(), null)
  assert.ok(file.suggestedFilename().endsWith('.' + extension), file.suggestedFilename())
  const bytes = await readFile(await file.path())
  assert(bytes.byteLength > 30, '下载文件为空')
  return bytes
}
async function json(p: Page, name: string) {
  return JSON.parse((await download(p, name, 'json')).toString())
}
async function upload(p: Page, control: string, name: string, text: string) {
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), button(p, control).click()])
  await chooser.setFiles({
    name,
    mimeType: name.endsWith('.csv') ? 'text/csv' : 'application/json',
    buffer: Buffer.from(text),
  })
}
async function copy(p: Page) {
  await button(p, '复制链接').click()
  let url: string
  if (engine(p) === 'chromium') {
    await p.getByText('已复制当前链接', { exact: true }).waitFor()
    url = await p.evaluate(() => navigator.clipboard.readText())
  } else {
    // Exercise the real permission-unavailable path. No mock link is provided.
    const modal = p.getByRole('dialog', { name: '复制当前链接' })
    url = await modal.locator('input[readonly]').inputValue()
    await modal.getByRole('button', { name: '关闭' }).click()
  }
  const result = new URL(url)
  assert.equal(result.origin, base.origin)
  return result
}
async function restoreTool(p: Page) {
  const url = await copy(p)
  for (const key of ['device', 'formulaRev', 'dataRev']) assert.ok(url.searchParams.get(key), key)
  await visit(p, url.href)
  await p.getByText(/已读取参数快照/).waitFor()
  return url.searchParams
}

async function home(p: Page) {
  await visit(p, '/')
  await p.locator('.heroFigure img').evaluate((image: HTMLImageElement) => image.decode())
  await button(p, '最新公布').click()
  await p.locator('.home .more[href*="sort=announced"]').waitFor()
  assert.equal(await p.locator('.home .cards .card').count(), 4)
  await button(p, '精选硬件').click()
  await p.locator('.home .cards a[href="/hardware/b200"]').first().waitFor()
  await layout(p)
  await p.locator('.bigsearch').click()
  await p.getByLabel('搜索型号').fill('B200')
  await p.locator('#hit0').filter({ hasText: 'B200' }).click()
  await p.locator('.product').waitFor()
  assert.equal(new URL(p.url()).pathname, '/hardware/b200')
  const mobile = p.viewportSize()!.width < 500
  if (mobile) await button(p, '导航菜单').tap()
  await p.locator('header nav a[href="/tools"]').click()
  await p.locator('.toolLinks a[href="/tools/planner"]').waitFor()
  assert.equal(await p.locator('header nav.open').count(), 0)
  await button(p, '切换外观').click()
  const mode = mobile ? '浅色' : '深色'
  await button(p, mode).click()
  await p.reload()
  await p.locator('.toolLinks').waitFor()
  assert.equal(await p.locator('html').getAttribute('data-theme'), mobile ? 'light' : 'dark')
  await layout(p)
}

async function compare(p: Page) {
  await visit(p, '/')
  await p.locator('.pairs a[href*="b200,h100-sxm"]').click()
  await field(p, '增加型号').selectOption('ascend-950pr')
  await field(p, '指定基准').selectOption('h100-sxm')
  await field(p, '摘要对照型号').selectOption('b200')
  await button(p, '混合精度研究').click()
  await p.locator('.cmpStats').getByText('NVFP4', { exact: true }).waitFor()
  await p.locator('.cmpTrend summary').click()
  await field(p, '代际曲线指标').selectOption('memory')
  await p.locator('.cmpPlot svg[role=img]').waitFor()
  assert.equal(await p.locator('.cmpPlot circle').count(), 2)
  await button(p, '双卡聚焦').click()
  await button(p, '仅显示差异').click()
  const link = await copy(p)
  for (const [key, value] of Object.entries({
    base: 'h100-sxm',
    target: 'b200',
    focus: '1',
    diff: '1',
    scene: 'mixed',
    chart: '1',
    trend: 'memory',
  }))
    assert.equal(link.searchParams.get(key), value, key)
  await visit(p, link.href)
  await p.locator('.cmpPlot svg[role=img]').waitFor()
  assert.equal(await p.locator('.compare thead th').count(), 3)
  assert.equal(await field(p, '指定基准').inputValue(), 'h100-sxm')
  const csv = (await download(p, '导出 CSV', 'csv')).toString()
  for (const text of ['"b200"', '"h100-sxm"', '"原文 URL"', '"核验日期"', 'https://'])
    assert(csv.includes(text), text)
  assert(!csv.includes('"ascend-950pr"'))
  const file = unzipSync(await download(p, '导出 Excel', 'xlsx'))
  const table = strFromU8(file['xl/worksheets/sheet1.xml'])
  assert.match(table, />h100-sxm</)
  assert.match(table, />b200</)
  assert.doesNotMatch(table, />ascend-950pr</)
  assert.match(strFromU8(file['xl/worksheets/sheet2.xml']), /https:\/\//)
  const latex = (await download(p, '导出 LaTeX', 'tex')).toString()
  assert.match(latex, /基准变体 h100-sxm/)
  assert.match(latex, /\\url\{https:\/\//)
  assert.match(latex, /\\end\{document\}/)
  await layout(p)
}

async function benchmarks(p: Page) {
  await visit(p, '/')
  await p.locator('.toolLinks a[href="/benchmarks"]').click()
  await p.getByLabel('场景').selectOption('Server')
  await p.getByLabel('加速卡').selectOption('b200')
  await p.getByLabel('单机卡数').selectOption('1')
  const search = p.getByLabel('查找系统')
  await search.fill('no_such_entry')
  await p.locator('.benchmark .empty').waitFor()
  assert(await button(p, '导出 CSV').isDisabled())
  await search.fill('5.0-0055')
  const row = p.locator('.measuredRow')
  await row.locator('summary').click()
  assert.match(await row.locator('.benchDetail').innerText(), /TensorRT/)
  const link = await row.locator('a').filter({ hasText: '原始结果' }).getAttribute('href')
  assert(link?.includes('mlcommons/inference_results_v5.0'))
  const csv = (await download(p, '导出 CSV', 'csv')).toString()
  for (const text of ['5.0-0055', 'b200', '12078.4', 'Server', 'sha256', link!])
    assert(csv.includes(text), text)
  await layout(p)
  await visit(p, (await copy(p)).href)
  await row.first().waitFor()
  assert.equal(await row.count(), 1)
  assert.equal(await search.inputValue(), '5.0-0055')
  await p.locator('a[href="/benchmarks?suite=metal"]').click()
  await row.first().locator('summary').click()
  assert.equal(await row.first().locator('.timings b').count(), 21)
  assert.match(await row.first().locator('.benchDetail').innerText(), /P10.*P90/)
  const samples = (await download(p, '导出 CSV', 'csv')).toString().trim().split(/\r?\n/)
  assert.equal(samples.length, 1 + 21 * (await row.count()))
  assert.match(samples[0], /maxAbsError16/)
  await layout(p)
}

async function precisionHub(p: Page) {
  await visit(p, '/formats')
  const tabs = p.locator('main nav.tabs')
  const open = async (name: string) => {
    const link = tabs.getByRole('link', { name, exact: true })
    if (p.viewportSize()!.width < 500) await link.tap()
    else await link.click()
  }
  await p.locator('.formatIndex').first().waitFor()
  assert.deepEqual(await tabs.locator('a').allTextContents(), [
    '格式百科',
    '精度支持矩阵',
    '数值分布',
    '量化实验',
  ])
  assert.equal(await tabs.getByRole('link', { name: '精度支持矩阵' }).getAttribute('href'), '/matrix')
  await open('数值分布')
  const primary = field(p, '基准格式')
  await primary.selectOption('nvfp4')
  await field(p, '探针位置').fill('2.75')
  assert.equal(new URL(p.url()).pathname, '/formats')
  assert.equal(query(p, 'tab'), 'distribution')
  assert.equal(query(p, 'format'), 'nvfp4')
  await p.reload()
  assert.equal(await primary.inputValue(), 'nvfp4')
  assert.equal(await field(p, '探针位置').inputValue(), '2.75')
  assert.equal(await p.locator('.pl-series button:disabled').innerText(), 'E2M1')
  await layout(p)

  await open('量化实验')
  const recipe = p.getByRole('combobox', { name: '量化方案', exact: true })
  const element = p.getByRole('combobox', { name: '元素编码', exact: true })
  await recipe.selectOption('mxfp8')
  await element.selectOption('e5m2')
  assert.equal(new URL(p.url()).pathname, '/formats')
  assert.equal(query(p, 'tab'), 'scaling')
  assert.equal(query(p, 'lab_id'), 'mxfp8')
  await p.reload()
  assert.equal(await recipe.inputValue(), 'mxfp8')
  assert.equal(await element.inputValue(), 'e5m2')
  const studies = p.locator('.pl-experiments button')
  assert.equal(await studies.count(), 4)
  await studies.filter({ hasText: '真实张量' }).click()
  await p.locator('.ps-bins').waitFor()
  assert.equal(query(p, 'study'), 'tensor')
  await open('格式百科')
  await p.locator('.formatIndex').first().waitFor()
  assert.equal(await p.locator('.pl-lab').count(), 0)

  await visit(p, '/formats/mxfp8?tab=encoder&lab_value=1.375&lab_peer=42#encoding')
  const code = p.locator('.pl-bits code')
  assert.equal(await code.innerText(), '0x53')
  assert.equal(await tabs.locator('a').count(), 5)
  assert.equal(await element.inputValue(), 'e4m3fn')
  const peer = p.locator('input[aria-describedby~="peer-hint"]')
  assert.equal(await peer.inputValue(), '42')
  assert.match(await p.locator('#peer-hint').innerText(), /30/)
  assert.match(await p.locator('.pl-peer-block').innerText(), /E8M0 块级缩放因子\s*0\.125/)
  await peer.fill('65536')
  await code.filter({ hasText: '0x03' }).waitFor()
  assert.equal(await p.locator('.pl-grid strong').first().innerText(), '1.5')
  await peer.fill('0')
  await code.filter({ hasText: '0x7B' }).waitFor()
  assert.equal(await p.locator('.pl-grid strong').first().innerText(), '1.375')
  await open('数值分布')
  await p.locator('.pl-track').waitFor()
  assert.equal(new URL(p.url()).pathname, '/formats/mxfp8')
  await open('分块缩放实验')
  assert.equal(await recipe.inputValue(), 'mxfp8')
}

async function navigation(p: Page) {
  await visit(p, '/matrix?cols=fp16')
  // Compare document identity directly. WebKit can round timeOrigin differently between reads.
  const original = await p.evaluateHandle(() => document)
  const search = field(p, '搜索')
  await search.fill('V')
  await p.keyboard.type('100')
  assert.equal(query(p, 'q'), 'V100')
  assert(await search.evaluate((el) => document.activeElement === el))
  await p.locator('.matrix thead a[href="/formats/fp16"]').click()
  await p.locator('.labTabs').getByText('浮点编码器').click()
  await p.locator('.pl-bits').waitFor()
  await field(p, '切换格式').selectOption('nvfp4')
  await p.getByRole('heading', { name: 'NVFP4', exact: true, level: 1 }).waitFor()
  await p.locator('.pl-bits').waitFor()
  assert.equal(query(p, 'tab'), 'encoder')
  await p.locator('.labTabs').getByText('定义与编码').click()
  const link = p.locator('.toc a[href="#properties"]')
  await link.waitFor()
  assert(await original.evaluate((before) => before === document), '站内切换重载了文档')
  await original.dispose()
  await p.evaluate(async () => {
    await document.fonts.ready
  })
  const before = p.url()
  try {
    for (const mode of ['no-preference', 'reduce'] as const) {
      await p.emulateMedia({ reducedMotion: mode })
      await link.scrollIntoViewIfNeeded()
      // Sample the real viewport. Check the path independently of duration or easing.
      const trace = await p.evaluateHandle(() => {
        const positions = [scrollY]
        const controller = new AbortController()
        window.addEventListener('scroll', () => positions.push(scrollY), { signal: controller.signal })
        return { controller, positions }
      })
      if (p.viewportSize()!.width < 500) await link.tap()
      else await link.click()
      await p.waitForFunction(() => {
        const title = document.querySelector('#properties h2')?.getBoundingClientRect()
        if (
          !title ||
          location.hash !== '#properties' ||
          !document.querySelector('.toc .active[href="#properties"]')
        )
          return false
        const top = document.querySelector('header')!.getBoundingClientRect().bottom
        const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        return title.top >= top && title.bottom <= innerHeight && (title.top <= top + 120 || end)
      })
      const positions = await trace.evaluate(({ controller, positions }) => {
        controller.abort()
        return [...positions, scrollY]
      })
      await trace.dispose()
      const first = positions[0],
        last = positions.at(-1)!
      assert(last - first > 200)
      assert.equal(
        positions.some((y) => y > first + 3 && y < last - 3),
        mode === 'no-preference',
        mode + ' ' + positions.join(','),
      )
      await p.goBack()
      await p.waitForURL(before)
      await p.waitForFunction((y) => Math.abs(scrollY - y) < 2, first)
    }
  } finally {
    await p.emulateMedia({ reducedMotion: 'reduce' })
  }
}

async function transitions(p: Page) {
  await visit(p, '/')
  const mobile = p.viewportSize()!.width < 500
  const original = await p.evaluateHandle(() => document)
  // Observe the commit itself. A slow browser can finish an entire transition
  // between the click and the next Playwright command.
  const trace = await p.evaluateHandle(() => {
    const seen = new Set<Animation>()
    const observer = new MutationObserver(() => {
      for (const animation of document.getAnimations()) {
        if (animation.id?.startsWith('ms-')) seen.add(animation)
      }
    })
    observer.observe(document.body, { childList: true, attributes: true, subtree: true })
    return { observer, seen }
  })
  const take = () =>
    trace.evaluate(async ({ seen }) => {
      const batch = [...seen]
      await Promise.allSettled(batch.filter((a) => a.playState !== 'idle').map((a) => a.finished))
      seen.clear()
      return batch.map((animation) => {
        const frames = (animation.effect as KeyframeEffect).getKeyframes()
        const start = frames[0].transform
        const end = frames.at(-1)!.transform
        const dx = new DOMMatrix(String(end ?? 'none')).m41 - new DOMMatrix(String(start ?? 'none')).m41
        return { id: animation.id, dx }
      })
    })
  const aligned = async (nav = 'nav.tabs') => {
    const line = p.locator(nav + ' a.active .navLine')
    assert(
      await line.evaluate((el) => {
        const mark = el.getBoundingClientRect()
        const link = el.closest('a')!.getBoundingClientRect()
        return (
          mark.height > 0 &&
          Math.abs(mark.left - link.left) < 2 &&
          Math.abs(mark.right - link.right) < 2 &&
          Math.abs(mark.bottom - link.bottom) < 2
        )
      }),
      nav + ' 的下划线未对齐当前标签',
    )
  }
  const tab = async (name: string) => {
    const link = p.locator('nav.tabs').getByRole('link', { name, exact: true })
    if (mobile) await link.tap()
    else await link.click()
    await p.locator('nav.tabs a.active').filter({ hasText: name }).waitFor()
  }
  try {
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    if (mobile) await button(p, '导航菜单').tap()
    await p.locator('header nav a[href="/formats"]').click()
    await p.locator('.formatIndex').first().waitFor()
    const page = await take()
    assert(page.some((a) => a.id === 'ms-page'))
    if (!mobile) {
      assert(page.some((a) => a.id === 'ms-line' && a.dx > 0))
      await aligned('header nav')
    }

    await tab('精度支持矩阵')
    await p.locator('.scrollTable.matrix').waitFor()
    const matrix = await take()
    assert(matrix.some((a) => a.id === 'ms-line' && a.dx > 0))
    await aligned()
    await field(p, '搜索').fill('V100')
    assert.equal(query(p, 'q'), 'V100')
    assert.deepEqual(await take(), [], '筛选不应重播页面动画')
    await tab('格式百科')
    assert((await take()).some((a) => a.id === 'ms-line' && a.dx < 0))

    await p.locator('.formatIndex a[href="/formats/nvfp4"]').click()
    await p.locator('.labTabs').waitFor()
    await take()
    await tab('支持硬件')
    await tab('定义与编码')
    const detail = await take()
    assert(detail.some((a) => a.id === 'ms-panel'))
    // On narrow screens the final tab can wrap onto a second row.
    assert(detail.filter((a) => a.id === 'ms-line').length >= 2)
    await aligned()
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await tab('浮点编码器')
    await p.locator('.pl-bits').waitFor()
    assert.deepEqual(await take(), [])
    await aligned()
    assert(await original.evaluate((before) => before === document), '过渡时重载了文档')
  } finally {
    await original.dispose()
    await trace.evaluate(({ observer }) => observer.disconnect())
    await trace.dispose()
    await p.emulateMedia({ reducedMotion: 'reduce' })
  }
}

async function matrixCsv(p: Page, ids: string[], formats: string[]) {
  const csv = (await download(p, '导出 CSV', 'csv')).toString()
  // Multiple operations can share a format. Compare the set of exported device × format pairs.
  const entries = csv.matchAll(/^"([^"]+)","[^"]+","[^"]+","[^"]+","混合精度","([^"]+)"/gm)
  assert.deepEqual(
    new Set(Array.from(entries, (m) => m[1] + '/' + m[2])),
    new Set(ids.flatMap((id) => formats.map((f) => id + '/' + f))),
  )
}

async function matrixControlLayout(p: Page) {
  await layout(p)
  const wide = p.viewportSize()!.width >= 1280
  // WebKit can paint a native select shorter than its CSS min-height. Measure the actual boxes.
  for (const [selector, count] of [
    ['.filters .fields:not(.advanced) :is(input, select, button)', 6],
    ['.precisionBar :is(.chip, .seg, select)', 7],
    ['.toolbar :is(select, .btn, .seg)', 4],
  ] as const) {
    const boxes = await p.locator(selector).evaluateAll((els) =>
      els.map((el) => {
        const { height, top, width } = el.getBoundingClientRect()
        return { height, top, width }
      }),
    )
    assert.equal(boxes.length, count, selector)
    if (selector.startsWith('.filters') || selector.startsWith('.precisionBar')) {
      const widths = boxes.slice(0, selector.startsWith('.filters') ? 6 : 5).map((box) => box.width)
      assert(Math.max(...widths) - Math.min(...widths) <= 1, selector + ' 列宽 ' + widths)
    }
    const heights = boxes.map((box) => box.height)
    assert(
      heights.every((h) => Math.abs(h - 38) <= 1),
      selector + ' 控件高度 ' + heights,
    )
    // Allow wrapping on narrow screens, but keep neighbours on the same line aligned.
    for (let i = 1; i < boxes.length; i++) {
      const previous = boxes[i - 1]
      const delta = boxes[i].top - previous.top
      assert(
        Math.abs(delta) <= 1 || (!wide && delta >= previous.height - 1),
        selector + ' 控件上沿 ' + boxes.map((b) => b.top),
      )
    }
  }
}

async function matrixColumns(p: Page) {
  await visit(p, '/matrix?vendor=华为')
  const matrix = p.locator('.scrollTable.matrix')
  const headers = matrix.locator('thead a[href^="/formats/"]')
  const hardware = () =>
    matrix.locator('tbody tr').evaluateAll((rows) =>
      rows.map((row) => {
        const grouped = row.getAttribute('data-variants')
        return grouped
          ? grouped.split(',')
          : [row.querySelector('a.identity')!.getAttribute('href')!.slice('/hardware/'.length)]
      }),
    )
  const dialog = p.getByRole('dialog', { name: '显示列' })
  const action = (name: string) => dialog.getByRole('button', { name, exact: true })
  const open = button(p, '显示列')
  const selected = ['BF16', 'HiFloat8', 'NVFP4']
  const filterMXFP8 = async (pressed: boolean) => {
    const bar = p.locator('.precisionBar')
    const format = { name: 'MXFP8', exact: true }
    await bar.getByRole('button', { ...format, pressed: !pressed }).click()
    await bar.getByRole('button', { ...format, pressed }).waitFor()
  }
  await headers.first().waitFor()
  const original = await hardware()
  assert.match(await p.getByTestId('count').innerText(), /17 个变体/)
  assert.equal(original.length, 14)
  assert(!original.flat().some((id) => /^ascend-9[678]/.test(id)))
  assert.equal(new Set(original.flat()).size, 17)
  assert(original.flat().includes('atlas-150') && original.flat().includes('atlas-950-superpod-96'))
  const all = await headers.allTextContents()
  assert.equal(all.length, 25)
  await filterMXFP8(true)
  const filtered = await hardware()
  assert(filtered.length > 0 && filtered.length < original.length)
  assert.equal(query(p, 'cols'), 'all')
  assert.deepEqual(await headers.allTextContents(), all)
  await filterMXFP8(false)
  assert.deepEqual(await hardware(), original)
  assert.deepEqual(await headers.allTextContents(), all)

  await open.click()
  await action('清空').click()
  assert(await action('应用').isDisabled())
  for (const name of selected.toReversed()) await dialog.getByRole('checkbox', { name, exact: true }).check()
  await layout(p)
  await action('应用').click()
  await dialog.waitFor({ state: 'hidden' })
  assert.deepEqual(await headers.allTextContents(), selected)
  assert.deepEqual(await hardware(), original)
  assert.equal(query(p, 'formats'), null)
  const link = await copy(p)
  assert.equal(link.searchParams.get('vendor'), '华为')
  assert.equal(link.searchParams.get('cols'), 'bf16,hifloat8,nvfp4')
  await p.reload()
  await headers.first().waitFor()
  assert.deepEqual(await headers.allTextContents(), selected)
  assert.deepEqual(await hardware(), original)
  assert.equal(await matrix.locator('tbody tr > td').count(), original.length * (selected.length + 1))

  // Compare parameter names only. References and instruction notes may mention other formats.
  await matrixCsv(p, original.flat(), selected)
  const keys = new Set(selected)
  const file = unzipSync(await download(p, '导出 Excel', 'xlsx'))
  const sheet = strFromU8(file['xl/worksheets/sheet1.xml'])
  const excel = await p.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    return Array.from(doc.querySelectorAll('row'))
      .filter((row) => row.children[4].textContent === '混合精度')
      .map((row) => row.children[5].textContent)
  }, sheet)
  assert.deepEqual(new Set(excel), keys)
  const tex = (await download(p, '导出 LaTeX', 'tex')).toString()
  assert.deepEqual(new Set(Array.from(tex.matchAll(/ & 混合精度 · (.+?) & /g), (m) => m[1])), keys)

  await filterMXFP8(true)
  assert.equal(query(p, 'formats'), 'mxfp8')
  assert.deepEqual(await headers.allTextContents(), selected)
  assert.deepEqual(await hardware(), filtered)
  await open.click()
  await action('跟随筛选').click()
  await action('应用').click()
  await dialog.waitFor({ state: 'hidden' })
  await matrix.getByRole('link', { name: 'MXFP8', exact: true }).waitFor()
  assert.equal(query(p, 'cols'), 'auto')
  assert.deepEqual(await headers.allTextContents(), ['MXFP8'])
  assert.deepEqual(await hardware(), filtered)
  await layout(p)

  // Existing precision links without a column preference still focus on their original format.
  await visit(p, '/matrix?formats=bf16')
  await headers.first().waitFor()
  assert.deepEqual(await headers.allTextContents(), ['BF16'])

  await visit(
    p,
    '/matrix?vendor=海光&dcu=cards&sort=date&dir=asc&cols=fp64,fp32,tf32,fp16,bf16,e4m3fn,e5m2,int8,int4',
  )
  await button(p, '升序').waitFor()
  await matrixControlLayout(p)
  const viewport = p.viewportSize()!
  if (engine(p) === 'webkit' && viewport.width === 360) {
    try {
      await p.setViewportSize({ width: 1280, height: 840 })
      await matrixControlLayout(p)
    } finally {
      await p.setViewportSize(viewport)
    }
  }
  const sort = p.getByRole('combobox', { name: '排序', exact: true })
  await sort.selectOption('released')
  const dates = matrix.locator('tbody td:first-child')
  await dates.first().getByText('正式发布待核实', { exact: true }).waitFor()
  assert.equal(await dates.count(), 18)
  assert((await dates.allInnerTexts()).every((t) => t.includes('正式发布待核实')))
  assert.equal(await matrix.locator('a[href^="/hardware/dcu-"]').count(), 0)
  await button(p, '降序').waitFor()
  await button(p, '深算代际概览 →').click()
  const gen = p.locator('.lineageRow')
  await gen.first().waitFor()
  assert.equal(await gen.count(), 4)
  assert.equal(await gen.locator('.modelLinks a[href^="/hardware/"]').count(), 18)
  assert.equal(await gen.locator('.modelInference').count(), 4)
  for (const id of ['bw10', 'bw1102', 'k500sm-ai', 'z100sm']) {
    const row = gen.locator('tr:has(a[href="/hardware/' + id + '"])')
    await row.locator('.modelInference').waitFor()
  }
  const ids = await gen
    .locator('.lineageTitle')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!.split('/').pop()))
  assert.deepEqual(ids, ['dcu-4', 'dcu-2', 'dcu-1', 'dcu-3'])
  assert.match(await gen.nth(1).innerText(), /2023 年第 3 季度/)
  assert.match(await gen.last().innerText(), /公开记录 2025-12-10/)
  assert.equal(await p.locator('.matrix').count(), 0)
  await p.getByText('← 返回具体型号', { exact: true }).click()
  await dates.first().waitFor()
  assert.equal(await dates.count(), 18)
  assert.equal(await sort.inputValue(), 'released')
  await layout(p)
}

async function nativeMatrix(p: Page) {
  await visit(p, '/matrix?vendor=海光&cols=fp16,e4m3fn,mxfp8')
  const original = p.locator('.scrollTable.matrix')
  const row = (id: string) => original.locator('tbody tr:has(a.identity[href="/hardware/' + id + '"])')
  await row('bw1100').first().waitFor()
  const view = p.getByRole('group', { name: '精度判定范围' })
  await view.getByRole('button', { name: '原生矩阵乘' }).click()
  assert.equal(query(p, 'mode'), 'native')
  assert.equal(query(p, 'cols'), 'fp16,e4m3fn,mxfp8')
  const dot = row('k100').locator('button.cap').first()
  assert.equal(await dot.innerText(), '点积')
  await dot.click()
  const panel = p.getByRole('dialog', { name: '精度能力与条件' })
  assert.match(await panel.innerText(), /v_dot2_f32_f16/)
  assert.doesNotMatch(await panel.innerText(), /训练配方/)
  await panel.getByRole('button', { name: '关闭' }).click()
  await view.getByRole('button', { name: '全部硬件' }).click()
  assert.equal(await dot.innerText(), '非矩阵 +1')
  await view.getByRole('button', { name: '原生矩阵乘' }).click()
  await button(p, '查左右输入').click()
  await button(p, 'E4M3FN × E5M2').click()
  const table = p.locator('.operandTable')
  await table.waitFor()
  assert.equal(await table.locator('tbody tr').count(), 3)
  assert.match(await table.innerText(), /BW1102/)
  await layout(p)
  const saved = await copy(p)
  assert.deepEqual(
    ['mode', 'lhs', 'rhs', 'scaling'].map((k) => saved.searchParams.get(k)),
    ['native', 'e4m3fn', 'e5m2', 'none'],
  )
  await p.reload()
  await table.waitFor()
  await button(p, '交换左右输入').click()
  assert.equal(query(p, 'lhs'), 'e5m2')
  assert.equal(query(p, 'rhs'), 'e4m3fn')
  const csv = (await download(p, '导出 CSV', 'csv')).toString()
  assert.equal(
    Array.from(csv.matchAll(/^"[^"]+","海光","[^"]+","[^"]+","左右输入","E5M2 × E4M3FN","LIT MMAC"/gm))
      .length,
    3,
  )
  assert(!csv.includes(',"混合精度",'))
  const jump = button(p, '查看 3 条输入组合')
  if (await jump.isVisible()) {
    await jump.click()
    await p.waitForFunction(() => document.querySelector('[data-testid=count]') === document.activeElement)
  }
  await p.getByRole('link', { name: '表格', exact: true }).click()
  await p.locator('.scopeReminder').waitFor()
  assert.equal(query(p, 'lhs'), 'e5m2')
  assert.equal(await p.locator('[data-testid=count] .resultNumber').innerText(), '3')
  await p.locator('.scopeReminder a').click()
  await table.waitFor()
  assert.equal(query(p, 'rhs'), 'e4m3fn')
  await button(p, '返回矩阵').click()
  await original.waitFor()
  assert.equal(query(p, 'lhs'), null)
  await row('bw1102')
    .getByRole('link', { name: /gfx938/ })
    .click()
  await p.locator('.targetDetail').waitFor()
  assert.equal(await p.locator('.targetDetail a[href^="/hardware/"]').count(), 3)
  await layout(p)
  await p.locator('.targetNav a[href="/targets/gfx946"]').click()
  await p.getByText(/尚无已核实的单卡映射/).waitFor()
  assert.equal(await p.locator('.targetDetail a[href^="/hardware/"]').count(), 0)
  await visit(p, '/matrix?mode=native&vendor=华为&q=950PR&cols=e2m1,mxfp4')
  const scaled = row('ascend-950pr').locator('.cap.scaled')
  await scaled.waitFor()
  assert.equal(await scaled.innerText(), '仅缩放')
  await scaled.click()
  await panel.locator('.comboList').waitFor()
  assert.match(await panel.innerText(), /E8M0/)
  assert.equal(await panel.locator('.comboList tbody tr').count(), 3)
  assert.equal(
    await panel.locator('.comboList td').filter({ hasText: 'E1M2' }).filter({ hasText: 'MXFP4' }).count(),
    0,
  )
  assert.equal(
    await panel.locator('.comboList td').filter({ hasText: 'E1M2' }).filter({ hasText: 'E8M0 / 32' }).count(),
    2,
  )
  await panel.getByRole('button', { name: '关闭' }).click()
  await layout(p)
}

async function hiddenRows(p: Page) {
  await visit(p, '/matrix?vendor=NVIDIA&q=V100&cols=fp16,e4m3fn')
  const group = p.locator('.matrixGroup .hideRow')
  const hidden = p.locator('.hiddenTrigger')
  const dialog = p.getByRole('dialog', { name: '已隐藏的硬件' })
  const restore = button(p, '恢复当前结果')
  const count = async (n: number) => {
    await p.getByTestId('count').getByText(String(n), { exact: true }).waitFor()
  }
  const initial = p.url()
  if (p.viewportSize()!.width < 500) await group.tap()
  else await group.press('Enter')
  await restore.waitFor()
  assert.equal(p.url(), initial)
  assert(await button(p, '导出 CSV').isDisabled())
  await button(p, '撤销').click()
  await hidden.waitFor({ state: 'hidden' })
  await button(p, '展开 V100 的 4 个变体').click()
  const row = p.locator('.matrixVariant:has(a[href="/hardware/v100-pcie-16"])')
  const expanded = p.url()
  await row.locator('.hideRow').click()
  await count(3)
  assert.equal(p.url(), expanded)
  assert.match(await p.locator('.coverageTrigger').innerText(), /6 \/ 6/)
  await matrixCsv(p, ['v100-sxm-32', 'v100-sxm-16', 'v100-pcie-32'], ['FP16', 'E4M3FN'])
  await p.reload()
  await count(3)

  // Restoring the filtered group must leave the previously hidden 16 GB board alone.
  await field(p, '最低显存 GB').fill('32')
  await count(2)
  await group.click()
  await restore.click()
  await count(2)
  await field(p, '最低显存 GB').fill('')
  await count(3)
  await field(p, '排序').selectOption('date')
  await p.getByRole('link', { name: '画廊', exact: true }).click()
  const cards = p.locator('.cards .card')
  await cards.first().waitFor()
  assert.equal(await cards.count(), 3)
  assert.equal(await cards.locator('a[href="/hardware/v100-pcie-16"]').count(), 0)
  await cards.first().locator('.hideRow').click()
  await count(2)
  await p.getByRole('link', { name: '表格', exact: true }).click()
  await p.locator('[data-scroll-key="catalog"] .hideRow').first().click()
  await count(1)
  await hidden.click()
  const items = dialog.getByRole('button', { name: /^恢复 / })
  await items.first().waitFor()
  assert.equal(await items.count(), 3)
  await items.first().click()
  await count(2)
  await layout(p)
  await button(p, '恢复全部').click()
  await dialog.waitFor({ state: 'hidden' })
  await count(4)
  assert.equal(await hidden.count(), 0)
}

async function matrixCoverage(p: Page) {
  await visit(p, '/matrix?vendor=NVIDIA&q=V100&cols=fp16,e4m3fn')
  const trigger = p.locator('.coverageTrigger')
  const dialog = p.getByRole('dialog', { name: '精度核实情况' })
  const matrix = p.locator('.scrollTable.matrix')
  await trigger.click()
  await dialog.waitFor()
  assert.equal(await dialog.evaluate((el) => getComputedStyle(el).animationName), 'none')
  assert.match(await trigger.innerText(), /8 \/ 8/)
  assert.deepEqual(await dialog.locator('.coverageStats strong').allTextContents(), ['4', '4', '0', '0'])
  assert.equal(await dialog.locator('tbody tr').count(), 2)
  await button(p, '只显示有路径的 1 列').click()
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(query(p, 'vendor'), 'NVIDIA')
  assert.equal(query(p, 'q'), 'V100')
  assert.equal(query(p, 'cols'), 'fp16')
  assert.equal(await matrix.locator('tr.matrixGroup').count(), 1)
  assert.match(await trigger.innerText(), /4 \/ 4/)
  await p.reload()
  await button(p, '展开 V100 的 4 个变体').click()
  assert.match(await trigger.innerText(), /4 \/ 4/)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await trigger.click()
  await dialog.waitFor()
  assert.equal(await dialog.evaluate((el) => getComputedStyle(el).animationName), 'ms-arrive')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await dialog.locator('.coverage button').count(), 0)
  await p.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await visit(p, '/matrix?q=BR2xx&cols=e4m3fn,fp64')
  await p.locator('a[href="/hardware/br2xx"]').first().waitFor()
  assert.equal(await trigger.count(), 0)
  assert.equal(await matrix.count(), 0)
  await visit(p, '/matrix?q=BR100&cols=tf32,e5m2fnuz')
  await trigger.click()
  assert.deepEqual(await dialog.locator('.coverageStats strong').allTextContents(), ['0', '0', '1', '1'])
  assert.equal(await dialog.locator('.coverage button').count(), 0)
  await button(p, '关闭').click()
  await matrix.locator('.unknown').last().click()
  await p.getByText('暂无对应记录', { exact: true }).waitFor()
  await layout(p)
}
async function matrixVariants(p: Page) {
  await visit(p, '/matrix?vendor=NVIDIA&q=V100&cols=fp16')
  const matrix = p.locator('.scrollTable.matrix')
  const group = matrix.locator('tr.matrixGroup')
  const children = matrix.locator('tr.matrixVariant')
  const expected = ['v100-sxm-32', 'v100-sxm-16', 'v100-pcie-32', 'v100-pcie-16']
  const expectedLinks = new Set(expected.map((id) => '/hardware/' + id))
  const evidence = p.locator('dialog .capInfo')
  const variants = async () =>
    children.locator('a.identity').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const expand = button(p, '展开 V100 的 4 个变体')
  await expand.waitFor()
  assert.equal(await matrix.locator('tbody tr').count(), 1)
  assert.equal(await group.locator('.cap').count(), 1)
  const summary = await expand.innerText()
  for (const label of ['SXM2', 'PCIe', '16', '32']) assert(summary.includes(label))
  await group.locator('.cap').click()
  await evidence.locator('.matrixMemberLinks').waitFor()
  const links = evidence.locator('a[href^="/hardware/"]')
  assert.equal(await links.count(), expected.length)
  assert.deepEqual(
    new Set(await links.evaluateAll((a) => a.map((e) => e.getAttribute('href')))),
    expectedLinks,
  )
  await p.keyboard.press('Escape')
  await evidence.waitFor({ state: 'hidden' })
  await matrixCsv(p, expected, ['FP16'])
  await expand.click()
  const collapse = button(p, '收起 V100 的 4 个变体')
  await collapse.waitFor()
  assert.deepEqual(new Set(await variants()), expectedLinks)
  const path = '/hardware/v100-pcie-16'
  const board = children.filter({ has: p.locator(`a.identity[href="${path}"]`) })
  await board.locator('.add').click()
  await board.locator('.add[aria-pressed="true"]').waitFor()
  assert.equal(await children.locator('.add[aria-pressed="true"]').count(), 1)
  await board.locator('.add').click()
  await board.locator('.cap').click()
  await evidence.locator(`a[href="${path}"]`).waitFor()
  assert.equal(await links.count(), 1)
  await evidence.locator('details summary').first().click()
  await evidence.locator('details[open] .sources article a').first().waitFor()
  await p.keyboard.press('Escape')
  await evidence.waitFor({ state: 'hidden' })
  await layout(p)
  await collapse.click()
  await expand.waitFor()
  assert.equal(await children.count(), 0)

  await field(p, '最低显存 GB').fill('32')
  await button(p, '展开 V100 的 2 个变体').waitFor()
  assert.doesNotMatch(await group.locator('td').first().innerText(), /16/)
  const large = expected.filter((id) => id.endsWith('-32'))
  await matrixCsv(p, large, ['FP16'])
  await button(p, '全部展开').click()
  await button(p, '全部收起').waitFor()
  assert.deepEqual(new Set(await variants()), new Set(large.map((id) => '/hardware/' + id)))
  await button(p, '全部收起').click()
  await children.first().waitFor({ state: 'hidden' })
  await field(p, '搜索').fill('v100-pcie-32')
  const single = matrix.locator('a.identity[href="/hardware/v100-pcie-32"]')
  await single.waitFor()
  assert.equal(await group.count(), 0)
  assert.equal(await button(p, '全部展开').count(), 0)
  await single.click()
  await p.locator('.product').waitFor()
  assert.equal(new URL(p.url()).pathname, '/hardware/v100-pcie-32')

  await visit(
    p,
    '/matrix?vendor=NVIDIA&cols=tf32,bf16,e4m3fn,e4m3fnuz,e5m2,e5m2fnuz,hifloat8,mxfp8,e2m1,e1m2,mxfp4,nvfp4,hifloat4&sort=date&dir=asc&view=matrix',
  )
  const chronology = matrix.locator(
    'tbody td:first-child:has(a[href^="/hardware/a800-"], a[href="/hardware/b300"], a[href="/hardware/b300-dell"])',
  )
  await chronology.first().waitFor()
  const ascending = await chronology.allInnerTexts()
  assert.equal(ascending.length, 5)
  for (const row of ascending.slice(0, 2)) assert.match(row, /A800.*80 GB.*公开记录 2022-11/s)
  assert.match(ascending[2], /A800.*Active.*公开记录 2023-08/s)
  assert.match(ascending[3], /B300.*288 GB.*2025-03-18/s)
  assert.match(ascending[4], /B300.*270 GB.*公开记录 2026-03/s)
  await button(p, '升序').click()
  await button(p, '降序').waitFor()
  const descending = await chronology.allInnerTexts()
  assert.deepEqual(descending.slice(0, 3), [ascending[4], ascending[3], ascending[2]])
  assert.deepEqual(new Set(descending.slice(3)), new Set(ascending.slice(0, 2)))
  await visit(p, '/hardware/b300-dell')
  await p.locator('.product button[aria-label^="查看来源"]').first().click()
  const dell = p.locator('.sources article').filter({ hasText: 'Accelerators，HGX B300' })
  await dell.locator('.reviewNote').waitFor()
  assert.match(await dell.innerText(), /浏览器复核.*270 GB.*288 GB/s)
  assert.match(await dell.locator('.healthLine').innerText(), /自动检查/)
  await layout(p)
  await p.keyboard.press('Escape')
}

async function scales(p: Page) {
  await visit(p, '/formats/nvfp4?lab_mode=experimental&lab_width=4&lab_id=mxfp4#encoding')
  const original = await p.evaluateHandle(() => document)
  const diagram = p.locator('#encoding .scaleDiagram')
  await diagram.waitFor()
  assert.match(await diagram.locator('.sdGlobal').innerText(), /张量级缩放因子 g = 0\.5/)
  for (const [i, value] of [4, 448].entries()) {
    assert.equal(
      (await diagram.locator('.sdLocal b').nth(i).innerText()).replace(/\s+/g, ' '),
      '块级缩放因子 s = ' + value,
    )
  }
  assert.deepEqual(await diagram.locator('.sdValue').allTextContents(), ['3', '336'])
  await diagram.locator('summary').click()
  await diagram.locator('.sdDetails[open]').waitFor()
  assert.match(await diagram.innerText(), /72 位/)
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  await diagram.locator('.sdLab').click()
  await p.locator('.pl-lab textarea').waitFor()
  assert(await original.evaluate((before) => before === document), '从图解进入实验时重载了文档')
  await original.dispose()
  assert.equal(query(p, 'lab_mode'), null)
  assert.equal(query(p, 'lab_index'), '0')
  await p.locator('.pl-raw summary').click()
  const rows = p.locator('.pl-raw tbody tr')
  await rows.nth(31).waitFor()
  assert.equal(await rows.count(), 32)
  for (const [index, value] of [
    [0, 3],
    [16, 336],
  ]) {
    const cells = await rows.nth(index).locator('td').allTextContents()
    assert.equal(cells[3], '0011')
    assert.equal(Number(cells[4]), value)
    assert.equal(Number(cells[5]), 0)
  }
  await layout(p)
}
async function tensor(p: Page) {
  await visit(p, '/tools')
  await p.locator('a[href*="study=tensor"]').first().click()
  await p.locator('.ps-bins').waitFor()
  const send = (name: string, text: string) => upload(p, '导入张量 / 快照', name, text)
  await send('matrix.csv', '1.25,3.25,4.25\n0.75,2.25,3.75')
  await p.locator('.ps-data code').filter({ hasText: '2 × 3' }).waitFor()
  await button(p, '定位元素 2').click()
  assert.equal(await field(p, '查看张量元素').inputValue(), '2')
  await send('bad.csv', '1,2\n3')
  await p.locator('.pl-lab [role=alert]').filter({ hasText: '保留' }).waitFor()
  assert.equal(await p.locator('.ps-data code').innerText(), '2 × 3')
  await send(
    'layers.json',
    JSON.stringify({
      input: [[1.25]],
      layers: [
        { name: 'private-A', weight: [[1]] },
        { name: 'private-B', weight: [[1.5]] },
      ],
    }),
  )
  await p.getByText(/导入 2 层权重/).waitFor()
  await p.getByLabel('实验精度').selectOption('e2m1')
  await button(p, '误差传播').click()
  await p.getByLabel('单次注入层').selectOption('2')
  await button(p, '查看第 2 层误差').click()
  const propagation = await json(p, '下载结果')
  assert.equal(propagation.results.stages[1].single.rmse, 0.125)
  assert.equal(propagation.results.stages[1].chain.rmse, 0.375)
  await button(p, '逐层敏感性').click()
  await p.locator('.ps-layers input').first().check()
  const report = await json(p, '下载结果')
  assert(!report.sample && !JSON.stringify(report).includes('private-A'))
  assert.equal(report.results.stages[1].mixed.rmse, 0.125)
  assert.deepEqual(report.config.protect, [1])
  const snapshot = await json(p, '下载快照')
  assert.deepEqual(snapshot.sample.input.data, [1.25])
  assert(!decodeURIComponent(p.url()).includes('private-A') && !p.url().includes('1.25'))
  await p.reload()
  await p.locator('.ps-badge').filter({ hasText: '内置样本' }).waitFor()
  snapshot.results.stages[1].mixed.rmse = 99
  await send('replay.json', JSON.stringify(snapshot))
  await p.getByText(/导入 2 层权重/).waitFor()
  const replay = await json(p, '下载结果')
  assert.deepEqual(replay.results, report.results)
  await layout(p)
}

async function roofline(p: Page) {
  await visit(p, '/tools/roofline?device=b200')
  await p.locator('.hr-summary').filter({ hasText: '600 TFLOP/s' }).waitFor()
  await field(p, 'L1 强度 · FLOP/B').fill('8')
  await field(p, 'L2 带宽 · GB/s').fill('18000')
  assert.match(await p.locator('.hr-summary').innerText(), /480 TFLOP\/s/)
  const template = await json(p, 'JSON 模板')
  assert.equal(template.device, 'b200')
  const uploadBundle = (bundle: unknown) => upload(p, '导入算子 JSON', 'ops.json', JSON.stringify(bundle))
  await uploadBundle({ ...template, device: 'other' })
  await p.locator('.hr-study [role="alert"]').filter({ hasText: '不匹配' }).waitFor()
  assert.equal(await p.locator('.hr-table').count(), 0)
  await uploadBundle(template)
  const rows = p.locator('.hr-table tbody tr')
  await rows.first().waitFor()
  assert.deepEqual(
    await rows
      .first()
      .locator('td')
      .allTextContents()
      .then((c) => c.slice(0, 7)),
    ['100', '10', '100', '20', '10', '360', 'L2'],
  )
  await p.locator('.hr-editor summary').click()
  for (const [k, v] of Object.entries({
    算子名: '手算',
    测试环境与来源: '演示记录',
    '算子总 FLOP': '1000000000',
    '耗时 · μs': '200',
    '显存 读取 · B': '200000000',
    '显存 写入 · B': '0',
  }))
    await field(p, k).fill(v)
  await p.locator('[data-snapshot="hrKind"]').selectOption('example')
  await button(p, '添加算子点').click()
  await rows.nth(1).waitFor()
  assert.match(await rows.nth(1).innerText(), /40（部分）/)
  assert.equal(await p.locator('.hr-chart svg rect').count(), 4)
  const bundle = await json(p, '导出当前算子 JSON')
  assert.equal(bundle.operators[1].dramWrite, 0)
  const params = await restoreTool(p)
  for (const [k, v] of Object.entries({ device: 'b200', peak: template.metric, l2bw: '18000', l1ai: '8' }))
    assert.equal(params.get(k), v)
  assert(params.has('hrPoints'))
  await rows.nth(1).waitFor()
  assert.deepEqual(await json(p, '导出当前算子 JSON'), bundle)
  await layout(p)
  await field(p, '计算精度与口径').selectOption('fp32.general.dense.na.na')
  await p.locator('.hr-study [role=alert]').filter({ hasText: '隔离' }).waitFor()
  assert.equal(await rows.count(), 0)
  await field(p, '计算精度与口径').selectOption(template.metric)
  await rows.nth(1).waitFor()
  await field(p, '硬件变体').selectOption('h100-sxm')
  await p.locator('.hr-study [role=alert]').filter({ hasText: '隔离' }).waitFor()
  assert.equal(await rows.count(), 0)
  await button(p, '清空算子').click()
  assert.equal(query(p, 'hrPoints'), null)
}
async function planner(p: Page) {
  await visit(p, '/tools')
  await p.locator('a[href="/tools/planner?device=rtx-a6000"]').first().click()
  const result = p.locator('.planResult .results')
  await result.filter({ hasText: '4 卡 · 1 机' }).waitFor()
  await button(p, '8K 长序列 · 16 卡').click()
  await result.filter({ hasText: '16 卡 · 4 机' }).waitFor()
  for (const axis of ['TP', 'CP', 'PP'])
    await p
      .locator('.planTransfer')
      .filter({ hasText: axis + ' ·' })
      .first()
      .waitFor()
  await button(p, '8 专家 · Top 2').click()
  await p.locator('.planTransfer').filter({ hasText: 'EP ·' }).waitFor()
  await field(p, 'EP 专家').fill('3')
  await p.locator('.planResult .empty').filter({ hasText: 'EP' }).waitFor()
  await field(p, 'EP 专家').fill('4')
  await p.locator('.strategy button').filter({ hasText: 'ZeRO-2' }).click()
  await p.locator('.planner summary').filter({ hasText: '拓扑与重叠' }).click()
  await field(p, '每步计算 ms').fill('80')
  await field(p, '可重叠比例 %').fill('65')
  await p
    .locator('.planResult')
    .getByText(/计算与通信合计/)
    .waitFor()
  const before = await json(p, '导出参数与结果')
  assert.equal(before.outputs.n, 16)
  assert.equal(before.inputs.zero, 2)
  assert.equal(before.inputs.ep, 4)
  assert.equal(before.inputs.overlap, 65)
  assert.equal(before.outputs.hiddenMs, Math.min(80, before.outputs.comm * 0.65))
  const params = await restoreTool(p)
  assert.equal(params.get('dataRev'), before.revision)
  assert.equal(params.get('formulaRev'), before.formulaVersion)
  assert.equal(await field(p, '数据分片').inputValue(), '2')
  const after = await json(p, '导出参数与结果')
  assert.deepEqual(after, before)
  await layout(p)
}

let failed = 0,
  passed = 0
async function suite(b: Browser, mobile: boolean) {
  const name = b.browserType().name()
  const viewport = mobile ? { width: 360, height: 800 } : { width: 1366, height: 900 }
  const p = await b.newPage({
    viewport,
    locale: 'zh-CN',
    acceptDownloads: true,
    hasTouch: mobile,
    ...(name !== 'firefox' ? { isMobile: mobile } : {}),
    ...(name === 'chromium' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}),
    colorScheme: mobile ? 'dark' : 'light',
    reducedMotion: 'reduce',
  })
  if (name !== 'chromium')
    await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  p.setDefaultTimeout(9000)
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  p.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base.origin + '/')) errors.push(r.status() + ' ' + r.url())
  })
  try {
    for (const [title, run] of Object.entries({
      home,
      compare,
      precisionHub,
      navigation,
      transitions,
      matrixColumns,
      nativeMatrix,
      matrixVariants,
      matrixCoverage,
      hiddenRows,
      scales,
      tensor,
      roofline,
      planner,
      benchmarks,
    })) {
      const id = [name, viewport.width, title].join('-')
      errors.length = 0
      try {
        await run(p)
        assert.equal(errors.length, 0, errors.join('\n'))
        console.log('✓ ' + id)
        passed++
      } catch (e) {
        failed++
        console.error('✗ ' + id, p.url(), e, errors)
        await p.screenshot({ path: artifacts + '/' + id + '.png', timeout: 3000 }).catch(() => {})
      }
    }
  } finally {
    await p.context().close()
  }
}
for (const type of [chromium, firefox, webkit] as BrowserType[]) {
  const b = await type.launch()
  try {
    console.log(type.name(), b.version())
    for (const mobile of [false, true]) await suite(b, mobile)
  } finally {
    await b.close()
  }
}
console.log('浏览器回归通过 ' + passed + ' 组，失败 ' + failed + ' 组')
if (failed) process.exitCode = 1
