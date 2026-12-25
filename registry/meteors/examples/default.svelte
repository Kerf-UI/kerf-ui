<script lang="ts">
  import Meteors from '../meteors.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <Meteors number={30} />
  <span
    class="from-foreground to-foreground/10 pointer-events-none bg-linear-to-b bg-clip-text text-center text-7xl leading-tight font-semibold whitespace-pre-wrap text-transparent"
  >
    Meteors
  </span>
</div>
