import { SpinningText } from '../spinning-text'

export default function SpinningTextBadge() {
  return (
    <SpinningText
      reverse
      duration={14}
      className="text-base font-semibold tracking-widest"
      text="components • themes • motion •"
    >
      <img src="/kerf-mark-black.svg" alt="" className="size-12 rounded-md dark:hidden" />
      <img src="/kerf-mark-white.svg" alt="" className="hidden size-12 rounded-md dark:block" />
    </SpinningText>
  )
}
