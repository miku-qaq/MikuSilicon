import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { animatePanel } from './motion'

// Keep the existing subtree mounted, including imported lab data and input focus.
export function LocalPanel({ index, ...props }: ComponentPropsWithoutRef<'div'> & { index: number }) {
  const panel = useRef<HTMLDivElement>(null)
  const previous = useRef(index)
  useLayoutEffect(() => {
    const direction = index - previous.current
    previous.current = index
    if (direction && panel.current) animatePanel(panel.current, direction)
  }, [index])
  return <div ref={panel} {...props} />
}
