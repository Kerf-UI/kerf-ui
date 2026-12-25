<script lang="ts">
  import Marquee from '../marquee.svelte'

  const reviews = [
    { name: 'Maya', handle: '@mayal', body: 'Ten minutes from install to production.' },
    { name: 'Tom', handle: '@tbecker', body: 'Two tokens and the whole page follows.' },
    { name: 'Ines', handle: '@ines', body: 'No animation library. Smaller bundle.' },
    { name: 'Noah', handle: '@noahk', body: 'Keyboard support came for free.' },
  ]
  const columns = [
    { reverse: false, items: reviews.slice(0, 2) },
    { reverse: true, items: reviews.slice(2) },
    { reverse: true, items: reviews.slice(0, 2) },
    { reverse: false, items: reviews.slice(2) },
  ]
</script>

<div
  class="relative flex h-96 w-full items-center justify-center gap-4 overflow-hidden [perspective:300px]"
>
  <div
    class="flex items-center gap-4"
    style="transform: translateX(-100px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg)"
  >
    {#each columns as column, i (i)}
      <Marquee vertical reverse={column.reverse} pauseOnHover duration={20}>
        {#each column.items as review (review.handle)}
          <figure class="border-border bg-card w-36 rounded-xl border p-3">
            <div class="flex items-center gap-2">
              <span
                aria-hidden="true"
                class="bg-primary/15 text-primary grid size-7 place-items-center rounded-full text-xs font-semibold"
              >
                {review.name[0]}
              </span>
              <div class="flex flex-col">
                <div class="text-foreground text-sm font-medium">{review.name}</div>
                <p class="text-muted-foreground text-xs">{review.handle}</p>
              </div>
            </div>
            <blockquote class="text-foreground/80 mt-2 text-xs">{review.body}</blockquote>
          </figure>
        {/each}
      </Marquee>
    {/each}
  </div>
  <div
    class="from-background pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-linear-to-b"
  ></div>
  <div
    class="from-background pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t"
  ></div>
  <div
    class="from-background pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-linear-to-r"
  ></div>
  <div
    class="from-background pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-linear-to-l"
  ></div>
</div>
