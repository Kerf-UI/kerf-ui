import { PendulumType } from '../pendulum-type'

export default function PendulumTypeWithoutThreads() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
      <div className="w-full">
        <PendulumType text="Copy it, own it" threads={false} caption="React 19 · Svelte 5" />
      </div>
    </div>
  )
}
