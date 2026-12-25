<script lang="ts">
  import AvatarCircles from '../avatar-circles.svelte'
  import type { AvatarCircle } from '../avatar-circles.styles'

  const avatars: AvatarCircle[] = [
    { name: 'Ada Lovelace' },
    { name: 'Grace Hopper' },
    { name: 'Linus Torvalds' },
    { name: 'Margaret Hamilton' },
  ]
</script>

<div class="flex flex-col items-start gap-6">
  <AvatarCircles size="sm" {avatars} extra={8} />
  <AvatarCircles size="md" {avatars} extra={8} />
  <AvatarCircles size="lg" {avatars} extra={8} />
</div>
