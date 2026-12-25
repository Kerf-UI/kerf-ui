<script lang="ts">
  import GlowEffect from '../glow-effect.svelte'
</script>

<div class="relative inline-block">
  <GlowEffect mode="rotate" blur={12} scale={1.1} duration={4} class="rounded-full" />
  <button
    type="button"
    class="bg-foreground text-background focus-visible:ring-ring focus-visible:ring-offset-background relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
  >
    Start building
    <svg
      viewBox="0 0 24 24"
      class="size-4"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  </button>
</div>
