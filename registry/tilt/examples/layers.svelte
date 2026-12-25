<script lang="ts">
  import Tilt from '../tilt.svelte'
</script>

<Tilt rotation={14} perspective={700} class="w-60 rounded-xl">
  <div
    class="border-border bg-card flex aspect-[4/3] items-center justify-center rounded-[inherit] border"
  >
    <div class="[transform:translateZ(48px)]">
      <div
        class="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-semibold shadow-lg"
      >
        Layered
      </div>
    </div>
    <p class="text-muted-foreground absolute bottom-3 left-4 [transform:translateZ(18px)] text-xs">
      Children can float above the card.
    </p>
  </div>
</Tilt>
