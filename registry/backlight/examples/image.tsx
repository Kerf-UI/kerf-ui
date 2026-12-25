import { Backlight } from '../backlight'

export default function BacklightImage() {
  return (
    <Backlight className="w-full max-w-md" blur={32}>
      <img
        className="border-border block aspect-[8/5] w-full rounded-xl border object-cover"
        src="/examples/backlight/aurora.svg"
        alt="Soft pink, amber and blue light on a deep violet ground"
      />
    </Backlight>
  )
}
