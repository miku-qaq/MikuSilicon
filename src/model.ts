// IDs are permanent URL segments. Dates have only the precision supported by the evidence.
export type ID = string
export interface Source {
  id: ID
  title: string
  org: string
  url: string
  version: string
  checked: string
  section?: string
  scope?: string
  kind?: string
}
export interface Fact {
  recipe?: {
    format: ID
    stage: 'Fprop' | 'Dgrad' | 'Wgrad'
    library: string
    scope: 'recipe'
  }
  label: string
  value: string
  refs?: ID[]
}
export interface Arch {
  id: ID
  vendor: string
  name: string
  date?: string
  summary: string
  previous?: ID
  change: string
  units: string
  isa: string
  memory: string
  link: string
  refs: ID[]
  notes?: Fact[]
  aliases?: string[]
}
export type Level = 'matrix' | 'native' | 'convert' | 'store' | 'emulate' | 'conditional' | 'no' | 'unknown'
export interface Support {
  format: ID
  level: Level
  detail: string
  refs: ID[]
  instruction?: string
  input?: string
  acc?: string
  output?: string
  scale?: string
  software?: string
  operation?: string
  layout?: string
}
// Peak value in TFLOP/s (TOPS for integer); only variant-level.
export interface Peak {
  format: ID
  value: number
  matrix: boolean
  sparse?: boolean
  acc?: string
  output?: string
  note?: string
  refs?: ID[]
  formula?: string
}
export interface Device {
  id: ID
  vendor: string
  name: string
  variant: string
  family: string
  generationBasis?: 'documented' | 'inferred'
  generationOverview?: boolean // Series-level reference, not a specific board configuration.
  arch: ID
  aliases?: string[]
  chip?: string
  role: string
  uses: string[]
  status: '已部署' | '有公开记录' | '已发布' | '已公布' | '路线图' | '待核实' | '未发布' | '已取消' | '已上市'
  date?: string
  released?: string // Formal product release with dedicated evidence, never inferred from availability.
  modelDocumentedBy?: string // Model-level record, not evidence for a particular capacity.
  documentedBy?: string // Publicly documented by this date. Never a claim of first announcement.
  launch?: string
  supply?: string
  expected?: string
  summary: string
  memory?: number
  memoryType?: string
  bandwidth?: number
  power?: number // GB, GB/s, W
  cc?: string
  bus?: string
  link?: string
  duplexGBs?: number
  specs?: Fact[]
  compute?: Fact[]
  storage?: Fact[]
  network?: Fact[]
  software: Fact[]
  research?: Fact[]
  peaks: Peak[]
  support: Support[]
  refs: ID[]
  evidence?: Partial<Record<keyof Omit<Device, 'evidence'>, ID[]>>
  notes?: Fact[]
  updated?: string
}
export interface Change {
  date: string
  id: ID
  before: string
  after: string
  reason: string
  refs: ID[]
}
// Format ids: fp64 fp32 tf32 fp16 bf16 e4m3 e4m3fn e4m3fnuz e5m2 e5m2fnuz mxfp8 hifloat8
// e2m3 e3m2 mxfp6 e2m1 mxfp4 nvfp4 hifloat4 int8 int4 mxint8. Generic FP8/6/4 only as peak ids fp8 fp6 fp4.
export interface Format {
  id: ID
  name: string
  family: string
  aliases?: string[]
  summary: string
  bits?: number
  element?: ID
  block?: number
  scaleBits?: number
  globalBits?: number
  origin: string
  encoding: Fact[]
  properties: Fact[]
  scaling: Fact[]
  applications: Fact[]
  refs: ID[]
  updated?: string
}
