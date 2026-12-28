export const measured = [
  'b200',
  'h200-sxm',
  'h200-nvl',
  'h100-sxm',
  'h100-nvl',
  'h100-pcie',
  'l40s',
  'mi325x',
]
export const workloads: Record<string, string> = {
  'llama2-70b-99': 'Llama 2 70B · 99%',
  'llama3.1-405b': 'Llama 3.1 405B',
  'mixtral-8x7b': 'Mixtral 8×7B',
  'stable-diffusion-xl': 'Stable Diffusion XL',
  resnet: 'ResNet-50',
}
export function gemmStats({ n, samplesMs }: { n: number; samplesMs: number[] }) {
  if (
    !Number.isSafeInteger(n) ||
    n <= 0 ||
    !samplesMs.length ||
    !samplesMs.every((x) => x > 0 && Number.isFinite(x))
  )
    throw Error('矩阵尺寸或耗时无效')
  const times = [...samplesMs].sort((a, b) => a - b)
  const percentile = (p: number) => times[Math.round(p * (times.length - 1))]
  return {
    p10: percentile(0.1),
    median: percentile(0.5),
    p90: percentile(0.9),
    rate: (2 * n ** 3) / (percentile(0.5) * 1e9),
  }
}
export function reportLink(commit: string, location: string) {
  return (
    'https://github.com/mlcommons/inference_results_v5.0/tree/' +
    commit +
    '/' +
    location.split('/').map(encodeURIComponent).join('/')
  )
}
