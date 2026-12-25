import { SubscribeButton } from '../subscribe-button'

const join = (email: string) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(void email), 1100))

export default function SubscribeButtonWaitlist() {
  return (
    <div className="grid justify-items-center gap-1">
      <img src="/kerf-mark-black.svg" alt="" width={32} height={32} className="dark:hidden" />
      <img src="/kerf-mark-white.svg" alt="" width={32} height={32} className="hidden dark:block" />
      <SubscribeButton
        action={join}
        label="Join the waitlist"
        placeholder="you@company.com"
        successLabel="You're on the waitlist"
        hint="Early access opens in January."
        successHint="We'll email you when your spot opens."
        resetAfter={4200}
      />
    </div>
  )
}
