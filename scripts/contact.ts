import sharp from 'sharp'
import { readdirSync } from 'node:fs'
const dir = 'docs/screens/'
for (const theme of ['light', 'dark'])
  for (const type of ['desktop', 'phone']) {
    const mobile = type === 'phone'
    const w = mobile ? 245 : 420,
      h = mobile ? 530 : 280,
      cols = mobile ? 4 : 3
    const prefix = theme + '-' + type
    const files = readdirSync(dir).filter((x) => x.endsWith('-' + prefix + '.png'))
    if (!files.length) throw new Error('请先运行 npm run e2e 生成截图')
    const items = await Promise.all(
      files.map(async (x, i) => ({
        input: await sharp(dir + x)
          .resize(w, h)
          .png()
          .toBuffer(),
        left: (i % cols) * (w + 4),
        top: Math.floor(i / cols) * (h + 5),
      })),
    )
    await sharp({
      create: {
        width: cols * (w + 4),
        height: Math.ceil(files.length / cols) * (h + 5),
        channels: 3,
        background: '#afbcba',
      },
    })
      .composite(items)
      .png()
      .toFile('docs/' + prefix + '.png')
  }
