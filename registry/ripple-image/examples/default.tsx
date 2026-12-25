import { RippleImage } from '../ripple-image'

export default function RippleImageDefault() {
  return (
    <RippleImage
      className="h-72 w-full rounded-lg border md:h-[500px]"
      src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1600&auto=format&fit=crop"
      alt="A road through a forest, seen from above"
    />
  )
}
