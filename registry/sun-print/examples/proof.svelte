<script lang="ts">
  import type { ShaderHandle } from '../../shader/shader.core'
  import SunPrint from '../sun-print.svelte'

  const id = $props.id()
  let exposure = $state(53)
  let handle = $state<ShaderHandle | null>(null)

  function save() {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'sun-print.png'
    link.href = url
    link.click()
  }
</script>

<section class="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
  <header class="mb-4 flex items-center justify-between">
    <h3 class="text-2xl font-semibold tracking-tight italic">Sun Print</h3>
    <span class="text-muted-foreground font-mono text-xs">UV / 01</span>
  </header>
  <SunPrint
    src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
    alt="A mountain lake printed as a blue cyanotype"
    {exposure}
    onLoad={(shader) => (handle = shader)}
    class="aspect-square w-full rounded-md"
  />
  <label for={id} class="mt-4 flex items-center justify-between text-sm">
    Exposure
    <output for={id} class="font-mono">{exposure}%</output>
  </label>
  <input
    {id}
    type="range"
    min="0"
    max="100"
    bind:value={exposure}
    class="accent-primary mt-1 block h-10 w-full"
  />
  <button
    type="button"
    disabled={!handle}
    onclick={save}
    class="bg-primary text-primary-foreground mt-2 min-h-11 w-full rounded-md text-sm font-semibold disabled:opacity-50"
  >
    Save proof ↓ PNG
  </button>
</section>
