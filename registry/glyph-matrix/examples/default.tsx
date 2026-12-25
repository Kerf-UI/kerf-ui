import { GlyphMatrix } from '../glyph-matrix'

export default function GlyphMatrixDefault() {
  return (
    <div className="bg-background relative h-[400px] w-full overflow-hidden rounded-lg border">
      <GlyphMatrix
        glyphs="01·•+*/\<>="
        cellSize={14}
        mutationRate={0.04}
        interval={90}
        fadeBottom={0.6}
      />
    </div>
  )
}
