import { HexagonPattern } from '../hexagon-pattern'

export default function HexagonPatternDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <HexagonPattern
        hexagons={[
          [1, 1],
          [4, 4],
          [2, 2],
          [3, 4],
          [5, 4],
          [8, 2],
          [6, 3],
          [8, 5],
          [10, 10],
        ]}
        className="inset-0 skew-y-6 mask-[radial-gradient(420px_circle_at_center,white,transparent)]"
      />
    </div>
  )
}
