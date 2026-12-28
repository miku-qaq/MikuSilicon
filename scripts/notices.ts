// Include the licenses with the published assets, not just in node_modules.
import { readFileSync, writeFileSync } from 'node:fs'
const notices = [
  'fflate',
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/inter',
  '@fontsource-variable/jetbrains-mono',
].map((name) => {
  const base = 'node_modules/' + name + '/'
  const { version } = JSON.parse(readFileSync(base + 'package.json', 'utf8'))
  return name + ' ' + version + '\n\n' + readFileSync(base + 'LICENSE', 'utf8')
})
writeFileSync('dist/THIRD-PARTY-NOTICES.txt', notices.join('\n\n------------------------------------\n\n'))
