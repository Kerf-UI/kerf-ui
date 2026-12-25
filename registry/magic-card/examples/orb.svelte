<script lang="ts">
  import MagicCard from '../magic-card.svelte'
</script>

<MagicCard mode="orb" class="w-full max-w-sm">
  <div class="p-5">
    <p class="text-primary text-xs font-medium">Registry</p>
    <h3 class="text-card-foreground mt-1 text-lg font-semibold tracking-tight">
      Own the code you install
    </h3>
    <p class="text-muted-foreground mt-2 text-sm">
      Every component is copied into your project, in React or Svelte. Edit it like your own.
    </p>
    <pre
      class="border-border bg-background text-foreground mt-4 overflow-x-auto rounded-md border px-3 py-2 font-mono text-xs"><code
        >npx @kerfui/cli@latest add magic-card</code
      ></pre>
    <div class="text-muted-foreground mt-4 flex items-center gap-4 text-xs">
      <span>React 19</span>
      <span>Svelte 5</span>
      <span>Tailwind 4</span>
    </div>
  </div>
</MagicCard>
