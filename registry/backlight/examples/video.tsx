import { Backlight } from '../backlight'

// A looping video works the same way: the glow follows every frame.
export default function BacklightVideo() {
  return (
    <Backlight className="w-full max-w-md" blur={40}>
      <video
        className="border-border block aspect-video w-full rounded-xl border object-cover"
        src="/examples/hero-video-dialog/demo.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-label="A slow gradient loop"
      />
    </Backlight>
  )
}
