<script lang="ts">
  import Metaballs from '../metaballs.svelte'
</script>

<Metaballs class="h-72 w-full rounded-lg border md:h-[500px]" bands={4} count={5}>
  <div class="flex size-full items-end p-8">
    <p
      class="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight"
    >
      Soft, until they touch.
    </p>
  </div>
</Metaballs>
