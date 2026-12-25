<script lang="ts">
  import AnimatedGradientText from '../animated-gradient-text.svelte'
</script>

<div
  class="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <AnimatedGradientText
    speed={2}
    colorFrom="var(--highlight)"
    colorTo="color-mix(in oklab, var(--primary) 70%, var(--foreground))"
    class="text-5xl font-semibold tracking-tight"
  >
    Fast gradient
  </AnimatedGradientText>
</div>
