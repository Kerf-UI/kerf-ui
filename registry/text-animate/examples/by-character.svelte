<script lang="ts">
  import TextAnimate from '../text-animate.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <TextAnimate
    animation="blurInUp"
    by="character"
    class="text-foreground text-4xl font-semibold tracking-tight md:text-5xl"
    text="Interfaces that feel alive"
  />
</div>
