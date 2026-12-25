<script lang="ts">
  import Pointer from '../pointer.svelte'
</script>

<div
  class="bg-background relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <h3 class="text-xl font-semibold">Default pointer</h3>
  <p class="text-muted-foreground text-sm">Hover this card</p>
  <Pointer />
</div>
