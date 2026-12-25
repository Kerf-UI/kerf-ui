import { useState } from 'react'
import { TextMorph } from '../text-morph'

export default function TextMorphInput() {
  const [value, setValue] = useState('Ship it')

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <div className="flex w-full flex-col items-center gap-8">
        <TextMorph
          as="p"
          className="text-foreground min-h-[1.2em] text-center text-5xl font-semibold tracking-tight"
        >
          {value}
        </TextMorph>
        <input
          type="text"
          aria-label="Text to show"
          value={value}
          maxLength={24}
          onChange={(e) => setValue(e.target.value)}
          className="border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-ring h-11 w-full max-w-sm rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
        />
      </div>
    </div>
  )
}
