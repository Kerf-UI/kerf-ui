<script lang="ts">
  import TextAnimate from '../text-animate.svelte'

  const presets = [
    'fadeIn',
    'blurIn',
    'blurInUp',
    'blurInDown',
    'slideUp',
    'slideDown',
    'slideLeft',
    'slideRight',
    'scaleUp',
    'scaleDown',
    'rotateIn',
  ] as const
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <ul class="grid grid-cols-2 gap-x-12 gap-y-4 sm:grid-cols-3">
    {#each presets as name (name)}
      <li class="text-foreground text-lg font-medium">
        <TextAnimate as="span" animation={name} by="character" text={name} />
      </li>
    {/each}
  </ul>
</div>
