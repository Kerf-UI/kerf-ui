<script lang="ts">
  import TextAnimate from '../text-animate.svelte'

  const text = 'Pick a component.\nCopy it into your project.\nMake it yours.'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <TextAnimate
    animation="fadeIn"
    by="line"
    class="text-muted-foreground space-y-2 text-center text-xl"
    {text}
  />
</div>
