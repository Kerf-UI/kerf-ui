import { AvatarCircles, type AvatarCircle } from '../avatar-circles'

const avatars: AvatarCircle[] = [
  { name: 'Ada Lovelace' },
  { name: 'Grace Hopper' },
  { name: 'Linus Torvalds' },
  { name: 'Margaret Hamilton' },
  { name: 'Alan Turing' },
  { name: 'Katherine Johnson' },
]

export default function AvatarCirclesInitials() {
  return <AvatarCircles avatars={avatars} extra={99} />
}
