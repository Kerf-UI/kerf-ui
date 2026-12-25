<!-- The same card in light and in dark, on either side of the cut. -->
<script lang="ts">
  import SawCut from '../saw-cut.svelte'
</script>

{#snippet card()}
  <div class="bg-background text-foreground flex size-full items-center justify-center">
    <div class="bg-card border-border w-72 rounded-md border p-6">
      <p class="text-xl font-semibold">Friday, 19:30</p>
      <p class="text-muted-foreground mt-1 text-sm">Table for four, by the window.</p>
      <p
        class="bg-primary text-primary-foreground mt-5 rounded-md px-4 py-2 text-center text-sm font-medium"
      >
        Confirm the table
      </p>
    </div>
  </div>
{/snippet}

<SawCut class="h-80 w-full max-w-2xl rounded-md" sliderLabel="Light and dark">
  {#snippet before()}
    <div data-theme="kerf" data-mode="light" class="size-full">{@render card()}</div>
  {/snippet}
  {#snippet after()}
    <div data-theme="kerf" data-mode="dark" class="size-full">{@render card()}</div>
  {/snippet}
</SawCut>
