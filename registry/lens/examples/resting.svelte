<script lang="ts">
  import Lens from '../lens.svelte'
</script>

<figure class="border-border bg-card w-full max-w-sm overflow-hidden rounded-xl border">
  <Lens defaultPosition={{ x: 170, y: 160 }} zoomFactor={2} lensSize={140} class="rounded-none">
    <img
      src="/examples/lens/prism.svg"
      alt="A beam of white light split by a prism into an amber and a blue band, with margin notes"
      class="block aspect-[4/3] w-full object-cover"
      draggable="false"
    />
  </Lens>
  <figcaption class="p-4">
    <p class="text-foreground text-lg font-semibold">A resting lens</p>
    <p class="text-muted-foreground text-sm">
      It waits on the prism and follows you while you hover, then settles back.
    </p>
  </figcaption>
</figure>
