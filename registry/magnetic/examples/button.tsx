import { Magnetic } from '../magnetic'

export default function MagneticButton() {
  return (
    <Magnetic range={140}>
      <button
        type="button"
        className="bg-primary text-primary-foreground focus-visible:ring-ring focus-visible:ring-offset-background rounded-full px-5 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        Get started
      </button>
    </Magnetic>
  )
}
