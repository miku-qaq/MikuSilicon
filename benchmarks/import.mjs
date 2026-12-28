// Pin the original MLCommons table. Keep measured, valid, non-power, single-node Closed systems only.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const commit = '0bc17ab3f4b33f730d7869e04cc29cb70835e513'
const file =
  'https://raw.githubusercontent.com/mlcommons/inference_results_v5.0/' + commit + '/summary_results.json'
const sha = '5a9edf18b4272a85eaac8e15a96680b1562dee73d2fdae95efdfcd29ca63e570'
const bytes = process.argv[2]
  ? readFileSync(process.argv[2])
  : execFileSync('curl', ['-q', '-fsSL', '--max-time', '120', file], { maxBuffer: 4e7 })
if (createHash('sha256').update(bytes).digest('hex') !== sha)
  throw Error('上游表与冻结版本不符，请核对原始资料')
const ids = {
  'NVIDIA H200-SXM-141GB': 'h200-sxm',
  'NVIDIA H100-SXM-80GB': 'h100-sxm',
  'NVIDIA B200-SXM-180GB': 'b200',
  'NVIDIA H200-NVL-141GB': 'h200-nvl',
  'NVIDIA H100-NVL-94GB': 'h100-nvl',
  'NVIDIA L40S': 'l40s',
  'AMD Instinct MI325X 256GB HBM3E': 'mi325x',
  'NVIDIA H100-PCIe-80GB': 'h100-pcie',
}
const rows = JSON.parse(bytes)
  .filter(
    (r) =>
      r.Category === 'closed' &&
      r.Suite === 'datacenter' &&
      r.Availability === 'available' &&
      r.inferred === 0 &&
      r.compliance === 1 &&
      r.errors === 0 &&
      !r.has_power &&
      r.Nodes === 1 &&
      ids[r.Accelerator] &&
      ['llama2-70b-99', 'mixtral-8x7b', 'llama3.1-405b', 'stable-diffusion-xl', 'resnet'].includes(r.Model) &&
      ['Offline', 'Server'].includes(r.Scenario),
  )
  .map((r) => ({
    id: r.ID,
    device: ids[r.Accelerator],
    accelerator: r.Accelerator,
    count: r['a#'],
    submitter: r.Submitter,
    system: r.System,
    platform: r.Platform,
    cpu: r.Processor,
    hosts: r.host_processors_per_node,
    software: r.Software,
    os: r.operating_system,
    precision: r.weight_data_types || '未披露',
    model: r.Model,
    scenario: r.Scenario,
    accuracy: r.Accuracy,
    score: r.Performance_Result,
    unit: r.Performance_Units,
    notes: r.Notes,
    location: r.Location,
    code: r.Code.replace('/main/', '/' + commit + '/'),
  }))
if (!rows.length || rows.some((r) => !(r.score > 0) || !r.location)) throw Error('无效的实测记录')
writeFileSync(
  new URL('./mlperf.json', import.meta.url),
  JSON.stringify({ commit, file, sha, rows }, null, 2) + '\n',
)
console.log(rows.length, 'systems/workloads')
