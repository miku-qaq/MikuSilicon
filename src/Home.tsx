import { measured } from './measurements'
import { Activity } from 'lucide-react'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronRight,
  Command,
  Cpu,
  Database,
  GitCompareArrows,
  Layers,
  MemoryStick,
  Network,
  Search,
  SquareStack,
} from 'lucide-react'
import { D, F, arches, datesort, products as devices, entries, tools, unique, vendors } from './catalog'
import { Card, Section, useApp } from './ui'
import { LocalPanel } from './localMotion'
export const examples = ['B200', 'RTX PRO 5000', '昇腾 950PR', 'NVFP4']
export const featured = ['b200', 'rtx-pro-5000', 'ascend-950pr', 'l40s']
export const combinations = [
  ['b200', 'h100-sxm'],
  ['ascend-950pr', 'ascend-950dt'],
  ['rtx-pro-5000', 'b200'],
  ['mi300x', 'h200-sxm'],
]
export function Pairs() {
  return (
    <div className="pairs">
      {combinations
        .filter((p) => p.every((id) => D[id]))
        .map(([a, b]) => (
          <a key={a} href={'/compare?ids=' + a + ',' + b + '&base=' + a}>
            <GitCompareArrows />
            <b>{D[a].name}</b>
            <small>VS</small>
            <b>{D[b].name}</b>
            <ChevronRight />
          </a>
        ))}
    </div>
  )
}
export const icons = [ChartNoAxesCombined, MemoryStick, SquareStack, Network, Layers]
export function ToolLinks({ device }: { device?: string }) {
  return (
    <div className="toolLinks">
      {tools.map(([id, name, text], i) => {
        const Icon = icons[i]
        return (
          <a key={id} href={'/tools/' + id + (device ? '?device=' + device : '')}>
            <Icon />
            <strong>{name}</strong>
            <small>{text}</small>
            <ArrowUpRight />
          </a>
        )
      })}
      <a href={'/benchmarks' + (device && measured.includes(device) ? '?device=' + device : '')}>
        <Activity />
        <strong>实测数据库</strong>
        <small>
          {device && measured.includes(device) ? '查阅相关整机推理成绩' : 'MLPerf 推理与 Metal 矩阵乘法'}
        </small>
        <ArrowUpRight />
      </a>
    </div>
  )
}
export function FormatLinks() {
  return (
    <div className="formatLinks">
      {['nvfp4', 'mxfp8', 'mxfp4', 'bf16', 'e4m3fn', 'hifloat4']
        .map((id) => F[id])
        .filter(Boolean)
        .map((f) => (
          <a href={'/formats/' + f.id} key={f.id}>
            <div className="bits">
              {Array.from({ length: Math.min(f.bits || 4, 8) }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <b>{f.name}</b>
            <small>{f.block ? f.block + ' 元素 / 块' : f.bits + ' bit'}</small>
            <ArrowUpRight />
          </a>
        ))}
    </div>
  )
}
export default function Home() {
  const { search } = useApp()
  const [latest, setLatest] = useState(false)
  const recent = devices.filter((d) => d.date && ['已发布', '已上市'].includes(d.status)).sort(datesort)
  const top = latest
    ? recent.filter((d, i, a) => i === a.findIndex((r) => r.name === d.name)).slice(0, 4)
    : featured.map((id) => D[id]).filter(Boolean)
  const [fail, failed] = useState(false)
  return (
    <>
      <section className="hero">
        <div className="wrap heroInner">
          <div className="intro">
            <div className="overline">
              <span /> AI HARDWARE WIKI
            </div>
            <h1>AI 硬件与计算架构百科</h1>
            <p>查阅硬件规格，对比算力与互联，探索混合精度计算。</p>
            <button className="bigsearch" onClick={() => search()}>
              <Search />
              <span>搜索硬件型号、架构、数值格式…</span>
              <kbd>
                <Command /> K
              </kbd>
            </button>
            <div className="examples">
              试试
              {examples.map((x) => (
                <button key={x} onClick={() => search(x)}>
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="heroFigure">
            <div className="plot">
              <div className="hair h1" />
              <div className="hair h2" />
              {fail ? (
                <Cpu size={118} />
              ) : (
                <img
                  src="/silicon.webp"
                  fetchPriority="high"
                  onError={() => failed(true)}
                  alt="双计算裸片与高带宽存储器的概念示意图"
                />
              )}
              <a href="/architectures/blackwell" className="pin die">
                <i />
                GPU Die
              </a>
              <a href="/hardware?memoryType=HBM3e" className="pin hbm">
                <i />
                HBM
              </a>
            </div>
            <span className="caption">FIG. 01　/　双芯片封装示意</span>
          </div>
        </div>
      </section>
      <div className="wrap home">
        <section>
          <div className="section row between">
            <div className="switchTitle">
              <button
                aria-pressed={!latest}
                className={!latest ? 'chosen' : ''}
                onClick={() => setLatest(false)}
              >
                精选硬件
              </button>
              <span />
              <button
                aria-pressed={latest}
                className={latest ? 'chosen' : ''}
                onClick={() => setLatest(true)}
              >
                最新公布
              </button>
            </div>
            <a className="more" href={'/hardware' + (latest ? '?sort=announced&dir=desc' : '')}>
              全部硬件 <ArrowRight />
            </a>
          </div>
          <LocalPanel className="cards" index={Number(latest)}>
            {top.map((d) => (
              <Card key={d.id} d={d} date={latest} />
            ))}
          </LocalPanel>
          <div className="vendorLinks">
            <span>按厂商浏览</span>
            {vendors.map((v) => (
              <a key={v} href={'/hardware?vendor=' + encodeURIComponent(v)}>
                {v}
              </a>
            ))}
          </div>
        </section>
        <div className="twoCols">
          <section>
            <Section title="混合精度" href="/matrix" label="支持矩阵" />
            <FormatLinks />
          </section>
          <section>
            <Section title="精选对比" href="/compare" label="自选对比" />
            <Pairs />
          </section>
        </div>
        <Section title="科研工具" href="/tools" />
        <ToolLinks />
        <Section title="硬件发展时间线" href="/architectures" label="探索架构图谱" />
        <div className="timeline">
          {recent
            .filter((d, i, a) => a.findIndex((r) => r.date?.slice(0, 4) === d.date?.slice(0, 4)) === i)
            .slice(0, 6)
            .reverse()
            .map((d) => (
              <a key={d.id} href={'/hardware/' + d.id}>
                <small>{d.date?.slice(0, 4)}</small>
                <i />
                {d.name}
              </a>
            ))}
        </div>
        <div className="twoCols">
          <section>
            <Section title="最新计算架构" href="/architectures" />
            {arches
              .filter((a) => a.date)
              .sort(datesort)
              .slice(0, 5)
              .map((a) => (
                <a className="news" href={'/architectures/' + a.id} key={a.id}>
                  <Layers />
                  {a.vendor} {a.name}
                  <small>{a.date}</small>
                </a>
              ))}
          </section>
          <section>
            <Section title="最近更新" href="/about" label="资料与更新" />
            {entries
              .filter((e) => ['技术词条', '数值格式'].includes(e.kind))
              .sort((a, b) => b.updated.localeCompare(a.updated))
              .slice(0, 5)
              .map((e) => (
                <a key={e.href} className="news" href={e.href}>
                  <Database />
                  {e.name}
                  <small>{e.updated}</small>
                </a>
              ))}
          </section>
        </div>
        <Section title="产品系列" />
        <div className="row">
          {unique(devices.map((d) => d.family))
            .slice(0, 12)
            .map((f) => (
              <a className="chip" key={f} href={'/hardware?family=' + encodeURIComponent(f)}>
                {f}
              </a>
            ))}
        </div>
      </div>
    </>
  )
}
