<script lang="ts">
  import InteractiveGridPattern from '../interactive-grid-pattern.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <InteractiveGridPattern
    class="inset-x-0 inset-y-[-30%] h-[200%] skew-y-12 [mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
  />
</div>
