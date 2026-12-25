<script lang="ts">
  import Moire from '../moire.svelte'
</script>

<Moire class="h-72 w-full rounded-lg border md:h-[500px]" pattern="mixed" weight={0.4}>
  <div class="flex size-full items-end p-8">
    <p
      class="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight"
    >
      Two screens, one pattern.
    </p>
  </div>
</Moire>
