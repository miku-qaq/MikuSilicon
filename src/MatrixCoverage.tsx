import { useState } from 'react'
import { ChartNoAxesColumn } from 'lucide-react'
import { fmt } from './catalog'
import type { Device } from './model'
import { type MatrixMode, type ViewSupport, viewNames } from './matrixView'
import { Modal } from './ui'
import { matrixCoverage } from './coverageCounts'
import './matrixCoverage.css'

type Props = {
  mode?: MatrixMode
  rows: Device[]
  columns: string[]
  instruction: string
  onChange: (next: string[]) => void
}

export default function MatrixCoverage({ mode = 'all', rows, columns, instruction, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const { formats, totals, known, total } = matrixCoverage(rows, columns, instruction)
  const designed = rows
    .flatMap((d) => d.support)
    .filter((s: ViewSupport) => s.finding === 'design' && columns.includes(s.format)).length
  const withPath = formats.filter((f) => f.path).map((f) => f.id)
  const close = () => setOpen(false)
  return (
    <>
      <button type="button" className="coverageTrigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <ChartNoAxesColumn aria-hidden="true" /> 核实情况{' '}
        <span>
          {known} / {total}
        </span>
      </button>
      {open && (
        <Modal title="精度核实情况" close={close}>
          <div className="coverage">
            <p>
              {viewNames[mode]} · {rows.length} 个变体 × {columns.length} 列，共 {total}{' '}
              个组合。合并行和折叠列不影响统计。
              {instruction && (
                <>
                  仅统计指令 <code>{instruction}</code>。
                </>
              )}
            </p>
            <div className="coverageStats">
              <div>
                <strong>{totals.path}</strong>有路径
              </div>
              <div>
                <strong>{totals.excluded}</strong>明确排除
              </div>
              <div>
                <strong>{totals.partial}</strong>线索待核
              </div>
              <div>
                <strong>{totals.missing}</strong>暂无记录
              </div>
            </div>
            <p>
              已核实 {known} 项。
              {mode === 'native'
                ? '只统计矩阵乘输入。点积和整机合列归入线索，明确只允许带缩放的输入在普通格式列归入排除。'
                : mode === 'hardware'
                  ? '仅统计硬件路径，排除软件模拟、框架配方和存储。'
                  : '绿色表示有可用路径，包括存储、转换和模拟。灰色表示仅能确认某项操作不受支持。'}
              {designed > 0 && '支持中含 ' + designed + ' 项具名设计指标，尚未核实具体指令。'}
            </p>
            <p>待核实 {total - known} 项。精度大类等线索不足以确定具体编码，缺少记录也不能判定为不支持。</p>
            {withPath.length > 0 && withPath.length < columns.length && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  onChange(withPath)
                  close()
                }}
              >
                只显示有路径的 {withPath.length} 列
              </button>
            )}
            <table>
              <caption>各格式的变体数</caption>
              <thead>
                <tr>
                  <th scope="col">格式</th>
                  <th scope="col">有路径</th>
                  <th scope="col">明确排除</th>
                  <th scope="col">线索待核</th>
                  <th scope="col">暂无记录</th>
                </tr>
              </thead>
              <tbody>
                {formats.map((f) => (
                  <tr key={f.id}>
                    <th scope="row">
                      {fmt(f.id)}
                      <span className="coverageBar" aria-hidden="true">
                        <i style={{ width: (f.path / rows.length) * 100 + '%' }} />
                        <i style={{ width: (f.excluded / rows.length) * 100 + '%' }} />
                      </span>
                    </th>
                    <td>{f.path}</td>
                    <td>{f.excluded}</td>
                    <td>{f.partial}</td>
                    <td>{f.missing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </>
  )
}
