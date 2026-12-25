<script lang="ts">
  import MagneticCursorText from '../magnetic-cursor-text.svelte'
</script>

<div class="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
  <div class="w-full">
    <MagneticCursorText text="Pull me closer" />
    <p class="text-muted-foreground mt-4 font-mono text-xs">Move the pointer across the letters.</p>
  </div>
</div>
