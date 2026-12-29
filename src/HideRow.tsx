import { X } from 'lucide-react'
import { variantOf } from './catalog'
import { matrixVariants } from './matrixRows'
import type { Device } from './model'
import './hideRow.css'

export function HideRow({ members, onHide }: { members: Device[]; onHide: (members: Device[]) => void }) {
  const [device] = members
  const group = members.length > 1
  const label = group
    ? `暂时隐藏 ${device.name} 整组 ${members.length} 个变体（${matrixVariants(members)}）`
    : '暂时隐藏 ' + variantOf(device)
  return (
    <button
      className="hideRow"
      type="button"
      aria-label={label}
      title={group ? label + '，展开后可单独隐藏' : label}
      onClick={() => onHide(members)}
    >
      <X aria-hidden="true" />
    </button>
  )
}
