import { useState } from 'react'
import { Download } from 'lucide-react'
import { notify } from './ui'
import type { Entry } from './comparisonExport'
import './comparison.css'

export function ExportButtons({
  entries,
  base,
  disabled,
  name,
}: {
  entries: () => Entry[]
  base?: string
  disabled: boolean
  name: string
}) {
  const [busy, setBusy] = useState('')
  async function save(type: string) {
    setBusy(type)
    try {
      const { csvText, evidenceTable, latex, workbook } = await import('./comparisonExport')
      const data = entries()
      const body =
        type === 'xlsx'
          ? new Uint8Array(await workbook(data, base))
          : type === 'tex'
            ? latex(data, base)
            : csvText(evidenceTable(data, base))
      const mime =
        type === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : type === 'tex'
            ? 'application/x-tex;charset=utf-8'
            : 'text/csv;charset=utf-8'
      const url = URL.createObjectURL(new Blob([body], { type: mime }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'MikuSilicon-' + name + '.' + type
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    } catch {
      notify('导出失败，请检查网络连接并重试')
    } finally {
      setBusy('')
    }
  }
  return (
    <div className="cmpDownloads" role="group" aria-label="导出逐项数据与证据">
      {Object.entries({ csv: 'CSV', xlsx: 'Excel', tex: 'LaTeX' }).map(([type, label]) => (
        <button
          className="btn"
          key={type}
          aria-label={'导出 ' + label}
          title={'导出 ' + label + '，含条件、资料链接、原文版本与核验日期'}
          disabled={disabled || !!busy}
          onClick={() => save(type)}
        >
          {type === 'csv' && <Download />}
          {busy === type ? '生成中…' : (type === 'csv' ? '导出 ' : '') + label}
        </button>
      ))}
    </div>
  )
}
