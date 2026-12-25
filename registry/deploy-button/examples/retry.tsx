import { DeployButton } from '../deploy-button'

export default function DeployButtonRetry() {
  return <DeployButton failAt={1} href="https://kerfui.com" hint="release/2.4 · 12 files changed" />
}
