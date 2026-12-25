<script lang="ts">
  import ShineBorder from '../shine-border.svelte'
</script>

<div
  class="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border"
>
  <ShineBorder shineColor="var(--foreground)" borderWidth={2} duration={12} />
  <div class="p-5">
    <h3 class="text-base font-semibold">Invite your team</h3>
    <p class="text-muted-foreground mt-1 text-sm">
      Teammates get access to every project in this workspace.
    </p>
    <form class="mt-4 flex gap-2">
      <input
        type="email"
        placeholder="name@company.com"
        aria-label="Email address"
        class="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 min-w-0 flex-1 rounded-md border px-3 text-sm outline-offset-2 focus-visible:outline-2"
      />
      <button
        type="submit"
        class="bg-secondary text-secondary-foreground border-border focus-visible:outline-ring h-9 rounded-md border px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
      >
        Invite
      </button>
    </form>
  </div>
</div>
