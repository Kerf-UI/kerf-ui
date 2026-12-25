<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { newsprintScreenShader, type NewsprintScreenOptions } from './newsprint-screen.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    NewsprintScreenOptions & {
      class?: string
      /** Describes the photo. Without it the surface is decorative. */
      alt?: string
    }

  let { src, alt, pitch, paper, ink, red, resolution, onLoad, onError, ...rest }: Props = $props()

  const shader = $derived(
    newsprintScreenShader({ src, pitch, paper, ink, red, resolution, onLoad, onError }),
  )
</script>

<Shader role={alt ? 'img' : undefined} aria-label={alt} {...rest} {...shader} />
