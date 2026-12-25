<script lang="ts">
  import { onMount } from 'svelte'
  import TextMorph from '../text-morph.svelte'

  const STEPS = ['Queued', 'Building', 'Testing', 'Deploying', 'Live']
  let step = $state(0)

  onMount(() => {
    const id = setInterval(() => (step = (step + 1) % STEPS.length), 1800)
    return () => clearInterval(id)
  })
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <TextMorph
    as="span"
    text={STEPS[step]}
    class="text-foreground text-5xl font-semibold tracking-tight"
  />
</div>
