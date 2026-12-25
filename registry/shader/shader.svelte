<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createShader, type ShaderHandle, type ShaderOptions } from './shader.core'
  import { shaderStyles } from './shader.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    ShaderOptions & { class?: string; children?: Snippet }

  let {
    fragment,
    buffer,
    uniforms,
    colors,
    textures,
    animate,
    speed,
    still,
    resolution,
    pointer,
    overlay,
    fallback,
    frame,
    onLoad,
    onError,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let shader: ShaderHandle | undefined
  const options = $derived<ShaderOptions>({
    fragment,
    buffer,
    uniforms,
    colors,
    textures,
    animate,
    speed,
    still,
    resolution,
    pointer,
    overlay,
    fallback,
    frame,
    onLoad,
    onError,
  })
  const styles = shaderStyles()

  onMount(() => {
    shader = createShader(root!, options)
    return () => shader?.destroy()
  })

  $effect(() => shader?.update(options))
</script>

<div bind:this={root} data-slot="shader" class={styles.root({ class: className })} {...rest}>
  {#if children}
    <div class={styles.content()}>{@render children()}</div>
  {/if}
</div>
