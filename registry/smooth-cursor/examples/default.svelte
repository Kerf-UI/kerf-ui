<script lang="ts">
  import SmoothCursor from '../smooth-cursor.svelte'
</script>

<div
  class="bg-background relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <p class="text-muted-foreground text-center text-sm">
    <span class="hidden md:inline">Move your mouse around</span>
    <span class="md:hidden">The smooth cursor is off on touch screens</span>
  </p>
  <SmoothCursor />
</div>
