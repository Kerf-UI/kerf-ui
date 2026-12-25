import { DownloadButton } from '../download-button'

export default function DownloadButtonFailure() {
  return (
    <DownloadButton fail="alternate" autoplay resetAfter={2400} meta="design-assets.zip · 112 MB" />
  )
}
