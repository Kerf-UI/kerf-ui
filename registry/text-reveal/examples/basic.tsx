import { TextReveal } from '../text-reveal'

export default function TextRevealBasic() {
  return (
    <div className="bg-background h-[380px] w-full overflow-y-auto rounded-lg border">
      <p className="text-muted-foreground pt-5 text-center text-sm">Scroll down</p>
      <TextReveal text="Kerf UI gives you the parts. You decide how they come together." />
      <p className="text-muted-foreground pb-5 text-center text-sm">Copy it, own it.</p>
    </div>
  )
}
