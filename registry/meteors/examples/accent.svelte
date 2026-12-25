<script lang="ts">
  import Meteors from '../meteors.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <Meteors class="text-primary" number={24} angle={60} minDuration={3} maxDuration={7} />
  <span
    class="from-foreground to-foreground/10 pointer-events-none bg-linear-to-b bg-clip-text text-center text-7xl leading-tight font-semibold whitespace-pre-wrap text-transparent"
  >
    Shooting stars
  </span>
</div>
