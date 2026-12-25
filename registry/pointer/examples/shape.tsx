import { Pointer } from '../pointer'

export default function PointerShape() {
  return (
    <div className="bg-background relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <h3 className="text-xl font-semibold">Custom shape</h3>
      <p className="text-muted-foreground text-sm">Any element can be the pointer</p>
      <Pointer>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" className="fill-primary" />
          <circle cx="12" cy="12" r="5" className="fill-primary-foreground" />
        </svg>
      </Pointer>
    </div>
  )
}
