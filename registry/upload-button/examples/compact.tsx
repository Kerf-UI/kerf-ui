import { UploadButton } from '../upload-button'

export default function UploadButtonCompact() {
  return (
    <UploadButton
      variant="secondary"
      size="sm"
      label="Attach file"
      meta="Any file · up to 25 MB"
      sample={{ name: 'q3-invoice.xlsx', size: 480_000 }}
    />
  )
}
