<script lang="ts">
  import Safari from '../safari.svelte'

  const features = [
    ['Two frameworks', 'Every component ships for React and Svelte.'],
    ['Light and dark', 'One theme, by day and at night.'],
    ['Yours to edit', 'The code is copied into your project.'],
  ]
</script>

<div class="w-full">
  <Safari url="kerfui.com" mode="simple">
    <div class="flex h-full flex-col">
      <div class="flex items-center gap-[1cqw] border-b px-[3.5cqw] py-[1.4cqw] text-[1.45cqw]">
        <img src="/kerf-mark-black.svg" alt="" class="size-[2.4cqw] dark:hidden" /><img
          src="/kerf-mark-white.svg"
          alt=""
          class="hidden size-[2.4cqw] dark:block"
        />
        <span class="font-semibold">Kerf UI</span>
        <span class="text-muted-foreground ml-auto flex gap-[2.5cqw]">
          <span>Components</span>
          <span>Themes</span>
          <span>Docs</span>
        </span>
        <span
          class="bg-primary text-primary-foreground ml-[1.5cqw] rounded-[0.6cqw] px-[1.3cqw] py-[0.6cqw] font-medium"
        >
          Get started
        </span>
      </div>
      <div class="flex flex-1 flex-col items-center justify-center gap-[1.6cqw] text-center">
        <h3 class="text-[5cqw] leading-none font-semibold tracking-tight">Components you own</h3>
        <p class="text-muted-foreground max-w-[48cqw] text-[1.7cqw] leading-snug">
          A UI library for React and Svelte. Copy a component, change it, ship it.
        </p>
        <div class="flex gap-[1cqw] text-[1.5cqw] font-medium">
          <span class="bg-primary text-primary-foreground rounded-[0.6cqw] px-[2cqw] py-[1cqw]">
            Browse components
          </span>
          <span class="rounded-[0.6cqw] border px-[2cqw] py-[1cqw]">Read the docs</span>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-[1.6cqw] px-[4cqw] pb-[3.4cqw]">
        {#each features as [title, text] (title)}
          <div class="bg-card rounded-[1cqw] border p-[1.8cqw]">
            <p class="text-[1.6cqw] font-medium">{title}</p>
            <p class="text-muted-foreground mt-[0.5cqw] text-[1.3cqw] leading-snug">{text}</p>
          </div>
        {/each}
      </div>
    </div>
  </Safari>
</div>
