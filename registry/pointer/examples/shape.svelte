<script lang="ts">
  import Pointer from '../pointer.svelte'
</script>

<div
  class="bg-background relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <h3 class="text-xl font-semibold">Custom shape</h3>
  <p class="text-muted-foreground text-sm">Any element can be the pointer</p>
  <Pointer>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" class="fill-primary" />
      <circle cx="12" cy="12" r="5" class="fill-primary-foreground" />
    </svg>
  </Pointer>
</div>
