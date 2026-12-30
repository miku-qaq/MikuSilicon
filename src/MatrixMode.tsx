import { useState } from 'react'
import { ArrowLeftRight, ChevronDown, CircleHelp } from 'lucide-react'
import { fmt, formats, variantOf } from './catalog'
import type { Device } from './model'
import { get, patch, Ref, useApp, Identity, Add } from './ui'
import { HideRow } from './HideRow'
import { familyNotes, targetOf, viewNames, proofLabels, type MatrixMode } from './matrixView'
import { operandSchemes, schemeLabel, schemeHint, type OperandPair, type PairQuery } from './operandPairs'
import './matrixMode.css'

const schemeOptions = Object.keys(operandSchemes)
const elements = formats.filter((f) => !f.block && f.family !== '缩放因子')
export function pairQuery(): PairQuery {
  const id = (v: string) => (elements.some((f) => f.id === v) ? v : '')
  return {
    lhs: id(get('lhs')),
    rhs: id(get('rhs')),
    scaling: [...schemeOptions, 'none', 'block'].includes(get('scaling')) ? get('scaling') : '',
  }
}
const clear = { lhs: '', rhs: '', scaling: '' }
const info: Record<MatrixMode, string> = {
  all: '含硬件、格式转换、存储、模拟与软件条件。',
  hardware: '计入硬件运算、具名转换指令与硬件规格，排除软件模拟和部署配方。',
  native: '只看矩阵单元直接接收的乘数。普通格式不含块缩放，点积和整机旁证不计入支持。',
}

function ModeHelp() {
  return (
    <div className="capInfo">
      <p>同一格式可以有多条路径。切换范围后，按精度筛选、单元格、核实统计和导出会一起更新。</p>
      {Object.entries(viewNames).map(([k, v]) => (
        <section key={k}>
          <h3>{v}</h3>
          <p>{info[k as MatrixMode]}</p>
        </section>
      ))}
      <section>
        <h3>怎样读原生矩阵乘</h3>
        <p>
          FP4 要求两个乘数都使用
          FP4。允许更高精度累加。仅作权重、先转换或在指令外缩放的路径不算作该格式的原生矩阵乘。
        </p>
        <p>
          <b>仅缩放</b> 表示已确认带块缩放因子的输入，普通无缩放路径在所列接口中被排除。<b>点积</b> 与{' '}
          <b>整机合列</b> 提供旁证。缺少证据时标为待核实。
        </p>
        <p>
          <b>设计指标</b>{' '}
          指厂商明确列出的单芯片张量计算格式，计入格式支持，尚未确认指令细节。左右输入查询只收录明确的操作数组合。
        </p>
      </section>
      <section>
        <h3>如何核对证据</h3>
        <p>
          指令文档、硬件接口和厂商编译实现可核对具体操作。其次查阅具名硬件规格与设计指标。整机合计不能证明单卡能力，采购和运行记录仅用于相应的配置或时间。
        </p>
        <p>先核对型号、指令、输入和缩放条件。相同条件下的矛盾保留为待核，不把一个库的限制外推到所有指令。</p>
      </section>
    </div>
  )
}

