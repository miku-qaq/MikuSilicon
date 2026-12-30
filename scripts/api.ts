import { scopeOf } from '../src/scope'
import { generationOf, targets, comparable } from '../src/catalog'
import { operandPairs, operandSchemes } from '../src/operandPairs'
import { targetOf, projection, viewNames, proofLabels, findings, familyNotes } from '../src/matrixView'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { arches, changes, checked, devices, formats, levels, sources, terms, unit } from '../src/catalog'
import type { Device } from '../src/model'
import { formulaVersion, peakId, revision } from '../src/repro'
import mlperf from '../benchmarks/mlperf.json'
import metal from '../benchmarks/metal.json'

export const pathPrefix = '/api/v1/'
export const sha256 = (body: string | Buffer) => createHash('sha256').update(body).digest('hex')
const meta = { apiVersion: 'v1', dataVersion: revision, checked }
export function detail(d: Device) {
  return {
    ...meta,
    ...d,
    scope: scopeOf(d),
    generationId: generationOf(d)?.id,
    compileTarget: targetOf(d)?.target,
    page: '/hardware/' + d.id,
    peaks: d.peaks.map((p) => ({
      ...p,
      id: peakId(p),
      unit: unit(p),
      sparse: !!p.sparse,
      refs: p.refs ?? d.evidence?.peaks ?? d.refs,
    })),
  }
}

// No wall clock or absolute deployment URL. Rebuilding the same release yields identical bytes.
export function buildApi() {
  const files = new Map<string, string>()
  function add(name: string, payload: object) {
    const file = name + '.json'
    if (files.has(file)) throw Error('重复 API 路径 ' + file)
    const body = JSON.stringify({ ...meta, ...payload }) + '\n'
    files.set(file, body)
    return { url: pathPrefix + file, sha256: sha256(body) }
  }
  const list = devices.map((d) => {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(d.id)) throw Error('无效设备路径 ' + d.id)
    const info = add('devices/' + d.id, detail(d))
    const {
      id,
      vendor,
      name,
      variant,
      family,
      generationOverview,
      arch,
      status,
      memory,
      memoryType,
      bandwidth,
      power,
      date,
      released,
      modelDocumentedBy,
      documentedBy,
      launch,
      supply,
      updated,
    } = d
    return {
      scope: scopeOf(d),
      generationId: generationOf(d)?.id,
      compileTarget: targetOf(d)?.target,
      generationBasis: d.generationBasis,
      id,
      vendor,
      name,
      variant,
      family,
      generationOverview,
      arch,
      status,
      memory,
      memoryType,
      bandwidth,
      power,
      date,
      released,
      modelDocumentedBy,
      documentedBy,
      launch,
      supply,
      updated,
      detail: info.url,
      sha256: info.sha256,
    }
  })
  const collection = (name: string, items: unknown[], context: object = {}) => ({
    ...add(name, { ...context, count: items.length, items }),
    count: items.length,
  })
  const measurements = (name: string, data: { rows: unknown[] }, context: object) => ({
    ...add(name, { ...context, ...data, count: data.rows.length }),
    count: data.rows.length,
  })
  const endpoints = {
    devices: collection('devices', list),
    architectures: collection('architectures', arches),
    targets: collection('targets', targets),
    pairs: collection(
      'pairs',
      comparable.flatMap((d) => operandPairs(d)),
      { schemes: operandSchemes },
    ),
    matrix: collection(
      'matrix',
      comparable.map((d) => ({
        id: d.id,
        scope: scopeOf(d),
        native: projection(d, 'native').support,
        hardware: projection(d, 'hardware').support,
        notes: familyNotes(d),
      })),
    ),
    formats: collection('formats', formats),
    sources: collection('sources', sources),
    terms: collection('terms', terms),
    changes: collection('changes', changes),
    mlperf: measurements('mlperf', mlperf, {
      scope: 'MLPerf Inference · Closed · Datacenter · Available · 单节点整机实测，非单卡理论值',
      origin: 'benchmarks/mlperf.json',
      importer: 'benchmarks/import.mjs',
      uniqueKey: 'location',
    }),
    metal: measurements('metal', metal, {
      scope:
        '本地 Metal 方阵 GEMM，单次 GPU 耗时样本，单位 ms。maxAbsError16 是 16 个输出位置的最大绝对误差。',
      origin: 'benchmarks/metal.json',
      implementation: 'benchmarks/MetalGemm.swift',
      implementationSha256: sha256(readFileSync(new URL('../benchmarks/MetalGemm.swift', import.meta.url))),
    }),
  }
  add('index', {
    formulaVersion,
    endpoints,
    deviceTemplate: pathPrefix + 'devices/{id}.json',
    units: { memory: 'GB', bandwidth: 'GB/s', duplexGBs: 'GB/s', power: 'W', peaks: '见每项 unit' },
    supportLevels: levels,
    matrixModes: viewNames,
    proofLabels,
    findings,
    genericPeakFormats: ['fp4', 'fp6', 'fp8'],
    documentation: 'https://github.com/miku-qaq/MikuSilicon/blob/v' + revision + '/docs/api.md',
  })
  return files
}
export function writeApi(dist = resolve('dist')) {
  const files = buildApi()
  for (const [name, body] of files) {
    const file = resolve(dist, 'api/v1', name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, body)
  }
  return files.size
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  console.log('已生成 ' + writeApi() + ' 个版本化 JSON 文件，入口 ' + pathPrefix + 'index.json')
