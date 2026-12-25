<script lang="ts">
  import TextMorph from '../text-morph.svelte'

  let following = $state(false)
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <button
    type="button"
    aria-pressed={following}
    class="bg-primary text-primary-foreground focus-visible:ring-ring hover:bg-primary/90 inline-flex h-11 min-w-36 items-center justify-center rounded-md px-5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    onclick={() => (following = !following)}
  >
    <TextMorph as="span" text={following ? 'Following' : 'Follow'} />
  </button>
</div>
