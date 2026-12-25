<script lang="ts">
  import TextAnimate from '../text-animate.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <TextAnimate
    animation="slideUp"
    by="word"
    class="text-foreground max-w-xl text-center text-3xl font-semibold tracking-tight md:text-4xl"
    text="Copy the code, own the component, ship it by lunch."
  />
</div>
