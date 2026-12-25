<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { shaderStyles } from '../shader/shader.styles'
  import { createFlutedProof, type FlutedProofOptions } from './fluted-proof.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    FlutedProofOptions & {
      class?: string
      /** Describes the photo. Without it the surface is decorative. */
      alt?: string
    }

  let {
    src,
    alt,
    angle,
    ground,
    onAngleChange,
    resolution,
    onLoad,
    onError,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let proof: ReturnType<typeof createFlutedProof> | undefined
  const options = $derived<FlutedProofOptions>({
    src,
    angle,
    ground,
    onAngleChange,
    resolution,
    onLoad,
    onError,
  })
  const styles = shaderStyles()

  onMount(() => {
    proof = createFlutedProof(root!, options)
    return () => proof?.destroy()
  })

  $effect(() => proof?.update(options))
</script>

<div
  bind:this={root}
  data-slot="fluted-proof"
  role={alt ? 'img' : undefined}
  aria-label={alt}
  class={styles.root({ class: className })}
  {...rest}
></div>
