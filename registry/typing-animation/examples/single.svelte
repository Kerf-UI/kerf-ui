<script lang="ts">
  import TypingAnimation from '../typing-animation.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <TypingAnimation
    text="Type once, then rest."
    class="text-foreground text-3xl font-semibold tracking-tight md:text-4xl"
  />
</div>
