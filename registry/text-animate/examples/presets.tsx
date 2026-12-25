import { TextAnimate } from '../text-animate'

const presets = [
  'fadeIn',
  'blurIn',
  'blurInUp',
  'blurInDown',
  'slideUp',
  'slideDown',
  'slideLeft',
  'slideRight',
  'scaleUp',
  'scaleDown',
  'rotateIn',
] as const

export default function TextAnimatePresets() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <ul className="grid grid-cols-2 gap-x-12 gap-y-4 sm:grid-cols-3">
        {presets.map((name) => (
          <li key={name} className="text-foreground text-lg font-medium">
            <TextAnimate as="span" animation={name} by="character">
              {name}
            </TextAnimate>
          </li>
        ))}
      </ul>
    </div>
  )
}
