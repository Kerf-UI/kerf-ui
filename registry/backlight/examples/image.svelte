<script lang="ts">
  import Backlight from '../backlight.svelte'
</script>

<Backlight class="w-full max-w-md" blur={32}>
  <img
    class="border-border block aspect-[8/5] w-full rounded-xl border object-cover"
    src="/examples/backlight/aurora.svg"
    alt="Soft pink, amber and blue light on a deep violet ground"
  />
</Backlight>
