<script lang="ts">
  import Terminal from '../terminal.svelte'
  import AnimatedSpan from '../terminal-span.svelte'
  import TypingAnimation from '../terminal-typing.svelte'
</script>

<Terminal sequence={false}>
  <TypingAnimation delay={0}>$ ls</TypingAnimation>
  <AnimatedSpan delay={800} class="text-highlight">components docs registry</AnimatedSpan>
  <TypingAnimation delay={1600}>$ cd registry</TypingAnimation>
  <TypingAnimation delay={2400}>$ pwd</TypingAnimation>
  <AnimatedSpan delay={3200} class="text-primary">/home/you/kerf-ui/registry</AnimatedSpan>
</Terminal>
