<script lang="ts">
  import TypingAnimation from '../typing-animation.svelte'
</script>

<div class="bg-background h-[260px] w-full overflow-y-auto rounded-lg border">
  <div class="text-muted-foreground flex h-[220px] items-end justify-center pb-6 text-sm">
    Scroll down
  </div>
  <div class="flex h-[200px] items-center justify-center">
    <TypingAnimation
      text="It starts when you get here."
      class="text-foreground text-2xl font-semibold tracking-tight md:text-3xl"
    />
  </div>
</div>
