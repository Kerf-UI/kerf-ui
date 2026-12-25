<script lang="ts">
  import AvatarCircles from '../avatar-circles.svelte'
  import type { AvatarCircle } from '../avatar-circles.styles'

  const avatars: AvatarCircle[] = [
    { name: 'Ada Lovelace' },
    { name: 'Grace Hopper' },
    { name: 'Linus Torvalds' },
    { name: 'Margaret Hamilton' },
    { name: 'Alan Turing' },
    { name: 'Katherine Johnson' },
  ]
</script>

<AvatarCircles {avatars} extra={99} />
