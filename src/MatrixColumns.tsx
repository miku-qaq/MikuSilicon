import { useState } from 'react'
import { Columns3 } from 'lucide-react'
import { families, formats } from './catalog'
import { Modal, toggle } from './ui'
import './matrixColumns.css'

const all = formats.map((f) => f.id)
const groups = families.map((family) => ({
  family,
  options: formats.filter((f) => f.family === family),
}))

type Props = {
  columns: string[]
  automatic: string[]
  custom: boolean
  onChange: (next: string[] | null) => void
}

export default function MatrixColumns({ columns, automatic, custom, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<string[] | null>(null)
  const selected = draft ?? automatic
  const close = () => setOpen(false)
  return (
    <>
      <button
        className={'btn mcTrigger' + (columns.length < all.length || !custom ? ' on' : '')}
        aria-haspopup="dialog"
        aria-label="显示列"
        title={(custom ? '独立选列' : '跟随筛选') + '，显示 ' + columns.length + ' 个精度列'}
        onClick={() => {
          setDraft(custom ? columns : null)
          setOpen(true)
        }}
      >
        <Columns3 /> 显示列 <span>{columns.length}</span>
      </button>
      {open && (
        <Modal title="显示列" close={close}>
          <div className="mcChooser">
            <p>
              {draft === null ? '显示与筛选条件匹配的精度列。' : '只改变显示和导出的精度列，硬件行保持不变。'}
            </p>
            <div className="mcActions">
              <button aria-pressed={draft?.length === all.length} onClick={() => setDraft(all)}>
                全选
              </button>
              <button onClick={() => setDraft([])}>清空</button>
              <button aria-pressed={draft === null} onClick={() => setDraft(null)}>
                跟随筛选
              </button>
            </div>
            <div className="mcGroups">
              {groups.map(({ family, options }) => {
                const ids = options.map((f) => f.id)
                const count = ids.filter((id) => selected.includes(id)).length
                return (
                  <div className="mcGroup" key={family} role="group" aria-label={family}>
                    <label>
                      <input
                        type="checkbox"
                        aria-label={'整组选择 ' + family}
                        checked={count === ids.length}
                        ref={(el) => {
                          if (el) el.indeterminate = count > 0 && count < ids.length
                        }}
                        onChange={(e) =>
                          setDraft(
                            e.target.checked
                              ? [...new Set([...selected, ...ids])]
                              : selected.filter((id) => !ids.includes(id)),
                          )
                        }
                      />
                      {family}
                    </label>
                    <div>
                      {options.map(({ id, name }) => (
                        <label key={id}>
                          <input
                            type="checkbox"
                            checked={selected.includes(id)}
                            onChange={() => setDraft(toggle(selected, id))}
                          />
                          {name}
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mcFooter">
              <span role="status">
                {selected.length ? '已选 ' + selected.length + ' / ' + all.length + ' 列' : '至少选择一列'}
              </span>
              <button className="btn" onClick={close}>
                取消
              </button>
              <button
                className="btn primary"
                disabled={!selected.length}
                onClick={() => {
                  onChange(draft === null ? null : all.filter((id) => draft.includes(id)))
                  close()
                }}
              >
                应用
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
