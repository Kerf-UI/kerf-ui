<script lang="ts">
  import Marquee from '../marquee.svelte'

  const reviews = [
    {
      name: 'Maya Laurent',
      handle: '@mayal',
      body: 'Dropped it into our dashboard in ten minutes.',
    },
    { name: 'Tom Becker', handle: '@tbecker', body: 'Change two tokens and everything follows.' },
    {
      name: 'Ines Duarte',
      handle: '@ines',
      body: 'No runtime animation library. Our bundle shrank.',
    },
    { name: 'Noah Kim', handle: '@noahk', body: 'Keyboard support works out of the box.' },
    { name: 'Léa Moreau', handle: '@leamo', body: 'The source was short and easy to follow.' },
    { name: 'Sam Okafor', handle: '@samo', body: 'We changed the radius and shipped on Friday.' },
  ]
</script>

{#snippet card(review: (typeof reviews)[number])}
  <figure class="border-border bg-card hover:bg-muted w-44 rounded-xl border p-4 transition-colors">
    <div class="flex items-center gap-2">
      <span
        aria-hidden="true"
        class="bg-primary/15 text-primary grid size-8 place-items-center rounded-full text-xs font-semibold"
      >
        {review.name[0]}
      </span>
      <div class="flex flex-col">
        <div class="text-foreground text-sm font-medium">{review.name}</div>
        <p class="text-muted-foreground text-xs">{review.handle}</p>
      </div>
    </div>
    <blockquote class="text-foreground/80 mt-2 text-sm">{review.body}</blockquote>
  </figure>
{/snippet}

<div class="flex h-96 w-full justify-center gap-2">
  <Marquee vertical pauseOnHover fade duration={25}>
    {#each reviews.slice(0, 3) as review (review.handle)}
      {@render card(review)}
    {/each}
  </Marquee>
  <Marquee vertical reverse pauseOnHover fade duration={25}>
    {#each reviews.slice(3) as review (review.handle)}
      {@render card(review)}
    {/each}
  </Marquee>
</div>
