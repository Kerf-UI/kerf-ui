<script lang="ts">
  import TextMorph from '../text-morph.svelte'

  let value = $state('Ship it')
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <div class="flex w-full flex-col items-center gap-8">
    <TextMorph
      as="p"
      text={value}
      class="text-foreground min-h-[1.2em] text-center text-5xl font-semibold tracking-tight"
    />
    <input
      type="text"
      aria-label="Text to show"
      bind:value
      maxlength={24}
      class="border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-ring h-11 w-full max-w-sm rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
    />
  </div>
</div>
