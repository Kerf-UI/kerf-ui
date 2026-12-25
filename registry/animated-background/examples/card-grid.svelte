<script lang="ts">
  import AnimatedBackground from '../animated-background.svelte'

  const cards = [
    ['Dialog', 'Focus-trapped modal windows.'],
    ['Popover', 'Small overlays next to a trigger.'],
    ['Accordion', 'Sections that open and close.'],
    ['Tabs', 'One panel at a time.'],
    ['Tooltip', 'A hint on hover or focus.'],
    ['Drawer', 'A panel from the screen edge.'],
  ]
</script>

<AnimatedBackground
  trigger="hover"
  class="grid w-full max-w-xl grid-cols-2 gap-1 rounded-[28px] bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] p-1 sm:grid-cols-3"
  highlightClass="border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,.08)] rounded-3xl"
>
  {#each cards as [title, text] (title)}
    <div data-id={title} class="flex flex-col gap-1 rounded-3xl p-4 select-none">
      <h3 class="text-foreground text-sm font-medium">{title}</h3>
      <p class="text-muted-foreground text-sm">{text}</p>
    </div>
  {/each}
</AnimatedBackground>
