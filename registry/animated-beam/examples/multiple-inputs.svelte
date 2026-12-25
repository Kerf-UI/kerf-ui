<script lang="ts">
  import AnimatedBeam from '../animated-beam.svelte'

  const sources = [
    '<path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" />',
    '<ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />',
    '<path d="M4 5h16v11H9l-5 4z" />',
    '<circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />',
    '<circle cx="12" cy="9" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" />',
  ]

  let container = $state<HTMLDivElement>()
  let inputs = $state<HTMLDivElement[]>([])
  let hub = $state<HTMLDivElement>()
  let output = $state<HTMLDivElement>()

  const circle =
    'border-border bg-card text-foreground z-10 flex size-12 items-center justify-center rounded-full border-2 p-3 shadow-sm'
</script>

{#snippet icon(paths: string)}
  <svg
    viewBox="0 0 24 24"
    class="size-full"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- why: the icons are constants of this example, not user content. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html paths}
  </svg>
{/snippet}

<div
  bind:this={container}
  class="relative flex h-[400px] w-full items-center justify-center overflow-hidden p-10"
>
  <div class="flex size-full max-w-lg items-stretch justify-between gap-10">
    <div class="flex flex-col justify-center gap-2">
      {#each sources as paths, i (i)}
        <div bind:this={inputs[i]} class={circle}>{@render icon(paths)}</div>
      {/each}
    </div>
    <div class="flex flex-col justify-center">
      <div bind:this={hub} class="{circle} size-16 overflow-hidden p-0">
        <img src="/kerf-mark-black.svg" alt="Kerf" class="size-full dark:hidden" /><img
          src="/kerf-mark-white.svg"
          alt="Kerf"
          class="hidden size-full dark:block"
        />
      </div>
    </div>
    <div class="flex flex-col justify-center">
      <div bind:this={output} class={circle}>
        {@render icon('<path d="M13 3 5 14h6l-1 7 8-11h-6z" />')}
      </div>
    </div>
  </div>

  {#each inputs as input, i (i)}
    <AnimatedBeam containerRef={container} fromRef={input} toRef={hub} delay={i * 0.3} />
  {/each}
  <AnimatedBeam containerRef={container} fromRef={hub} toRef={output} delay={1.5} />
</div>
