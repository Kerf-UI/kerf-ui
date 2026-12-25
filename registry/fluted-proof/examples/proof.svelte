<script lang="ts">
  import type { ShaderHandle } from '../../shader/shader.core'
  import FlutedProof from '../fluted-proof.svelte'

  const id = $props.id()
  let angle = $state(-12)
  let handle = $state<ShaderHandle | null>(null)

  function save() {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'fluted-proof.png'
    link.href = url
    link.click()
  }
</script>

<section class="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
  <header class="mb-4 flex items-center justify-between">
    <h3 class="text-2xl font-semibold tracking-tight">Fluted Proof</h3>
    <span class="text-muted-foreground font-mono text-xs">↔ DRAG</span>
  </header>
  <FlutedProof
    src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1600&auto=format&fit=crop"
    alt="Mountain peaks seen through fluted glass"
    {angle}
    onAngleChange={(next) => (angle = next)}
    onLoad={(shader) => (handle = shader)}
    class="aspect-square w-full rounded-full"
  />
  <label for={id} class="mt-4 flex items-center justify-between text-sm">
    Viewing angle
    <output for={id} class="font-mono">{angle}°</output>
  </label>
  <input
    {id}
    type="range"
    min="-50"
    max="50"
    bind:value={angle}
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
