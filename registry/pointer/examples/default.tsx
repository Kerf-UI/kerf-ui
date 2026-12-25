import { Pointer } from '../pointer'

export default function PointerDefault() {
  return (
    <div className="bg-background relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <h3 className="text-xl font-semibold">Default pointer</h3>
      <p className="text-muted-foreground text-sm">Hover this card</p>
      <Pointer />
    </div>
  )
}
