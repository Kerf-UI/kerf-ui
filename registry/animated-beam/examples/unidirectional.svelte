<script lang="ts">
  import AnimatedBeam from '../animated-beam.svelte'

  let container = $state<HTMLDivElement>()
  let source = $state<HTMLDivElement>()
  let target = $state<HTMLDivElement>()

  const circle =
    'border-border bg-card text-foreground z-10 flex size-12 items-center justify-center rounded-full border-2 p-3 shadow-sm'
</script>

<div
  bind:this={container}
  class="relative flex w-full max-w-[500px] items-center justify-center overflow-hidden p-10"
>
  <div class="flex size-full items-center justify-between">
    <div bind:this={source} class={circle}>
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
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v4h4" />
      </svg>
    </div>
    <div bind:this={target} class={circle}>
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
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
      </svg>
    </div>
  </div>
  <AnimatedBeam containerRef={container} fromRef={source} toRef={target} duration={3} />
</div>
