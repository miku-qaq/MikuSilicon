import type { Source } from './model'
export const referenceText = (s: Source) =>
  [s.org, s.title, s.version, s.section, s.url, '核验于 ' + s.checked].filter(Boolean).join(' · ')
const bib = (s: string) => s.replace(/[{}]/g, '').replace(/[&%#$ _]/g, (c) => (c === ' ' ? ' ' : '\\' + c))
export function bibliography(sources: Source[], format: 'bib' | 'ris') {
  const items = [...new Map(sources.map((s) => [s.url + '#' + s.section, s])).values()]
  return (
    items
      .map((s) => {
        const note = [s.version, s.section, s.scope].filter(Boolean).join(' · ')
        if (format === 'ris')
          return [
            'TY  - ELEC',
            'TI  - ' + s.title,
            'AU  - ' + s.org,
            'PB  - ' + s.org,
            'UR  - ' + s.url,
            'Y2  - ' + s.checked.replaceAll('-', '/'),
            'N1  - ' + note,
            'ER  - ',
          ].join('\r\n')
        return [
          '@misc{ms-' + s.id.replace(/[^a-z0-9-]/gi, '-') + ',',
          '  author = {{' + bib(s.org) + '}},',
          '  title = {{' + bib(s.title) + '}},',
          '  url = {' + s.url + '},',
          '  urldate = {' + s.checked + '},',
          '  note = {' + bib(note) + '}',
          '}',
        ].join('\n')
      })
      .join('\r\n\r\n') + '\r\n'
  )
}
export function saveText(name: string, content: string, mime = 'text/plain') {
  const href = URL.createObjectURL(new Blob([content], { type: mime + ';charset=utf-8' }))
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}
