import { useRef } from 'react'
import { FollowButton } from '../follow-button'

/** Pretends to be a server: the first try at following fails, the next ones work. */
const request = (fail: boolean) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error('offline')) : resolve()), 1100),
  )

export default function Async() {
  const tries = useRef(0)

  return (
    <FollowButton
      name="Studio Nord"
      initials="SN"
      count={342}
      onFollowingChange={(next) => request(next && tries.current++ === 0)}
    />
  )
}
