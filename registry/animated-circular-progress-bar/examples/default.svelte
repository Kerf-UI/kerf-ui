<script lang="ts">
  import { onMount } from 'svelte'
  import AnimatedCircularProgressBar from '../animated-circular-progress-bar.svelte'

  const steps = [12, 38, 64, 87, 100, 24]
  let index = $state(0)

  onMount(() => {
    const id = setInterval(() => (index = (index + 1) % steps.length), 2200)
    return () => clearInterval(id)
  })
</script>

<AnimatedCircularProgressBar value={steps[index]} aria-label="Upload progress" />
