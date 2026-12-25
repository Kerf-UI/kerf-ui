<script lang="ts">
  import BorderBeam from '../border-beam.svelte'
</script>

<div
  class="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border"
>
  <BorderBeam size={120} duration={8} />
  <div class="border-border border-b p-5">
    <h3 class="text-base font-semibold">Sign in to Kerf</h3>
    <p class="text-muted-foreground mt-1 text-sm">Pick up where you left off.</p>
  </div>
  <form class="grid gap-4 p-5">
    <label class="grid gap-1.5 text-sm font-medium">
      Work email
      <input
        type="email"
        placeholder="you@company.com"
        class="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
      />
    </label>
    <label class="grid gap-1.5 text-sm font-medium">
      Password
      <input
        type="password"
        class="border-input bg-background focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
      />
    </label>
    <div class="flex items-center justify-between gap-2">
      <a
        href="#sign-up"
        class="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
      >
        Create account
      </a>
      <button
        type="submit"
        class="bg-primary text-primary-foreground focus-visible:outline-ring h-9 rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
      >
        Sign in
      </button>
    </div>
  </form>
</div>
