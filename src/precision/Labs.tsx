import { lazy, Suspense, useState } from 'react'
import { FileSpreadsheet, Layers3, ChartNoAxesCombined, Boxes } from 'lucide-react'
import Distribution from './Distribution'
import Encoder from './Encoder'
import Scaling from './Scaling'
import { families, formats } from '../catalog'
import { patch } from '../ui'
import { LocalPanel } from '../localMotion'
import { Field } from './common'
import { replaceLabURL, useLabSearch } from './labLocation'
import type { View } from './study'
import './labs.css'
const Study = lazy(() => import('./TensorStudy'))
const tabs = [
  ['basic', '分块缩放', Boxes],
  ['tensor', '真实张量', FileSpreadsheet],
  ['propagation', '误差传播', ChartNoAxesCombined],
  ['sensitivity', '逐层敏感性', Layers3],
] as const
type LabProps = { format: string; standalone?: boolean }
function ScaleLab({ format, standalone }: LabProps) {
  const requested = new URLSearchParams(useLabSearch()).get('study')
  const active = tabs.find(([id]) => requested === id)?.[0] ?? 'basic'
  const [lastStudy, setLast] = useState<View | null>(null)
  const study = active === 'basic' ? lastStudy : active
  function open(v: View | 'basic') {
    if (v === active) return
    // Keep imported tensors in memory while the basic experiment is visible.
    if (v === 'basic' && active !== 'basic') setLast(active)
    const url = new URL(location.href)
    if (v === 'basic') url.searchParams.delete('study')
    else url.searchParams.set('study', v)
    replaceLabURL(url)
  }
  return (
    <>
      <div className="pl-experiments" role="group" aria-label="实验类型">
        {tabs.map(([id, name, Icon]) => (
          <button key={id} aria-pressed={active === id} onClick={() => open(id)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <Suspense fallback={<p>正在载入张量实验…</p>}>
        <LocalPanel className="pl-experiment-body" index={tabs.findIndex(([id]) => id === active)}>
          {active === 'basic' && <Scaling format={format} standalone={standalone} />}
          {study && (
            <div className="pl-study-host" hidden={active === 'basic'}>
              <Study format={format} view={study} onView={open} />
            </div>
          )}
        </LocalPanel>
      </Suspense>
    </>
  )
}

function Baseline({ format }: { format: string }) {
  return (
    <Field label="基准格式">
      <select
        aria-label="基准格式"
        value={format}
        onChange={(event) => patch({ format: event.target.value, lab_element: null }, false)}
      >
        {families.map((family) => (
          <optgroup label={family} key={family}>
            {formats
              .filter((f) => f.family === family)
              .map((f) => (
                <option value={f.id} key={f.id}>
                  {f.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </Field>
  )
}
export default function Labs({
  format,
  tab,
  standalone = false,
}: LabProps & { tab: 'encoder' | 'distribution' | 'scaling' }) {
  return (
    <section className="pl-lab">
      {tab === 'distribution' ? (
        <Distribution format={format} baseline={standalone && <Baseline format={format} />} />
      ) : tab === 'scaling' ? (
        <ScaleLab format={format} standalone={standalone} />
      ) : (
        <Encoder format={format} />
      )}
    </section>
  )
}
