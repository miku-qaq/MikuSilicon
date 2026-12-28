// Hub links start a new tool session. Only an explicit handoff carries a
// selected format. In particular never forward a previous manual tensor.
export const precisionTabs = [
  { id: 'index', title: '格式百科', href: '/formats' },
  { id: 'matrix', title: '精度支持矩阵', href: '/matrix' },
  { id: 'distribution', title: '数值分布', href: '/formats?tab=distribution' },
  { id: 'scaling', title: '量化实验', href: '/formats?tab=scaling' },
] as const

export function formatTab(tab: string) {
  return tab === 'distribution' || tab === 'scaling' ? tab : 'index'
}

export function scalingLink(format: string, element: string) {
  const query = new URLSearchParams({ tab: 'scaling' })
  // E8M0 and E6M2 are scale formats and can't be used as payloads.
  if (format === 'e8m0' || format === 'e6m2') {
    query.set('lab_id', format === 'e8m0' ? 'mxfp8' : 'hifloat4')
  } else {
    query.set('lab_id', format)
    if (element !== format) query.set('lab_element', element)
  }
  const title =
    format === 'e8m0'
      ? '在 MXFP8 中使用 E8M0'
      : format === 'e6m2'
        ? '在 HiFloat4 中使用 E6M2'
        : '进入量化实验'
  return { title, href: '/formats?' + query }
}
