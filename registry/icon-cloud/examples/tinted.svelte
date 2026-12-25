<script lang="ts">
  import IconCloud from '../icon-cloud.svelte'
  import type { IconCloudItem } from '../icon-cloud.core'
  import { glyphs } from '../icon-cloud.icons'

  const items: IconCloudItem[] = glyphs.slice(0, 12)
</script>

<div class="bg-background rounded-lg border p-4">
  <IconCloud
    {items}
    color="var(--primary)"
    tileColor="var(--background)"
    borderColor="var(--primary)"
    showControl={false}
  />
</div>
