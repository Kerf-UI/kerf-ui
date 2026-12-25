import { DottedMap } from '../dotted-map'

export default function DottedMapPlain() {
  return (
    <div className="bg-background relative h-[420px] w-full overflow-hidden rounded-lg border">
      <DottedMap
        dotRadius={0.16}
        mapSamples={9000}
        stagger={false}
        dotColor="var(--muted-foreground)"
      />
    </div>
  )
}
