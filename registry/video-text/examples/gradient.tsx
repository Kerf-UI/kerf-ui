import { VideoText } from '../video-text'

export default function VideoTextGradient() {
  return (
    <div className="bg-background flex h-[300px] w-full items-center justify-center overflow-hidden rounded-lg border px-6 py-8">
      <VideoText className="h-full max-w-3xl font-bold tracking-tight normal-case">
        Ship faster
      </VideoText>
    </div>
  )
}
