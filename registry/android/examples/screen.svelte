<script lang="ts">
  import Android from '../android.svelte'

  const deploys = [
    ['kerfui.com', 'Live', 'bg-primary'],
    ['docs preview', 'Building', 'bg-highlight'],
    ['registry', 'Live', 'bg-primary'],
    ['staging', 'Failed', 'bg-destructive'],
  ]
</script>

<div class="flex justify-center py-8">
  <Android class="w-[260px]">
    <div class="relative flex h-full flex-col gap-[3.5cqw] px-[5cqw] pt-[17cqw] pb-[6cqw]">
      <div
        class="absolute inset-x-[7cqw] top-[2.4cqw] flex justify-between text-[3.4cqw] font-medium"
      >
        <span>9:41</span>
        <span class="text-muted-foreground">5G</span>
      </div>
      <h3 class="px-[1cqw] text-[8cqw] leading-tight font-medium tracking-tight">Deploys</h3>
      {#each deploys as [name, state, dot] (name)}
        <div
          class="bg-card flex items-center gap-[3.5cqw] rounded-[5cqw] border px-[4cqw] py-[3.6cqw]"
        >
          <span class="{dot} size-[3cqw] shrink-0 rounded-full"></span>
          <span class="text-[4cqw] font-medium">{name}</span>
          <span class="text-muted-foreground ml-auto text-[3.4cqw]">{state}</span>
        </div>
      {/each}
      <span
        class="bg-primary text-primary-foreground mt-auto ml-auto grid size-[15cqw] place-items-center rounded-[4.5cqw] text-[8cqw] leading-none"
      >
        +
      </span>
    </div>
  </Android>
</div>
