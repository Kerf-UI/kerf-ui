<script lang="ts">
  import GlareHover from '../glare-hover.svelte'
</script>

<GlareHover
  class="bg-card text-card-foreground border-border w-full max-w-xs rounded-lg border"
  duration={600}
>
  <div class="p-5">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold">Pro</h3>
      <span class="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-xs font-medium">
        Popular
      </span>
    </div>
    <p class="text-muted-foreground mt-1 text-sm">For teams that ship every week.</p>
    <p class="mt-4 flex items-baseline gap-1">
      <span class="text-4xl font-semibold tracking-tight">€24</span>
      <span class="text-muted-foreground text-sm">/ seat / month</span>
    </p>
    <ul class="mt-4 grid gap-2.5 text-sm">
      <li class="flex items-center gap-2">
        <svg
          class="text-primary size-4 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8.5 6.5 12 13 4.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg> Unlimited projects
      </li>
      <li class="flex items-center gap-2">
        <svg
          class="text-primary size-4 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8.5 6.5 12 13 4.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg> Both themes, every component
      </li>
      <li class="flex items-center gap-2">
        <svg
          class="text-primary size-4 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8.5 6.5 12 13 4.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg> Priority support
      </li>
      <li class="text-muted-foreground flex items-center gap-2">
        <svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="1.5" fill="currentColor" opacity="0.5" />
        </svg>SSO, coming soon
      </li>
    </ul>
    <button
      type="button"
      class="bg-primary text-primary-foreground focus-visible:outline-ring mt-5 h-9 w-full rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
    >
      Get started
    </button>
  </div>
</GlareHover>