export function ViewControls({ mode, q, matches }: { mode: MatrixMode; q: PairQuery; matches: number }) {
  const { open } = useApp()
  const [expanded, set] = useState(false)
  const active = !!(q.lhs || q.rhs || q.scaling)
  const show = expanded || active
  function operand(key: 'lhs' | 'rhs', label: string) {
    return (
      <label>
        {label}
        <select value={q[key]} onChange={(e) => patch({ [key]: e.target.value }, false)}>
          <option value="">任意输入</option>
          {elements.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="viewControls">
      <div className="viewTop">
        <div role="group" className="seg matrixModes" aria-label="精度判定范围">
          {Object.entries(viewNames).map(([k, v]) => (
            <button
              key={k}
              type="button"
              aria-pressed={mode === k}
              className={mode === k ? 'on' : ''}
              onClick={() => {
                if (k === mode) return
                set(false)
                patch(
                  {
                    mode: k === 'all' ? '' : k,
                    level: '',
                    ...clear,
                    software: k === 'all' ? get('software') : '',
                    expanded: '',
                  },
                  false,
                )
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <span className="modeNote">
          {info[mode]}{' '}
          <button
            className="modeHelp"
            type="button"
            aria-label="说明精度判定范围"
            onClick={() => open('精度判定与证据', <ModeHelp />)}
          >
            <CircleHelp size={15} />
          </button>
        </span>
        {mode === 'native' && (
          <button
            type="button"
            className={'btn pairSwitch' + (show ? ' on' : '')}
            aria-expanded={show}
            onClick={() => {
              if (show && active) patch(clear, false)
              set(!show)
            }}
          >
            <ArrowLeftRight size={16} />
            {show ? '返回矩阵' : '查左右输入'}
            {!show && <ChevronDown size={14} />}
          </button>
        )}
      </div>
      {mode === 'native' && show && (
        <div className="pairControls">
          <div className="operandFields">
            {operand('lhs', '左输入 A')}
            <button
              type="button"
              className="btn swapPair"
              aria-label="交换左右输入"
              onClick={() => patch({ lhs: q.rhs, rhs: q.lhs }, false)}
            >
              <ArrowLeftRight />
            </button>
            {operand('rhs', '右输入 B')}
            <label>
              块级缩放
              <select value={q.scaling} onChange={(e) => patch({ scaling: e.target.value }, false)}>
                <option value="">不限</option>
                <option value="none">无块缩放</option>
                <option value="block">带块缩放</option>
                {schemeOptions.map((id) => (
                  <option key={id} value={id}>
                    {schemeLabel(id)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="more"
              onClick={() => {
                set(true)
                patch(clear, false)
              }}
              disabled={!active}
            >
              清空输入
            </button>
          </div>
          <div className="row pairShortcuts">
            <small>按元素编码查询。选定缩放方案时，任一侧匹配即可。未收录的组合仍需核实。</small>
            <button
              type="button"
              className="more"
              onClick={() => patch({ lhs: 'e4m3fn', rhs: 'e5m2', scaling: 'none' }, false)}
            >
              E4M3FN × E5M2
            </button>
            <button
              type="button"
              className="more"
              onClick={() => patch({ lhs: 'e2m1', rhs: 'e2m1', scaling: '' }, false)}
            >
              E2M1 × E2M1
            </button>
          </div>
        </div>
      )}
      {mode === 'native' && (
        <button
          type="button"
          className="jumpResults"
          onClick={() => {
            const target = document.getElementById('matrix-results')
            target?.querySelector<HTMLElement>('[data-testid="count"]')?.focus({ preventScroll: true })
            target?.scrollIntoView({
              block: 'start',
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }}
        >
          {matches ? '查看 ' + matches + (active ? ' 条输入组合' : ' 个结果') : '查看筛选结果'}{' '}
          <ChevronDown size={14} />
        </button>
      )}
    </div>
  )
}
export function TargetBadge({ d }: { d: Device }) {
  const mapping = targetOf(d)
  const notes = familyNotes(d)
  if (!mapping && !notes.length) return null
  return (
    <div className="deviceTarget">
      {mapping && <a href={'/targets/' + mapping.target}>{mapping.target} ↗</a>}
      {notes.map((n) => (
        <span key={n.label}>
          {n.label}
          <Ref ids={n.refs} context={n.value} />
        </span>
      ))}
    </div>
  )
}
export function PairTable({
  rows,
  pairs,
  hide,
  time,
}: {
  rows: Device[]
  pairs: Map<string, OperandPair[]>
  hide: (ds: Device[]) => void
  time?: (d: Device) => string
}) {
  return (
    <div className="scrollTable operandTable" tabIndex={0} data-scroll-key="operand-table">
      <table className="dataTable">
        <thead>
          <tr>
            <th>硬件变体</th>
            <th>左输入 A</th>
            <th>右输入 B</th>
            <th>块级缩放</th>
            <th>累加 / 输出</th>
            <th>指令与依据</th>
          </tr>
        </thead>
        <tbody>
          {rows.flatMap((d) =>
            (pairs.get(d.id) ?? []).map((p, i) => (
              <tr key={d.id + '-' + i}>
                <td>
                  <div className="row between deviceWithActions">
                    <Identity d={d} time={time?.(d)} />
                    <div className="deviceActions">
                      <Add d={d} />
                      <HideRow members={[d]} onHide={hide} />
                    </div>
                  </div>
                  <TargetBadge d={d} />
                </td>
                <td>
                  <a href={'/formats/' + p.left}>{fmt(p.left)}</a>
                  {p.leftScheme && <small>{schemeHint(p.leftScheme)}</small>}
                </td>
                <td>
                  <a href={'/formats/' + p.right}>{fmt(p.right)}</a>
                  {p.rightScheme && <small>{schemeHint(p.rightScheme)}</small>}
                </td>
                <td>{p.scale || '无块级缩放因子'}</td>
                <td>
                  {p.acc || '待核实'} / {p.output || '待核实'}
                </td>
                <td>
                  <b>{p.instruction}</b>
                  {p.layout && <small>{p.layout}</small>}
                  <small>
                    {proofLabels[p.proof]}
                    <Ref ids={p.refs} context={variantOf(d) + ' · ' + fmt(p.left) + ' × ' + fmt(p.right)} />
                  </small>
                </td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  )
}
