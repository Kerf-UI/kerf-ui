<script lang="ts">
  import AnimatedGroup from '../animated-group.svelte'
  import { presets, type AnimatedGroupPreset } from '../animated-group.styles'

  let preset = $state<AnimatedGroupPreset>('bounce')
</script>

<div class="flex w-full max-w-xl flex-col items-center gap-6">
  <div class="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label="Preset">
    {#each presets as name (name)}
      <button
        type="button"
        role="radio"
        aria-checked={name === preset}
        onclick={() => (preset = name)}
        class="border-border text-muted-foreground aria-checked:bg-primary aria-checked:text-primary-foreground focus-visible:ring-ring cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 aria-checked:border-transparent"
      >
        {name}
      </button>
    {/each}
  </div>
  {#key preset}
    <AnimatedGroup when="mount" {preset} stagger={110} class="flex gap-3">
      {#each ['A', 'B', 'C', 'D'] as label (label)}
        <div
          class="border-border bg-card text-foreground flex size-16 items-center justify-center rounded-lg border text-sm font-medium"
        >
          {label}
        </div>
      {/each}
    </AnimatedGroup>
  {/key}
</div>
