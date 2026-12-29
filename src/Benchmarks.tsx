import { NavLink } from './motion'
import { Download, ChevronDown, ExternalLink } from 'lucide-react'
import ml from '../benchmarks/mlperf.json'
import metal from '../benchmarks/metal.json'
import { D, unique, normalized, variantOf } from './catalog'
import { get, Heading, patch, Empty, download } from './ui'
import { gemmStats, reportLink, measured, workloads } from './measurements'
import './benchmarks.css'
const repo = 'https://github.com/miku-qaq/MikuSilicon'
const base = 'https://github.com/mlcommons/inference_results_v5.0'
const digits = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 10 })
const trials = metal.rows.map((x) => ({ ...x, ...gemmStats(x) }))
type RecordRow = (typeof ml.rows)[number]
function Filter({
  field,
  title,
  values,
  placeholder,
}: {
  field: string
  title: string
  values: [string, string][]
  placeholder?: string
}) {
  const current = get(field, placeholder ? '' : values[0][0])
  return (
    <label>
      {title}
      <select value={current} onChange={(e) => patch({ [field]: e.target.value })}>
        {placeholder && <option value="">{placeholder}</option>}
        {current && !values.some(([id]) => id === current) && <option value={current}>无效选项</option>}
        {values.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
function Trial({ row: r, max }: { row: RecordRow; max: number }) {
  return (
    <details className="measuredRow">
      <summary>
        <div>
          <strong>
            {r.count} × {D[r.device].name}
          </strong>
          <small>{r.accelerator.replace('NVIDIA ', '').replace('AMD Instinct ', '')}</small>
        </div>
        <div>
          <b>{r.submitter}</b>
          <small>
            {r.id} · {r.precision === 'Dummy' ? '未披露（原表 Dummy）' : r.precision}
          </small>
        </div>
        <div className="track">
          <i style={{ width: (r.score / max) * 100 + '%' }} />
        </div>
        <div className="bValue">
          <strong>{digits(r.score)}</strong>
          <small>{r.unit}</small>
        </div>
        <ChevronDown />
      </summary>
      <div className="benchDetail">
        <dl>
          {Object.entries({
            提交系统: r.system,
            平台: r.platform,
            处理器: r.cpu + ' · ' + r.hosts + ' 颗',
            软件: r.software,
            操作系统: r.os,
            测试项: r.model + ' · ' + r.scenario,
            精度指标: r.accuracy,
            备注: r.notes,
          })
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
        <div className="row">
          <a href={'/hardware/' + r.device}>查看 {variantOf(D[r.device])} →</a>
          <a href={reportLink(ml.commit, r.location)} target="_blank" rel="noreferrer">
            原始结果 <ExternalLink />
          </a>
          <a
            href={reportLink(ml.commit, r.location.split('/').slice(0, 4).join('/'))}
            target="_blank"
            rel="noreferrer"
          >
            平台目录 <ExternalLink />
          </a>
          <a
            href={
              reportLink(ml.commit, r.location).replace('/tree/', '/blob/') +
              '/performance/run_1/mlperf_log_summary.txt'
            }
            target="_blank"
            rel="noreferrer"
          >
            性能日志 <ExternalLink />
          </a>
          <a href={r.code} target="_blank" rel="noreferrer">
            提交代码 <ExternalLink />
          </a>
        </div>
      </div>
    </details>
  )
}
function Metal() {
  const max = Math.max(...trials.map((x) => x.rate))
  return (
    <>
      <div className="benchIntro">
        <h2>
          {metal.gpu} · {metal.precision} GEMM
        </h2>
        <p>
          {metal.os}　/　{metal.method}　/　{metal.date}
        </p>
      </div>
      <div className="benchLegend">方阵边长 N　·　中位耗时　·　按 2N³ 计算的吞吐量</div>
      {trials.map((x) => (
        <details key={x.n} className="measuredRow">
          <summary>
            <strong>N = {x.n}</strong>
            <span>{x.median.toFixed(4)} ms</span>
            <div className="track">
              <i style={{ width: (100 * x.rate) / max + '%' }} />
            </div>
            <div className="bValue">
              <strong>{x.rate.toFixed(3)}</strong>
              <small>TFLOP/s</small>
            </div>
            <ChevronDown />
          </summary>
          <div className="benchDetail">
            <p>
              每批 {x.batch} 次 · P10 {x.p10.toFixed(5)} ms · P90 {x.p90.toFixed(5)} ms · 16 点最大绝对误差{' '}
              {x.maxAbsError16}
            </p>
            <div className="timings">
              {x.samplesMs.map((t, i) => (
                <b
                  key={i}
                  title={'第 ' + (i + 1) + ' 次 · ' + t + ' ms'}
                  style={{ height: (100 * t) / Math.max(...x.samplesMs) + '%' }}
                />
              ))}
            </div>
            <small>按采样顺序排列 · 单次耗时（ms）</small>
            <p className="measureMono">{x.samplesMs.map((t) => t.toFixed(5)).join('　')}</p>
          </div>
        </details>
      ))}
      <div className="benchFoot">
        <h3>如何复测</h3>
        <p>
          在一台 Mac 上用固定输入运行 FP32 方阵乘法。每种尺寸先预热 {metal.warmup} 批，再取 21 批 GPU
          起止时间差并除以每批次数。P10、P50、P90 取排序后第 3、11、19 个样本。用 CPU 双精度点积抽查 16
          个位置。功耗、温度与系统负载未锁定。
        </p>
        <p>
          这里只反映当前尺寸下的内核表现，不能据此推断端到端训练速度。下载脚本后运行{' '}
          <code>xcrun swift -O MetalGemm.swift</code>。
        </p>
        <div className="row">
          <a href={repo + '/blob/main/benchmarks/MetalGemm.swift'}>Swift 脚本 ↗</a>
          <a href="https://developer.apple.com/documentation/metalperformanceshaders/mpsmatrixmultiplication">
            Apple MPS 文档 ↗
          </a>
        </div>
      </div>
    </>
  )
}
export default function Benchmarks() {
  const local = get('suite') === 'metal'
  const model = get('model', 'llama2-70b-99'),
    scenario = get('scenario', 'Offline'),
    device = get('device'),
    count = get('count'),
    q = get('q')
  const rows = ml.rows
    .filter(
      (r) =>
        r.model === model &&
        r.scenario === scenario &&
        (!device || r.device === device) &&
        (!count || String(r.count) === count) &&
        normalized(
          [r.id, r.accelerator, r.submitter, r.system, r.platform, r.cpu, r.precision, r.software, r.os].join(
            ' ',
          ),
        ).includes(normalized(q)),
    )
    .sort((a, b) => b.score - a.score)
  function save() {
    if (local)
      download('metal-gemm', [
        ['GPU', 'OS', 'date', 'method', 'precision', 'warmup', 'n', 'batch', 'index', 'ms', 'maxAbsError16'],
        ...trials.flatMap((x) =>
          x.samplesMs.map((t, i) => [
            metal.gpu,
            metal.os,
            metal.date,
            metal.method,
            metal.precision,
            metal.warmup,
            x.n,
            x.batch,
            i + 1,
            t,
            x.maxAbsError16,
          ]),
        ),
      ])
    else
      download('mlperf-v5-' + model + '-' + scenario, [
        [...Object.keys(rows[0]), 'report', 'source', 'sha256'],
        ...rows.map((r) => [...Object.values(r), reportLink(ml.commit, r.location), ml.file, ml.sha]),
      ])
  }
  return (
    <div className="benchmark">
      <Heading title="实测数据库" description="从整机推理到单个矩阵乘法，逐条查看环境、方法和原始记录。">
        <button className="btn" onClick={save} disabled={!local && !rows.length}>
          <Download />
          导出 CSV
        </button>
      </Heading>
      <nav aria-label="实测类型" className="tabs benchmarkTabs">
        <NavLink active={!local} href="/benchmarks">
          MLPerf 推理
        </NavLink>
        <NavLink active={local} href="/benchmarks?suite=metal">
          Metal 矩阵乘法
        </NavLink>
      </nav>
      {local ? (
        <Metal />
      ) : (
        <>
          <div className="benchFilters">
            <Filter title="工作负载" field="model" values={Object.entries(workloads)} />
            <Filter title="场景" field="scenario" values={['Offline', 'Server'].map((x) => [x, x])} />
            <Filter
              title="加速卡"
              field="device"
              values={measured.map((id) => [id, variantOf(D[id])])}
              placeholder="全部型号"
            />
            <Filter
              title="单机卡数"
              field="count"
              values={unique(ml.rows.map((r) => r.count))
                .sort((a, b) => a - b)
                .map((n) => [String(n), n + ' 卡'])}
              placeholder="全部"
            />
            <label>
              查找系统
              <input
                type="search"
                placeholder="提交编号、厂商、软件…"
                value={q}
                onChange={(e) => patch({ q: e.target.value })}
              />
            </label>
          </div>
          <div className="benchIntro">
            <div className="row between">
              <h2>{rows.length} 条整机记录</h2>
              <a href="/benchmarks">重置筛选</a>
            </div>
            <p>
              MLPerf Inference v5.0 · Closed · Datacenter · Available　/　
              {scenario === 'Server' ? '延迟约束下的在线请求' : '离线批处理'}
              。每行是单台整机的结果，卡数、功耗配置和软件都影响吞吐量。展开可核对测试条件。
            </p>
          </div>
          {!rows.length ? (
            <Empty text="这组条件下没有收录的测试">
              <a href="/benchmarks">查看默认场景</a>
            </Empty>
          ) : (
            <>
              <div className="benchLegend">
                加速卡配置　·　提交方与权重精度　·　整机吞吐量（{rows[0].unit}）
              </div>
              {rows.map((r) => (
                <Trial row={r} max={rows[0].score} key={r.location} />
              ))}
            </>
          )}
          <div className="benchFoot">
            <h3>数据范围与引用</h3>
            <p>
              来自 MLCommons 公布的 {ml.rows.length}{' '}
              条单节点测试，排除推算值和功耗专项。这里只收录可匹配到具体变体的部分系统。引用时保留测试版本、提交编号、系统名称、场景、成绩及单位。本页是独立整理，未经
              MLCommons 官方背书。
            </p>
            <div className="row">
              <a href={base + '/blob/' + ml.commit + '/summary_results.json'}>原始汇总表 ↗</a>
              <a href={repo + '/blob/main/docs/benchmarks.md'}>方法与复现 ↗</a>
              <a href="/api/v1/index.json" target="_blank" rel="noreferrer">
                JSON API ↗
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
