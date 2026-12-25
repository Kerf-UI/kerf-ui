<script lang="ts">
  import Iphone from '../iphone.svelte'

  const rows = [
    ['Review the dark palette', '9:30'],
    ['Ship the registry build', '11:00'],
    ['Pair on the docs site', '14:15'],
    ['Write the release notes', '16:40'],
  ]
</script>

<div class="flex justify-center py-8">
  <Iphone class="w-[260px]">
    <div class="relative flex h-full flex-col gap-[4cqw] px-[6cqw] pt-[22cqw] pb-[8cqw]">
      <div
        class="absolute inset-x-[9cqw] top-[4.5cqw] flex justify-between text-[3.6cqw] font-semibold"
      >
        <span>9:41</span>
        <span class="text-muted-foreground">100%</span>
      </div>
      <div>
        <p class="text-muted-foreground text-[3.6cqw]">Friday 19 December</p>
        <h3 class="text-[9cqw] leading-tight font-semibold tracking-tight">Today</h3>
      </div>
      {#each rows as [title, time] (title)}
        <div class="bg-card flex items-center gap-[3.5cqw] rounded-[4cqw] border p-[3.5cqw]">
          <span class="bg-primary/15 size-[9cqw] shrink-0 rounded-[2.5cqw]"></span>
          <span class="text-[3.8cqw] leading-snug font-medium">{title}</span>
          <span class="text-muted-foreground ml-auto text-[3.4cqw]">{time}</span>
        </div>
      {/each}
      <button
        type="button"
        tabindex="-1"
        class="bg-primary text-primary-foreground mt-auto rounded-[4cqw] py-[4cqw] text-[4cqw] font-semibold"
      >
        New task
      </button>
    </div>
  </Iphone>
</div>
