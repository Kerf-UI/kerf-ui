<script lang="ts">
  import Magnetic from '../magnetic.svelte'
</script>

<Magnetic intensity={0.25} range={220} actionArea="global">
  <button
    type="button"
    class="border-border bg-card text-card-foreground hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-background rounded-lg border px-5 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
  >
    <Magnetic intensity={0.15} range={220} actionArea="global">
      <span>Submit</span>
    </Magnetic>
  </button>
</Magnetic>
