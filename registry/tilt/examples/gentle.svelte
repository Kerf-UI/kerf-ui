<script lang="ts">
  import Tilt from '../tilt.svelte'
</script>

<Tilt rotation={4} reverse stiffness={120} damping={18} class="w-full max-w-sm rounded-xl">
  <div class="border-border bg-card rounded-[inherit] border p-5">
    <p class="text-foreground text-base font-semibold">Quarterly summary</p>
    <p class="text-muted-foreground mt-1 text-sm">
      A small angle and a reversed lean feel like pressing into the surface.
    </p>
    <div class="bg-muted mt-4 h-2 overflow-hidden rounded-full">
      <div class="bg-primary h-full w-2/3"></div>
    </div>
  </div>
</Tilt>
