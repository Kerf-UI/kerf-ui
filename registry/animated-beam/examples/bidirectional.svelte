<script lang="ts">
  import AnimatedBeam from '../animated-beam.svelte'

  let container = $state<HTMLDivElement>()
  let client = $state<HTMLDivElement>()
  let server = $state<HTMLDivElement>()

  const circle =
    'border-border bg-card text-foreground z-10 flex size-12 items-center justify-center rounded-full border-2 p-3 shadow-sm'
</script>

<div
  bind:this={container}
  class="relative flex w-full max-w-[500px] items-center justify-center overflow-hidden p-10"
>
  <div class="flex size-full items-center justify-between">
    <div bind:this={client} class={circle}>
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
        <circle cx="12" cy="9" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    </div>
    <div bind:this={server} class={circle}>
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
        <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
      </svg>
    </div>
  </div>
  <AnimatedBeam
    containerRef={container}
    fromRef={client}
    toRef={server}
    startYOffset={10}
    endYOffset={10}
    curvature={-20}
  />
  <AnimatedBeam
    containerRef={container}
    fromRef={client}
    toRef={server}
    startYOffset={-10}
    endYOffset={-10}
    curvature={20}
    reverse
    delay={1.5}
  />
</div>
