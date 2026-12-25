import { SubscribeButton } from '../subscribe-button'

// Stands in for your newsletter endpoint.
const subscribe = (email: string) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(void email), 1100))

export default function SubscribeButtonDefault() {
  return <SubscribeButton action={subscribe} resetAfter={4200} />
}
