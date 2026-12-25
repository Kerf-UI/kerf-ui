<script lang="ts">
  import Lens from '../lens.svelte'
</script>

<figure class="border-border bg-card w-full max-w-sm overflow-hidden rounded-xl border">
  <Lens zoomFactor={2.2} lensSize={150} class="rounded-none">
    <img
      src="/examples/lens/prism.svg"
      alt="A beam of white light split by a prism into an amber and a blue band, with margin notes"
      class="block aspect-[4/3] w-full object-cover"
      draggable="false"
    />
  </Lens>
  <figcaption class="p-4">
    <p class="text-foreground text-lg font-semibold">Optics bench, specimen 0427</p>
    <p class="text-muted-foreground text-sm">
      Hover the picture to read the margin notes. Focus it and use the arrow keys to do the same
      without a mouse.
    </p>
  </figcaption>
</figure>
