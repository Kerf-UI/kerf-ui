<script lang="ts">
  import AnimatedBackground from '../animated-background.svelte'

  const tabs = ['Overview', 'Components', 'Themes', 'Changelog']
</script>

<AnimatedBackground
  role="group"
  aria-label="Sections"
  defaultValue="Components"
  class="inline-flex gap-1 rounded-[99px] bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] p-1"
  highlightClass="bg-primary rounded-[99px] shadow-[inset_0_1px_0_rgba(255,255,255,.16),0_1px_2px_rgba(0,0,0,.14),0_10px_18px_-10px_color-mix(in_srgb,var(--primary)_80%,transparent)]"
>
  {#each tabs as tab (tab)}
    <button
      type="button"
      data-id={tab}
      class="text-muted-foreground data-[active=true]:text-primary-foreground cursor-pointer rounded-[99px] px-5 py-2.5 text-[15px] font-medium tracking-[-0.01em] transition-[color,transform] duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] active:scale-[.94] active:duration-[90ms]"
    >
      {tab}
    </button>
  {/each}
</AnimatedBackground>
