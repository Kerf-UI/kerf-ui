<script lang="ts">
  import TextAnimate from '../text-animate.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <div class="space-y-6 text-center">
    <TextAnimate
      animation="rotateIn"
      by="character"
      stagger={60}
      class="text-primary text-5xl font-bold tracking-tight"
      text="Wavy motion!"
    />
    <TextAnimate
      animation="scaleUp"
      by="text"
      delay={700}
      class="text-muted-foreground text-xl"
      text="Scale up, all at once"
    />
  </div>
</div>
