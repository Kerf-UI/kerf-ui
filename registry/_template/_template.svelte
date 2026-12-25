<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { templateStyles } from './_template.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & { class?: string }

  let { class: className, children, ...rest }: Props = $props()
</script>

<div class={templateStyles({ class: className })} {...rest}>
  {@render children?.()}
</div>
