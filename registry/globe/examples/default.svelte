<script lang="ts">
  import Globe from '../globe.svelte'
</script>

<div class="bg-background overflow-hidden rounded-lg border px-6 pt-10 pb-6">
  <div class="text-center">
    <p class="text-foreground text-2xl font-semibold">Everywhere your users are</p>
    <p class="text-muted-foreground mt-1 text-sm">Drag to turn the globe.</p>
  </div>
  <Globe class="mt-6 max-w-md" />
</div>
