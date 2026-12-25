import { DownloadButton } from '../download-button'

export default function DownloadButtonCompact() {
  return (
    <DownloadButton
      variant="secondary"
      size="sm"
      label="Export CSV"
      doneLabel="Open CSV"
      meta="invoices-2026.csv · 1.2 MB"
      duration={2400}
    />
  )
}
