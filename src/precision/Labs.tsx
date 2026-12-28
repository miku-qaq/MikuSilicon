import { lazy, Suspense, useState } from 'react'
import { FileSpreadsheet, Layers3, ChartNoAxesCombined, Boxes } from 'lucide-react'
import Distribution from './Distribution'
import Encoder from './Encoder'
import Scaling from './Scaling'
import type { View } from './study'
import './labs.css'
const Study = lazy(() => import('./TensorStudy'))
const tabs = [
  ['basic', '分块缩放', Boxes],
  ['tensor', '真实张量', FileSpreadsheet],
  ['propagation', '误差传播', ChartNoAxesCombined],
  ['sensitivity', '逐层敏感性', Layers3],
] as const
function ScaleLab({ format }: { format: string }) {
  const requested = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('study')
  const [active, setActive] = useState(tabs.find(([id]) => requested === id)?.[0] ?? 'basic')
  const [lastStudy, setLast] = useState<View | null>(active === 'basic' ? null : active)
  function open(v: View | 'basic') {
    setActive(v)
    if (v !== 'basic') setLast(v)
    const url = new URL(location.href)
    if (v === 'basic') url.searchParams.delete('study')
    else url.searchParams.set('study', v)
    history.replaceState(history.state, '', url)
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
      {active === 'basic' && <Scaling format={format} />}
      {lastStudy && (
        <div className="pl-study-host" hidden={active === 'basic'}>
          <Suspense fallback={<p>正在载入张量实验…</p>}>
            <Study format={format} view={lastStudy} onView={open} />
          </Suspense>
        </div>
      )}
    </>
  )
}
export default function Labs({ format, tab }: { format: string; tab: 'encoder' | 'distribution' | 'scaling' }) {
  const Component = { encoder: Encoder, distribution: Distribution, scaling: ScaleLab }[tab]
  return (
    <section className="pl-lab">
      <Component key={format + tab} format={format} />
    </section>
  )
}
