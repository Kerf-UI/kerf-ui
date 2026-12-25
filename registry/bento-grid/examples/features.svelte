<script lang="ts">
  import AnimatedList from '../../animated-list/animated-list.svelte'
  import Marquee from '../../marquee/marquee.svelte'
  import OrbitingCircles from '../../orbiting-circles/orbiting-circles.svelte'
  import BentoCard from '../bento-card.svelte'
  import BentoGrid from '../bento-grid.svelte'

  const files = [
    { name: 'brand.svg', body: 'The mark and the wordmark, as outlined paths.' },
    { name: 'tokens.css', body: 'Every colour and radius the components read.' },
    { name: 'registry.json', body: 'The list of components the CLI can install.' },
    { name: 'kerf-theme.css', body: 'Light and dark in one file, switched at runtime.' },
    { name: 'docs.mdx', body: 'One page per component, with its props.' },
  ]
  const notifications = ['Build passed', 'New sign-up', 'Payment received', 'Backup complete']
  const inner = [
    '<rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16" />',
    '<path d="M5 12h3l2-5 4 10 2-5h3" />',
    '<path d="M4 5h16v11H9l-5 4z" />',
  ]
  const outer = [
    '<path d="M13 3 5 14h6l-1 7 8-11h-6z" />',
    '<circle cx="12" cy="12" r="8" />',
    '<path d="M5 12l5 5 9-10" />',
    '<path d="M12 4v16M4 12h16" />',
  ]
  const days = Array.from({ length: 35 }, (_, i) => i - 4)
</script>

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

{#snippet orbitIcon(paths: string)}
  <div
    class="border-border bg-card text-muted-foreground flex size-full items-center justify-center rounded-full border"
  >
    <svg
      viewBox="0 0 24 24"
      class="size-1/2"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html paths}
    </svg>
  </div>
{/snippet}

<BentoGrid>
  <BentoCard
    name="Save your files"
    description="We automatically save your files as you type."
    href="#"
    cta="Learn more"
    class="col-span-3 lg:col-span-1"
  >
    {#snippet icon()}{@render svg('<path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" />')}{/snippet}
    {#snippet background()}
      <Marquee
        pauseOnHover
        duration={20}
        class="absolute top-10 mask-[linear-gradient(to_top,transparent_40%,white_100%)]"
      >
        {#each files as file (file.name)}
          <figure
            class="border-border bg-muted/50 hover:bg-muted w-32 cursor-pointer rounded-xl border p-4 blur-[1px] transition-all duration-300 ease-out hover:blur-none"
          >
            <figcaption class="text-foreground text-sm font-medium">{file.name}</figcaption>
            <blockquote class="text-muted-foreground mt-2 text-xs">{file.body}</blockquote>
          </figure>
        {/each}
      </Marquee>
    {/snippet}
  </BentoCard>

  <BentoCard
    name="Notifications"
    description="Get notified when something happens."
    href="#"
    cta="Learn more"
    class="col-span-3 lg:col-span-2"
  >
    {#snippet icon()}{@render svg(
        '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />',
      )}{/snippet}
    {#snippet background()}
      <AnimatedList
        delay={1400}
        class="absolute top-4 right-2 h-[300px] w-full scale-75 mask-[linear-gradient(to_top,transparent_10%,white_100%)] transition-all duration-300 ease-out group-hover:scale-90"
      >
        {#each notifications as title (title)}
          <div
            class="border-border bg-card text-foreground mx-auto w-full max-w-[400px] rounded-2xl border p-4 text-base font-medium"
          >
            {title}
          </div>
        {/each}
      </AnimatedList>
    {/snippet}
  </BentoCard>

  <BentoCard
    name="Integrations"
    description="Connect the tools you already use."
    href="#"
    cta="Learn more"
    class="col-span-3 lg:col-span-2"
  >
    {#snippet icon()}{@render svg(
        '<circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />',
      )}{/snippet}
    {#snippet background()}
      <div
        class="absolute top-2 right-0 h-[260px] w-3/5 transition-all duration-300 ease-out group-hover:scale-105"
      >
        <OrbitingCircles iconSize={36} radius={90} duration={24}>
          {#each inner as paths (paths)}{@render orbitIcon(paths)}{/each}
        </OrbitingCircles>
        <OrbitingCircles iconSize={36} radius={120} duration={36} reverse>
          {#each outer as paths (paths)}{@render orbitIcon(paths)}{/each}
        </OrbitingCircles>
      </div>
    {/snippet}
  </BentoCard>

  <BentoCard
    name="Calendar"
    description="Use the calendar to filter your files by date."
    href="#"
    cta="Learn more"
    class="col-span-3 lg:col-span-1"
  >
    {#snippet icon()}{@render svg(
        '<rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" />',
      )}{/snippet}
    {#snippet background()}
      <div
        class="border-border bg-card absolute top-10 right-4 left-4 origin-top rounded-md border mask-[linear-gradient(to_top,transparent_40%,white_100%)] p-3 transition-all duration-300 ease-out group-hover:scale-95"
        aria-hidden="true"
      >
        <p class="text-foreground mb-2 text-center text-sm font-medium">May 2026</p>
        <div class="text-muted-foreground grid grid-cols-7 gap-1 text-center text-xs">
          {#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as day, i (i)}<span>{day}</span>{/each}
          {#each days as day (day)}
            <span
              class={day === 11
                ? 'bg-primary text-primary-foreground rounded-sm'
                : day < 1
                  ? 'opacity-0'
                  : ''}
            >
              {day > 0 ? day : '·'}
            </span>
          {/each}
        </div>
      </div>
    {/snippet}
  </BentoCard>
</BentoGrid>
