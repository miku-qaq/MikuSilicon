import { devices, sources, products } from '../src/catalog'
import { matrixCoverage } from '../src/coverageCounts'
import { sourceReview } from '../src/sourceHealth'

const columns = [
  'fp32',
  'tf32',
  'bf16',
  'fp16',
  'e4m3fn',
  'e5m2',
  'mxfp8',
  'nvfp4',
  'mxfp4',
  'hifloat8',
  'hifloat4',
]
const support = devices.flatMap((d) => d.support)
const software = devices.flatMap((d) => d.software)
const ids = new Set(sources.map((s) => s.id))
const cited = (row: { refs?: string[] }) => !!row.refs?.length && row.refs.every((id) => ids.has(id))
const recipes = devices.flatMap((d) =>
  d.software.flatMap((f) => (f.recipe ? [{ device: d.id, ...f.recipe, detail: f.value, refs: f.refs }] : [])),
)
const vendors = [...new Set(products.map((d) => d.vendor))].map((vendor) => {
  const rows = products.filter((d) => d.vendor === vendor)
  const { known, total, totals } = matrixCoverage(rows, columns)
  return { vendor, products: rows.length, known, total, ...totals }
})
const gaps = products.flatMap((d) =>
  columns.flatMap((format) => {
    const rows = d.support.filter((s) => s.format === format)
    if (rows.some((s) => s.level !== 'unknown')) return []
    return [
      {
        device: d.id,
        format,
        state: rows.length ? 'partial' : 'missing',
        refs: [...new Set(rows.flatMap((s) => s.refs))],
      },
    ]
  }),
)
console.log(
  JSON.stringify(
    {
      devices: devices.length,
      products: products.length,
      sources: sources.length,
      reviewed: sources.filter((s) => sourceReview(s.id)).length,
      operations: support.length,
      citedOperations: support.filter(cited).length,
      software: software.length,
      citedSoftware: software.filter(cited).length,
      recipeStages: recipes.length,
      coverage: matrixCoverage(products, columns),
      vendors,
      gaps,
      recipes,
    },
    null,
    2,
  ),
)
