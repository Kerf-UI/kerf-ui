<script lang="ts">
  import Artifact from '../artifact.svelte'
  import type { ArtifactVersion } from '../artifact.core'

  const versions: ArtifactVersion[] = [
    {
      id: 'night',
      label: 'Night',
      by: 'Agent',
      time: 'Just now',
      description: 'The same view after dark',
      imageUrl: '/examples/image-comparison/scene-night.svg',
    },
    {
      id: 'day',
      label: 'Day',
      by: 'Agent',
      time: '3 min ago',
      description: 'Colour and light',
      imageUrl: '/examples/image-comparison/scene-day.svg',
    },
    {
      id: 'sketch',
      label: 'Sketch',
      by: 'Jonas',
      time: '8 min ago',
      description: 'Lines only, to agree on the view',
      imageUrl: '/examples/image-comparison/scene-sketch.svg',
    },
  ]
</script>

<Artifact name="prism.svg" type="Drawing" {versions} />
