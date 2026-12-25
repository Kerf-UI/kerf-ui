import { useRef } from 'react'
import { SubscribeButton } from '../subscribe-button'

export default function SubscribeButtonFailure() {
  const tries = useRef(0)

  // The first try fails, the next one goes through.
  const subscribe = (email: string) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        tries.current += 1
        if (tries.current % 2 === 1) reject(new Error('The server is busy. Try again.'))
        else resolve(void email)
      }, 1100),
    )

  return <SubscribeButton action={subscribe} resetAfter={4200} />
}
