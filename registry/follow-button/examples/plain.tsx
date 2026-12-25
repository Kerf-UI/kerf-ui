import { FollowButton } from '../follow-button'

export default function Plain() {
  return (
    <div className="flex items-center gap-4">
      <FollowButton name="Kerf" />
      <FollowButton name="Kerf" size="sm" defaultFollowing />
    </div>
  )
}
