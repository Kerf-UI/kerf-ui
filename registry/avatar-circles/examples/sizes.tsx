import { AvatarCircles, type AvatarCircle } from '../avatar-circles'

const avatars: AvatarCircle[] = [
  { name: 'Ada Lovelace' },
  { name: 'Grace Hopper' },
  { name: 'Linus Torvalds' },
  { name: 'Margaret Hamilton' },
]

export default function AvatarCirclesSizes() {
  return (
    <div className="flex flex-col items-start gap-6">
      <AvatarCircles size="sm" avatars={avatars} extra={8} />
      <AvatarCircles size="md" avatars={avatars} extra={8} />
      <AvatarCircles size="lg" avatars={avatars} extra={8} />
    </div>
  )
}
