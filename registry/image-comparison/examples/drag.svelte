<script lang="ts">
  import ImageComparison from '../image-comparison.svelte'
</script>

<ImageComparison class="aspect-[16/10] w-full max-w-md" labels={['Night', 'Day']}>
  {#snippet before()}
    <img
      src="/examples/image-comparison/scene-night.svg"
      alt="A prism splitting a beam of light over dark hills, at night"
      class="size-full object-cover"
      draggable="false"
    />
  {/snippet}
  {#snippet after()}
    <img
      src="/examples/image-comparison/scene-day.svg"
      alt="The same scene by day"
      class="size-full object-cover"
      draggable="false"
    />
  {/snippet}
</ImageComparison>
