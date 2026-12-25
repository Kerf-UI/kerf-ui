import { UploadButton } from '../upload-button'

export default function UploadButtonFailure() {
  return (
    <UploadButton
      fail="alternate"
      autoplay
      resetAfter={2400}
      accept="image/*"
      meta="Images only · up to 5 MB"
      sample={{ name: 'kerf-moodboard-final.png', size: 3_100_000, type: 'image/png' }}
    />
  )
}
