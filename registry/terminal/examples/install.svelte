<script lang="ts">
  import Terminal from '../terminal.svelte'
  import AnimatedSpan from '../terminal-span.svelte'
  import TypingAnimation from '../terminal-typing.svelte'
</script>

<Terminal>
  <TypingAnimation>$ npx @kerfui/cli@latest add shimmer-button</TypingAnimation>
  <AnimatedSpan class="text-primary">✔ Found shimmer-button.</AnimatedSpan>
  <AnimatedSpan class="text-primary">✔ Installing dependencies.</AnimatedSpan>
  <AnimatedSpan class="text-primary">✔ Created 2 files:</AnimatedSpan>
  <AnimatedSpan class="text-muted-foreground pl-4">
    - kerf/shimmer-button/shimmer-button.styles.ts
  </AnimatedSpan>
  <AnimatedSpan class="text-muted-foreground pl-4">
    - kerf/shimmer-button/shimmer-button.svelte
  </AnimatedSpan>
  <TypingAnimation class="text-muted-foreground">Done. The code is yours to edit.</TypingAnimation>
</Terminal>
