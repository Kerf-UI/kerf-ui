<script lang="ts">
  import AnimatedBeam from '../animated-beam.svelte'

  let container = $state<HTMLDivElement>()
  let file = $state<HTMLDivElement>()
  let database = $state<HTMLDivElement>()
  let chat = $state<HTMLDivElement>()
  let hub = $state<HTMLDivElement>()
  let globe = $state<HTMLDivElement>()
  let bolt = $state<HTMLDivElement>()
  let user = $state<HTMLDivElement>()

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
  class="relative flex h-[300px] w-full items-center justify-center overflow-hidden p-10"
>
  <div class="flex size-full max-h-[200px] max-w-lg flex-col items-stretch justify-between gap-10">
    <div class="flex items-center justify-between">
      <div bind:this={file} class={circle}>
        {@render icon('<path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" />')}
      </div>
      <div bind:this={globe} class={circle}>
        {@render icon(
          '<circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />',
        )}
      </div>
    </div>
    <div class="flex items-center justify-between">
      <div bind:this={database} class={circle}>
        {@render icon(
          '<ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />',
        )}
      </div>
      <div bind:this={hub} class="{circle} size-16 overflow-hidden p-0">
        <img src="/kerf-mark-black.svg" alt="Kerf" class="size-full dark:hidden" /><img
          src="/kerf-mark-white.svg"
          alt="Kerf"
          class="hidden size-full dark:block"
        />
      </div>
      <div bind:this={bolt} class={circle}>
        {@render icon('<path d="M13 3 5 14h6l-1 7 8-11h-6z" />')}
      </div>
    </div>
    <div class="flex items-center justify-between">
      <div bind:this={chat} class={circle}>{@render icon('<path d="M4 5h16v11H9l-5 4z" />')}</div>
      <div bind:this={user} class={circle}>
        {@render icon('<circle cx="12" cy="9" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" />')}
      </div>
    </div>
  </div>

  <AnimatedBeam
    containerRef={container}
    fromRef={file}
    toRef={hub}
    curvature={-75}
    endYOffset={-10}
  />
  <AnimatedBeam containerRef={container} fromRef={database} toRef={hub} />
  <AnimatedBeam
    containerRef={container}
    fromRef={chat}
    toRef={hub}
    curvature={75}
    endYOffset={10}
  />
  <AnimatedBeam
    containerRef={container}
    fromRef={globe}
    toRef={hub}
    curvature={-75}
    endYOffset={-10}
    delay={0.4}
  />
  <AnimatedBeam containerRef={container} fromRef={bolt} toRef={hub} delay={0.4} />
  <AnimatedBeam
    containerRef={container}
    fromRef={user}
    toRef={hub}
    curvature={75}
    endYOffset={10}
    delay={0.4}
  />
</div>
