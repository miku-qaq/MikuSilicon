import { chromium, type Page } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { entries, pages, D, devices, products, matches } from '../src/catalog'
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
const browser = await chromium.launch(process.env.PW_BUNDLED ? {} : { channel: 'chrome' })
const failures: string[] = [],
  logs: string[] = []
const directory = 'docs/screens'
mkdirSync(directory, { recursive: true })
const view = async (mobile = false) => {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 },
    isMobile: mobile,
    hasTouch: mobile,
    permissions: ['clipboard-read', 'clipboard-write'],
    colorScheme: 'light',
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(5500)
  page.on('pageerror', (e) => failures.push(page.url() + ' ' + e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(page.url() + ' ' + m.text().slice(0, 120))
  })
  return page
}
async function visit(p: Page, path: string) {
  const response = await p.goto(base + path)
  assert.equal(response?.status(), 200, path)
  await p.waitForSelector('main h1,main .empty')
  await p.evaluate(() => document.fonts.ready)
}
async function check(p: Page) {
  const r = await p.evaluate(() => ({
    wide: document.documentElement.scrollWidth - innerWidth,
    error:
      document.body.innerText.includes('内容未能载入') || document.body.innerText.includes('此词条不存在'),
    invalid: [...document.links]
      .filter((a) => a.origin === location.origin)
      .map((a) => [
        a.pathname.replace(/\/$/, '') || '/',
        a.hash,
        a.hash && a.pathname === location.pathname && !document.getElementById(a.hash.slice(1)),
      ]),
  }))
  assert(!r.error, p.url())
  assert(r.wide <= 1, p.url() + ' 横向溢出 ' + r.wide)
  for (const [href, hash, broken] of r.invalid)
    if (
      (!pages[String(href)] && href !== '/api/v1/index.json' && !entries.some((e) => e.href === href)) ||
      broken
    )
      failures.push(p.url() + ' → ' + href + hash)
}
async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn()
    logs.push('通过 ' + name)
  } catch (error) {
    failures.push(name + ' ' + String(error))
    logs.push('失败 ' + name + ' ' + String(error))
  }
  console.log(logs.at(-1))
}
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const expectText = async (p: Page, selector: string, re: RegExp) => {
  await p.locator(selector).first().waitFor({ state: 'attached' })
  assert.match(await p.locator(selector).first().innerText(), re)
}
try {
  const page = await view()
  await test('01 搜索 RTX PRO 5000 工作站，跨页加入 B200，查看指令和比较基准', async () => {
    const p = page
    await visit(p, '/')
    await p.keyboard.press('Control+k')
    await p.getByLabel('搜索型号').fill('RTX PRO 5000')
    await expectText(p, '.hits', /48 GB/)
    await expectText(p, '.hits', /72 GB/)
    await p.keyboard.press('ArrowDown')
    await p.keyboard.press('ArrowUp')
    await p.keyboard.press('Enter')
    await p.waitForURL('**/hardware/rtx-pro-5000')
    await expectText(p, '.metrics', /12.0/)
    await p.locator('.product .primary').click()
    await button(p, '全局搜索').click()
    await p.getByLabel('搜索型号').fill('B200')
    await p.keyboard.press('Enter')
    await p.waitForURL('**/hardware/b200')
    await p.getByRole('heading', { name: 'B200', level: 1, exact: true }).waitFor()
    await expectText(p, '.metrics', /10\.0/)
    await p.locator('.product .primary').click()
    await p.locator('.tray a').click()
    await expectText(p, '.compare', /tcgen05/)
    await expectText(p, '.compare', /mma.sync/)
    await expectText(p, '.compare', /TFLOP/)
    await p.getByLabel('指定基准').selectOption('b200')
    await button(p, '仅显示差异').click()
    await p.locator('.compare [aria-label="左移"]').last().click()
    await p.reload()
    await p.locator('.compare').waitFor()
    assert.equal(new URL(p.url()).searchParams.get('ids'), 'b200,rtx-pro-5000')
    assert.equal(new URL(p.url()).searchParams.get('base'), 'b200')
    assert.equal(new URL(p.url()).searchParams.get('diff'), '1')
    await p.getByLabel(/切换 RTX PRO 5000/).selectOption('rtx-pro-5000-72')
    assert(new URL(p.url()).searchParams.get('ids')?.includes('5000-72'))
    const [file] = await Promise.all([p.waitForEvent('download'), button(p, '导出 CSV').click()])
    assert(!(await file.failure()))
  })
  await test('BF16 两份 Google 原文的复核范围分别显示，保留自动检查状态', async () => {
    const p = page
    await visit(p, '/formats/bf16')
    await button(p, '查看来源 BF16').click()
    const notes = p.locator('dialog .sources .reviewNote')
    await notes.nth(1).waitFor()
    const text = (await notes.allInnerTexts()).join(' ')
    assert.match(text, /浏览器复核.*TPU/)
    assert.match(text, /FP32 累加.*中点取偶/)
    assert.equal(await p.locator('dialog .sources article:has(.reviewNote) .healthLine').count(), 2)
    await p.keyboard.press('Escape')
  })
  await test('02 任一 / 同时、显存、原生矩阵、证据、无结果与视图恢复', async () => {
    const p = page
    await visit(p, '/hardware')
    const fs = ['mxfp8', 'mxfp4', 'nvfp4']
    for (const id of fs) await button(p, id.toUpperCase()).click()
    await button(p, '任一满足').click()
    await p.getByLabel('最低显存 GB').fill('48')
    await p.getByLabel('支持层级').selectOption('matrix')
    const count = async () => p.locator('tbody tr').count()
    const any = await count()
    await button(p, '同时满足').click()
    const all = await count()
    assert(any > all && all >= 2, [any, all].join('/'))
    assert.equal(all, products.filter((d) => (d.memory || 0) >= 48 && matches(d, fs, true, 'matrix')).length)
    await p.locator('td .cap').first().click()
    await expectText(p, 'dialog', /查看依据/)
    await p.keyboard.press('Escape')
    await p.locator('[aria-label="画廊"]').click()
    await p.locator('.cards').waitFor()
    assert.equal(await p.locator('.card').count(), all)
    await p.reload()
    await p.locator('.cards').waitFor()
    assert.equal(await p.locator('.card').count(), all)
    await p.getByLabel('最低显存 GB').fill('987654')
    await expectText(p, '.empty', /条件/)
    console.log({ any, all })
  })
  await test('03 昇腾 950PR → 产品系列 → 950DT，核对后缀与存储', async () => {
    const p = page
    await visit(p, '/hardware/ascend-950pr')
    await expectText(p, '#overview', /Prefill/)
    await expectText(p, '.metrics', /128 GB/)
    await p.locator('.crumb a').last().click()
    await p.locator('a.identity[href="/hardware/ascend-950dt"]').click()
    await expectText(p, '.metrics', /144 GB/)
    await expectText(p, '#overview', /DT/)
  })
  for (const mobile of [false, true])
    await test('训练配方与通信边界 · ' + (mobile ? '手机' : '桌面'), async () => {
      const p = await view(mobile)
      try {
        await visit(p, '/matrix?vendor=NVIDIA&cols=nvfp4,mxfp8')
        await p.locator('.matrix button.cap[aria-label*="NVFP4"][aria-label*="cvt.rs"]').first().click()
        await expectText(p, 'dialog .capInfo', /Fprop[\s\S]*Dgrad[\s\S]*Wgrad[\s\S]*软件随机舍入/)
        await p.locator('dialog summary').first().click()
        assert(await p.locator('dialog .sources a[href*="nvfp4.html"]').count())
        await p.keyboard.press('Escape')
        await visit(p, '/matrix?vendor=AMD&cols=nvfp4,mxfp4')
        await p.locator('.matrix button.cap[aria-label*="MiniMax"]').first().click()
        await expectText(p, 'dialog .capInfo', /MiniMax.*索引/)
        await p.keyboard.press('Escape')
        await visit(p, '/hardware/atlas-150')
        await expectText(p, '.metrics', /84 GB/)
        await expectText(p, '#network', /424 GB.*318 GB/s)
        await visit(p, '/hardware/atlas-350')
        await expectText(p, 'main', /历史页面摘录/)
        await visit(p, '/hardware/ascend-910c')
        await expectText(p, '#network', /164 \/ 135 GB.*167 \/ 137 GB/s)
        await visit(p, '/compare?ids=atlas-150,atlas-350')
        await expectText(p, '.compare', /84 GB/)
        await expectText(p, '.compare', /112 GB/)
        await visit(p, '/hardware/k100-64')
        await expectText(p, '#network', /5\.24 GB.*10\.28 GB/s)
        await visit(p, '/hardware/k100-ai')
        await expectText(p, '#software', /GPUStack.*gfx928/)
        await visit(p, '/hardware/bw100')
        await expectText(p, 'main', /沐曦 2025-06-30/)
        await visit(p, '/hardware/bw1100')
        await expectText(p, '#software', /Channel-FP8[\s\S]*1008/)
        await visit(p, '/hardware/ascend-950dt')
        await expectText(p, '#software', /HcclAllGather[\s\S]*HcclAllReduce/)
        await visit(p, '/compare?ids=b200,rtx-pro-6000')
        await expectText(p, '.compare', /tcgen05/)
        await expectText(p, '.compare', /mma.sync/)
        await check(p)
      } finally {
        await p.close()
      }
    })
  await test('04 海光 DCU 矩阵、条件与证据', async () => {
    const p = page
    await visit(p, '/matrix?vendor=海光')
    await expectText(p, '.scrollTable.matrix', /深算/)
    await expectText(p, '.scrollTable.matrix', /待核实/)
    await p.locator('.matrix .conditional').first().click()
    await p.locator('dialog summary').first().click()
    assert((await p.locator('dialog .sources a').count()) > 0)
    await p.keyboard.press('Escape')
    const generations = p.locator('.matrix a.identity[href^="/hardware/dcu-"]')
    assert.equal(await p.getByTestId('count').locator('.resultNumber').innerText(), '18')
    assert.equal(await generations.count(), 0)
    await button(p, '深算代际概览 →').click()
    await p.locator('.lineage').waitFor()
    assert.equal(await p.locator('.lineageRow').count(), 4)
    assert.equal(await p.locator('.matrix, .add').count(), 0)
    assert.equal(await p.locator('.lineageRow .modelLinks a[href^="/hardware/"]').count(), 18)
    await expectText(p, '.modelLinks tr:has(a[href="/hardware/z100l"])', /2023[\s\S]+gfx906/)
    await expectText(p, '.modelLinks tr:has(a[href="/hardware/k100-64"])', /64 GB[\s\S]+gfx926/)
    await expectText(p, '.modelLinks tr:has(a[href="/hardware/bw10"])', /推定/)
    await expectText(p, '.modelLinks tr:has(a[href="/hardware/hygon-s4000"])', /288 GB/)
    await p.getByText('← 返回具体型号', { exact: true }).click()
    await p.locator('.matrix .hideRow').first().waitFor()
    await p.getByLabel('厂商').selectOption('NVIDIA')
    assert(!new URL(p.url()).searchParams.has('dcu'))
    await expectText(p, '.scrollTable.matrix', /NVIDIA/)
    await visit(p, '/matrix?family=深算+DCU&dcu=cards&cols=fp16,bf16&sort=date&dir=asc')
    await button(p, '深算代际概览 →').click()
    await p.locator('.lineage').waitFor()
    assert.equal(await p.locator('.lineageRow').count(), 4)
    const query = new URL(p.url()).searchParams
    assert.equal(query.get('cols'), 'fp16,bf16')
    assert.equal(query.get('sort'), 'date')
    assert.equal(query.get('dir'), 'asc')
  })
  await test('概览、预告与产品的范围在检索、估算、对比和架构页保持一致', async () => {
    const p = page
    for (const link of ['/matrix?q=深算', '/hardware?arch=dcu-gen3', '/matrix?vendor=海光']) {
      await visit(p, link)
      await p.locator('a.identity').first().waitFor()
      assert.equal(await p.locator('a.identity[href^="/hardware/dcu-"]').count(), 0)
      assert.equal(
        await p.getByTestId('count').locator('.resultNumber').innerText(),
        link.includes('gen3') ? '7' : '18',
      )
    }
    await visit(p, '/hardware/dcu-3')
    await p.locator('.lineage a[href="/hardware/bw1000"]').waitFor()
    assert.equal(await p.locator('.add, .metrics, #tools').count(), 0)
    await visit(p, '/architectures/dcu-gen3')
    await p.locator('a[href="/hardware/dcu-3"]').first().waitFor()
    await visit(p, '/compare?ids=dcu-2,bw100,bw1000,br2xx')
    await expectText(p, 'main', /概览不参与单卡对比/)
    assert.equal(await p.locator('.compare thead th').count(), 3)
    await visit(p, '/tools/planner?device=rubin-cpx')
    await expectText(p, 'main', /预告与规划/)
    await visit(p, '/hardware?scope=chip')
    await p.getByLabel('厂商').selectOption('NVIDIA')
    assert.equal(await p.getByTestId('count').locator('.resultNumber').innerText(), '1')
    assert.equal(await p.locator('.identity[href="/hardware/rubin-gpu"]').count(), 1)
  })
  await test('05 B200 → Blackwell → NVFP4，同输入六方案、反查并加入对比', async () => {
    const p = await view()
    await visit(p, '/hardware/b200')
    await p.locator('.product a[href="/architectures/blackwell"]').click()
    await p.locator('#precision a[href="/formats/nvfp4"]').click()
    await p.locator('.tabs').getByText('分块缩放实验').click()
    await p.getByLabel('输入分布').selectOption('manual')
    await p.locator('.pl-lab textarea').fill('1 0.25 4 7 10')
    const read = () => p.locator('.pl-table').first().innerText()
    const values = await read()
    for (const label of ['BF16', 'E4M3FN', 'MXFP8', 'MXFP4', 'NVFP4', 'HiFloat4'])
      assert(values.includes(label), label)
    await p.reload()
    assert.equal(await read(), values)
    await p.locator('.tabs').getByText('支持硬件').click()
    await p.locator('.reverse .add').first().click()
    await p.locator('.reverse .add').nth(1).click()
    await p.locator('.tray a').click()
    await p.locator('.compare').waitFor()
    await p.goBack()
    await p.locator('.reverse').first().waitFor()
    await p.goBack()
    assert.equal(await p.locator('.pl-lab textarea').inputValue(), '1 0.25 4 7 10')
    await p.close()
  })
  await test('06 Roofline 强度、峰值、转折点与硬件切换', async () => {
    const p = page
    await visit(p, '/tools/roofline?device=b200')
    await expectText(p, '.results', /281.25/)
    await expectText(p, '.results', /800 TFLOP/)
    const path = () => p.locator('.plotRoof path').nth(1).getAttribute('d')
    const x = await path()
    await p.getByLabel('计算精度与口径').selectOption('fp32.general.dense.na.na')
    assert.notEqual(x, await path())
    await expectText(p, '.results', /9.375/)
    await p.getByLabel('硬件变体').selectOption('h100-sxm')
    await expectText(p, '.results', new RegExp(String(D['h100-sxm'].bandwidth! / 10)))
  })
  for (const mobile of [false, true])
    await test('07 ' + (mobile ? '手机' : '桌面') + ' 搜索、筛选、加入、复制、返回与刷新', async () => {
      const p = await view(mobile)
      await visit(p, '/')
      await p.locator('.bigsearch').click()
      await p.getByLabel('搜索型号').fill('b200')
      await p.locator('#hit0').click()
      await p.locator('.product .primary').click()
      await p.locator('.crumb a[href="/hardware"]').click()
      await button(p, 'MXFP8').click()
      await p.getByLabel('最低显存 GB').fill('48')
      await p.locator('a.identity[href="/hardware/rtx-pro-5000"]').click()
      await p.locator('.product .primary').click()
      await p.locator('.tray a').click()
      await p.locator('.compare').waitFor()
      await button(p, '复制链接').click()
      const copied = await p.evaluate(() => navigator.clipboard.readText())
      assert.equal(copied, p.url())
      await p.goBack()
      await p.locator('.product').waitFor()
      await p.goBack()
      await p.locator('.filters').waitFor()
      await p.reload()
      assert.equal(await p.getByLabel('最低显存 GB').inputValue(), '48')
      await visit(p, copied.slice(base.length))
      assert.equal(await p.locator('.compare thead th').count(), 3)
      await check(p)
      await p.close()
    })
  await test('小张量、单卡显存、跨机通信与边界输入', async () => {
    const p = page
    await visit(p, '/tools/storage?shape=2x17')
    await expectText(p, '.results', /40 B/)
    await visit(p, '/tools/memory')
    await expectText(p, '.breakdown', /梯度/)
    await p.getByLabel('隐藏维度').fill('')
    await expectText(p, '.warn', /未计激活/)
    await visit(p, '/tools/communication?n=4&count=2000&bw=1')
    await expectText(p, '.results', /0.018 ms/)
    await p.getByLabel('每机设备数').fill('2')
    await expectText(p, '.calcLayout', /跨机瓶颈阶段 6/)
  })
  await test('六款、未知、路线图、图片失败、亮暗主题与收藏持久化', async () => {
    const p = page
    await visit(p, '/compare?ids=b200,rtx-pro-5000,h100-sxm,ascend-950pr,ascend-980,bw1000')
    assert.equal(await p.locator('.compare thead th').count(), 7)
    await expectText(p, '.compare', /待核实/)
    await p.route('**/*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'broken' }))
    await visit(p, '/hardware/ascend-980')
    await p.locator('.art.missing').waitFor()
    await button(p, '收藏').click()
    await p.reload()
    await button(p, '取消收藏').waitFor()
    await button(p, '切换外观').click()
    await button(p, '深色').click()
    await p.reload()
    assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark')
  })
  await test('互联否定条件、来源悬停与键盘、列宽、指令索引', async () => {
    const p = await view()
    await visit(p, '/hardware?vendor=NVIDIA&link=NVLink')
    assert.equal(await p.locator('.identity[href="/hardware/l40s"]').count(), 0)
    await p.locator('.identity[href="/hardware/b200"]').waitFor()
    const resizer = p.getByLabel('调整列宽 memory', { exact: true })
    await resizer.focus()
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('ms:widths') ?? '{}').memory), 126)
    await p.locator('.ref').first().focus()
    await p.locator('#quick-tip').waitFor()
    await p.keyboard.press('Enter')
    await p.locator('dialog .sources').waitFor()
    await p.keyboard.press('Escape')
    await visit(p, '/wiki#index')
    await p.locator('.instructionList a').filter({ hasText: 'tcgen05' }).first().click()
    await p.locator('.scrollTable.matrix').waitFor()
    assert(new URL(p.url()).searchParams.get('instruction')?.includes('tcgen05'))
    await check(p)
    await p.close()
  })
  await test('跨页面保留表格位置，桌面和触屏自适应', async () => {
    const p = await view()
    await visit(p, '/hardware')
    await p.locator('.scrollTable').evaluate((t) => {
      t.scrollTop = 1100
    })
    await p
      .locator('.scrollTable')
      .evaluate((t) =>
        t
          .querySelectorAll('a.identity')[17]
          .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })),
      )
    await p.locator('.product').waitFor()
    await p.goBack()
    await p.locator('.filters').waitFor()
    assert.equal(await p.locator('.scrollTable').evaluate((t) => t.scrollTop), 1100)
    await p.locator('.toolbar .seg a[href^="/matrix"]').click()
    const matrix = p.locator('.scrollTable.matrix')
    await matrix.evaluate((el) => el.scrollTo(550, 1288))
    // Leave immediately. A delayed scroll handler may never run before popstate.
    await p.goBack()
    await p.locator('.scrollTable:not(.matrix)').waitFor()
    await p.goForward()
    assert.deepEqual(await matrix.evaluate((el) => [el.scrollLeft, el.scrollTop]), [550, 1288])
    await p.close()
  })
  await test('整机实测筛选、分享、原始报告、样本导出与 API', async () => {
    const p = page
    await visit(p, '/hardware/b200')
    await p.locator('.toolLinks a[href="/benchmarks?device=b200"]').click()
    await p.locator('.benchFilters select').nth(3).selectOption('8')
    await p.getByPlaceholder('提交编号、厂商、软件…').fill('5.0-0056')
    await p.reload()
    await expectText(p, '.benchIntro', /1 条整机记录/)
    await p.locator('.measuredRow summary').click()
    await expectText(p, '.benchDetail', /TensorRT 10.8/)
    await expectText(p, '.measuredRow', /98,858/)
    assert.match(
      (await p.locator('.benchDetail a').nth(1).getAttribute('href'))!,
      /results\/B200-SXM-180GBx8_TRT/,
    )
    const getCsv = async () => {
      const file = p.waitForEvent('download')
      await button(p, '导出 CSV').click()
      const stream = await (await file).createReadStream()
      const chunks = []
      for await (const b of stream) chunks.push(b)
      return Buffer.concat(chunks).toString().split('\r\n')
    }
    assert.equal((await getCsv()).length, 2)
    await p.locator('.tabs a').last().click()
    await p.locator('.measuredRow summary').last().click()
    assert.equal(await p.locator('.measuredRow[open] .timings b').count(), 21)
    assert.equal((await getCsv()).length, 106)
    const api = await p.request.get(base + '/api/v1/index.json')
    assert.equal((await api.json()).endpoints.devices.count, devices.length)
    await check(p)
  })
  await page.close()
  if (!process.env.QUICK) {
    const screens: Record<string, string> = {
      home: '/',
      hardware: '/hardware',
      detail: '/hardware/b200',
      architecture: '/architectures/blackwell',
      timeline: '/architectures',
      format: '/formats/nvfp4',
      matrix: '/matrix',
      encoder: '/formats/bf16?tab=encoder',
      distribution: '/formats/e4m3fn?tab=distribution',
      scaling: '/formats/nvfp4?tab=scaling',
      tools: '/tools',
      planner: '/tools/planner?device=rtx-a6000',
      tensor: '/formats/nvfp4?tab=scaling&study=tensor',
      benchmarks: '/benchmarks',
      metal: '/benchmarks?suite=metal',
      roofline: '/tools/roofline',
      memory: '/tools/memory',
      storage: '/tools/storage',
      communication: '/tools/communication',
      compare: '/compare?ids=b200,h100-sxm,ascend-950pr&base=b200',
    }
    for (const mobile of [false, true]) {
      const p = await view(mobile)
      for (const mode of ['light', 'dark'] as const) {
        await p.emulateMedia({ colorScheme: mode })
        if (mode === 'dark') await p.evaluate(() => localStorage.clear())
        for (const [name, url] of Object.entries(screens))
          await test('截图 ' + name + ' ' + mode + ' ' + (mobile ? 'phone' : 'desktop'), async () => {
            await visit(p, url)
            if (url.includes('tab=')) await p.locator('.pl-lab').waitFor()
            await check(p)
            await p.evaluate(() =>
              Promise.all(
                [...document.images]
                  .filter((x) => x.getBoundingClientRect().top < innerHeight)
                  .map((i) => i.decode().catch(() => {})),
              ),
            )
            assert.equal(await p.locator('html').getAttribute('data-theme'), mode)
            await p.screenshot({
              path: directory + '/' + name + '-' + mode + '-' + (mobile ? 'phone' : 'desktop') + '.png',
            })
          })
      }
      await p.close()
    }
    await test('平板、窄屏、4K 与表头、精度依据列布局', async () => {
      const p = await view()
      for (const width of [320, 768, 1024, 1200, 1728, 3840]) {
        await p.setViewportSize({ width, height: width === 3840 ? 2160 : 920 })
        for (const url of [
          '/',
          '/hardware?formats=nvfp4,mxfp4,mxfp8&min=48&level=matrix',
          '/architectures?view=tree',
          '/compare?ids=b200,rtx-pro-5000,rtx-pro-5000-72,mi300x,h100-sxm,ascend-950dt',
          '/tools/roofline',
        ]) {
          await visit(p, url)
          await check(p)
          assert.equal(
            await p
              .locator('th,td')
              .evaluateAll((cells) => cells.filter((el) => el.scrollWidth > el.clientWidth + 3).length),
            0,
            url + ' at ' + width,
          )
          if (width === 3840 && url === '/') await p.screenshot({ path: directory + '/home-4k.png' })
        }
      }
      await p.close()
    })
    await test('全站词条、静态地址、内部链接与锚点', async () => {
      const paths = [...entries.map((e) => e.href), ...Object.keys(pages)]
      await Promise.all(
        [0, 1, 2].map(async (k) => {
          const p = await view(k === 1)
          for (let i = k; i < paths.length; i += 3) {
            await visit(p, paths[i])
            await check(p)
          }
          await p.close()
        }),
      )
      console.log(paths.length + ' 条路径已检查')
    })
  }
} finally {
  await browser.close()
}
const lines = [...logs, ...new Set(failures)]
writeFileSync('.cache/browser.log', lines.join('\n'))
if (failures.length) {
  console.error([...new Set(failures)].slice(0, 16))
  process.exitCode = 1
}
