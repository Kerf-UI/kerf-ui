<script lang="ts">
  import MagicCard from '../magic-card.svelte'
</script>

<MagicCard class="w-full max-w-sm">
  <div class="border-border border-b p-5">
    <h3 class="text-card-foreground text-base font-semibold">Sign in to Kerf</h3>
    <p class="text-muted-foreground mt-1 text-sm">Move your pointer over the card.</p>
  </div>
  <form class="grid gap-4 p-5">
    <label class="text-card-foreground grid gap-1.5 text-sm font-medium">
      Work email
      <input
        type="email"
        placeholder="you@company.com"
        class="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
      />
    </label>
    <label class="text-card-foreground grid gap-1.5 text-sm font-medium">
      Password
      <input
        type="password"
        class="border-input bg-background focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
      />
    </label>
    <button
      type="submit"
      class="bg-primary text-primary-foreground focus-visible:outline-ring h-9 rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
    >
      Sign in
    </button>
  </form>
</MagicCard>
