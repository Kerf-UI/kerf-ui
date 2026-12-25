<script lang="ts">
  import BorderBeam from '../border-beam.svelte'
</script>

<div
  class="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border p-5"
>
  <BorderBeam size={260} duration={6} colorFrom="transparent" colorTo="var(--primary)" />
  <BorderBeam
    size={260}
    duration={6}
    delay={3}
    borderWidth={2}
    colorFrom="transparent"
    colorTo="var(--highlight)"
  />
  <div class="flex items-start justify-between gap-3">
    <div>
      <h3 class="text-base font-semibold">Deploying to production</h3>
      <p class="text-muted-foreground mt-1 font-mono text-xs">main · 3f9a2c1</p>
    </div>
    <span class="text-primary text-sm font-medium">68%</span>
  </div>
  <div
    class="bg-secondary mt-4 h-1.5 w-full overflow-hidden rounded-full"
    role="progressbar"
    aria-label="Deploy progress"
    aria-valuenow="68"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="bg-primary h-full w-[68%] rounded-full"></div>
  </div>
  <ul class="text-muted-foreground mt-4 grid gap-1.5 text-sm">
    <li class="flex items-center gap-2">
      <svg class="text-primary size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3 8.5 6.5 12 13 4.5"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>Build
    </li>
    <li class="flex items-center gap-2">
      <svg class="text-primary size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M3 8.5 6.5 12 13 4.5"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>Tests
    </li>
    <li class="text-foreground flex items-center gap-2">
      <svg class="text-highlight size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="3" fill="currentColor" />
      </svg>Publish to the edge
    </li>
  </ul>
</div>
