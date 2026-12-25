<script lang="ts">
  import InteractiveGridPattern from '../interactive-grid-pattern.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <InteractiveGridPattern
    width={20}
    height={20}
    squares={[80, 80]}
    class="[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
    squaresClassName="hover:fill-primary"
  />
</div>
