import Distribution from './Distribution'
import Encoder from './Encoder'
import Scaling from './Scaling'
import './labs.css'
export default function Labs({ format, tab }: { format: string; tab: 'encoder' | 'distribution' | 'scaling' }) {
  const Component = { encoder: Encoder, distribution: Distribution, scaling: Scaling }[tab]
  return (
    <section className="pl-lab">
      <Component key={format + tab} format={format} />
    </section>
  )
}
