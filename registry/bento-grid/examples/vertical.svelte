<script lang="ts">
  import BentoCard from '../bento-card.svelte'
  import BentoGrid from '../bento-grid.svelte'

  // Backgrounds drawn with the theme's own colours.
  const patterns = {
    dots: 'background-image: radial-gradient(var(--muted-foreground) 1px, transparent 1px); background-size: 16px 16px',
    grid: 'background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px); background-size: 28px 28px',
    stripes:
      'background-image: repeating-linear-gradient(45deg, var(--border) 0 1px, transparent 1px 12px)',
    rings:
      'background-image: repeating-radial-gradient(circle at 85% 15%, transparent 0 20px, var(--border) 20px 21px)',
    steps:
      'background-image: repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px 40px), repeating-linear-gradient(0deg, color-mix(in srgb, var(--primary) 14%, transparent) 0 18px, transparent 18px 36px)',
  }
</script>

{#snippet bg(style: string)}
  <div
    aria-hidden="true"
    class="absolute inset-0 mask-[linear-gradient(to_bottom,white,transparent_85%)] opacity-60"
    {style}
  ></div>
{/snippet}

{#snippet svg(paths: string)}
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.4"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <!-- why: the icons are constants of this example, not user content. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html paths}
  </svg>
{/snippet}

<BentoGrid class="lg:grid-rows-3">
  <BentoCard
    name="Save your files"
    description="We automatically save your files as you type."
    href="#"
    cta="Learn more"
    class="lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:row-end-4"
  >
    {#snippet icon()}{@render svg('<path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" />')}{/snippet}
    {#snippet background()}{@render bg(patterns.steps)}{/snippet}
  </BentoCard>
  <BentoCard
    name="Full text search"
    description="Search through all your files in one place."
    href="#"
    cta="Learn more"
    class="lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3"
  >
    {#snippet icon()}{@render svg(
        '<circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" />',
      )}{/snippet}
    {#snippet background()}{@render bg(patterns.grid)}{/snippet}
  </BentoCard>
  <BentoCard
    name="Multilingual"
    description="Supports 100+ languages and counting."
    href="#"
    cta="Learn more"
    class="lg:col-start-1 lg:col-end-2 lg:row-start-3 lg:row-end-4"
  >
    {#snippet icon()}{@render svg(
        '<circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />',
      )}{/snippet}
    {#snippet background()}{@render bg(patterns.rings)}{/snippet}
  </BentoCard>
  <BentoCard
    name="Calendar"
    description="Use the calendar to filter your files by date."
    href="#"
    cta="Learn more"
    class="lg:col-start-3 lg:col-end-3 lg:row-start-1 lg:row-end-2"
  >
    {#snippet icon()}{@render svg(
        '<rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" />',
      )}{/snippet}
    {#snippet background()}{@render bg(patterns.dots)}{/snippet}
  </BentoCard>
  <BentoCard
    name="Notifications"
    description="Get notified when someone shares a file or mentions you in a comment."
    href="#"
    cta="Learn more"
    class="lg:col-start-3 lg:col-end-3 lg:row-start-2 lg:row-end-4"
  >
    {#snippet icon()}{@render svg(
        '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />',
      )}{/snippet}
    {#snippet background()}{@render bg(patterns.stripes)}{/snippet}
  </BentoCard>
</BentoGrid>
