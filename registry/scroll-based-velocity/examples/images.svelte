<script lang="ts">
  import ScrollVelocityRow from '../scroll-based-velocity.svelte'

  const tile = 'relative h-40 w-60 shrink-0 overflow-hidden rounded-lg'
</script>

<div
  class="bg-background flex min-h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border py-10"
>
  <div class="flex w-full flex-col gap-4">
    <ScrollVelocityRow baseVelocity={40} direction={1} gap="1rem">
      <div class="flex gap-4">
        <div class="{tile} bg-primary">
          <div class="bg-highlight absolute -right-8 -bottom-10 size-40 rounded-full"></div>
        </div>
        <div class="{tile} bg-secondary border">
          <div class="bg-primary/70 absolute top-6 left-8 size-24 rounded-full"></div>
          <div class="bg-highlight/70 absolute top-10 left-20 size-24 rounded-full"></div>
        </div>
        <div class="{tile} bg-highlight">
          <div class="bg-primary absolute inset-x-0 bottom-0 h-20 rounded-t-full"></div>
        </div>
      </div>
    </ScrollVelocityRow>
    <ScrollVelocityRow baseVelocity={40} direction={-1} gap="1rem">
      <div class="flex gap-4">
        <div class="{tile} bg-card border">
          <div class="absolute inset-6 flex flex-col justify-between">
            <div class="bg-primary h-3 w-2/3 rounded-full"></div>
            <div class="bg-highlight h-3 w-full rounded-full"></div>
            <div class="bg-foreground/20 h-3 w-1/2 rounded-full"></div>
          </div>
        </div>
        <div class="{tile} bg-foreground">
          <div
            class="border-background absolute top-1/2 left-1/2 size-24 -translate-1/2 rounded-full border-[10px]"
          ></div>
        </div>
        <div class="{tile} bg-primary/20 border">
          <div class="bg-primary absolute -top-10 -left-10 size-32 rounded-full"></div>
          <div class="bg-highlight absolute -right-6 -bottom-6 size-24 rounded-full"></div>
        </div>
      </div>
    </ScrollVelocityRow>
  </div>
</div>
