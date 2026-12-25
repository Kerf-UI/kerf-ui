<script lang="ts">
  import GlowEffect from '../glow-effect.svelte'
  import type { GlowMode } from '../glow-effect.styles'

  const modes: GlowMode[] = [
    'rotate',
    'pulse',
    'breathe',
    'color-shift',
    'flow-horizontal',
    'static',
  ]
  let mode = $state<GlowMode>('rotate')
</script>

<div class="w-full max-w-xs">
  <div class="relative">
    <GlowEffect {mode} blur="strong" scale={1.02} duration={5} class="opacity-80" />
    <div
      class="border-border bg-card relative flex h-32 items-center justify-center rounded-xl border"
    >
      <p class="text-foreground font-mono text-sm">{mode}</p>
    </div>
  </div>
  <div class="mt-5 flex flex-wrap justify-center gap-1.5">
    {#each modes as m (m)}
      <button
        type="button"
        aria-pressed={m === mode}
        onclick={() => (mode = m)}
        class="border-border text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary focus-visible:ring-ring rounded-md border px-2 py-1 font-mono text-xs outline-none focus-visible:ring-2"
      >
        {m}
      </button>
    {/each}
  </div>
</div>
