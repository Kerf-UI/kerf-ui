<script lang="ts">
  import BlurFade from '../blur-fade.svelte'
</script>

<section class="flex flex-col gap-2 text-center">
  <BlurFade delay={0.25} inView>
    <h2 class="text-foreground text-4xl font-bold tracking-tighter sm:text-5xl">
      Ship the interface
    </h2>
  </BlurFade>
  <BlurFade delay={0.5} inView>
    <p class="text-muted-foreground text-xl tracking-tight text-pretty sm:text-2xl">
      One registry, two frameworks.
    </p>
  </BlurFade>
</section>
