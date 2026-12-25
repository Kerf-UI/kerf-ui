import { UploadButton } from '../upload-button'

export default function UploadButtonDefault() {
  return (
    <UploadButton
      autoplay
      resetAfter={2400}
      sample={{ name: 'brand-guidelines.pdf', size: 2_400_000, type: 'application/pdf' }}
    />
  )
}
