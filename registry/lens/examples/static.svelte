<script lang="ts">
  import Lens from '../lens.svelte'
</script>

<figure class="border-border bg-card w-full max-w-sm overflow-hidden rounded-xl border">
  <Lens position={{ x: 322, y: 74 }} zoomFactor={2.4} lensSize={120} class="rounded-none">
    <img
      src="/examples/lens/prism.svg"
      alt="A beam of white light split by a prism into an amber and a blue band, with margin notes"
      class="block aspect-[4/3] w-full object-cover"
      draggable="false"
    />
  </Lens>
  <figcaption class="p-4">
    <p class="text-foreground text-lg font-semibold">A fixed lens</p>
    <p class="text-muted-foreground text-sm">
      Pin the lens on a detail you want read. The pointer leaves it alone.
    </p>
  </figcaption>
</figure>
