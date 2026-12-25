import { PendulumType } from '../pendulum-type'

export default function PendulumTypeDefault() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
      <div className="w-full">
        <PendulumType text="Kerf UI" caption="Components you copy, not install" />
      </div>
    </div>
  )
}
