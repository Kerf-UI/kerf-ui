<script lang="ts">
  import GlowEffect from '../glow-effect.svelte'
</script>

<div class="relative w-full max-w-xs">
  <GlowEffect mode="breathe" blur={28} scale={1.02} duration={7} class="opacity-70" />
  <div class="border-border bg-card relative rounded-xl border p-5">
    <img src="/kerf-mark-black.svg" alt="" class="size-7 dark:hidden" />
    <img src="/kerf-mark-white.svg" alt="" class="hidden size-7 dark:block" />
    <p class="text-foreground mt-4 text-base font-semibold">Ship the interface</p>
    <p class="text-muted-foreground mt-1 text-sm">
      A soft glow sits behind the card and never takes a click.
    </p>
  </div>
</div>
