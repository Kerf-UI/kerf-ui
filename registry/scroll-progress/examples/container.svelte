<script lang="ts">
  import ScrollProgress from '../scroll-progress.svelte'

  const paragraphs = [
    'A registry is a folder of source files. You copy a component into your project and it is yours.',
    'There is no runtime to version and no wrapper to fight. Open the file, change the line, ship it.',
    'Every component comes in two flavours, React and Svelte, with the same behaviour on both sides.',
    'Themes are plain CSS variables. Switch the scope and every component repaints, canvas included.',
    'Motion respects the visitor: with reduced motion on, you get a still, finished frame instead.',
    'Accessibility is not a layer on top. Decorative parts are hidden, real text stays readable.',
  ]
</script>

<div class="border-border bg-card w-full max-w-md overflow-hidden rounded-md border">
  <div class="h-56 overflow-y-auto">
    <ScrollProgress container="parent" />
    <div class="flex flex-col gap-4 p-5">
      <h3 class="text-foreground text-lg font-semibold tracking-tight">Why a registry</h3>
      {#each paragraphs as text (text)}
        <p class="text-muted-foreground text-sm leading-relaxed">{text}</p>
      {/each}
    </div>
  </div>
</div>
