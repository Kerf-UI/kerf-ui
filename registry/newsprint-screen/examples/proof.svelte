<script lang="ts">
  import type { ShaderHandle } from '../../shader/shader.core'
  import NewsprintScreen from '../newsprint-screen.svelte'

  const PRESETS = [
    { label: 'Fine', pitch: 2.2 },
    { label: 'Press', pitch: 4 },
    { label: 'Poster', pitch: 7 },
  ]

  const id = $props.id()
  let pitch = $state(4)
  let handle = $state<ShaderHandle | null>(null)

  function save() {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'newsprint-screen.png'
    link.href = url
    link.click()
  }
</script>

<section class="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
  <header class="mb-4 flex items-center justify-between">
    <h3 class="text-2xl font-bold tracking-tight">Newsprint Screen</h3>
    <span class="text-muted-foreground font-mono text-xs">C + K</span>
  </header>
  <NewsprintScreen
    src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1600&auto=format&fit=crop"
    alt="A sunlit valley printed as halftone dots"
    {pitch}
    onLoad={(shader) => (handle = shader)}
    class="aspect-square w-full rounded-md"
  />
  <label for={id} class="mt-4 flex items-center justify-between text-sm">
    Dot pitch
    <output for={id} class="font-mono">{pitch.toFixed(1)} px</output>
  </label>
  <input
    {id}
    type="range"
    min="2"
    max="9"
    step="0.1"
    bind:value={pitch}
    class="accent-primary mt-1 block h-10 w-full"
  />
  <div class="mt-2 flex gap-1">
    {#each PRESETS as preset (preset.label)}
      <button
        type="button"
        aria-pressed={pitch === preset.pitch}
        onclick={() => (pitch = preset.pitch)}
        class="border-border aria-pressed:bg-primary aria-pressed:text-primary-foreground min-h-11 flex-1 rounded-md border text-sm"
      >
        {preset.label}
      </button>
    {/each}
  </div>
  <button
    type="button"
    disabled={!handle}
    onclick={save}
    class="bg-primary text-primary-foreground mt-2 min-h-11 w-full rounded-md text-sm font-semibold disabled:opacity-50"
  >
    Save proof ↓ PNG
  </button>
</section>
