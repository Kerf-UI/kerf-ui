<script lang="ts">
  import SubscribeButton from '../subscribe-button.svelte'

  // Stands in for your newsletter endpoint.
  const subscribe = (email: string) =>
    new Promise<void>((resolve) => setTimeout(() => resolve(void email), 1100))
</script>

<SubscribeButton action={subscribe} resetAfter={4200} />
