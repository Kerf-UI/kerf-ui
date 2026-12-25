<script lang="ts">
  import ImageComparison from '../image-comparison.svelte'
</script>

<ImageComparison mode="hover" class="aspect-[16/10] w-full max-w-md" labels={['Sketch', 'Render']}>
  {#snippet before()}
    <img
      src="/examples/image-comparison/scene-sketch.svg"
      alt="A line drawing of a prism, a sun and three hills"
      class="size-full object-cover"
      draggable="false"
    />
  {/snippet}
  {#snippet after()}
    <img
      src="/examples/image-comparison/scene-night.svg"
      alt="The same scene, filled in with colour"
      class="size-full object-cover"
      draggable="false"
    />
  {/snippet}
</ImageComparison>
