import type { CompileTarget } from './data/compileTargets'
import { targets, D, normalized, sourceIds, unique, variantOf } from './catalog'
import { Heading, Star, Facts, Ref, Empty, get, patch } from './ui'
import { Search, ArrowUpRight } from 'lucide-react'
import './targets.css'

const matrixLink = (t: CompileTarget) => '/matrix?mode=native&vendor=海光&target=' + t.id
export function TargetDirectory() {
  const q = normalized(get('q'))
  const visible = targets.filter((t) =>
    [t.id, ...t.names, ...t.mappings.map((m) => variantOf(D[m.device]))].some((n) =>
      normalized(n).includes(q),
    ),
  )
  return (
    <>
      <Heading
        title="编译目标"
        parent={['架构图谱', '/architectures']}
        description="从海光设备名查到编译目标、矩阵指令和适用范围。单独出现的工程名称不计入硬件型号。"
      >
        <a className="btn" href="/matrix?mode=native&vendor=海光">
          查看原生矩阵乘 <ArrowUpRight size={16} />
        </a>
      </Heading>
      <div className="targetTools row between">
        <div className="row">
          <b>海光 DCU</b>
          <small>
            共 {targets.length} 个目标 · {targets.reduce((n, t) => n + t.mappings.length, 0)} 个配置已关联
          </small>
        </div>
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="检索编译目标或设备名"
            placeholder="搜索 gfx 或设备名"
            value={get('q')}
            onChange={(e) => patch({ q: e.target.value })}
          />
        </label>
      </div>
      {visible.length ? (
        <div className="targetCatalog">
          {visible.map((t) => (
            <a key={t.id} href={'/targets/' + t.id} className="targetEntry">
              <div className="row between">
                <h2>{t.id}</h2>
                <span>
                  {t.mappings.length ? t.mappings.length + ' 个关联配置' : '仅目标资料'}
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <strong>{t.names.join(' · ') || '未绑定具体型号'}</strong>
              <p>{t.summary}</p>
            </a>
          ))}
        </div>
      ) : (
        <Empty text="没有匹配的编译目标">
          <a href="/targets">查看全部目标</a>
        </Empty>
      )}
      <p className="targetBoundary">
        BW10 的映射待核。深算四号暂未绑定 gfx946 或 gfx948。
        <a href="/hardware?vendor=海光&dcu=generations">按深算代际查型号 →</a>
      </p>
    </>
  )
}

export function TargetArticle({ t }: { t: CompileTarget }) {
  const names = unique(t.names)
  return (
    <>
      <Heading title={t.id} parent={['编译目标', '/targets']} description={t.summary}>
        <Star id={t.id} />
        <Ref ids={sourceIds(t)} context={t.vendor + ' · ' + t.id} full />
      </Heading>
      <div className="targetNav" role="navigation" aria-label="切换编译目标">
        {targets.map((a) => (
          <a
            key={a.id}
            className={'chip' + (a.id === t.id ? ' on' : '')}
            aria-current={a.id === t.id ? 'page' : undefined}
            href={'/targets/' + a.id}
          >
            {a.id}
          </a>
        ))}
      </div>
      <div className="targetDetail">
        <section>
          <div className="row between">
            <h2>设备与配置</h2>
            {t.mappings.length > 0 && (
              <a className="more" href={matrixLink(t)}>
                查看原生矩阵乘 →
              </a>
            )}
          </div>
          {names.length > 0 && <p>资料中的设备名　{names.join(' · ')}</p>}
          {t.mappings.length ? (
            <>
              <ul>
                {t.mappings.map((m) => (
                  <li key={m.device}>
                    <a href={'/hardware/' + m.device}>{variantOf(D[m.device])}</a>
                    <Ref ids={m.refs} context={variantOf(D[m.device]) + ' · ' + t.id} />
                  </li>
                ))}
              </ul>
              <small>每个配置单独标明对应依据。容量、时间和代际以具体型号页为准。</small>
            </>
          ) : (
            <p>目前只记录编译目标，尚无已核实的单卡映射。以下指令不计入任何硬件的精度支持。</p>
          )}
        </section>
        <section>
          <h2>指令与证据</h2>
          <Facts facts={t.facts} />
        </section>
      </div>
    </>
  )
}
