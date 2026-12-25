<script lang="ts">
  import ImageComparison from '../image-comparison.svelte'
</script>

<ImageComparison
  spring
  defaultPosition={35}
  class="aspect-[16/10] w-full max-w-md"
  labels={['Unstyled', 'Styled']}
>
  {#snippet before()}
    <div
      class="bg-background text-foreground flex size-full flex-col justify-center gap-3 p-8 font-serif"
    >
      <h3 class="text-xl underline">Upgrade your plan</h3>
      <p class="text-muted-foreground text-sm">Unlimited projects and priority support.</p>
      <button
        type="button"
        tabindex="-1"
        class="border-foreground/50 bg-muted w-fit border-2 px-3 py-1 text-sm"
      >
        Upgrade
      </button>
    </div>
  {/snippet}
  {#snippet after()}
    <div class="bg-card text-card-foreground flex size-full flex-col justify-center gap-3 p-8">
      <h3 class="text-xl font-semibold">Upgrade your plan</h3>
      <p class="text-muted-foreground text-sm">Unlimited projects and priority support.</p>
      <button
        type="button"
        tabindex="-1"
        class="bg-primary text-primary-foreground w-fit rounded-md px-4 py-2 text-sm font-medium"
      >
        Upgrade
      </button>
    </div>
  {/snippet}
</ImageComparison>
