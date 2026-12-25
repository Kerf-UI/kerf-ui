<script lang="ts">
  import ComicText from '../comic-text.svelte'
</script>

<div
  class="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <ComicText fontSize={4.5} fill="var(--destructive)" dots="var(--primary)" outline="var(--ring)">
    Pow!
  </ComicText>
</div>
