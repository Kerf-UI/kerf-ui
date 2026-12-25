import { AvatarCircles, type AvatarCircle } from '../avatar-circles'

const avatars: AvatarCircle[] = [
  { name: 'Ada Lovelace', src: '/examples/avatar-circles/person-1.svg', href: '#' },
  { name: 'Grace Hopper', src: '/examples/avatar-circles/person-2.svg', href: '#' },
  { name: 'Linus Torvalds', src: '/examples/avatar-circles/person-3.svg', href: '#' },
  { name: 'Margaret Hamilton', src: '/examples/avatar-circles/person-4.svg', href: '#' },
]

export default function AvatarCirclesImages() {
  return <AvatarCircles avatars={avatars} extra={12} />
}
