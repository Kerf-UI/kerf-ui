import { InkBleed } from '../ink-bleed'

export default function InkBleedSlow() {
  return (
    <InkBleed
      className="h-72 w-full rounded-lg border md:h-[500px]"
      color="#1d1a2f"
      background="#f1eee6"
      interval={3}
      size={1.4}
      life={16}
      speed={0.6}
    />
  )
}
