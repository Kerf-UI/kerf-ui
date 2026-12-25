<script lang="ts">
  import Handoff from '../handoff.svelte'
  import type { HandoffStatus } from '../handoff.styles'

  const steps: HandoffStatus[] = ['queued', 'active', 'returned']
  let step = $state(0)
  const status = $derived(steps[step]!)

  // Stands in for the other agent: it picks the work up, then brings it back.
  $effect(() => {
    if (step === steps.length - 1) return
    const timer = setTimeout(() => (step += 1), step ? 3200 : 1400)
    return () => clearTimeout(timer)
  })
</script>

<div class="flex w-full max-w-md flex-col items-center gap-6">
  <Handoff
    from="Planner"
    to="Researcher"
    task="Find three oak suppliers that deliver within two weeks, with their price per cubic metre."
    {status}
    {...status === 'returned' && {
      result: 'Three found. The closest one delivers in nine days, at 1,240 € per cubic metre.',
    }}
  />
  <button
    type="button"
    disabled={status !== 'returned'}
    onclick={() => (step = 0)}
    class="text-highlight cursor-pointer text-sm font-semibold underline underline-offset-4 disabled:invisible"
  >
    Hand it off again
  </button>
</div>
