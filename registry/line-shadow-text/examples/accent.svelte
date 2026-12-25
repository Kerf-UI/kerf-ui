<script lang="ts">
  import LineShadowText from '../line-shadow-text.svelte'
</script>

<div
  class="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <LineShadowText
    as="h2"
    shadowColor="var(--primary)"
    class="text-foreground text-5xl leading-none font-bold tracking-tighter md:text-7xl"
  >
    Make it yours
  </LineShadowText>
</div>
