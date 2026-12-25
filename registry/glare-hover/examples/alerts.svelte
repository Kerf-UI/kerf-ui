<script lang="ts">
  import GlareHover from '../glare-hover.svelte'
</script>

<div class="grid w-full max-w-md gap-3">
  <GlareHover
    role="status"
    class="bg-card text-card-foreground border-border rounded-lg border"
    duration={550}
    opacity={0.18}
  >
    <div class="flex gap-3 p-4">
      <svg class="mt-0.5 size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" /><path
          d="M8 7.25v3.5M8 5.25v.01"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
      <div>
        <p class="text-sm font-medium">Action required</p>
        <p class="text-muted-foreground mt-0.5 text-sm">
          Your trial ends in 3 days. Pick a plan to keep access.
        </p>
      </div>
    </div>
  </GlareHover>
  <GlareHover
    role="alert"
    color="var(--destructive)"
    class="bg-card border-destructive/50 text-destructive rounded-lg border"
    duration={550}
    opacity={0.3}
  >
    <div class="flex gap-3 p-4">
      <svg class="mt-0.5 size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 2 14.5 13.5h-13L8 2Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        /><path
          d="M8 6.5v3M8 11.5v.01"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
      <div>
        <p class="text-sm font-medium">Payment declined</p>
        <p class="mt-0.5 text-sm opacity-80">Check your card details and try again.</p>
      </div>
    </div>
  </GlareHover>
  <GlareHover
    role="status"
    color="var(--primary)"
    class="bg-card border-primary/40 text-primary rounded-lg border"
    duration={550}
    opacity={0.3}
  >
    <div class="flex gap-3 p-4">
      <svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3 8.5 6.5 12 13 4.5"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <div>
        <p class="text-sm font-medium">Subscription confirmed</p>
        <p class="mt-0.5 text-sm opacity-80">You have full access until 5 April 2027.</p>
      </div>
    </div>
  </GlareHover>
</div>
