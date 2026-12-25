<script lang="ts">
  import FollowButton from '../follow-button.svelte'

  let tries = 0

  /** Pretends to be a server: the first try at following fails, the next ones work. */
  const request = (fail: boolean) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => (fail ? reject(new Error('offline')) : resolve()), 1100),
    )
</script>

<FollowButton
  name="Studio Nord"
  initials="SN"
  count={342}
  onFollowingChange={(next) => request(next && tries++ === 0)}
/>
